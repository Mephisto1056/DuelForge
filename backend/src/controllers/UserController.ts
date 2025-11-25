import { ApiResponse } from '@shared/types/api';
import { Request, Response } from 'express';
import { UserService } from '../services/UserService';
import { ERROR_MESSAGES, HTTP_STATUS } from '../utils/constants';

export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  // 获取用户列表
  getUsers = async (req: Request, res: Response): Promise<void> => {
    try {
      const { page, limit, role, keyword } = req.query;
      const result = await this.userService.getUsers({
        page: page ? parseInt(page as string) : undefined,
        limit: limit ? parseInt(limit as string) : undefined,
        role: role as string,
        keyword: keyword as string
      });

      const response: ApiResponse<any> = {
        httpCode: HTTP_STATUS.OK,
        message: '获取用户列表成功',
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

  // 获取用户详情
  getUserById = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const result = await this.userService.getUserById(parseInt(id));

      const response: ApiResponse<any> = {
        httpCode: HTTP_STATUS.OK,
        message: '获取用户详情成功',
        result,
        timestamp: Date.now()
      };

      res.status(HTTP_STATUS.OK).json(response);
    } catch (error: any) {
      const response: ApiResponse<null> = {
        httpCode: error.status || HTTP_STATUS.INTERNAL_SERVER_ERROR,
        message: error.message || ERROR_MESSAGES.NOT_FOUND,
        result: null,
        timestamp: Date.now()
      };

      res.status(error.status || HTTP_STATUS.INTERNAL_SERVER_ERROR).json(response);
    }
  };
  // 获取用户仪表盘统计数据
  getUserDashboardStats = async (req: Request, res: Response): Promise<void> => {
    try {
      // 从认证中间件获取的用户ID
      const userId = (req as any).user.id;
      const result = await this.userService.getUserDashboardStats(userId);

      const response: ApiResponse<any> = {
        httpCode: HTTP_STATUS.OK,
        message: '获取仪表盘数据成功',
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

  // 申请讲师权限
  applyMentor = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user.id;
      const { reason } = req.body;
      
      await this.userService.applyMentor(userId, reason);

      const response: ApiResponse<null> = {
        httpCode: HTTP_STATUS.OK,
        message: '申请已提交，您已升级为讲师',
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

  // 更新用户信息
  updateUser = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const currentUserId = (req as any).user.id;
      const updateData = req.body;

      // 检查权限：只能更新自己的信息或管理员权限
      if (parseInt(id) !== currentUserId && (req as any).user.role !== 'admin') {
        const response: ApiResponse<null> = {
          httpCode: HTTP_STATUS.FORBIDDEN,
          message: ERROR_MESSAGES.FORBIDDEN,
          result: null,
          timestamp: Date.now()
        };
        res.status(HTTP_STATUS.FORBIDDEN).json(response);
        return;
      }

      const result = await this.userService.updateUser(parseInt(id), updateData);

      const response: ApiResponse<any> = {
        httpCode: HTTP_STATUS.OK,
        message: '用户信息更新成功',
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

  // 删除用户
  deleteUser = async (req: Request, res: Response): Promise<void> => {
    try {
      const { id } = req.params;
      const currentUserId = (req as any).user.id;

      // 检查权限：只有管理员可以删除用户，且不能删除自己
      if ((req as any).user.role !== 'admin') {
        const response: ApiResponse<null> = {
          httpCode: HTTP_STATUS.FORBIDDEN,
          message: ERROR_MESSAGES.FORBIDDEN,
          result: null,
          timestamp: Date.now()
        };
        res.status(HTTP_STATUS.FORBIDDEN).json(response);
        return;
      }

      if (parseInt(id) === currentUserId) {
        const response: ApiResponse<null> = {
          httpCode: HTTP_STATUS.BAD_REQUEST,
          message: '不能删除自己的账户',
          result: null,
          timestamp: Date.now()
        };
        res.status(HTTP_STATUS.BAD_REQUEST).json(response);
        return;
      }

      await this.userService.deleteUser(parseInt(id));

      const response: ApiResponse<null> = {
        httpCode: HTTP_STATUS.OK,
        message: '用户删除成功',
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
}