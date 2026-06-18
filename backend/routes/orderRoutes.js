import express from 'express';
import { 
  createOrder, 
  verifyPayment, 
  cancelOrder, 
  getMyOrders, 
  getOrderById,
  getShipmentTracking
} from '../controllers/orderController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .post(protect, createOrder);

router.post('/verify', protect, verifyPayment);
router.get('/myorders', protect, getMyOrders);

router.route('/:id')
  .get(protect, getOrderById);

router.post('/:id/cancel', protect, cancelOrder);
router.get('/:id/track', protect, getShipmentTracking);

export default router;
