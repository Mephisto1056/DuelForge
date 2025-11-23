import dotenv from 'dotenv';
import path from 'path';

// 加载环境变量
dotenv.config();

// 环境变量配置接口
interface EnvConfig {
  // 服务器配置
  NODE_ENV: string;
  PORT: number;
  HOST: string;

  // 数据库配置
  DATABASE_URL: string;

  // Redis配置
  REDIS_URL: string;

  // JWT配置
  JWT_SECRET: string;
  JWT_EXPIRES_IN: string;

  // 文件上传配置
  UPLOAD_MAX_SIZE: number;
  UPLOAD_ALLOWED_TYPES: string[];

  // 外部API配置
  COZE_API_URL?: string;
  COZE_BOT_ID?: string;
  COZE_API_TOKEN?: string;
  COZE_EVAL_BOT_ID?: string;
  COZE_SPACE_ID?: string;

  // 日志配置
  LOG_LEVEL: string;
  LOG_FILE: string;

  // CORS配置
  CORS_ORIGIN: string;
}

// 默认配置
const defaultConfig: EnvConfig = {
  NODE_ENV: 'development',
  PORT: 3000,
  HOST: '0.0.0.0',
  DATABASE_URL: 'postgresql://duelforge:password@localhost:5432/duelforge',
  REDIS_URL: 'redis://localhost:6379',
  JWT_SECRET: 'your-super-secret-jwt-key-change-this-in-production',
  JWT_EXPIRES_IN: '7d',
  UPLOAD_MAX_SIZE: 10485760, // 10MB
  UPLOAD_ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'],
  LOG_LEVEL: 'info',
  LOG_FILE: 'logs/app.log',
  CORS_ORIGIN: 'http://localhost:8086'
};

// 获取环境变量值
const getEnvValue = (key: string, defaultValue?: any): any => {
  const value = process.env[key];
  
  if (value === undefined) {
    if (defaultValue !== undefined) {
      return defaultValue;
    }
    throw new Error(`环境变量 ${key} 未设置`);
  }
  
  return value;
};

// 解析数组类型的环境变量
const parseArrayEnv = (value: string): string[] => {
  return value.split(',').map(item => item.trim());
};

// 创建配置对象
const createConfig = (): EnvConfig => {
  try {
    return {
      NODE_ENV: getEnvValue('NODE_ENV', defaultConfig.NODE_ENV),
      PORT: parseInt(getEnvValue('PORT', defaultConfig.PORT.toString())),
      HOST: getEnvValue('HOST', defaultConfig.HOST),
      DATABASE_URL: getEnvValue('DATABASE_URL', defaultConfig.DATABASE_URL),
      REDIS_URL: getEnvValue('REDIS_URL', defaultConfig.REDIS_URL),
      JWT_SECRET: getEnvValue('JWT_SECRET', defaultConfig.JWT_SECRET),
      JWT_EXPIRES_IN: getEnvValue('JWT_EXPIRES_IN', defaultConfig.JWT_EXPIRES_IN),
      UPLOAD_MAX_SIZE: parseInt(getEnvValue('UPLOAD_MAX_SIZE', defaultConfig.UPLOAD_MAX_SIZE.toString())),
      UPLOAD_ALLOWED_TYPES: parseArrayEnv(getEnvValue('UPLOAD_ALLOWED_TYPES', defaultConfig.UPLOAD_ALLOWED_TYPES.join(','))),
      COZE_API_URL: process.env.COZE_API_URL,
      COZE_BOT_ID: process.env.COZE_BOT_ID,
      COZE_API_TOKEN: process.env.COZE_API_TOKEN,
      COZE_EVAL_BOT_ID: process.env.COZE_EVAL_BOT_ID,
      COZE_SPACE_ID: process.env.COZE_SPACE_ID,
      LOG_LEVEL: getEnvValue('LOG_LEVEL', defaultConfig.LOG_LEVEL),
      LOG_FILE: getEnvValue('LOG_FILE', defaultConfig.LOG_FILE),
      CORS_ORIGIN: getEnvValue('CORS_ORIGIN', defaultConfig.CORS_ORIGIN)
    };
  } catch (error) {
    console.error('环境变量配置错误:', error);
    process.exit(1);
  }
};

// 验证必需的环境变量
const validateConfig = (config: EnvConfig): void => {
  const requiredFields = ['DATABASE_URL', 'JWT_SECRET'];
  
  for (const field of requiredFields) {
    if (!config[field as keyof EnvConfig]) {
      throw new Error(`必需的环境变量 ${field} 未设置`);
    }
  }

  // 验证端口号
  if (config.PORT < 1 || config.PORT > 65535) {
    throw new Error('端口号必须在 1-65535 之间');
  }

  // 验证文件大小限制
  if (config.UPLOAD_MAX_SIZE < 0) {
    throw new Error('文件大小限制不能为负数');
  }

  // 在生产环境中验证JWT密钥强度
  if (config.NODE_ENV === 'production' && config.JWT_SECRET.length < 32) {
    throw new Error('生产环境中JWT密钥长度至少为32个字符');
  }
};

// 创建并验证配置
const config = createConfig();
validateConfig(config);

// 打印配置信息（隐藏敏感信息）
const printConfig = () => {
  const safeToPrint = { ...config };
  safeToPrint.JWT_SECRET = '***';
  safeToPrint.DATABASE_URL = safeToPrint.DATABASE_URL.replace(/:[^:@]*@/, ':***@');
  
  if (safeToPrint.COZE_API_TOKEN) {
    safeToPrint.COZE_API_TOKEN = '***';
  }
  
};

// 在开发环境中打印配置
if (config.NODE_ENV === 'development') {
  printConfig();
}

export default config;
export { EnvConfig };