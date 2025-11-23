import { Router } from 'express';
import { AuthController } from '../controllers/AuthController';
import { authMiddleware } from '../middleware/auth';
import { validateRequest } from '../middleware/validation';
import { loginSchema, registerSchema } from '../utils/validation';

const router = Router();
const authController = new AuthController();

// 用户注册
router.post('/register', validateRequest(registerSchema), authController.register);

// 用户登录
router.post('/login', validateRequest(loginSchema), authController.login);

// 用户登出
router.post('/logout', authMiddleware, authController.logout);

// 刷新token
router.post('/refresh', authController.refreshToken);

// 获取当前用户信息
router.get('/profile', authMiddleware, authController.getProfile);

// 更新用户信息
router.put('/profile', authMiddleware, authController.updateProfile);

module.exports = router;