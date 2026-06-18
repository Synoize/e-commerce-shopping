import Order from '../models/Order.js';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import fs from 'fs';
import path from 'path';

// @desc    Get dashboard metrics and analytics
// @route   GET /api/admin/stats
// @access  Private/Admin
export const getDashboardStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments({});
    const totalProducts = await Product.countDocuments({});
    const totalOrders = await Order.countDocuments({});
    const totalCategories = await Category.countDocuments({});

    // Calculate total revenue from paid orders
    const paidOrders = await Order.find({
      orderStatus: { $in: ['Paid', 'Processing', 'Shipped', 'Delivered'] }
    });
    const totalRevenue = paidOrders.reduce((acc, order) => acc + order.totalPrice, 0);

    // List of out of stock or low stock items
    const lowStockProducts = await Product.find({ stock: { $lt: 5 } }).select('name stock price');

    // Get order status summary
    const ordersGrouped = await Order.aggregate([
      { $group: { _id: '$orderStatus', count: { $sum: 1 } } }
    ]);
    const orderStatuses = {};
    ordersGrouped.forEach(item => {
      orderStatuses[item._id] = item.count;
    });

    // Recent orders (last 5)
    const recentOrders = await Order.find({})
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      metrics: {
        totalUsers,
        totalProducts,
        totalOrders,
        totalCategories,
        totalRevenue: Math.round(totalRevenue * 100) / 100
      },
      lowStockProducts,
      orderStatuses,
      recentOrders
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all user orders
// @route   GET /api/admin/orders
// @access  Private/Admin
export const getAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({})
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status
// @route   PUT /api/admin/orders/:id/status
// @access  Private/Admin
export const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, trackingId, courierName } = req.body;
    
    const validStatuses = ['Pending', 'Paid', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status type' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    order.orderStatus = status;

    if (status === 'Shipped') {
      order.shippingResult.shippedAt = Date.now();
      order.shippingResult.status = 'Shipped';
      if (trackingId) order.shippingResult.trackingId = trackingId;
      if (courierName) order.shippingResult.courierName = courierName;
    } else if (status === 'Delivered') {
      order.shippingResult.deliveredAt = Date.now();
      order.shippingResult.status = 'Delivered';
    } else if (status === 'Cancelled') {
      order.cancelledAt = Date.now();
      // Restore stocks if not already cancelled
      if (order.orderStatus !== 'Cancelled') {
        for (const item of order.orderItems) {
          await Product.findByIdAndUpdate(item.product, {
            $inc: { stock: item.quantity }
          });
        }
      }
    }

    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users list
// @route   GET /api/admin/users
// @access  Private/Admin
export const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle user role between User & Admin
// @route   PUT /api/admin/users/:id/role
// @access  Private/Admin
export const toggleUserRole = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent removing own admin rights
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot demote yourself from admin status' });
    }

    user.role = user.role === 'admin' ? 'user' : 'admin';
    await user.save();
    res.json({ message: 'User role updated successfully', user: { _id: user._id, role: user.role } });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload base64 image
// @route   POST /api/admin/upload
// @access  Private/Admin
export const uploadBase64Image = async (req, res, next) => {
  try {
    const { base64Image, fileName } = req.body;
    if (!base64Image) {
      return res.status(400).json({ message: 'No image data provided' });
    }

    // Ensure uploads directory exists
    const uploadsDir = path.join(process.cwd(), 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    // Extract the mime type and clean the base64 string
    const matches = base64Image.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      return res.status(400).json({ message: 'Invalid base64 image data' });
    }

    const mimeType = matches[1];
    const base64Data = matches[2];
    const buffer = Buffer.from(base64Data, 'base64');

    // Create a unique filename if none provided
    const extension = mimeType.split('/')[1] || 'png';
    const name = fileName ? `${Date.now()}-${fileName}` : `${Date.now()}.${extension}`;
    const filePath = path.join(uploadsDir, name);

    // Save file
    fs.writeFileSync(filePath, buffer);

    // Return the absolute URL dynamically
    const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${name}`;
    res.status(201).json({ url: fileUrl });
  } catch (error) {
    next(error);
  }
};
