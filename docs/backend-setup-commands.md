# DuelForge 后端项目创建命令

## 🚀 创建独立的后端项目

### 1. 创建后端项目目录（在DuelForge同级目录）

```bash
# 回到上级目录
cd ..

# 创建后端项目
mkdir duelforge-backend
cd duelforge-backend

# 初始化npm项目
npm init -y
```

### 2. 安装依赖包

```bash
# 核心依赖
npm install express cors helmet morgan compression
npm install jsonwebtoken bcryptjs multer
npm install prisma @prisma/client
npm install redis ioredis
npm install axios form-data
npm install winston
npm install dotenv

# 开发依赖
npm install -D typescript @types/node @types/express
npm install -D @types/jsonwebtoken @types/bcryptjs @types/multer
npm install -D @types/cors @types/morgan @types/compression
npm install -D nodemon ts-node
npm install -D jest @types/jest supertest @types/supertest
npm install -D eslint @typescript-eslint/parser @typescript-eslint/eslint-plugin
```

### 3. 创建项目结构

```bash
# 创建目录结构
mkdir -p src/{controllers,services,models,routes,middleware,utils,config,types}
mkdir -p prisma
mkdir -p tests/{unit,integration}
mkdir -p logs
mkdir -p uploads
```

### 4. 创建配置文件

我将为您创建所有必要的配置文件内容，您可以直接复制使用。

## 📁 项目结构预览

```
duelforge-backend/
├── src/
│   ├── controllers/          # 控制器层
│   ├── services/             # 业务逻辑层
│   ├── models/               # 数据模型
│   ├── routes/               # 路由定义
│   ├── middleware/           # 中间件
│   ├── utils/                # 工具函数
│   ├── config/               # 配置文件
│   ├── types/                # TypeScript类型定义
│   └── app.ts                # 应用入口
├── prisma/                   # 数据库Schema
├── tests/                    # 测试文件
├── logs/                     # 日志文件
├── uploads/                  # 上传文件
├── package.json
├── tsconfig.json
├── .env
└── README.md
```

## 🔧 下一步

执行完上述命令后，我将为您创建所有必要的配置文件和代码文件。