# DuelForge 后端架构设计方案

## 📋 项目概述

基于当前前端Vue 3 + TypeScript架构，设计一套完整的后端系统来支持AI对练平台的核心功能。

## 🏗️ 技术栈选择

### 推荐方案一：Node.js + Express (与前端技术栈统一)
```
- 运行时：Node.js 18+
- 框架：Express.js 4.x
- 语言：TypeScript
- 数据库：PostgreSQL + Redis
- ORM：Prisma
- 认证：JWT + Passport.js
- 文件存储：阿里云OSS/AWS S3
- 消息队列：Redis/RabbitMQ
- 监控：Winston + PM2
```

## 📁 后端项目结构

### Node.js + Express 结构
```
duelforge-backend/
├── src/
│   ├── controllers/          # 控制器层
│   │   ├── auth.controller.ts
│   │   ├── task.controller.ts
│   │   ├── practice.controller.ts
│   │   ├── coze.controller.ts
│   │   └── user.controller.ts
│   ├── services/             # 业务逻辑层
│   │   ├── auth.service.ts
│   │   ├── task.service.ts
│   │   ├── practice.service.ts
│   │   ├── coze.service.ts
│   │   └── speech.service.ts
│   ├── models/               # 数据模型
│   │   ├── user.model.ts
│   │   ├── task.model.ts
│   │   ├── practice.model.ts
│   │   └── session.model.ts
│   ├── routes/               # 路由定义
│   │   ├── auth.routes.ts
│   │   ├── task.routes.ts
│   │   ├── practice.routes.ts
│   │   └── upload.routes.ts
│   ├── middleware/           # 中间件
│   │   ├── auth.middleware.ts
│   │   ├── validation.middleware.ts
│   │   ├── upload.middleware.ts
│   │   └── error.middleware.ts
│   ├── utils/                # 工具函数
│   │   ├── jwt.util.ts
│   │   ├── encryption.util.ts
│   │   ├── file.util.ts
│   │   └── logger.util.ts
│   ├── config/               # 配置文件
│   │   ├── database.config.ts
│   │   ├── redis.config.ts
│   │   ├── coze.config.ts
│   │   └── app.config.ts
│   ├── types/                # TypeScript类型定义
│   │   ├── auth.types.ts
│   │   ├── task.types.ts
│   │   └── practice.types.ts
│   └── app.ts                # 应用入口
├── prisma/                   # 数据库Schema
│   ├── schema.prisma
│   └── migrations/
├── tests/                    # 测试文件
├── docker/                   # Docker配置
├── docs/                     # API文档
├── package.json
├── tsconfig.json
├── .env.example
└── README.md
```

## 🗄️ 数据库设计

### 核心数据表结构

```sql
-- 用户表
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'trainee', -- trainee, mentor, admin
    avatar_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 任务表
CREATE TABLE tasks (
    id SERIAL PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    description TEXT,
    industry VARCHAR(50) NOT NULL,
    difficulty VARCHAR(20) NOT NULL,
    status VARCHAR(20) DEFAULT 'draft', -- draft, published, archived
    created_by INTEGER REFERENCES users(id),
    task_data JSONB NOT NULL, -- 存储完整的任务配置
    coze_bot_id VARCHAR(100),
    share_code VARCHAR(50) UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 练习会话表
CREATE TABLE practice_sessions (
    id SERIAL PRIMARY KEY,
    session_id VARCHAR(100) UNIQUE NOT NULL,
    task_id INTEGER REFERENCES tasks(id),
    user_id INTEGER REFERENCES users(id),
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP,
    duration INTEGER DEFAULT 0, -- 秒
    status VARCHAR(20) DEFAULT 'active', -- active, completed, paused
    metadata JSONB, -- 统计信息
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 练习消息表
CREATE TABLE practice_messages (
    id SERIAL PRIMARY KEY,
    session_id INTEGER REFERENCES practice_sessions(id),
    message_id BIGINT NOT NULL,
    role VARCHAR(20) NOT NULL, -- user, assistant
    content TEXT NOT NULL,
    timestamp TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 文件上传表
CREATE TABLE uploaded_files (
    id SERIAL PRIMARY KEY,
    filename VARCHAR(255) NOT NULL,
    original_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_size INTEGER NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    uploaded_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 评估记录表
CREATE TABLE evaluations (
    id SERIAL PRIMARY KEY,
    session_id INTEGER REFERENCES practice_sessions(id),
    evaluator_id INTEGER REFERENCES users(id),
    ai_score JSONB, -- AI自动评分
    mentor_feedback TEXT, -- 讲师评语
    overall_score INTEGER, -- 总分
    skills_assessment JSONB, -- 技能评估
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 🔌 API接口设计

### 1. 认证相关接口
```typescript
// POST /api/auth/login
interface LoginRequest {
  username: string;
  password: string;
}

interface LoginResponse {
  token: string;
  user: {
    id: number;
    username: string;
    email: string;
    role: string;
    avatar_url?: string;
  };
}

// POST /api/auth/register
interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  role?: string;
}
```

### 2. 任务管理接口
```typescript
// GET /api/tasks
interface TaskListQuery {
  page?: number;
  pageSize?: number;
  industry?: string;
  difficulty?: string;
  status?: string;
  keyword?: string;
}

// POST /api/tasks
interface CreateTaskRequest {
  basic: TaskBasicInfo;
  customer: TaskCustomer;
  scenario: TaskScenario;
  knowledge: TaskKnowledge;
}

// GET /api/tasks/:id
// PUT /api/tasks/:id
// DELETE /api/tasks/:id
// POST /api/tasks/:id/publish
```

### 3. 练习会话接口
```typescript
// POST /api/practice-sessions
interface CreateSessionRequest {
  taskId: string;
  userId: string;
}

// GET /api/practice-sessions/:id
// PUT /api/practice-sessions/:id
// POST /api/practice-sessions/:id/messages
// POST /api/practice-sessions/:id/complete

// GET /api/practice-sessions
interface SessionListQuery {
  page?: number;
  pageSize?: number;
  taskId?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
}
```

### 4. AI集成接口
```typescript
// POST /api/coze/chat
interface CozeChat {
  botId: string;
  userId: string;
  messages: ChatMessage[];
  variables?: Record<string, any>;
  stream?: boolean;
}

// POST /api/speech/to-text
// 文件上传接口，返回识别的文本

// POST /api/text/to-speech
interface TTSRequest {
  text: string;
  voice?: string;
}
```

### 5. 文件上传接口
```typescript
// POST /api/upload
// 支持多文件上传，返回文件信息

// DELETE /api/upload/:id
// 删除已上传的文件
```

## 🔧 核心服务实现

### 1. 认证服务 (auth.service.ts)
```typescript
export class AuthService {
  async login(username: string, password: string): Promise<LoginResponse>
  async register(userData: RegisterRequest): Promise<User>
  async validateToken(token: string): Promise<User>
  async refreshToken(token: string): Promise<string>
  async logout(token: string): Promise<void>
}
```

### 2. 任务服务 (task.service.ts)
```typescript
export class TaskService {
  async createTask(taskData: CreateTaskRequest, userId: number): Promise<Task>
  async getTaskList(query: TaskListQuery): Promise<TaskListResponse>
  async getTaskById(id: string): Promise<Task>
  async updateTask(id: string, taskData: Partial<TaskData>): Promise<Task>
  async deleteTask(id: string): Promise<void>
  async publishTask(id: string): Promise<Task>
  async generateShareLink(id: string): Promise<string>
}
```

### 3. 练习会话服务 (practice.service.ts)
```typescript
export class PracticeService {
  async createSession(sessionData: CreateSessionRequest): Promise<PracticeSession>
  async updateSession(id: string, data: Partial<PracticeSession>): Promise<PracticeSession>
  async saveMessage(sessionId: string, message: PracticeMessage): Promise<void>
  async completeSession(id: string, finalData: any): Promise<PracticeSession>
  async getSessionById(id: string): Promise<PracticeSession>
  async getSessionList(query: SessionListQuery): Promise<SessionListResponse>
}
```

### 4. Coze集成服务 (coze.service.ts)
```typescript
export class CozeService {
  async createBot(params: CreateBotParams): Promise<CozeBot>
  async chatWithBot(params: ChatParams): Promise<ChatResponse>
  async chatWithBotStream(params: ChatParams, res: Response): Promise<void>
  async updateBot(params: UpdateBotParams): Promise<CozeBot>
  async deleteBot(botId: string): Promise<void>
}
```

### 5. 语音处理服务 (speech.service.ts)
```typescript
export class SpeechService {
  async speechToText(audioFile: Buffer): Promise<string>
  async textToSpeech(text: string, options?: TTSOptions): Promise<Buffer>
  async validateAudioFile(file: Express.Multer.File): Promise<boolean>
}
```

## 🚀 部署方案

### 1. 开发环境
```bash
# 1. 克隆后端项目
git clone <backend-repo>
cd duelforge-backend

# 2. 安装依赖
npm install

# 3. 配置环境变量
cp .env.example .env
# 编辑 .env 文件

# 4. 数据库迁移
npx prisma migrate dev

# 5. 启动开发服务器
npm run dev
```

### 2. 生产环境 (Docker)
```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

```yaml
# docker-compose.yml
version: '3.8'
services:
  backend:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://user:pass@db:5432/duelforge
      - REDIS_URL=redis://redis:6379
    depends_on:
      - db
      - redis

  db:
    image: postgres:14
    environment:
      POSTGRES_DB: duelforge
      POSTGRES_USER: user
      POSTGRES_PASSWORD: pass
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data

volumes:
  postgres_data:
  redis_data:
```

## 🔗 前后端集成

### 1. 环境变量更新
```bash
# .env (前端)
VITE_APP_BASE_URL=http://localhost:3000/api
VITE_APP_WS_URL=ws://localhost:3000
```

### 2. API客户端更新
前端的 `src/api/index.ts` 已经配置好了统一的请求处理，只需要确保后端返回的数据格式符合前端的期望：

```typescript
// 后端统一响应格式
interface ApiResponse<T> {
  httpCode: number;
  message: string;
  result: T;
  timestamp: number;
}
```

### 3. 实时通信 (WebSocket)
```typescript
// 后端 WebSocket 服务
export class WebSocketService {
  async handleConnection(socket: Socket): Promise<void>
  async handlePracticeSession(socket: Socket, sessionId: string): Promise<void>
  async broadcastToSession(sessionId: string, data: any): Promise<void>
}
```

## 📊 监控和日志

### 1. 日志系统
```typescript
// logger.util.ts
import winston from 'winston';

export const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
    new winston.transports.Console()
  ]
});
```

### 2. 性能监控
```typescript
// 集成 APM 工具
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV
});
```

## 🧪 测试策略

### 1. 单元测试
```typescript
// tests/services/auth.service.test.ts
import { AuthService } from '../src/services/auth.service';

describe('AuthService', () => {
  test('should login with valid credentials', async () => {
    // 测试逻辑
  });
});
```

### 2. 集成测试
```typescript
// tests/integration/auth.test.ts
import request from 'supertest';
import { app } from '../src/app';

describe('Auth API', () => {
  test('POST /api/auth/login', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ username: 'test', password: 'password' });
    
    expect(response.status).toBe(200);
  });
});
```

## 📈 扩展性考虑

### 1. 微服务架构
- 用户服务 (User Service)
- 任务服务 (Task Service)  
- 练习服务 (Practice Service)
- AI服务 (AI Service)
- 文件服务 (File Service)

### 2. 缓存策略
- Redis 缓存热点数据
- CDN 缓存静态资源
- 数据库查询优化

### 3. 消息队列
- 异步任务处理
- AI响应队列
- 邮件通知队列

这个后端架构设计完全基于您当前的前端代码结构，确保了前后端的无缝集成。您可以根据实际需求选择 Node.js 或 Python 方案来实现。