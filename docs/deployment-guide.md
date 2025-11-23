# DuelForge 部署指南

本文档详细介绍了 DuelForge 项目的部署方法和最佳实践。

## 📋 部署前准备

### 系统要求

- **操作系统**: Linux (Ubuntu 20.04+ 推荐) / macOS / Windows
- **Node.js**: 18.0.0 或更高版本
- **npm**: 8.0.0 或更高版本
- **数据库**: PostgreSQL 14+ 
- **缓存**: Redis 6+
- **内存**: 最少 2GB RAM
- **存储**: 最少 10GB 可用空间

### 环境检查

```bash
# 检查 Node.js 版本
node --version

# 检查 npm 版本
npm --version

# 检查 Docker 版本（如果使用 Docker 部署）
docker --version
docker-compose --version
```

## 🚀 部署方式

### 方式一：Docker 部署（推荐）

#### 1. 克隆项目

```bash
git clone https://github.com/your-username/duelforge.git
cd duelforge
```

#### 2. 配置环境变量

```bash
# 复制环境变量模板
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# 编辑后端环境变量
vim backend/.env
```

**后端环境变量配置 (backend/.env):**

```env
# 服务器配置
NODE_ENV=production
PORT=3000
HOST=0.0.0.0

# 数据库配置
DATABASE_URL="postgresql://duelforge:your_password@postgres:5432/duelforge"

# Redis配置
REDIS_URL="redis://redis:6379"

# JWT配置
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# 外部API配置
COZE_API_URL=https://www.coze.cn/api/conversation/v1/chat
COZE_BOT_ID=your-coze-bot-id
COZE_API_TOKEN=your-coze-api-token

# CORS配置
CORS_ORIGIN=https://your-domain.com
```

**前端环境变量配置 (frontend/.env):**

```env
VITE_API_BASE_URL=https://api.your-domain.com
VITE_APP_TITLE=DuelForge
VITE_APP_VERSION=1.0.0
```

#### 3. 启动服务

```bash
# 构建并启动所有服务
docker-compose up -d

# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f
```

#### 4. 数据库初始化

```bash
# 进入后端容器
docker-compose exec backend bash

# 运行数据库迁移
npm run db:migrate

# 生成 Prisma 客户端
npm run db:generate

# 退出容器
exit
```

#### 5. 验证部署

```bash
# 检查健康状态
curl http://localhost:3000/health

# 检查前端
curl http://localhost:8086
```

### 方式二：传统部署

#### 1. 安装依赖

```bash
# 安装所有依赖
npm run install:all
```

#### 2. 数据库设置

```bash
# 安装 PostgreSQL
sudo apt update
sudo apt install postgresql postgresql-contrib

# 创建数据库和用户
sudo -u postgres psql
CREATE DATABASE duelforge;
CREATE USER duelforge WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE duelforge TO duelforge;
\q

# 安装 Redis
sudo apt install redis-server
sudo systemctl start redis-server
sudo systemctl enable redis-server
```

#### 3. 配置环境变量

```bash
# 配置后端环境变量
cp backend/.env.example backend/.env
# 编辑 backend/.env 文件

# 配置前端环境变量
cp frontend/.env.example frontend/.env
# 编辑 frontend/.env 文件
```

#### 4. 构建项目

```bash
# 构建后端
cd backend
npm run build

# 构建前端
cd ../frontend
npm run build
```

#### 5. 数据库迁移

```bash
cd backend
npm run db:migrate
npm run db:generate
```

#### 6. 启动服务

```bash
# 启动后端
cd backend
npm start

# 启动前端（使用 nginx 或其他 web 服务器）
# 将 frontend/dist 目录部署到 web 服务器
```

## 🔧 Nginx 配置

### 安装 Nginx

```bash
sudo apt update
sudo apt install nginx
```

### 配置文件

创建 `/etc/nginx/sites-available/duelforge`:

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # 前端静态文件
    location / {
        root /var/www/duelforge/frontend/dist;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    # API 代理
    location /api/ {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 静态资源缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### 启用站点

```bash
sudo ln -s /etc/nginx/sites-available/duelforge /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## 🔒 SSL 配置

### 使用 Let's Encrypt

```bash
# 安装 Certbot
sudo apt install certbot python3-certbot-nginx

# 获取 SSL 证书
sudo certbot --nginx -d your-domain.com

# 自动续期
sudo crontab -e
# 添加以下行
0 12 * * * /usr/bin/certbot renew --quiet
```

## 📊 监控和日志

### PM2 进程管理

```bash
# 安装 PM2
npm install -g pm2

# 启动后端服务
cd backend
pm2 start npm --name "duelforge-backend" -- start

# 查看状态
pm2 status

# 查看日志
pm2 logs duelforge-backend

# 设置开机自启
pm2 startup
pm2 save
```

### 日志管理

```bash
# 查看应用日志
tail -f backend/logs/app.log

# 查看错误日志
tail -f backend/logs/error.log

# 查看 Nginx 日志
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

## 🔄 更新部署

### Docker 更新

```bash
# 拉取最新代码
git pull origin main

# 重新构建并启动
docker-compose down
docker-compose up --build -d

# 运行数据库迁移（如果有）
docker-compose exec backend npm run db:migrate
```

### 传统部署更新

```bash
# 拉取最新代码
git pull origin main

# 安装新依赖
npm run install:all

# 构建项目
npm run build

# 运行数据库迁移
cd backend
npm run db:migrate

# 重启服务
pm2 restart duelforge-backend
```

## 🛡️ 安全配置

### 防火墙设置

```bash
# 启用 UFW
sudo ufw enable

# 允许 SSH
sudo ufw allow ssh

# 允许 HTTP 和 HTTPS
sudo ufw allow 80
sudo ufw allow 443

# 查看状态
sudo ufw status
```

### 数据库安全

```bash
# 修改 PostgreSQL 配置
sudo vim /etc/postgresql/14/main/postgresql.conf
# 设置 listen_addresses = 'localhost'

sudo vim /etc/postgresql/14/main/pg_hba.conf
# 配置访问权限

# 重启 PostgreSQL
sudo systemctl restart postgresql
```

## 📈 性能优化

### 数据库优化

```sql
-- 创建索引
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_practices_user_id ON practices(user_id);

-- 分析表
ANALYZE users;
ANALYZE tasks;
ANALYZE practices;
```

### Redis 配置

```bash
# 编辑 Redis 配置
sudo vim /etc/redis/redis.conf

# 设置内存限制
maxmemory 256mb
maxmemory-policy allkeys-lru

# 重启 Redis
sudo systemctl restart redis-server
```

## 🔍 故障排除

### 常见问题

1. **数据库连接失败**
   ```bash
   # 检查数据库状态
   sudo systemctl status postgresql
   
   # 检查连接
   psql -h localhost -U duelforge -d duelforge
   ```

2. **Redis 连接失败**
   ```bash
   # 检查 Redis 状态
   sudo systemctl status redis-server
   
   # 测试连接
   redis-cli ping
   ```

3. **端口被占用**
   ```bash
   # 查看端口占用
   sudo netstat -tlnp | grep :3000
   
   # 杀死进程
   sudo kill -9 <PID>
   ```

### 日志分析

```bash
# 查看系统日志
sudo journalctl -u nginx
sudo journalctl -u postgresql

# 查看应用日志
docker-compose logs backend
docker-compose logs frontend
```

## 📞 支持

如果在部署过程中遇到问题，请：

1. 查看 [故障排除文档](troubleshooting.md)
2. 检查 [GitHub Issues](https://github.com/your-username/duelforge/issues)
3. 联系技术支持：support@duelforge.com

---

**注意**: 请确保在生产环境中使用强密码和安全配置！