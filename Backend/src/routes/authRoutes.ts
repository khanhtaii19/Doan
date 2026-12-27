import express from 'express';
import { register, login, getMe, getUsers, updateUserByAdmin } from '../controllers/authController';
import { authMiddleware, adminMiddleware } from '../middleware/auth';
import { validateBody, registerSchema, loginSchema, updateUserByAdminSchema } from '../middleware/validate';

const router = express.Router();

router.post('/register', validateBody(registerSchema), register);
router.post('/login', validateBody(loginSchema), login);
router.get('/me', getMe);
router.get('/users', authMiddleware, adminMiddleware, getUsers);
router.put('/users/:id', authMiddleware, adminMiddleware, validateBody(updateUserByAdminSchema), updateUserByAdmin);

export default router;
