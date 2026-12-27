import express from 'express';
import {
  getOrders,
  createOrder,
  updateOrderStatus
} from '../controllers/orderController';
import { authMiddleware, optionalAuthMiddleware, adminMiddleware } from '../middleware/auth';
import { validateBody, createOrderSchema, updateOrderStatusSchema } from '../middleware/validate';

const router = express.Router();

// Routes
router.get('/', authMiddleware, getOrders);
router.post('/', optionalAuthMiddleware, validateBody(createOrderSchema), createOrder);
router.put('/:id/status', authMiddleware, adminMiddleware, validateBody(updateOrderStatusSchema), updateOrderStatus);

export default router;
