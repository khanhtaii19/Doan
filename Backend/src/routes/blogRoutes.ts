import express from 'express';
import {
  getBlogPosts,
  getBlogPostById,
  createBlogPost,
  updateBlogPost,
  deleteBlogPost
} from '../controllers/blogController';
import { authMiddleware, adminMiddleware } from '../middleware/auth';
import { validateBody, createBlogPostSchema, updateBlogPostSchema } from '../middleware/validate';

const router = express.Router();

// Public routes
router.get('/', getBlogPosts);
router.get('/:id', getBlogPostById);

// Admin routes
router.post('/', authMiddleware, adminMiddleware, validateBody(createBlogPostSchema), createBlogPost);
router.put('/:id', authMiddleware, adminMiddleware, validateBody(updateBlogPostSchema), updateBlogPost);
router.delete('/:id', authMiddleware, adminMiddleware, deleteBlogPost);

export default router;
