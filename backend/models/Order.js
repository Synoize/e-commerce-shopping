import mongoose from 'mongoose';

const addressSchema = new mongoose.Schema({
  street: { type: String, required: true },
  landmark: { type: String, default: "" },
  city: { type: String, required: true },
  state: { type: String, required: true },
  postalCode: { type: String, required: true },
  country: { type: String, required: true, default: 'India' }
});

const orderItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  quantity: { type: Number, required: true },
  price: { type: Number, required: true },
  image: { type: String, required: true },
  product: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Product' }
});

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
  orderItems: [orderItemSchema],
  shippingAddress: addressSchema,
  billingAddress: addressSchema,
  paymentMethod: { type: String, required: true, default: 'Razorpay' },
  paymentResult: {
    id: { type: String },         // razorpay_payment_id
    orderId: { type: String },    // razorpay_order_id
    signature: { type: String },  // razorpay_signature
    status: { type: String, default: 'Pending' }, // Pending, Paid, Failed
    paidAt: { type: Date }
  },
  shippingResult: {
    shipmentId: { type: String },
    trackingId: { type: String },
    courierName: { type: String },
    status: { type: String, default: 'Pending' }, // Pending, Shipped, Delivered, Cancelled
    shippedAt: { type: Date },
    deliveredAt: { type: Date }
  },
  itemsPrice: { type: Number, required: true, default: 0.0 },
  shippingPrice: { type: Number, required: true, default: 0.0 },
  taxPrice: { type: Number, required: true, default: 0.0 },
  totalPrice: { type: Number, required: true, default: 0.0 },
  amountPaid: { type: Number, required: true, default: 0.0 },
  codAmountRemaining: { type: Number, required: true, default: 0.0 },
  orderStatus: {
    type: String,
    enum: ['Pending', 'Paid', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
    default: 'Pending'
  },
  refundStatus: {
    type: String,
    enum: ['None', 'Pending', 'Refunded', 'Failed'],
    default: 'None'
  },
  cancelledAt: { type: Date },
  refundedAt: { type: Date }
}, {
  timestamps: true
});

const Order = mongoose.model('Order', orderSchema);
export default Order;
