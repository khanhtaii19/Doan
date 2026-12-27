import express from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
} from '../controllers/productController';
import { authMiddleware, adminMiddleware } from '../middleware/auth';
import { validateBody, createProductSchema, updateProductSchema } from '../middleware/validate';

const router = express.Router();

// Public routes
router.get('/', getProducts);
router.get('/:id', getProductById);

// Admin routes
router.post('/', authMiddleware, adminMiddleware, validateBody(createProductSchema), createProduct);
router.put('/:id', authMiddleware, adminMiddleware, validateBody(updateProductSchema), updateProduct);
router.delete('/:id', authMiddleware, adminMiddleware, deleteProduct);

export default router;
