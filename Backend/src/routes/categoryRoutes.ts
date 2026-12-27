import express from 'express';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory
} from '../controllers/categoryController';
import { authMiddleware, adminMiddleware } from '../middleware/auth';
import { validateBody, createCategorySchema, updateCategorySchema } from '../middleware/validate';

const router = express.Router();

router.get('/', getCategories);
router.post('/', authMiddleware, adminMiddleware, validateBody(createCategorySchema), createCategory);
router.put('/:id', authMiddleware, adminMiddleware, validateBody(updateCategorySchema), updateCategory);
router.delete('/:id', authMiddleware, adminMiddleware, deleteCategory);

export default router;
