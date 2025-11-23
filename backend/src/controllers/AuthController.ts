import { ApiResponse } from '@shared/types/api';
import { Request, Response } from 'express';
import { AuthService } from '../services/AuthService';
import { ERROR_MESSAGES, HTTP_STATUS, SUCCESS_MESSAGES } from '../utils/constants';

export class AuthController {
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();
  }

  // 用户注册
  register = async (req: Request, res: Response): Promise<void> => {
    try {
      const { username, email, password, role } = req.body;
      const result = await this.authService.register({ username, email, password, role });

      const response: ApiResponse<any> = {
        httpCode: HTTP_STATUS.CREATED,
        message: SUCCESS_MESSAGES.REGISTER_SUCCESS,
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

  // 用户登录
  login = async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, password } = req.body;
      const result = await this.authService.login({ email, password });

      const response: ApiResponse<any> = {
        httpCode: HTTP_STATUS.OK,
        message: SUCCESS_MESSAGES.LOGIN_SUCCESS,
        result,
        timestamp: Date.now()
      };

      res.status(HTTP_STATUS.OK).json(response);
    } catch (error: any) {
      const response: ApiResponse<null> = {
        httpCode: error.status || HTTP_STATUS.INTERNAL_SERVER_ERROR,
        message: error.message || ERROR_MESSAGES.INVALID_CREDENTIALS,
        result: null,
        timestamp: Date.now()
      };

      res.status(error.status || HTTP_STATUS.INTERNAL_SERVER_ERROR).json(response);
    }
  };

  // 用户登出
  logout = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user.id;
      await this.authService.logout(userId);

      const response: ApiResponse<null> = {
        httpCode: HTTP_STATUS.OK,
        message: SUCCESS_MESSAGES.LOGOUT_SUCCESS,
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

  // 刷新token
  refreshToken = async (req: Request, res: Response): Promise<void> => {
    try {
      const { refreshToken } = req.body;
      const result = await this.authService.refreshToken(refreshToken);

      const response: ApiResponse<any> = {
        httpCode: HTTP_STATUS.OK,
        message: 'Token刷新成功',
        result,
        timestamp: Date.now()
      };

      res.status(HTTP_STATUS.OK).json(response);
    } catch (error: any) {
      const response: ApiResponse<null> = {
        httpCode: error.status || HTTP_STATUS.UNAUTHORIZED,
        message: error.message || ERROR_MESSAGES.UNAUTHORIZED,
        result: null,
        timestamp: Date.now()
      };

      res.status(error.status || HTTP_STATUS.UNAUTHORIZED).json(response);
    }
  };

  // 获取当前用户信息
  getProfile = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user.id;
      const result = await this.authService.getProfile(userId);

      const response: ApiResponse<any> = {
        httpCode: HTTP_STATUS.OK,
        message: '获取用户信息成功',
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

  // 更新用户信息
  updateProfile = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user.id;
      const updateData = req.body;
      const result = await this.authService.updateProfile(userId, updateData);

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
}