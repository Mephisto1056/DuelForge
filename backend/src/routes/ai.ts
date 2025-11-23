import { Router } from 'express';
import { AIController } from '../controllers/AIController';
import { authMiddleware } from '../middleware/auth';
import { validateRequest } from '../middleware/validation';
import { upload } from '../utils/fileUpload';
import { chatSchema, evaluateSchema } from '../utils/validation';

const router = Router();
const aiController = new AIController();

// AI对话（需要认证）
router.post('/chat', authMiddleware, validateRequest(chatSchema), aiController.chat);

// AI语音对话（需要认证）
router.post('/chat/voice', authMiddleware, upload.single('audio'), aiController.chatVoice);

// AI评估（需要认证）
router.post('/evaluate', authMiddleware, validateRequest(evaluateSchema), aiController.evaluate);

module.exports = router;