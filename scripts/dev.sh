#!/bin/bash

# DuelForge 开发环境启动脚本

set -e

echo "🚀 启动 DuelForge 开发环境..."

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 检查 Node.js 版本
check_node_version() {
    echo -e "${BLUE}检查 Node.js 版本...${NC}"
    if ! command -v node &> /dev/null; then
        echo -e "${RED}❌ Node.js 未安装，请先安装 Node.js 18+${NC}"
        exit 1
    fi
    
    NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -lt 18 ]; then
        echo -e "${RED}❌ Node.js 版本过低，需要 18+，当前版本: $(node -v)${NC}"
        exit 1
    fi
    
    echo -e "${GREEN}✅ Node.js 版本检查通过: $(node -v)${NC}"
}

# 检查 npm 版本
check_npm_version() {
    echo -e "${BLUE}检查 npm 版本...${NC}"
    if ! command -v npm &> /dev/null; then
        echo -e "${RED}❌ npm 未安装${NC}"
        exit 1
    fi
    
    echo -e "${GREEN}✅ npm 版本: $(npm -v)${NC}"
}

# 检查 Docker（可选）
check_docker() {
    echo -e "${BLUE}检查 Docker（可选）...${NC}"
    if command -v docker &> /dev/null; then
        echo -e "${GREEN}✅ Docker 已安装: $(docker --version)${NC}"
        if command -v docker-compose &> /dev/null; then
            echo -e "${GREEN}✅ Docker Compose 已安装: $(docker-compose --version)${NC}"
        fi
    else
        echo -e "${YELLOW}⚠️  Docker 未安装，将使用本地开发模式${NC}"
    fi
}

# 安装依赖
install_dependencies() {
    echo -e "${BLUE}安装项目依赖...${NC}"
    
    # 安装根目录依赖
    if [ -f "package.json" ]; then
        echo -e "${BLUE}安装根目录依赖...${NC}"
        npm install
    fi
    
    # 安装前端依赖
    if [ -d "frontend" ] && [ -f "frontend/package.json" ]; then
        echo -e "${BLUE}安装前端依赖...${NC}"
        cd frontend
        npm install
        cd ..
    fi
    
    # 安装后端依赖
    if [ -d "backend" ] && [ -f "backend/package.json" ]; then
        echo -e "${BLUE}安装后端依赖...${NC}"
        cd backend
        npm install
        cd ..
    fi
    
    echo -e "${GREEN}✅ 依赖安装完成${NC}"
}

# 检查环境变量
check_env_files() {
    echo -e "${BLUE}检查环境变量文件...${NC}"
    
    # 检查后端环境变量
    if [ ! -f "backend/.env" ]; then
        echo -e "${YELLOW}⚠️  后端 .env 文件不存在，创建默认配置...${NC}"
        cp backend/.env.example backend/.env 2>/dev/null || echo "请手动创建 backend/.env 文件"
    fi
    
    # 检查前端环境变量
    if [ ! -f "frontend/.env" ]; then
        echo -e "${YELLOW}⚠️  前端 .env 文件不存在，创建默认配置...${NC}"
        cat > frontend/.env << EOF
VITE_API_BASE_URL=http://localhost:3000
VITE_APP_TITLE=DuelForge
VITE_APP_VERSION=1.0.0
EOF
    fi
    
    echo -e "${GREEN}✅ 环境变量检查完成${NC}"
}

# 数据库设置
setup_database() {
    echo -e "${BLUE}设置数据库...${NC}"
    
    if [ -d "backend" ]; then
        cd backend
        
        # 检查是否有 Prisma
        if [ -f "prisma/schema.prisma" ]; then
            echo -e "${BLUE}生成 Prisma 客户端...${NC}"
            npx prisma generate || echo -e "${YELLOW}⚠️  Prisma 客户端生成失败，请检查数据库配置${NC}"
            
            echo -e "${BLUE}运行数据库迁移...${NC}"
            npx prisma migrate dev --name init || echo -e "${YELLOW}⚠️  数据库迁移失败，请检查数据库连接${NC}"
        fi
        
        cd ..
    fi
    
    echo -e "${GREEN}✅ 数据库设置完成${NC}"
}

# 启动开发服务器
start_dev_servers() {
    echo -e "${BLUE}启动开发服务器...${NC}"
    
    # 检查是否安装了 concurrently
    if ! npm list concurrently &> /dev/null; then
        echo -e "${YELLOW}⚠️  concurrently 未安装，将分别启动前后端${NC}"
        
        # 启动后端
        echo -e "${BLUE}启动后端服务器...${NC}"
        cd backend
        npm run dev &
        BACKEND_PID=$!
        cd ..
        
        # 等待后端启动
        sleep 3
        
        # 启动前端
        echo -e "${BLUE}启动前端服务器...${NC}"
        cd frontend
        npm run dev &
        FRONTEND_PID=$!
        cd ..
        
        echo -e "${GREEN}✅ 开发服务器已启动${NC}"
        echo -e "${GREEN}   前端: http://localhost:8086${NC}"
        echo -e "${GREEN}   后端: http://localhost:3000${NC}"
        echo -e "${GREEN}   API文档: http://localhost:3000/api-docs${NC}"
        
        # 等待用户中断
        echo -e "${YELLOW}按 Ctrl+C 停止服务器${NC}"
        trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT
        wait
    else
        # 使用 concurrently 同时启动
        npm run dev
    fi
}

# 显示帮助信息
show_help() {
    echo -e "${BLUE}DuelForge 开发环境启动脚本${NC}"
    echo ""
    echo "用法: $0 [选项]"
    echo ""
    echo "选项:"
    echo "  --help, -h     显示帮助信息"
    echo "  --install, -i  只安装依赖，不启动服务器"
    echo "  --setup, -s    只设置环境，不启动服务器"
    echo "  --docker, -d   使用 Docker 启动"
    echo ""
}

# 使用 Docker 启动
start_with_docker() {
    echo -e "${BLUE}使用 Docker 启动开发环境...${NC}"
    
    if ! command -v docker &> /dev/null; then
        echo -e "${RED}❌ Docker 未安装${NC}"
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        echo -e "${RED}❌ Docker Compose 未安装${NC}"
        exit 1
    fi
    
    echo -e "${BLUE}启动 Docker 服务...${NC}"
    docker-compose up --build
}

# 主函数
main() {
    case "$1" in
        --help|-h)
            show_help
            exit 0
            ;;
        --install|-i)
            check_node_version
            check_npm_version
            install_dependencies
            exit 0
            ;;
        --setup|-s)
            check_node_version
            check_npm_version
            check_env_files
            setup_database
            exit 0
            ;;
        --docker|-d)
            start_with_docker
            exit 0
            ;;
        *)
            check_node_version
            check_npm_version
            check_docker
            install_dependencies
            check_env_files
            setup_database
            start_dev_servers
            ;;
    esac
}

# 运行主函数
main "$@"