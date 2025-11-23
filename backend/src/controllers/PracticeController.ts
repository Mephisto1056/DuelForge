import { ApiResponse } from '@shared/types/api';
import { Request, Response } from 'express';
import { PracticeService } from '../services/PracticeService';
import { ERROR_MESSAGES, HTTP_STATUS, SUCCESS_MESSAGES } from '../utils/constants';

export class PracticeController {
  private practiceService: PracticeService;

  constructor() {
    this.practiceService = new PracticeService();
  }

  // 开始练习
  startPractice = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user.id;
      const { taskId } = req.body;
      const result = await this.practiceService.startPractice(userId, taskId);

      const response: ApiResponse<any> = {
        httpCode: HTTP_STATUS.CREATED,
        message: SUCCESS_MESSAGES.PRACTICE_STARTED,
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

  // 获取练习列表
  getPractices = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user.id;
      const { page, limit, status, taskId } = req.query;
      const result = await this.practiceService.getPractices(userId, {
        page: page ? parseInt(page as string) : undefined,
        limit: limit ? parseInt(limit as string) : undefined,
        status: status as string,
        taskId: taskId as string
      });

      const response: ApiResponse<any> = {
        httpCode: HTTP_STATUS.OK,
        message: '获取练习列表成功',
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

  // 获取练习详情
  getPracticeById = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user.id;
      const result = await this.practiceService.getPracticeById(id, userId);

      const response: ApiResponse<any> = {
        httpCode: HTTP_STATUS.OK,
        message: '获取练习详情成功',
        result,
        timestamp: Date.now()
      };

      res.status(HTTP_STATUS.OK).json(response);
    } catch (error: any) {
      const response: ApiResponse<null> = {
        httpCode: error.status || HTTP_STATUS.INTERNAL_SERVER_ERROR,
        message: error.message || ERROR_MESSAGES.PRACTICE_NOT_FOUND,
        result: null,
        timestamp: Date.now()
      };

      res.status(error.status || HTTP_STATUS.INTERNAL_SERVER_ERROR).json(response);
    }
  };

  // 发送消息
  sendMessage = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user.id;
      const { content, type } = req.body;
      const result = await this.practiceService.sendMessage(id, userId, content, type);

      const response: ApiResponse<any> = {
        httpCode: HTTP_STATUS.OK,
        message: SUCCESS_MESSAGES.MESSAGE_SENT,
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

  // 结束练习
  endPractice = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const userId = (req as any).user.id;
      const result = await this.practiceService.endPractice(id, userId);

      const response: ApiResponse<any> = {
        httpCode: HTTP_STATUS.OK,
        message: SUCCESS_MESSAGES.PRACTICE_ENDED,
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

  // 讲师审核练习
  reviewPractice = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const mentorId = (req as any).user.id; // 假设用户已经是讲师身份
      const { score, feedback } = req.body;

      // 简单的权限检查：确保只有讲师或管理员可以调用（通常在Auth中间件处理）
      const userRole = (req as any).user.role;
      if (userRole !== 'MENTOR' && userRole !== 'ADMIN') {
        throw {
          status: HTTP_STATUS.FORBIDDEN,
          message: ERROR_MESSAGES.FORBIDDEN
        };
      }

      const result = await this.practiceService.reviewPractice(id, mentorId, score, feedback);

      const response: ApiResponse<any> = {
        httpCode: HTTP_STATUS.OK,
        message: '评分已提交',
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