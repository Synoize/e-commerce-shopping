import express from 'express';
import { 
  getDashboardStats, 
  getAllOrders, 
  updateOrderStatus, 
  getAllUsers,
  toggleUserRole,
  uploadBase64Image
} from '../controllers/adminController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Apply auth + admin protections to all endpoints in this router
router.use(protect, admin);

router.get('/stats', getDashboardStats);
router.get('/orders', getAllOrders);
router.put('/orders/:id/status', updateOrderStatus);
router.get('/users', getAllUsers);
router.put('/users/:id/role', toggleUserRole);
router.post('/upload', uploadBase64Image);

export default router;
