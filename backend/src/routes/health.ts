import { ApiResponse } from '@shared/types/api';
import { Request, Response, Router } from 'express';
import { checkDatabaseHealth } from '../config/database';
import { HTTP_STATUS } from '../utils/constants';

const router = Router();

// 基础健康检查
router.get('/', async (req: Request, res: Response) => {
  const response: ApiResponse<any> = {
    httpCode: HTTP_STATUS.OK,
    message: '服务运行正常',
    result: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV,
      version: process.env.npm_package_version || '1.0.0'
    },
    timestamp: Date.now()
  };

  res.status(HTTP_STATUS.OK).json(response);
});

// 详细健康检查
router.get('/detailed', async (req: Request, res: Response) => {
  const startTime = Date.now();

  // 检查各个组件的健康状态
  const checks = {
    database: false,
    memory: false,
    disk: false
  };

  try {
    // 数据库健康检查
    checks.database = await checkDatabaseHealth();
  } catch (error) {
    checks.database = false;
  }

  // 内存使用检查
  const memoryUsage = process.memoryUsage();
  const memoryUsagePercent = (memoryUsage.heapUsed / memoryUsage.heapTotal) * 100;
  checks.memory = memoryUsagePercent < 90; // 内存使用率低于90%认为健康

  // 磁盘空间检查（简化版）
  checks.disk = true; // 这里可以添加实际的磁盘空间检查

  const allHealthy = Object.values(checks).every(check => check === true);
  const responseTime = Date.now() - startTime;

  const response: ApiResponse<any> = {
    httpCode: allHealthy ? HTTP_STATUS.OK : HTTP_STATUS.INTERNAL_SERVER_ERROR,
    message: allHealthy ? '所有服务运行正常' : '部分服务异常',
    result: {
      status: allHealthy ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      responseTime: `${responseTime}ms`,
      environment: process.env.NODE_ENV,
      version: process.env.npm_package_version || '1.0.0',
      checks: {
        database: {
          status: checks.database ? 'healthy' : 'unhealthy',
          message: checks.database ? '数据库连接正常' : '数据库连接异常'
        },
        memory: {
          status: checks.memory ? 'healthy' : 'unhealthy',
          usage: {
            heapUsed: `${Math.round(memoryUsage.heapUsed / 1024 / 1024)}MB`,
            heapTotal: `${Math.round(memoryUsage.heapTotal / 1024 / 1024)}MB`,
            percentage: `${memoryUsagePercent.toFixed(2)}%`
          }
        },
        disk: {
          status: checks.disk ? 'healthy' : 'unhealthy',
          message: checks.disk ? '磁盘空间充足' : '磁盘空间不足'
        }
      },
      system: {
        platform: process.platform,
        arch: process.arch,
        nodeVersion: process.version,
        pid: process.pid
      }
    },
    timestamp: Date.now()
  };

  res.status(allHealthy ? HTTP_STATUS.OK : HTTP_STATUS.INTERNAL_SERVER_ERROR).json(response);
});

// 就绪检查（用于Kubernetes等容器编排）
router.get('/ready', async (req: Request, res: Response) => {
  try {
    // 检查关键依赖是否就绪
    const isDatabaseReady = await checkDatabaseHealth();

    if (isDatabaseReady) {
      const response: ApiResponse<any> = {
        httpCode: HTTP_STATUS.OK,
        message: '服务已就绪',
        result: {
          status: 'ready',
          timestamp: new Date().toISOString()
        },
        timestamp: Date.now()
      };

      res.status(HTTP_STATUS.OK).json(response);
    } else {
      throw new Error('数据库未就绪');
    }
  } catch (error) {
    const response: ApiResponse<null> = {
      httpCode: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      message: '服务未就绪',
      result: null,
      timestamp: Date.now()
    };

    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(response);
  }
});

// 存活检查（用于Kubernetes等容器编排）
router.get('/live', (req: Request, res: Response) => {
  const response: ApiResponse<any> = {
    httpCode: HTTP_STATUS.OK,
    message: '服务存活',
    result: {
      status: 'alive',
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    },
    timestamp: Date.now()
  };

  res.status(HTTP_STATUS.OK).json(response);
});

module.exports = router;