import { ApiResponse } from '@shared/types/api';
import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { ERROR_MESSAGES, HTTP_STATUS } from '../utils/constants';

interface AuthRequest extends Request {
  user?: {
    id: number;
    email: string;
    role: string;
  };
}

export const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction): void => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      const response: ApiResponse<null> = {
        httpCode: HTTP_STATUS.UNAUTHORIZED,
        message: ERROR_MESSAGES.UNAUTHORIZED,
        result: null,
        timestamp: Date.now()
      };
      res.status(HTTP_STATUS.UNAUTHORIZED).json(response);
      return;
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    if (!token) {
      const response: ApiResponse<null> = {
        httpCode: HTTP_STATUS.UNAUTHORIZED,
        message: ERROR_MESSAGES.UNAUTHORIZED,
        result: null,
        timestamp: Date.now()
      };
      res.status(HTTP_STATUS.UNAUTHORIZED).json(response);
      return;
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
      req.user = {
        id: decoded.userId,
        email: decoded.email,
        role: decoded.role
      };
      next();
    } catch (jwtError) {
      const response: ApiResponse<null> = {
        httpCode: HTTP_STATUS.UNAUTHORIZED,
        message: ERROR_MESSAGES.UNAUTHORIZED,
        result: null,
        timestamp: Date.now()
      };
      res.status(HTTP_STATUS.UNAUTHORIZED).json(response);
      return;
    }
  } catch (error) {
    const response: ApiResponse<null> = {
      httpCode: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      message: ERROR_MESSAGES.INTERNAL_ERROR,
      result: null,
      timestamp: Date.now()
    };
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(response);
  }
};

// 角色权限中间件
export const requireRole = (roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      const response: ApiResponse<null> = {
        httpCode: HTTP_STATUS.UNAUTHORIZED,
        message: ERROR_MESSAGES.UNAUTHORIZED,
        result: null,
        timestamp: Date.now()
      };
      res.status(HTTP_STATUS.UNAUTHORIZED).json(response);
      return;
    }

    if (!roles.includes(req.user.role)) {
      const response: ApiResponse<null> = {
        httpCode: HTTP_STATUS.FORBIDDEN,
        message: ERROR_MESSAGES.FORBIDDEN,
        result: null,
        timestamp: Date.now()
      };
      res.status(HTTP_STATUS.FORBIDDEN).json(response);
      return;
    }

    next();
  };
};