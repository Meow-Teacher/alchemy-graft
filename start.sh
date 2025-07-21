#!/bin/bash

echo "🚀 启动数据源管理工具..."

# 检查Python是否安装
if ! command -v python3 &> /dev/null; then
    echo "❌ 错误: 请先安装Python 3.7+"
    exit 1
fi

# 检查Node.js是否安装
if ! command -v node &> /dev/null; then
    echo "❌ 错误: 请先安装Node.js 14+"
    exit 1
fi

# 安装Python依赖
echo "📦 安装Python依赖..."
pip install -r requirements.txt

# 安装前端依赖
echo "📦 安装前端依赖..."
npm install

# 启动后端服务
echo "🔧 启动后端服务..."
cd backend
python main.py &
BACKEND_PID=$!

# 等待后端启动
sleep 5

# 返回根目录并启动前端
cd ..
echo "🎨 启动前端服务..."
npm start &
FRONTEND_PID=$!

echo "✅ 服务启动完成!"
echo "📍 前端地址: http://localhost:3000"
echo "📍 后端API: http://localhost:8000"
echo "📖 API文档: http://localhost:8000/docs"
echo ""
echo "按 Ctrl+C 停止所有服务"

# 等待用户中断
wait $FRONTEND_PID

# 清理进程
kill $BACKEND_PID 2>/dev/null
echo "🛑 服务已停止"