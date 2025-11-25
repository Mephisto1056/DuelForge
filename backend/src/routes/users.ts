import { Router } from 'express';
import { UserController } from '../controllers/UserController';
import { authMiddleware } from '../middleware/auth';
import { validateRequest } from '../middleware/validation';
import { updateUserSchema } from '../utils/validation';

const router = Router();
const userController = new UserController();

// 获取用户列表（需要认证）
router.get('/', authMiddleware, userController.getUsers);

// 获取用户详情（需要认证）
router.get('/:id', authMiddleware, userController.getUserById);
// 获取用户仪表盘统计数据（需要认证）
router.get('/dashboard-stats', authMiddleware, userController.getUserDashboardStats);

// 申请讲师权限（需要认证）
router.post('/apply-mentor', authMiddleware, userController.applyMentor);

// 更新用户信息（需要认证）
router.put('/:id', authMiddleware, validateRequest(updateUserSchema), userController.updateUser);

// 删除用户（需要认证）
router.delete('/:id', authMiddleware, userController.deleteUser);

module.exports = router;