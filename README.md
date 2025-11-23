# DuelForge - AI销售对练平台

一个基于AI的销售技能训练平台，帮助销售人员通过模拟对话提升销售技能。

## 🏗️ 项目结构

```
DuelForge/
├── frontend/                 # Vue 3 前端应用
│   ├── src/                  # 前端源码
│   ├── public/               # 静态资源
│   ├── package.json          # 前端依赖
│   ├── vite.config.ts        # Vite配置
│   ├── Dockerfile            # 前端Docker配置
│   └── nginx.conf            # Nginx配置
├── backend/                  # Node.js Express 后端API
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
│   ├── Dockerfile            # 后端Docker配置
│   └── .env                  # 后端环境变量
├── shared/                   # 前后端共享代码
│   ├── types/                # 共享类型定义
│   └── constants/            # 共享常量
├── docs/                     # 项目文档
├── docker-compose.yml        # Docker编排配置
└── README.md                 # 项目说明
```

## 🚀 快速开始

### 开发环境要求

- Node.js 18+
- npm 或 yarn
- Docker & Docker Compose (可选)

### 前端开发

```bash
cd frontend
npm install
npm run dev
```

前端将在 http://localhost:8086 启动

### 后端开发

```bash
cd backend
npm install
npm run dev
```

后端API将在 http://localhost:3000 启动

### 数据库设置

```bash
cd backend
# 安装依赖后运行数据库迁移
npm run db:migrate
# 生成Prisma客户端
npm run db:generate
```

## 🐳 Docker部署

### 完整部署（推荐）

```bash
# 启动所有服务（前端、后端、数据库、Redis）
docker-compose up -d

# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f
```

### 单独构建

```bash
# 构建前端
cd frontend
docker build -t duelforge-frontend .

# 构建后端
cd backend
docker build -t duelforge-backend .
```

## 📝 开发指南

### 前端技术栈

- **框架**: Vue 3 + TypeScript
- **构建工具**: Vite
- **UI库**: Element Plus
- **状态管理**: Pinia
- **路由**: Vue Router
- **HTTP客户端**: Axios
- **样式**: Less

### 后端技术栈

- **运行时**: Node.js
- **框架**: Express
- **语言**: TypeScript
- **数据库**: PostgreSQL + Prisma ORM
- **缓存**: Redis
- **认证**: JWT
- **文档**: Swagger/OpenAPI

### API文档

启动后端服务后，访问 http://localhost:3000/api-docs 查看API文档

### 环境变量配置

#### 前端 (frontend/.env)
```env
VITE_API_BASE_URL=http://localhost:3000
VITE_APP_TITLE=DuelForge
```

#### 后端 (backend/.env)
```env
NODE_ENV=development
PORT=3000
DATABASE_URL="postgresql://username:password@localhost:5432/duelforge"
REDIS_URL="redis://localhost:6379"
JWT_SECRET=your-secret-key
COZE_API_TOKEN=your-coze-api-token
```

## 🧪 测试

### 前端测试
```bash
cd frontend
npm run test
```

### 后端测试
```bash
cd backend
npm run test
```

## 📦 构建

### 前端构建
```bash
cd frontend
npm run build
```

构建产物将输出到 `../dist/frontend/`

### 后端构建
```bash
cd backend
npm run build
```

构建产物将输出到 `backend/dist/`

## 🔧 常用命令

```bash
# 安装所有依赖
npm run install:all

# 启动开发环境
npm run dev

# 构建所有项目
npm run build:all

# 运行所有测试
npm run test:all

# 清理构建产物
npm run clean
```

## 📚 文档

- [项目需求文档](docs/project-prd.md)
- [后端架构设计](docs/backend-architecture.md)
- [API接口文档](docs/api.md)
- [部署指南](docs/deployment-guide.md)

## 🤝 贡献指南

1. Fork 项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

## 🆘 支持

如果您遇到任何问题，请：

1. 查看 [文档](docs/)
2. 搜索 [Issues](../../issues)
3. 创建新的 [Issue](../../issues/new)

## 🎯 路线图

- [ ] 用户认证系统
- [ ] 任务管理功能
- [ ] AI对话练习
- [ ] 成绩评估系统
- [ ] 数据分析面板
- [ ] 移动端适配
- [ ] 多语言支持

---

**DuelForge** - 让销售技能训练更智能、更高效！