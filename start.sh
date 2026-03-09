#!/bin/bash

# WD-Agent 快速启动脚本

echo "🚀 Starting WD-Agent..."

# 检查依赖
command -v node >/dev/null 2>&1 || { echo "❌ Node.js not found. Please install Node.js 18+"; exit 1; }
command -v python3 >/dev/null 2>&1 || { echo "❌ Python not found. Please install Python 3.9+"; exit 1; }
command -v opencode >/dev/null 2>&1 || { echo "❌ OpenCode not found. Run: npm install -g opencode-ai"; exit 1; }

# 进入项目目录
cd "$(dirname "$0")"

# 检查 .env 文件
if [ ! -f .env ]; then
    echo "⚠️  .env file not found. Creating from template..."
    cp .env.example .env
    echo "📝 Please edit .env and add your API keys"
    exit 1
fi

# 确保目录存在
mkdir -p workspace/uploads workspace/outputs

# 链接 agents 到 OpenCode 配置目录
echo "🔗 Linking custom agents..."
mkdir -p ~/.config/opencode/agents
for agent in agents/*.md; do
    agent_name=$(basename "$agent")
    ln -sf "$(pwd)/$agent" "$HOME/.config/opencode/agents/$agent_name" 2>/dev/null || true
done

# 启动后端
echo "🖥️  Starting backend server..."
cd backend

if [ ! -d node_modules ]; then
    echo "📦 Installing backend dependencies..."
    npm install
fi

# 使用 nohup 在后台运行
nohup npm run dev > ../backend.log 2>&1 &
BACKEND_PID=$!
echo "✅ Backend started (PID: $BACKEND_PID)"

cd ..

# 等待几秒让后端启动
echo "⏳ Waiting for backend to start..."
sleep 3

# 检查后端是否运行
if curl -s http://localhost:4000/health > /dev/null; then
    echo "✅ Backend is running on http://localhost:4000"
else
    echo "❌ Backend failed to start. Check backend.log for details"
    kill $BACKEND_PID 2>/dev/null
    exit 1
fi

echo ""
echo "═══════════════════════════════════════"
echo "  WD-Agent is ready! 🎉"
echo "═══════════════════════════════════════"
echo ""
echo "  Backend:  http://localhost:4000"
echo "  API Docs: http://localhost:4000/health"
echo ""
echo "  Logs: tail -f backend.log"
echo "  Stop:  kill $BACKEND_PID"
echo ""
echo "  Quick test:"
echo "  curl http://localhost:4000/api/agents"
echo ""
echo "═══════════════════════════════════════"
