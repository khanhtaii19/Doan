import express from 'express';
import {
  getCoupons,
  getAllCouponsAdmin,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  validateCoupon
} from '../controllers/couponController';
import { authMiddleware, adminMiddleware } from '../middleware/auth';
import {
  validateBody,
  validateCouponSchema,
  createCouponSchema,
  updateCouponSchema
} from '../middleware/validate';

const router = express.Router();

router.get('/', getCoupons);
router.post('/validate', validateBody(validateCouponSchema), validateCoupon);

// Admin routes
router.get('/all', authMiddleware, adminMiddleware, getAllCouponsAdmin);
router.post('/', authMiddleware, adminMiddleware, validateBody(createCouponSchema), createCoupon);
router.put('/:id', authMiddleware, adminMiddleware, validateBody(updateCouponSchema), updateCoupon);
router.delete('/:id', authMiddleware, adminMiddleware, deleteCoupon);

export default router;
