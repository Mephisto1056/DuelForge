import { ApiResponse } from '@shared/types/api';
import { NextFunction, Request, Response } from 'express';
import { logError } from '../config/logger';
import { ERROR_MESSAGES, HTTP_STATUS } from '../utils/constants';

// 自定义错误类
export class AppError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  constructor(message: string, statusCode: number = HTTP_STATUS.INTERNAL_SERVER_ERROR) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

// 验证错误类
export class ValidationError extends AppError {
  constructor(message: string = ERROR_MESSAGES.VALIDATION_ERROR) {
    super(message, HTTP_STATUS.BAD_REQUEST);
  }
}

// 认证错误类
export class AuthenticationError extends AppError {
  constructor(message: string = ERROR_MESSAGES.UNAUTHORIZED) {
    super(message, HTTP_STATUS.UNAUTHORIZED);
  }
}

// 授权错误类
export class AuthorizationError extends AppError {
  constructor(message: string = ERROR_MESSAGES.FORBIDDEN) {
    super(message, HTTP_STATUS.FORBIDDEN);
  }
}

// 资源未找到错误类
export class NotFoundError extends AppError {
  constructor(message: string = ERROR_MESSAGES.NOT_FOUND) {
    super(message, HTTP_STATUS.NOT_FOUND);
  }
}

// 冲突错误类
export class ConflictError extends AppError {
  constructor(message: string = '资源冲突') {
    super(message, HTTP_STATUS.CONFLICT);
  }
}

// 处理Prisma错误
const handlePrismaError = (error: any): AppError => {
  switch (error.code) {
    case 'P2002':
      return new ConflictError('数据已存在，违反唯一约束');
    case 'P2025':
      return new NotFoundError('记录未找到');
    case 'P2003':
      return new ValidationError('外键约束失败');
    case 'P2014':
      return new ValidationError('数据关系冲突');
    default:
      return new AppError('数据库操作失败', HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }
};

// 处理JWT错误
const handleJWTError = (error: any): AppError => {
  if (error.name === 'JsonWebTokenError') {
    return new AuthenticationError('无效的token');
  }
  if (error.name === 'TokenExpiredError') {
    return new AuthenticationError('token已过期');
  }
  return new AuthenticationError('token验证失败');
};

// 处理验证错误
const handleValidationError = (error: any): AppError => {
  const message = error.details?.map((detail: any) => detail.message).join(', ') || ERROR_MESSAGES.VALIDATION_ERROR;
  return new ValidationError(message);
};

// 开发环境错误响应
const sendErrorDev = (err: AppError, res: Response): void => {
  const response: ApiResponse<any> = {
    httpCode: err.statusCode,
    message: err.message,
    result: {
      error: err.message,
      stack: err.stack,
      details: err
    },
    timestamp: Date.now()
  };

  res.status(err.statusCode).json(response);
};

// 生产环境错误响应
const sendErrorProd = (err: AppError, res: Response): void => {
  // 只发送操作性错误给客户端
  if (err.isOperational) {
    const response: ApiResponse<null> = {
      httpCode: err.statusCode,
      message: err.message,
      result: null,
      timestamp: Date.now()
    };

    res.status(err.statusCode).json(response);
  } else {
    // 编程错误：不泄露错误详情
    logError(err, 'UNHANDLED_ERROR');

    const response: ApiResponse<null> = {
      httpCode: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      message: ERROR_MESSAGES.INTERNAL_ERROR,
      result: null,
      timestamp: Date.now()
    };

    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(response);
  }
};

// 全局错误处理中间件
export const globalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  let error = { ...err };
  error.message = err.message;

  // 记录错误
  logError(err, `${req.method} ${req.originalUrl}`);

  // 处理特定类型的错误
  if (err.name === 'PrismaClientKnownRequestError') {
    error = handlePrismaError(err);
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    error = handleJWTError(err);
  } else if (err.name === 'ValidationError') {
    error = handleValidationError(err);
  } else if (err.name === 'CastError') {
    error = new ValidationError('无效的数据格式');
  } else if (err.code === 11000) {
    error = new ConflictError('数据重复');
  } else if (!(err instanceof AppError)) {
    // 未知错误转换为AppError
    error = new AppError(err.message || ERROR_MESSAGES.INTERNAL_ERROR, err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR);
  }

  // 根据环境发送错误响应
  if (process.env.NODE_ENV === 'development') {
    sendErrorDev(error, res);
  } else {
    sendErrorProd(error, res);
  }
};

// 处理未捕获的异步错误
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// 404处理中间件
export const notFoundHandler = (req: Request, res: Response, next: NextFunction): void => {
  const error = new NotFoundError(`路由 ${req.originalUrl} 未找到`);
  next(error);
};

// 未处理的Promise拒绝
process.on('unhandledRejection', (reason: any, promise: Promise<any>) => {
  console.error('未处理的Promise拒绝:', reason);
  logError(new Error(`未处理的Promise拒绝: ${reason}`), 'UNHANDLED_REJECTION');

  // 优雅关闭服务器
  process.exit(1);
});

// 未捕获的异常
process.on('uncaughtException', (error: Error) => {
  console.error('未捕获的异常:', error);
  logError(error, 'UNCAUGHT_EXCEPTION');

  // 优雅关闭服务器
  process.exit(1);
});

// 导出已在上面定义