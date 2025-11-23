import { ApiResponse } from '@shared/types/api';
import { Request, Response } from 'express';
import { TaskService } from '../services/TaskService';
import { ERROR_MESSAGES, HTTP_STATUS, SUCCESS_MESSAGES } from '../utils/constants';

export class TaskController {
  private taskService: TaskService;

  constructor() {
    this.taskService = new TaskService();
  }

  // 获取任务列表
  getTasks = async (req: Request, res: Response): Promise<void> => {
    try {
      const { page, limit, industry, difficulty, status, keyword } = req.query;
      const result = await this.taskService.getTasks({
        page: page ? parseInt(page as string) : undefined,
        limit: limit ? parseInt(limit as string) : undefined,
        industry: industry as string,
        difficulty: difficulty as string,
        status: status as string,
        keyword: keyword as string
      });

      const response: ApiResponse<any> = {
        httpCode: HTTP_STATUS.OK,
        message: '获取任务列表成功',
        result,
        timestamp: Date.now()
      };

      res.status(HTTP_STATUS.OK).json(response);
    } catch (error: any) {
      const response: ApiResponse<null> = {
        httpCode: error.status || HTTP_STATUS.INTERNAL_SERVER_ERROR,
        message: error.message || ERROR_MESSAGES.INTERNAL_ERROR,
        result: null,
        timestamp: Date.now()
      };

      res.status(error.status || HTTP_STATUS.INTERNAL_SERVER_ERROR).json(response);
    }
  };

  // 获取任务详情
  getTaskById = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const result = await this.taskService.getTaskById(id);

      const response: ApiResponse<any> = {
        httpCode: HTTP_STATUS.OK,
        message: '获取任务详情成功',
        result,
        timestamp: Date.now()
      };

      res.status(HTTP_STATUS.OK).json(response);
    } catch (error: any) {
      const response: ApiResponse<null> = {
        httpCode: error.status || HTTP_STATUS.INTERNAL_SERVER_ERROR,
        message: error.message || ERROR_MESSAGES.TASK_NOT_FOUND,
        result: null,
        timestamp: Date.now()
      };

      res.status(error.status || HTTP_STATUS.INTERNAL_SERVER_ERROR).json(response);
    }
  };

  // 创建任务
  createTask = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user.id;
      const taskData = req.body;
      const result = await this.taskService.createTask(userId, taskData);

      const response: ApiResponse<any> = {
        httpCode: HTTP_STATUS.CREATED,
        message: SUCCESS_MESSAGES.TASK_CREATED,
        result,
        timestamp: Date.now()
      };

      res.status(HTTP_STATUS.CREATED).json(response);
    } catch (error: any) {
      const response: ApiResponse<null> = {
        httpCode: error.status || HTTP_STATUS.INTERNAL_SERVER_ERROR,
        message: error.message || ERROR_MESSAGES.INTERNAL_ERROR,
        result: null,
        timestamp: Date.now()
      };

      res.status(error.status || HTTP_STATUS.INTERNAL_SERVER_ERROR).json(response);
    }
  };

  // 更新任务
  updateTask = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user.id;
      const updateData = req.body;
      const result = await this.taskService.updateTask(id, userId, updateData);

      const response: ApiResponse<any> = {
        httpCode: HTTP_STATUS.OK,
        message: SUCCESS_MESSAGES.TASK_UPDATED,
        result,
        timestamp: Date.now()
      };

      res.status(HTTP_STATUS.OK).json(response);
    } catch (error: any) {
      const response: ApiResponse<null> = {
        httpCode: error.status || HTTP_STATUS.INTERNAL_SERVER_ERROR,
        message: error.message || ERROR_MESSAGES.INTERNAL_ERROR,
        result: null,
        timestamp: Date.now()
      };

      res.status(error.status || HTTP_STATUS.INTERNAL_SERVER_ERROR).json(response);
    }
  };

  // 删除任务
  deleteTask = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user.id;
      await this.taskService.deleteTask(id, userId);

      const response: ApiResponse<null> = {
        httpCode: HTTP_STATUS.OK,
        message: SUCCESS_MESSAGES.TASK_DELETED,
        result: null,
        timestamp: Date.now()
      };

      res.status(HTTP_STATUS.OK).json(response);
    } catch (error: any) {
      const response: ApiResponse<null> = {
        httpCode: error.status || HTTP_STATUS.INTERNAL_SERVER_ERROR,
        message: error.message || ERROR_MESSAGES.INTERNAL_ERROR,
        result: null,
        timestamp: Date.now()
      };

      res.status(error.status || HTTP_STATUS.INTERNAL_SERVER_ERROR).json(response);
    }
  };

  // 发布任务
  publishTask = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user.id;
      const result = await this.taskService.publishTask(id, userId);

      const response: ApiResponse<any> = {
        httpCode: HTTP_STATUS.OK,
        message: '任务发布成功',
        result,
        timestamp: Date.now()
      };

      res.status(HTTP_STATUS.OK).json(response);
    } catch (error: any) {
      const response: ApiResponse<null> = {
        httpCode: error.status || HTTP_STATUS.INTERNAL_SERVER_ERROR,
        message: error.message || ERROR_MESSAGES.INTERNAL_ERROR,
        result: null,
        timestamp: Date.now()
      };

      res.status(error.status || HTTP_STATUS.INTERNAL_SERVER_ERROR).json(response);
    }
  };

  // 通过课程代码获取任务
  getTaskByCourseCode = async (req: Request, res: Response): Promise<void> => {
    try {
      const { courseCode } = req.params;
      const result = await this.taskService.getTaskByCourseCode(courseCode);

      const response: ApiResponse<any> = {
        httpCode: HTTP_STATUS.OK,
        message: '获取任务成功',
        result,
        timestamp: Date.now()
      };

      res.status(HTTP_STATUS.OK).json(response);
    } catch (error: any) {
      const response: ApiResponse<null> = {
        httpCode: error.status || HTTP_STATUS.NOT_FOUND,
        message: error.message || '课程代码不存在',
        result: null,
        timestamp: Date.now()
      };

      res.status(error.status || HTTP_STATUS.NOT_FOUND).json(response);
    }
  };

  // 通过课程代码开始练习
  startPracticeByCourseCode = async (req: Request, res: Response): Promise<void> => {
    try {
      const { courseCode } = req.body;
      const userId = (req as any).user?.id || 0; // 支持游客模式

      if (!courseCode) {
        const response: ApiResponse<null> = {
          httpCode: HTTP_STATUS.BAD_REQUEST,
          message: '请输入课程代码',
          result: null,
          timestamp: Date.now()
        };
        res.status(HTTP_STATUS.BAD_REQUEST).json(response);
        return;
      }

      const result = await this.taskService.startPracticeByCourseCode(courseCode, userId);

      const response: ApiResponse<any> = {
        httpCode: HTTP_STATUS.OK,
        message: '加入练习成功',
        result,
        timestamp: Date.now()
      };

      res.status(HTTP_STATUS.OK).json(response);
    } catch (error: any) {
      const response: ApiResponse<null> = {
        httpCode: error.status || HTTP_STATUS.INTERNAL_SERVER_ERROR,
        message: error.message || ERROR_MESSAGES.INTERNAL_ERROR,
        result: null,
        timestamp: Date.now()
      };

      res.status(error.status || HTTP_STATUS.INTERNAL_SERVER_ERROR).json(response);
    }
  };
}