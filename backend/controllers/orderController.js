import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { createRazorpayOrder, verifyPaymentSignature } from '../utils/razorpay.js';
import { createShiprocketOrder, cancelShiprocketOrder, trackShiprocketShipment } from '../utils/shiprocket.js';

// Helper to check if order can be cancelled (under 15 mins)
const canCancelOrder = (order) => {
  if (order.orderStatus === 'Cancelled' || order.orderStatus === 'Delivered') {
    return false;
  }
  const timeDifferenceMs = Date.now() - new Date(order.createdAt).getTime();
  const fifteenMinutesMs = 15 * 60 * 1000;
  return timeDifferenceMs < fifteenMinutesMs;
};

// @desc    Create a new order & initiate Razorpay order
// @route   POST /api/orders
// @access  Private
export const createOrder = async (req, res, next) => {
  try {
    const { orderItems, shippingAddress, billingAddress } = req.body;

    if (!orderItems || orderItems.length === 0) {
      return res.status(400).json({ message: 'No order items provided' });
    }

    if (!shippingAddress) {
      return res.status(400).json({ message: 'Shipping address is required' });
    }

    // Retrieve database products to calculate final prices securely (avoid trust-on-client)
    let itemsPrice = 0;
    const itemsToSave = [];

    for (const item of orderItems) {
      const dbProduct = await Product.findById(item.product);
      if (!dbProduct) {
        return res.status(404).json({ message: `Product ${item.name} not found` });
      }

      if (dbProduct.stock < item.quantity) {
        return res.status(400).json({ message: `Insufficient stock for product ${dbProduct.name}` });
      }

      itemsPrice += dbProduct.price * item.quantity;
      itemsToSave.push({
        name: dbProduct.name,
        quantity: item.quantity,
        price: dbProduct.price,
        image: dbProduct.images[0],
        product: dbProduct._id
      });
    }

    // Shipping fee calculation (Free above 999, else 99 Rs)
    const shippingPrice = itemsPrice >= 999 ? 0.0 : 99.0;
    // 18% Tax simulated
    const taxPrice = Math.round(itemsPrice * 0.18 * 100) / 100;
    const totalPrice = itemsPrice + shippingPrice + taxPrice;

    const paymentMethod = req.body.paymentMethod === 'COD' ? 'COD' : 'Online';
    const codBookingFee = Number(process.env.COD_BOOKING_FEE) || 49;
    const onlinePayAmount = paymentMethod === 'COD' ? codBookingFee : totalPrice;

    // Create mongoose order template
    const order = new Order({
      user: req.user._id,
      orderItems: itemsToSave,
      shippingAddress,
      billingAddress: billingAddress || shippingAddress,
      itemsPrice,
      shippingPrice,
      taxPrice,
      totalPrice,
      paymentMethod,
      amountPaid: 0,
      codAmountRemaining: paymentMethod === 'COD' ? Math.max(0, totalPrice - onlinePayAmount) : 0
    });

    // Generate Razorpay Order
    const rzpOrder = await createRazorpayOrder(onlinePayAmount, order._id.toString());
    
    // Assign Razorpay Order details
    order.paymentResult = {
      orderId: rzpOrder.id,
      status: 'Pending'
    };

    const createdOrder = await order.save();
    
    res.status(201).json({
      order: createdOrder,
      razorpayOrder: {
        id: rzpOrder.id,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        isSimulated: !!rzpOrder.isSimulated,
        key: process.env.RAZORPAY_KEY_ID || 'rzp_test_simulatedkeyid'
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify Razorpay payment signature & process order fulfilment
// @route   POST /api/orders/verify
// @access  Private
export const verifyPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: 'Missing payment signature credentials' });
    }

    const isVerified = verifyPaymentSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature);
    if (!isVerified) {
      return res.status(400).json({ message: 'Payment signature verification failed' });
    }

    // Find associated order
    const order = await Order.findOne({ 'paymentResult.orderId': razorpay_order_id }).populate('user', 'name email');
    if (!order) {
      return res.status(404).json({ message: 'Associated order not found' });
    }

    // Check if already paid or processed
    if (['Paid', 'Processing', 'Shipped', 'Delivered'].includes(order.orderStatus)) {
      return res.json({ success: true, message: 'Order already processed', order: updatedProductDetails(order) });
    }

    if (order.orderStatus !== 'Pending') {
      return res.status(400).json({ message: `Cannot process payment for an order with status: ${order.orderStatus}` });
    }

    // Deduct stocks
    for (const item of order.orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity }
      });
    }

    // Update payment details
    order.paymentResult.id = razorpay_payment_id;
    order.paymentResult.signature = razorpay_signature;
    order.paymentResult.status = 'Paid';
    order.paymentResult.paidAt = Date.now();
    order.orderStatus = 'Paid';

    const codBookingFee = Number(process.env.COD_BOOKING_FEE) || 49;
    const onlinePayAmount = order.paymentMethod === 'COD' ? codBookingFee : order.totalPrice;
    order.amountPaid = onlinePayAmount;
    order.codAmountRemaining = order.paymentMethod === 'COD' ? Math.max(0, order.totalPrice - onlinePayAmount) : 0;

    // Dispatch order to Shiprocket
    try {
      const shiprocketResult = await createShiprocketOrder({
        orderId: order._id.toString(),
        createdAt: order.createdAt,
        customerName: order.user.name,
        customerEmail: order.user.email,
        shippingAddress: order.shippingAddress,
        items: order.orderItems,
        totalPrice: order.totalPrice,
        paymentMethod: order.paymentMethod
      });

      if (shiprocketResult && shiprocketResult.success) {
        order.shippingResult = {
          shipmentId: shiprocketResult.shipmentId,
          trackingId: shiprocketResult.trackingId,
          courierName: shiprocketResult.courierName,
          status: 'Shipped',
          shippedAt: Date.now()
        };
        order.orderStatus = 'Processing'; // Admin picks up packaging
      }
    } catch (shipError) {
      console.error('Shiprocket API execution failed, will register shipment manually:', shipError.message);
    }

    const updatedOrder = await order.save();
    res.json({ success: true, message: 'Payment verified successfully', order: updatedProductDetails(updatedOrder) });
  } catch (error) {
    next(error);
  }
};

// Helper to calculate cancellation properties
const updatedProductDetails = (order) => {
  const plainObj = order.toObject();
  plainObj.canCancel = canCancelOrder(order);
  // Calculate cancellation countdown remaining in seconds
  if (plainObj.canCancel) {
    const elapsedMs = Date.now() - new Date(order.createdAt).getTime();
    plainObj.cancelSecondsRemaining = Math.max(0, Math.floor((15 * 60 * 1000 - elapsedMs) / 1000));
  } else {
    plainObj.cancelSecondsRemaining = 0;
  }
  return plainObj;
};

// @desc    Cancel order within 15 min limit
// @route   POST /api/orders/:id/cancel
// @access  Private
export const cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Verify ownership
    if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to modify this order' });
    }

    // Verify 15-minute timeframe
    if (!canCancelOrder(order)) {
      return res.status(400).json({ 
        message: 'Cancellation timeframe exceeded. Orders can only be cancelled within 15 minutes of creation.' 
      });
    }

    // Restore product stocks
    if (order.orderStatus === 'Paid' || order.orderStatus === 'Processing' || order.orderStatus === 'Shipped') {
      for (const item of order.orderItems) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stock: item.quantity }
        });
      }
    }

    // Cancel Shiprocket Order if shipment registered
    if (order.shippingResult && order.shippingResult.shipmentId) {
      await cancelShiprocketOrder(order.shippingResult.shipmentId);
      order.shippingResult.status = 'Cancelled';
    }

    // Manage Refund status if paid
    const isPaid = order.paymentResult.status === 'Paid';
    if (isPaid) {
      order.refundStatus = 'Refunded'; // Simulated full refund success
      order.refundedAt = Date.now();
    }

    order.orderStatus = 'Cancelled';
    order.cancelledAt = Date.now();

    const updatedOrder = await order.save();
    res.json({ message: 'Order cancelled successfully', order: updatedProductDetails(updatedOrder) });
  } catch (error) {
    next(error);
  }
};

export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    
    // Filter to ensure only the latest Pending order is included in the list, hiding older Pending ones
    let hasPending = false;
    const filteredOrders = [];
    for (const order of orders) {
      if (order.orderStatus === 'Pending') {
        if (!hasPending) {
          filteredOrders.push(order);
          hasPending = true;
        }
      } else {
        filteredOrders.push(order);
      }
    }

    const formattedOrders = filteredOrders.map(order => updatedProductDetails(order));
    res.json(formattedOrders);
  } catch (error) {
    next(error);
  }
};

// @desc    Get order details by ID
// @route   GET /api/orders/:id
// @access  Private
export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('user', 'name email')
      .populate('orderItems.product', 'name description images');
      
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Verify user ownership or admin rights
    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view this order' });
    }

    const orderObj = updatedProductDetails(order);
    orderObj.razorpayKeyId = process.env.RAZORPAY_KEY_ID || 'rzp_test_simulatedkeyid';

    res.json(orderObj);
  } catch (error) {
    next(error);
  }
};

// @desc    Get Shiprocket live courier tracking status
// @route   GET /api/orders/:id/track
// @access  Private
export const getShipmentTracking = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (!order.shippingResult || !order.shippingResult.shipmentId) {
      return res.status(400).json({ message: 'Shipment has not been registered for this order' });
    }

    const trackingDetails = await trackShiprocketShipment(order.shippingResult.shipmentId);
    res.json(trackingDetails);
  } catch (error) {
    next(error);
  }
};
