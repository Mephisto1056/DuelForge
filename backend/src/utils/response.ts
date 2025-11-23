import { HTTP_STATUS } from '@shared/constants';
import { ApiResponse } from '@shared/types/api';
import { Response } from 'express';

/**
 * 统一的响应处理工具类
 */
export class ResponseHelper {
    /**
     * 发送成功响应
     */
    static success<T>(res: Response, data: T, message: string = '操作成功', httpCode: number = HTTP_STATUS.OK): void {
        const response: ApiResponse<T> = {
            httpCode,
            message,
            result: data,
            timestamp: Date.now()
        };
        res.status(httpCode).json(response);
    }

    /**
     * 发送创建成功响应
     */
    static created<T>(res: Response, data: T, message: string = '创建成功'): void {
        this.success(res, data, message, HTTP_STATUS.CREATED);
    }

    /**
     * 发送错误响应
     */
    static error(res: Response, error: any, defaultMessage: string = '操作失败'): void {
        const httpCode = error.status || error.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
        const message = error.message || defaultMessage;

        const response: ApiResponse<null> = {
            httpCode,
            message,
            result: null,
            timestamp: Date.now()
        };

        res.status(httpCode).json(response);
    }

    /**
     * 发送未授权响应
     */
    static unauthorized(res: Response, message: string = '未授权访问'): void {
        const response: ApiResponse<null> = {
            httpCode: HTTP_STATUS.UNAUTHORIZED,
            message,
            result: null,
            timestamp: Date.now()
        };
        res.status(HTTP_STATUS.UNAUTHORIZED).json(response);
    }

    /**
     * 发送禁止访问响应
     */
    static forbidden(res: Response, message: string = '权限不足'): void {
        const response: ApiResponse<null> = {
            httpCode: HTTP_STATUS.FORBIDDEN,
            message,
            result: null,
            timestamp: Date.now()
        };
        res.status(HTTP_STATUS.FORBIDDEN).json(response);
    }

    /**
     * 发送资源不存在响应
     */
    static notFound(res: Response, message: string = '资源不存在'): void {
        const response: ApiResponse<null> = {
            httpCode: HTTP_STATUS.NOT_FOUND,
            message,
            result: null,
            timestamp: Date.now()
        };
        res.status(HTTP_STATUS.NOT_FOUND).json(response);
    }

    /**
     * 发送参数错误响应
     */
    static badRequest(res: Response, message: string = '参数错误'): void {
        const response: ApiResponse<null> = {
            httpCode: HTTP_STATUS.BAD_REQUEST,
            message,
            result: null,
            timestamp: Date.now()
        };
        res.status(HTTP_STATUS.BAD_REQUEST).json(response);
    }
}

/**
 * 异步控制器包装器，自动处理错误
 */
export const asyncHandler = (fn: Function) => {
    return (req: any, res: Response, next: any) => {
        Promise.resolve(fn(req, res, next)).catch((error) => {
            ResponseHelper.error(res, error);
        });
    };
};

export default ResponseHelper;