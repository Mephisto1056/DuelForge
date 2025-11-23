import { Router } from 'express';
import { PracticeController } from '../controllers/PracticeController';
import { authMiddleware } from '../middleware/auth';
import { validateRequest } from '../middleware/validation';
import { sendMessageSchema, startPracticeSchema } from '../utils/validation';

const router = Router();
const practiceController = new PracticeController();

// 开始练习（需要认证）
router.post('/start', authMiddleware, validateRequest(startPracticeSchema), practiceController.startPractice);

// 获取练习列表（需要认证）
router.get('/', authMiddleware, practiceController.getPractices);

// 获取练习详情（需要认证）
router.get('/:id', authMiddleware, practiceController.getPracticeById);

// 发送消息（需要认证）
router.post('/:id/message', authMiddleware, validateRequest(sendMessageSchema), practiceController.sendMessage);

// 结束练习（需要认证）
router.post('/:id/end', authMiddleware, practiceController.endPractice);

// 讲师审核练习（需要认证）
router.post('/:id/review', authMiddleware, practiceController.reviewPractice);

module.exports = router;