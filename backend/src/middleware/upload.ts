import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { Request, Response, NextFunction } from 'express';
import { AppError } from './errorHandler';
import { HTTP_STATUS, ERROR_MESSAGES } from '../utils/constants';

// 确保上传目录存在
const ensureUploadDir = (dir: string) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

// 文件存储配置
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(process.cwd(), 'uploads');
    ensureUploadDir(uploadDir);
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // 生成唯一文件名
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    cb(null, `${name}-${uniqueSuffix}${ext}`);
  }
});

// 文件过滤器
const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  // 允许的文件类型
  const allowedTypes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'application/pdf',
    'text/plain',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new AppError(ERROR_MESSAGES.INVALID_FILE_TYPE, HTTP_STATUS.BAD_REQUEST));
  }
};

// Multer配置
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: parseInt(process.env.UPLOAD_MAX_SIZE || '10485760'), // 10MB
    files: 5 // 最多5个文件
  }
});

// 单文件上传中间件
export const uploadSingle = (fieldName: string = 'file') => {
  return (req: Request, res: Response, next: NextFunction) => {
    const uploadMiddleware = upload.single(fieldName);
    
    uploadMiddleware(req, res, (err: any) => {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return next(new AppError(ERROR_MESSAGES.FILE_TOO_LARGE, HTTP_STATUS.BAD_REQUEST));
        }
        if (err.code === 'LIMIT_FILE_COUNT') {
          return next(new AppError('文件数量超出限制', HTTP_STATUS.BAD_REQUEST));
        }
        if (err.code === 'LIMIT_UNEXPECTED_FILE') {
          return next(new AppError('意外的文件字段', HTTP_STATUS.BAD_REQUEST));
        }
        return next(new AppError('文件上传失败', HTTP_STATUS.BAD_REQUEST));
      }
      
      if (err) {
        return next(err);
      }
      
      next();
    });
  };
};

// 多文件上传中间件
export const uploadMultiple = (fieldName: string = 'files', maxCount: number = 5) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const uploadMiddleware = upload.array(fieldName, maxCount);
    
    uploadMiddleware(req, res, (err: any) => {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return next(new AppError(ERROR_MESSAGES.FILE_TOO_LARGE, HTTP_STATUS.BAD_REQUEST));
        }
        if (err.code === 'LIMIT_FILE_COUNT') {
          return next(new AppError('文件数量超出限制', HTTP_STATUS.BAD_REQUEST));
        }
        return next(new AppError('文件上传失败', HTTP_STATUS.BAD_REQUEST));
      }
      
      if (err) {
        return next(err);
      }
      
      next();
    });
  };
};

// 头像上传中间件
export const uploadAvatar = uploadSingle('avatar');

// 文档上传中间件
export const uploadDocuments = uploadMultiple('documents', 10);

// 图片上传中间件
export const uploadImages = uploadMultiple('images', 5);

// 文件信息处理中间件
export const processFileInfo = (req: Request, res: Response, next: NextFunction) => {
  if (req.file) {
    // 单文件处理
    req.body.fileInfo = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
      path: req.file.path,
      url: `/uploads/${req.file.filename}`
    };
  }
  
  if (req.files && Array.isArray(req.files)) {
    // 多文件处理
    req.body.filesInfo = req.files.map(file => ({
      filename: file.filename,
      originalName: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
      path: file.path,
      url: `/uploads/${file.filename}`
    }));
  }
  
  next();
};

// 删除文件工具函数
export const deleteFile = (filePath: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    fs.unlink(filePath, (err) => {
      if (err && err.code !== 'ENOENT') {
        reject(err);
      } else {
        resolve();
      }
    });
  });
};

// 删除多个文件
export const deleteFiles = async (filePaths: string[]): Promise<void> => {
  const deletePromises = filePaths.map(filePath => deleteFile(filePath));
  await Promise.all(deletePromises);
};

// 获取文件URL
export const getFileUrl = (filename: string): string => {
  const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
  return `${baseUrl}/uploads/${filename}`;
};

// 验证文件是否存在
export const fileExists = (filePath: string): boolean => {
  return fs.existsSync(filePath);
};

// 获取文件大小
export const getFileSize = (filePath: string): number => {
  try {
    const stats = fs.statSync(filePath);
    return stats.size;
  } catch (error) {
    return 0;
  }
};

// 清理过期文件（可以定期调用）
export const cleanupExpiredFiles = async (maxAge: number = 7 * 24 * 60 * 60 * 1000): Promise<void> => {
  const uploadsDir = path.join(process.cwd(), 'uploads');
  
  if (!fs.existsSync(uploadsDir)) {
    return;
  }
  
  const files = fs.readdirSync(uploadsDir);
  const now = Date.now();
  
  for (const file of files) {
    const filePath = path.join(uploadsDir, file);
    const stats = fs.statSync(filePath);
    
    if (now - stats.mtime.getTime() > maxAge) {
      try {
        await deleteFile(filePath);
      } catch (error) {
        console.error(`删除文件失败: ${file}`, error);
      }
    }
  }
};

export default upload;