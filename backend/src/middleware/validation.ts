import { ApiResponse } from '@shared/types/api';
import { NextFunction, Request, Response } from 'express';
import { HTTP_STATUS } from '../utils/constants';

// 验证函数类型 - 支持嵌套对象
type ValidationRule = {
  required?: boolean;
  type?: 'string' | 'number' | 'email' | 'array' | 'object';
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  properties?: ValidationSchema;
};

type ValidationSchema = {
  [key: string]: ValidationRule;
};

// 验证单个字段的函数
const validateField = (field: string, value: any, rules: ValidationRule, errors: string[]): void => {
  // 检查必填字段
  if (rules.required && (value === undefined || value === null || value === '')) {
    errors.push(`${field} 是必填字段`);
    return;
  }

  // 如果字段不存在且不是必填，跳过验证
  if (value === undefined || value === null) {
    return;
  }

  // 类型验证
  if (rules.type) {
    switch (rules.type) {
      case 'string':
        if (typeof value !== 'string') {
          errors.push(`${field} 必须是字符串类型`);
        }
        break;
      case 'number':
        if (typeof value !== 'number') {
          errors.push(`${field} 必须是数字类型`);
        }
        break;
      case 'email':
        if (typeof value !== 'string' || !isValidEmail(value)) {
          errors.push(`${field} 必须是有效的邮箱地址`);
        }
        break;
      case 'array':
        if (!Array.isArray(value)) {
          errors.push(`${field} 必须是数组类型`);
        }
        break;
      case 'object':
        if (typeof value !== 'object' || Array.isArray(value)) {
          errors.push(`${field} 必须是对象类型`);
        } else if (rules.properties) {
          // 递归验证嵌套对象
          validateObject(value, rules.properties, errors, field);
        }
        break;
    }
  }

  // 长度验证
  if (typeof value === 'string') {
    if (rules.minLength && value.length < rules.minLength) {
      errors.push(`${field} 长度不能少于 ${rules.minLength} 个字符`);
    }
    if (rules.maxLength && value.length > rules.maxLength) {
      errors.push(`${field} 长度不能超过 ${rules.maxLength} 个字符`);
    }
  }

  // 正则表达式验证
  if (rules.pattern && typeof value === 'string' && !rules.pattern.test(value)) {
    errors.push(`${field} 格式不正确`);
  }
};

// 验证对象的函数
const validateObject = (data: any, schema: ValidationSchema, errors: string[], prefix: string = ''): void => {
  for (const [field, rules] of Object.entries(schema)) {
    const fieldPath = prefix ? `${prefix}.${field}` : field;
    const value = data[field];
    validateField(fieldPath, value, rules, errors);
  }
};

// 验证请求中间件
export const validateRequest = (schema: ValidationSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const errors: string[] = [];
    const data = req.body;

    validateObject(data, schema, errors);

    if (errors.length > 0) {
      const response: ApiResponse<null> = {
        httpCode: HTTP_STATUS.BAD_REQUEST,
        message: `数据验证失败: ${errors.join(', ')}`,
        result: null,
        timestamp: Date.now()
      };
      res.status(HTTP_STATUS.BAD_REQUEST).json(response);
      return;
    }

    next();
  };
};

// 邮箱验证函数
function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}