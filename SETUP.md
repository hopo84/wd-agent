# WD-Agent 快速上手指南

## 🚀 快速启动（10分钟）

### 1. 前置要求

确保已安装：
- **Node.js** 18+ (`node --version`)
- **Python** 3.9+ (`python3 --version`)
- **OpenCode** (`npm install -g opencode-ai`)

### 2. 安装依赖

```bash
cd /Users/hopo/Documents/code/learn/wd-agent

# 安装后端依赖
cd backend
npm install

# 安装 Python 依赖（MCP servers）
cd ../mcp-servers
pip3 install -r requirements.txt

# 返回项目根目录
cd ..
```

### 3. 配置环境变量

```bash
cp .env.example .env
```

编辑 `.env` 文件，至少配置：
```env
OPENCODE_API_KEY=your_api_key_here  # 从 https://opencode.ai/zen 获取
OPENCODE_WORKSPACE=/Users/hopo/Documents/code/learn/wd-agent/workspace
```

### 4. 配置 OpenCode 加载自定义 Agents

```bash
# 创建软链接让 OpenCode 识别项目中的 agents
mkdir -p ~/.config/opencode/agents
ln -sf "$(pwd)/agents"/* ~/.config/opencode/agents/
```

### 5. 测试 MCP Servers

```bash
cd mcp-servers/chart-generator
python3 server.py list
# 应该显示可用的工具列表

cd ../file-parser
python3 server.py list
```

### 6. 启动后端服务

```bash
cd backend
npm run dev
```

应该看到：
```
🚀 WD-Agent backend running on http://localhost:4000
⏰ Scheduler service initialized
```

### 7. 测试 API

新开一个终端：

```bash
# 健康检查
curl http://localhost:4000/health

# 查看可用 agents
curl http://localhost:4000/api/agents

# 测试文件上传（需要先准备一个测试文件）
curl -X POST http://localhost:4000/api/upload \
  -F "file=@test.xlsx" \
  -F "task=解析这个 Excel 文件"
```

## 📝 使用示例

### 示例 1: 上传文件并解析

```bash
# 准备测试数据
echo -e "Month,Sales\nJan,100\nFeb,150\nMar,200" > test.csv

# 上传并分析
curl -X POST http://localhost:4000/api/upload \
  -F "file=@test.csv" \
  -F "task=分析销售数据并总结趋势"
```

### 示例 2: 生成图表

```bash
curl -X POST http://localhost:4000/api/charts/generate \
  -H "Content-Type: application/json" \
  -d '{
    "data": {
      "months": ["Jan", "Feb", "Mar"],
      "sales": [100, 150, 200]
    },
    "type": "bar",
    "title": "月度销售趋势"
  }'
```

### 示例 3: 创建 PPT

```bash
curl -X POST http://localhost:4000/api/ppt/create \
  -H "Content-Type": application/json" \
  -d '{
    "title": "销售报告",
    "slides": [
      {
        "title": "概览",
        "bullets": [
          "总销售额: $450",
          "增长率: 50%",
          "最佳月份: March"
        ]
      }
    ]
  }'
```

### 示例 4: 创建定时任务

```bash
curl -X POST http://localhost:4000/api/scheduler/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "name": "每日报告",
    "cron": "0 9 * * *",
    "agent": "data-analyst",
    "prompt": "生成昨日数据分析报告"
  }'
```

## 🔧 故障排查

### OpenCode 无法找到 agents

```bash
# 确认 agents 链接正确
ls -la ~/.config/opencode/agents/

# 手动测试 agent
opencode --agent file-processor --prompt "测试"
```

### MCP Server 报错

```bash
# 检查 Python 依赖
pip3 list | grep pandas

# 重新安装
pip3 install -r mcp-servers/requirements.txt
```

### 后端启动失败

```bash
# 检查端口占用
lsof -i :4000

# 查看详细错误
cd backend
npm run dev 2>&1 | tee debug.log
```

## 📚 下一步

- 阅读 [README.md](./README.md) 了解完整功能
- 查看 [agents/](./agents/) 目录学习如何创建自定义 agent
- 浏览 [mcp-servers/](./mcp-servers/) 了解工具扩展机制

## 💡 提示

- 所有上传的文件保存在 `workspace/uploads/`
- 生成的图表和 PPT 在 `workspace/outputs/`
- 日志输出在后端控制台查看
- 使用 `Ctrl+C` 停止服务

祝使用愉快！🎉
