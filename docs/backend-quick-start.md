# DuelForge 后端快速启动指南

## 🚀 快速开始 (推荐Node.js方案)

### 1. 创建后端项目

```bash
# 创建项目目录
mkdir duelforge-backend
cd duelforge-backend

# 初始化项目
npm init -y

# 安装核心依赖
npm install express cors helmet morgan compression
npm install jsonwebtoken bcryptjs multer
npm install prisma @prisma/client
npm install redis ioredis
npm install axios form-data
npm install winston
npm install dotenv

# 安装开发依赖
npm install -D typescript @types/node @types/express
npm install -D @types/jsonwebtoken @types/bcryptjs @types/multer
npm install -D @types/cors @types/morgan @types/compression
npm install -D nodemon ts-node
npm install -D jest @types/jest supertest @types/supertest
npm install -D eslint @typescript-eslint/parser @typescript-eslint/eslint-plugin
```

### 2. 项目配置文件

#### package.json 脚本配置
```json
{
  "scripts": {
    "dev": "nodemon src/app.ts",
    "build": "tsc",
    "start": "node dist/app.js",
    "test": "jest",
    "db:migrate": "prisma migrate dev",
    "db:generate": "prisma generate",
    "db:studio": "prisma studio"
  }
}
```

#### tsconfig.json
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "tests"]
}
```

#### .env.example
```env
# 服务器配置
PORT=3000
NODE_ENV=development

# 数据库配置
DATABASE_URL="postgresql://username:password@localhost:5432/duelforge"

# Redis配置
REDIS_URL="redis://localhost:6379"

# JWT配置
JWT_SECRET="your-super-secret-jwt-key"
JWT_EXPIRES_IN="7d"

# Coze API配置
COZE_API_TOKEN="your-coze-api-token"
COZE_API_BASE="https://api.coze.cn/v1"

# 文件上传配置
UPLOAD_PATH="./uploads"
MAX_FILE_SIZE=10485760

# 语音服务配置
SPEECH_API_KEY="your-speech-api-key"
SPEECH_API_URL="https://api.speech-service.com"

# 日志配置
LOG_LEVEL="info"
LOG_FILE_PATH="./logs"
```

### 3. 数据库Schema (Prisma)

#### prisma/schema.prisma
```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id          Int      @id @default(autoincrement())
  username    String   @unique
  email       String   @unique
  passwordHash String  @map("password_hash")
  role        String   @default("trainee")
  avatarUrl   String?  @map("avatar_url")
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")

  // 关联关系
  createdTasks      Task[]             @relation("TaskCreator")
  practiceSessions  PracticeSession[]
  evaluations       Evaluation[]
  uploadedFiles     UploadedFile[]

  @@map("users")
}

model Task {
  id          Int      @id @default(autoincrement())
  title       String
  description String?
  industry    String
  difficulty  String
  status      String   @default("draft")
  taskData    Json     @map("task_data")
  cozeBotId   String?  @map("coze_bot_id")
  shareCode   String?  @unique @map("share_code")
  createdBy   Int      @map("created_by")
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")

  // 关联关系
  creator          User              @relation("TaskCreator", fields: [createdBy], references: [id])
  practiceSessions PracticeSession[]

  @@map("tasks")
}

model PracticeSession {
  id        Int       @id @default(autoincrement())
  sessionId String    @unique @map("session_id")
  taskId    Int       @map("task_id")
  userId    Int       @map("user_id")
  startTime DateTime  @map("start_time")
  endTime   DateTime? @map("end_time")
  duration  Int       @default(0)
  status    String    @default("active")
  metadata  Json?
  createdAt DateTime  @default(now()) @map("created_at")

  // 关联关系
  task        Task               @relation(fields: [taskId], references: [id])
  user        User               @relation(fields: [userId], references: [id])
  messages    PracticeMessage[]
  evaluations Evaluation[]

  @@map("practice_sessions")
}

model PracticeMessage {
  id        Int      @id @default(autoincrement())
  sessionId Int      @map("session_id")
  messageId BigInt   @map("message_id")
  role      String
  content   String
  timestamp DateTime
  createdAt DateTime @default(now()) @map("created_at")

  // 关联关系
  session PracticeSession @relation(fields: [sessionId], references: [id])

  @@map("practice_messages")
}

model UploadedFile {
  id           Int      @id @default(autoincrement())
  filename     String
  originalName String   @map("original_name")
  filePath     String   @map("file_path")
  fileSize     Int      @map("file_size")
  mimeType     String   @map("mime_type")
  uploadedBy   Int      @map("uploaded_by")
  createdAt    DateTime @default(now()) @map("created_at")

  // 关联关系
  uploader User @relation(fields: [uploadedBy], references: [id])

  @@map("uploaded_files")
}

model Evaluation {
  id               Int      @id @default(autoincrement())
  sessionId        Int      @map("session_id")
  evaluatorId      Int      @map("evaluator_id")
  aiScore          Json?    @map("ai_score")
  mentorFeedback   String?  @map("mentor_feedback")
  overallScore     Int?     @map("overall_score")
  skillsAssessment Json?    @map("skills_assessment")
  createdAt        DateTime @default(now()) @map("created_at")

  // 关联关系
  session   PracticeSession @relation(fields: [sessionId], references: [id])
  evaluator User            @relation(fields: [evaluatorId], references: [id])

  @@map("evaluations")
}
```

### 4. 核心代码实现

#### src/app.ts (应用入口)
```typescript
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import dotenv from 'dotenv';

import { errorHandler } from './middleware/error.middleware';
import { authRoutes } from './routes/auth.routes';
import { taskRoutes } from './routes/task.routes';
import { practiceRoutes } from './routes/practice.routes';
import { uploadRoutes } from './routes/upload.routes';
import { cozeRoutes } from './routes/coze.routes';
import { logger } from './utils/logger.util';

// 加载环境变量
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:8086',
  credentials: true
}));
app.use(compression());
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// 路由
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/practice-sessions', practiceRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/coze', cozeRoutes);

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// 错误处理
app.use(errorHandler);

// 启动服务器
app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
});

export { app };
```

#### src/controllers/practice.controller.ts
```typescript
import { Request, Response, NextFunction } from 'express';
import { PracticeService } from '../services/practice.service';
import { logger } from '../utils/logger.util';

export class PracticeController {
  private practiceService: PracticeService;

  constructor() {
    this.practiceService = new PracticeService();
  }

  // 创建练习会话
  createSession = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { taskId, userId } = req.body;
      const session = await this.practiceService.createSession({
        taskId: parseInt(taskId),
        userId: parseInt(userId)
      });

      res.json({
        httpCode: 200,
        message: '练习会话创建成功',
        result: session,
        timestamp: Date.now()
      });
    } catch (error) {
      logger.error('创建练习会话失败:', error);
      next(error);
    }
  };

  // 更新练习会话
  updateSession = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const updateData = req.body;
      
      const session = await this.practiceService.updateSession(id, updateData);

      res.json({
        httpCode: 200,
        message: '练习会话更新成功',
        result: session,
        timestamp: Date.now()
      });
    } catch (error) {
      logger.error('更新练习会话失败:', error);
      next(error);
    }
  };

  // 保存练习消息
  saveMessage = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const messageData = req.body;
      
      await this.practiceService.saveMessage(id, messageData);

      res.json({
        httpCode: 200,
        message: '消息保存成功',
        result: null,
        timestamp: Date.now()
      });
    } catch (error) {
      logger.error('保存消息失败:', error);
      next(error);
    }
  };

  // 完成练习会话
  completeSession = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const finalData = req.body;
      
      const session = await this.practiceService.completeSession(id, finalData);

      res.json({
        httpCode: 200,
        message: '练习会话完成',
        result: session,
        timestamp: Date.now()
      });
    } catch (error) {
      logger.error('完成练习会话失败:', error);
      next(error);
    }
  };

  // 获取练习会话详情
  getSession = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const session = await this.practiceService.getSessionById(id);

      res.json({
        httpCode: 200,
        message: '获取练习会话成功',
        result: session,
        timestamp: Date.now()
      });
    } catch (error) {
      logger.error('获取练习会话失败:', error);
      next(error);
    }
  };

  // 获取练习会话列表
  getSessionList = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const query = req.query;
      const sessions = await this.practiceService.getSessionList(query);

      res.json({
        httpCode: 200,
        message: '获取练习会话列表成功',
        result: sessions,
        timestamp: Date.now()
      });
    } catch (error) {
      logger.error('获取练习会话列表失败:', error);
      next(error);
    }
  };
}
```

#### src/services/practice.service.ts
```typescript
import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger.util';

const prisma = new PrismaClient();

export class PracticeService {
  // 创建练习会话
  async createSession(sessionData: { taskId: number; userId: number }) {
    try {
      const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      const session = await prisma.practiceSession.create({
        data: {
          sessionId,
          taskId: sessionData.taskId,
          userId: sessionData.userId,
          startTime: new Date(),
          status: 'active'
        },
        include: {
          task: true,
          user: {
            select: {
              id: true,
              username: true,
              email: true,
              role: true
            }
          }
        }
      });

      logger.info(`练习会话创建成功: ${sessionId}`);
      return session;
    } catch (error) {
      logger.error('创建练习会话失败:', error);
      throw error;
    }
  }

  // 更新练习会话
  async updateSession(sessionId: string, updateData: any) {
    try {
      const session = await prisma.practiceSession.update({
        where: { sessionId },
        data: {
          ...updateData,
          updatedAt: new Date()
        },
        include: {
          task: true,
          user: {
            select: {
              id: true,
              username: true,
              email: true,
              role: true
            }
          }
        }
      });

      return session;
    } catch (error) {
      logger.error('更新练习会话失败:', error);
      throw error;
    }
  }

  // 保存练习消息
  async saveMessage(sessionId: string, messageData: any) {
    try {
      const session = await prisma.practiceSession.findUnique({
        where: { sessionId }
      });

      if (!session) {
        throw new Error('练习会话不存在');
      }

      await prisma.practiceMessage.create({
        data: {
          sessionId: session.id,
          messageId: messageData.id,
          role: messageData.role,
          content: messageData.content,
          timestamp: new Date(messageData.timestamp)
        }
      });

      logger.info(`消息保存成功: ${sessionId}`);
    } catch (error) {
      logger.error('保存消息失败:', error);
      throw error;
    }
  }

  // 完成练习会话
  async completeSession(sessionId: string, finalData: any) {
    try {
      const session = await prisma.practiceSession.update({
        where: { sessionId },
        data: {
          endTime: new Date(finalData.endTime),
          duration: finalData.duration,
          status: 'completed',
          metadata: finalData.metadata
        },
        include: {
          task: true,
          user: {
            select: {
              id: true,
              username: true,
              email: true,
              role: true
            }
          },
          messages: true
        }
      });

      logger.info(`练习会话完成: ${sessionId}`);
      return session;
    } catch (error) {
      logger.error('完成练习会话失败:', error);
      throw error;
    }
  }

  // 获取练习会话详情
  async getSessionById(sessionId: string) {
    try {
      const session = await prisma.practiceSession.findUnique({
        where: { sessionId },
        include: {
          task: true,
          user: {
            select: {
              id: true,
              username: true,
              email: true,
              role: true
            }
          },
          messages: {
            orderBy: {
              timestamp: 'asc'
            }
          }
        }
      });

      if (!session) {
        throw new Error('练习会话不存在');
      }

      return session;
    } catch (error) {
      logger.error('获取练习会话失败:', error);
      throw error;
    }
  }

  // 获取练习会话列表
  async getSessionList(query: any) {
    try {
      const {
        page = 1,
        pageSize = 10,
        taskId,
        status,
        startDate,
        endDate
      } = query;

      const where: any = {};
      
      if (taskId) where.taskId = parseInt(taskId);
      if (status) where.status = status;
      if (startDate || endDate) {
        where.startTime = {};
        if (startDate) where.startTime.gte = new Date(startDate);
        if (endDate) where.startTime.lte = new Date(endDate);
      }

      const [sessions, total] = await Promise.all([
        prisma.practiceSession.findMany({
          where,
          include: {
            task: {
              select: {
                id: true,
                title: true,
                industry: true,
                difficulty: true
              }
            },
            user: {
              select: {
                id: true,
                username: true,
                email: true
              }
            },
            _count: {
              select: {
                messages: true
              }
            }
          },
          orderBy: {
            createdAt: 'desc'
          },
          skip: (page - 1) * pageSize,
          take: parseInt(pageSize)
        }),
        prisma.practiceSession.count({ where })
      ]);

      return {
        list: sessions,
        total,
        page: parseInt(page),
        pageSize: parseInt(pageSize)
      };
    } catch (error) {
      logger.error('获取练习会话列表失败:', error);
      throw error;
    }
  }
}
```

### 5. 启动步骤

```bash
# 1. 设置环境变量
cp .env.example .env
# 编辑 .env 文件，配置数据库等信息

# 2. 安装PostgreSQL和Redis
# macOS: brew install postgresql redis
# Ubuntu: sudo apt install postgresql redis-server

# 3. 创建数据库
createdb duelforge

# 4. 运行数据库迁移
npm run db:migrate

# 5. 生成Prisma客户端
npm run db:generate

# 6. 启动开发服务器
npm run dev
```

### 6. 前端配置更新

更新前端的 `.env` 文件：
```bash
# .env (前端)
VITE_APP_BASE_URL=http://localhost:3000/api
VITE_APP_WS_URL=ws://localhost:3000
```

### 7. 测试API

```bash
# 测试健康检查
curl http://localhost:3000/health

# 测试用户注册
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@example.com","password":"123456"}'

# 测试用户登录
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"123456"}'
```

这样您就可以快速启动一个完整的后端服务，与现有的前端代码完美集成！