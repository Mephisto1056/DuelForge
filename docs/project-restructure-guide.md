# DuelForge 项目目录重构指南

## 🎯 目标结构

将当前的纯前端项目重构为前后端分离的完整项目结构：

```
DuelForge/                    # 项目根目录
├── frontend/                 # 前端项目
│   ├── src/                  # 当前的src目录内容
│   ├── public/               # 静态资源
│   ├── package.json          # 前端依赖
│   ├── vite.config.ts        # Vite配置
│   ├── tsconfig.json         # TypeScript配置
│   └── .env                  # 前端环境变量
├── backend/                  # 后端项目
│   ├── src/                  # 后端源码
│   │   ├── controllers/      # 控制器
│   │   ├── services/         # 服务层
│   │   ├── models/           # 数据模型
│   │   ├── routes/           # 路由
│   │   ├── middleware/       # 中间件
│   │   ├── utils/            # 工具函数
│   │   ├── config/           # 配置
│   │   ├── types/            # 类型定义
│   │   └── app.ts            # 应用入口
│   ├── prisma/               # 数据库Schema
│   ├── tests/                # 测试文件
│   ├── package.json          # 后端依赖
│   ├── tsconfig.json         # TypeScript配置
│   └── .env                  # 后端环境变量
├── shared/                   # 共享代码
│   ├── types/                # 共享类型定义
│   └── constants/            # 共享常量
├── docs/                     # 项目文档（重命名doc为docs）
├── docker-compose.yml        # Docker编排
├── .gitignore                # Git忽略文件
└── README.md                 # 项目说明
```

## 🔄 重构步骤

### 方案一：渐进式重构（推荐）

#### 1. 创建新的目录结构
```bash
# 在当前DuelForge目录下执行
mkdir -p frontend backend shared docs-new

# 移动前端文件
mv src frontend/
mv public frontend/ 2>/dev/null || echo "public目录不存在，跳过"
mv index.html frontend/
mv vite.config.ts frontend/
mv tsconfig.json frontend/
mv package.json frontend/
mv package-lock.json frontend/
mv .env frontend/
mv .env.development frontend/

# 移动文档
mv doc/* docs-new/
rmdir doc

# 重命名docs目录
mv docs-new docs
```

#### 2. 更新前端配置文件

**frontend/package.json** - 更新脚本路径：
```json
{
  "scripts": {
    "dev": "vite",
    "build": "vue-tsc && vite build",
    "preview": "vite preview"
  }
}
```

**frontend/vite.config.ts** - 更新构建输出路径：
```typescript
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  build: {
    outDir: '../dist/frontend'
  },
  server: {
    port: 8086,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true
      }
    }
  }
})
```

#### 3. 创建后端项目

**backend/package.json**：
```json
{
  "name": "duelforge-backend",
  "version": "1.0.0",
  "description": "DuelForge Backend API",
  "main": "dist/app.js",
  "scripts": {
    "dev": "nodemon src/app.ts",
    "build": "tsc",
    "start": "node dist/app.js",
    "test": "jest",
    "db:migrate": "prisma migrate dev",
    "db:generate": "prisma generate",
    "db:studio": "prisma studio"
  },
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "helmet": "^7.0.0",
    "morgan": "^1.10.0",
    "compression": "^1.7.4",
    "jsonwebtoken": "^9.0.2",
    "bcryptjs": "^2.4.3",
    "multer": "^1.4.5",
    "prisma": "^5.0.0",
    "@prisma/client": "^5.0.0",
    "redis": "^4.6.7",
    "ioredis": "^5.3.2",
    "axios": "^1.4.0",
    "form-data": "^4.0.0",
    "winston": "^3.10.0",
    "dotenv": "^16.3.1"
  },
  "devDependencies": {
    "typescript": "^5.1.6",
    "@types/node": "^20.4.5",
    "@types/express": "^4.17.17",
    "@types/jsonwebtoken": "^9.0.2",
    "@types/bcryptjs": "^2.4.2",
    "@types/multer": "^1.4.7",
    "@types/cors": "^2.8.13",
    "@types/morgan": "^1.9.4",
    "@types/compression": "^1.7.2",
    "nodemon": "^3.0.1",
    "ts-node": "^10.9.1",
    "jest": "^29.6.2",
    "@types/jest": "^29.5.3",
    "supertest": "^6.3.3",
    "@types/supertest": "^2.0.12"
  }
}
```

#### 4. 创建共享类型定义

**shared/types/api.ts**：
```typescript
// 共享的API类型定义
export interface ApiResponse<T> {
  httpCode: number;
  message: string;
  result: T;
  timestamp: number;
}

export interface User {
  id: number;
  username: string;
  email: string;
  role: 'trainee' | 'mentor' | 'admin';
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  industry: string;
  difficulty: string;
  status: 'draft' | 'published' | 'archived';
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  data: TaskData;
}

// ... 其他共享类型
```

#### 5. 更新根目录文件

**docker-compose.yml**：
```yaml
version: '3.8'

services:
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "8086:80"
    depends_on:
      - backend

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=development
      - DATABASE_URL=postgresql://duelforge:password@postgres:5432/duelforge
      - REDIS_URL=redis://redis:6379
    depends_on:
      - postgres
      - redis

  postgres:
    image: postgres:14-alpine
    environment:
      POSTGRES_DB: duelforge
      POSTGRES_USER: duelforge
      POSTGRES_PASSWORD: password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data
    ports:
      - "6379:6379"

volumes:
  postgres_data:
  redis_data:
```

**根目录 README.md**：
```markdown
# DuelForge - AI销售对练平台

## 项目结构

- `frontend/` - Vue 3 前端应用
- `backend/` - Node.js Express 后端API
- `shared/` - 前后端共享代码
- `docs/` - 项目文档

## 快速开始

### 前端开发
```bash
cd frontend
npm install
npm run dev
```

### 后端开发
```bash
cd backend
npm install
npm run dev
```

### 完整部署
```bash
docker-compose up -d
```
```

### 方案二：保持当前结构，添加后端

如果您不想重构现有结构，也可以：

```bash
# 在DuelForge同级目录创建后端
cd ..
mkdir duelforge-backend
cd duelforge-backend
# 按照之前的后端创建指南进行
```

然后更新前端的API配置指向新的后端地址。

## 🎯 推荐选择

我建议选择**方案一（渐进式重构）**，因为：

1. **统一管理** - 前后端在同一个仓库中，便于版本控制
2. **共享代码** - 类型定义、常量等可以共享
3. **部署简化** - 使用Docker Compose一键部署
4. **开发效率** - 前后端联调更方便

## 🚀 下一步

选择重构方案后，我将为您：
1. 创建完整的后端代码
2. 更新前端配置以适配新结构
3. 提供完整的开发和部署指南

您希望选择哪种方案？