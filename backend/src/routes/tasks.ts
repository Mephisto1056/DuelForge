import { Router } from 'express';
import { TaskController } from '../controllers/TaskController';
import { authMiddleware } from '../middleware/auth';
import { validateRequest } from '../middleware/validation';
import { createTaskSchema, updateTaskSchema } from '../utils/validation';

const router = Router();
const taskController = new TaskController();

// 获取任务列表
router.get('/', taskController.getTasks);

// 获取任务详情
router.get('/:id', taskController.getTaskById);

// 创建任务（需要认证）
router.post('/', authMiddleware, validateRequest(createTaskSchema), taskController.createTask);

// 更新任务（需要认证）
router.put('/:id', authMiddleware, validateRequest(updateTaskSchema), taskController.updateTask);

// 删除任务（需要认证）
router.delete('/:id', authMiddleware, taskController.deleteTask);

// 发布任务（需要认证）
router.post('/:id/publish', authMiddleware, taskController.publishTask);

// 通过课程代码获取任务
router.get('/course/:courseCode', taskController.getTaskByCourseCode);

// 通过课程代码开始练习
router.post('/course/join', taskController.startPracticeByCourseCode);

module.exports = router;