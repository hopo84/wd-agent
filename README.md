# WD-Agent

基于 OpenCode 构建的通用 AI Agent 产品，支持文件解析、图表生成、PPT 创建、定时任务等功能。

## 🎯 功能特性

- ✅ **文件上传与解析** - 支持 Excel, PDF, Word, CSV 等格式
- ✅ **智能图表生成** - 柱状图、折线图、饼图、散点图等
- ✅ **PPT 自动生成** - 从数据自动创建演示文稿
- ✅ **定时任务调度** - 支持 cron 表达式的定时任务
- ✅ **Skills 扩展系统** - 基于 MCP 的插件化架构
- ✅ **多 Agent 编排** - 灵活的 agent 组合和调用

## 📁 项目结构

```
wd-agent/
├── backend/              # 后端服务
│   ├── src/
│   │   ├── api/         # REST API 路由
│   │   ├── services/    # 业务逻辑
│   │   ├── opencode/    # OpenCode 客户端封装
│   │   └── scheduler/   # 定时任务服务
│   ├── package.json
│   └── tsconfig.json
├── frontend/            # 前端界面
│   ├── src/
│   │   ├── components/  # React 组件
│   │   ├── pages/       # 页面
│   │   └── api/         # API 调用
│   ├── package.json
│   └── vite.config.ts
├── agents/              # OpenCode 自定义 agents
│   ├── file-processor.md
│   ├── chart-maker.md
│   ├── presentation-builder.md
│   └── data-analyst.md
├── mcp-servers/         # MCP 工具服务器
│   ├── file-parser/
│   ├── chart-generator/
│   └── ppt-generator/
├── workspace/           # OpenCode 工作区
├── docker-compose.yml   # Docker 编排
└── README.md
```

## 🚀 快速开始

### 前置要求

- Node.js >= 18
- Python >= 3.9
- OpenCode CLI (`npm install -g opencode-ai`)
- Docker (可选)

### 安装

```bash
# 1. 克隆并进入项目
cd /Users/hopo/Documents/code/learn/wd-agent

# 2. 安装后端依赖
cd backend
npm install

# 3. 安装前端依赖
cd ../frontend
npm install

# 4. 安装 Python 依赖（用于 MCP servers）
cd ../mcp-servers
pip install -r requirements.txt

# 5. 配置 OpenCode
opencode --version  # 确认安装成功
```

### 配置

1. 复制环境变量模板：
```bash
cp .env.example .env
```

2. 编辑 `.env` 配置 API keys：
```env
# LLM Provider (OpenCode Zen 推荐)
OPENCODE_API_KEY=your_api_key_here

# 或使用其他提供商
ANTHROPIC_API_KEY=your_key
OPENAI_API_KEY=your_key

# 数据库
DATABASE_URL=postgresql://user:pass@localhost:5432/wd_agent

# Redis
REDIS_URL=redis://localhost:6379
```

### 运行

#### 开发模式

```bash
# 终端 1: 启动后端
cd backend
npm run dev

# 终端 2: 启动前端
cd frontend
npm run dev

# 终端 3: 启动 MCP servers
cd mcp-servers
npm run start
```

#### 生产模式（Docker）

```bash
docker-compose up -d
```

访问：
- 前端: http://localhost:3000
- 后端 API: http://localhost:4000
- API 文档: http://localhost:4000/docs

## 📖 使用指南

### 1. 文件上传和解析

```bash
# 上传 Excel 文件
curl -X POST http://localhost:4000/api/upload \
  -F "file=@sales-data.xlsx" \
  -F "task=分析销售数据并生成月度趋势图"
```

### 2. 生成图表

```javascript
// 前端调用示例
const result = await fetch('/api/charts/generate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    data: { months: ['Jan', 'Feb', 'Mar'], sales: [100, 150, 200] },
    type: 'bar',
    title: '月度销售趋势'
  })
});
```

### 3. 创建定时任务

```javascript
// 每天早上 9 点生成报告
await fetch('/api/scheduler/tasks', {
  method: 'POST',
  body: JSON.stringify({
    name: '每日销售报告',
    cron: '0 9 * * *',
    agent: 'data-analyst',
    prompt: '生成昨日销售数据报告'
  })
});
```

## 🧩 自定义 Agent

在 `agents/` 目录创建 markdown 文件：

```markdown
# agents/my-custom-agent.md
---
description: My custom agent for specific tasks
mode: subagent
model: anthropic/claude-sonnet-4-20250514
tools:
  write: true
  bash: true
---

You are a specialized agent for...
```

## 🔌 扩展 MCP Tools

在 `mcp-servers/` 创建新的 MCP server：

```typescript
// mcp-servers/my-tool/index.ts
import { Server } from "@modelcontextprotocol/sdk/server";

const server = new Server({ name: "my-tool", version: "1.0.0" });

server.setRequestHandler("tools/list", async () => ({
  tools: [
    {
      name: "my_function",
      description: "Does something useful",
      inputSchema: { /* ... */ }
    }
  ]
}));

// 实现工具逻辑...
```

## 🛠️ 技术栈

### 后端
- **Node.js + TypeScript** - 运行时
- **Express** - Web 框架
- **Prisma** - ORM
- **Bull** - 任务队列（定时任务）
- **node-cron** - Cron 调度

### 前端
- **React 18** - UI 框架
- **Vite** - 构建工具
- **Tailwind CSS** - 样式
- **React Query** - 数据请求
- **Zustand** - 状态管理

### AI/Agent
- **OpenCode** - Agent 核心引擎
- **MCP (Model Context Protocol)** - 工具标准

### 数据处理
- **Python** - 数据处理脚本
- **pandas** - Excel/CSV 处理
- **matplotlib/seaborn** - 图表生成
- **python-pptx** - PPT 生成
- **pdfplumber** - PDF 解析

## 📚 API 文档

### 文件上传
```
POST /api/upload
Content-Type: multipart/form-data

Body:
  - file: File (required)
  - task: string (required) - 描述要执行的任务

Response:
{
  "success": true,
  "data": {
    "file_info": {...},
    "parsed_content": {...},
    "outputs": [...]
  }
}
```

### 生成图表
```
POST /api/charts/generate

Body:
{
  "data": object,
  "type": "bar" | "line" | "pie" | "scatter",
  "options": {...}
}

Response:
{
  "success": true,
  "chart_url": "/outputs/chart_123.png"
}
```

### 创建 PPT
```
POST /api/ppt/create

Body:
{
  "title": string,
  "slides": [
    {
      "title": string,
      "bullets": string[],
      "image": string (optional)
    }
  ]
}

Response:
{
  "success": true,
  "ppt_url": "/outputs/presentation_123.pptx"
}
```

### 定时任务
```
POST /api/scheduler/tasks
GET /api/scheduler/tasks
DELETE /api/scheduler/tasks/:id
PUT /api/scheduler/tasks/:id
```

## 🧪 测试

```bash
# 后端单元测试
cd backend
npm test

# 前端测试
cd frontend
npm test

# E2E 测试
npm run test:e2e
```

## 📦 部署

### Docker 部署

```bash
docker-compose -f docker-compose.prod.yml up -d
```

### 手动部署

```bash
# 构建前端
cd frontend
npm run build

# 构建后端
cd backend
npm run build

# 启动服务
pm2 start ecosystem.config.js
```

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 License

MIT

## 🙏 致谢

- [OpenCode](https://github.com/anomalyco/opencode) - 核心 Agent 引擎
- [Model Context Protocol](https://modelcontextprotocol.io/) - 工具协议标准
