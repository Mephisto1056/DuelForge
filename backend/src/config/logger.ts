import winston from 'winston';
import path from 'path';

// 日志级别
const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

// 日志颜色
const colors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  http: 'magenta',
  debug: 'white',
};

// 添加颜色
winston.addColors(colors);

// 日志格式
const format = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss:ms' }),
  winston.format.colorize({ all: true }),
  winston.format.printf(
    (info) => `${info.timestamp} ${info.level}: ${info.message}`,
  ),
);

// 文件日志格式（不包含颜色）
const fileFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss:ms' }),
  winston.format.printf(
    (info) => `${info.timestamp} ${info.level}: ${info.message}`,
  ),
);

// 传输器配置
const transports = [
  // 控制台输出
  new winston.transports.Console({
    format: format,
  }),
  // 错误日志文件
  new winston.transports.File({
    filename: path.join(process.cwd(), 'logs', 'error.log'),
    level: 'error',
    format: fileFormat,
  }),
  // 所有日志文件
  new winston.transports.File({
    filename: path.join(process.cwd(), 'logs', 'all.log'),
    format: fileFormat,
  }),
];

// 创建logger实例
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  levels,
  format,
  transports,
  exitOnError: false,
});

// 请求日志中间件
export const requestLogger = (req: any, res: any, next: any) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    const message = `${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`;
    
    if (res.statusCode >= 400) {
      logger.error(message);
    } else {
      logger.http(message);
    }
  });
  
  next();
};

// 错误日志函数
export const logError = (error: Error, context?: string) => {
  const message = context 
    ? `[${context}] ${error.message}\n${error.stack}`
    : `${error.message}\n${error.stack}`;
  
  logger.error(message);
};

// 信息日志函数
export const logInfo = (message: string, context?: string) => {
  const logMessage = context ? `[${context}] ${message}` : message;
  logger.info(logMessage);
};

// 警告日志函数
export const logWarn = (message: string, context?: string) => {
  const logMessage = context ? `[${context}] ${message}` : message;
  logger.warn(logMessage);
};

// 调试日志函数
export const logDebug = (message: string, context?: string) => {
  const logMessage = context ? `[${context}] ${message}` : message;
  logger.debug(logMessage);
};

// 创建日志目录
import fs from 'fs';
const logsDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

export default logger;