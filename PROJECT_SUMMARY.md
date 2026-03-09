# WD-Agent 项目总结

## 📋 项目概述

**WD-Agent** 是一个基于 OpenCode 构建的通用 AI Agent 产品，提供文件解析、数据分析、图表生成、PPT 创建和定时任务等功能。

## 🏗️ 架构设计

### 核心组件

```
wd-agent/
├── backend/              # Express.js 后端服务
│   ├── src/api/         # REST API 路由
│   ├── src/opencode/    # OpenCode 客户端封装
│   ├── src/scheduler/   # 定时任务服务
│   └── src/services/    # 业务逻辑服务
│
├── agents/              # OpenCode 自定义 agents
│   ├── file-processor.md        # 文件解析 agent
│   ├── chart-maker.md           # 图表生成 agent
│   ├── presentation-builder.md # PPT 生成 agent
│   └── data-analyst.md          # 数据分析编排 agent
│
├── mcp-servers/         # MCP 工具服务器
│   ├── file-parser/     # Python: 文件解析工具
│   ├── chart-generator/ # Python: 图表生成工具
│   └── ppt-generator/   # Python: PPT 生成工具
│
└── workspace/           # OpenCode 工作区
    ├── uploads/         # 用户上传文件
    └── outputs/         # 生成的输出文件
```

### 技术栈

**后端**
- Node.js + TypeScript
- Express.js (Web 框架)
- node-cron (定时任务调度)
- Multer (文件上传)

**AI/Agent**
- OpenCode (Agent 引擎)
- MCP (Model Context Protocol)
- 自定义 Agents (Markdown 配置)

**数据处理**
- Python 3.9+
- pandas (Excel/CSV 处理)
- pdfplumber (PDF 解析)
- python-docx (Word 处理)
- matplotlib/seaborn (图表生成)
- python-pptx (PPT 生成)

## 🎯 核心功能实现

### 1. 文件上传与解析

**流程：**
```
用户上传文件 → 后端保存 → OpenCode file-processor agent → 
MCP file-parser 工具 → 解析数据 → 返回结构化结果
```

**支持格式：**
- Excel (.xlsx, .xls)
- PDF (.pdf)
- Word (.docx)
- CSV (.csv)

**API 端点：**
```
POST /api/upload
Body: multipart/form-data
  - file: 文件
  - task: 任务描述
```

### 2. 图表生成

**流程：**
```
数据输入 → chart-maker agent → MCP chart-generator 工具 → 
生成图表 (matplotlib) → 保存为 PNG → 返回文件路径
```

**支持类型：**
- 柱状图 (bar)
- 折线图 (line)
- 饼图 (pie)
- 散点图 (scatter)
- 热力图 (heatmap)

**API 端点：**
```
POST /api/charts/generate
Body: {
  data: object,
  type: string,
  title: string,
  options: object
}
```

### 3. PPT 生成

**流程：**
```
内容结构 → presentation-builder agent → MCP ppt-generator 工具 →
创建 PPT (python-pptx) → 保存为 .pptx → 返回文件路径
```

**功能：**
- 标题页
- 内容页（支持 bullet points）
- 插入图片/图表
- 自动格式化

**API 端点：**
```
POST /api/ppt/create
Body: {
  title: string,
  slides: [
    { title, bullets, image }
  ]
}
```

### 4. 定时任务

**流程：**
```
创建任务 → SchedulerService → node-cron → 
定时触发 → OpenCode agent 执行 → 结果处理
```

**功能：**
- Cron 表达式调度
- 任务 CRUD 管理
- 手动触发
- 执行历史记录

**API 端点：**
```
GET    /api/scheduler/tasks      # 列表
POST   /api/scheduler/tasks      # 创建
PUT    /api/scheduler/tasks/:id  # 更新
DELETE /api/scheduler/tasks/:id  # 删除
POST   /api/scheduler/tasks/:id/run  # 手动触发
```

### 5. Agent 编排

**核心 Agent：data-analyst**

作为编排器，协调其他专门 agents：

```markdown
用户请求: "分析 sales.xlsx 并创建报告"

data-analyst agent:
  ↓
  1. @file-processor 解析 Excel
  ↓
  2. @chart-maker 生成趋势图
  ↓
  3. @presentation-builder 创建 PPT
  ↓
  返回综合结果
```

## 🔌 扩展性设计

### Agent 扩展

在 `agents/` 目录创建新的 `.md` 文件：

```markdown
---
description: Custom agent description
mode: subagent
model: anthropic/claude-sonnet-4-20250514
tools:
  write: true
  bash: true
---

Agent system prompt and instructions...
```

OpenCode 自动加载并提供给系统使用。

### MCP Tool 扩展

在 `mcp-servers/` 创建新的 Python 服务器：

1. 实现工具类
2. 定义工具 schema
3. 注册到 OpenCode 配置
4. Agent 即可调用

### API 扩展

在 `backend/src/api/` 添加新路由：

```typescript
// 新功能路由
const myRouter = Router();
myRouter.post('/my-endpoint', async (req, res) => {
  const opencode = new OpenCodeClient();
  const result = await opencode.invokeAgent({
    agent: 'my-custom-agent',
    prompt: req.body.prompt
  });
  res.json(result);
});
```

## 📊 数据流示例

### 完整工作流：用户上传 Excel → 生成报告

```
1. 用户上传 sales.xlsx
   POST /api/upload

2. 后端保存文件
   → workspace/uploads/sales.xlsx

3. 调用 data-analyst agent
   → OpenCode 启动 agent 会话

4. data-analyst 调用子 agents
   → @file-processor: 解析 Excel
      → MCP file-parser: pandas 读取数据
      → 返回: { data, columns, rows }
   
   → @chart-maker: 生成图表
      → MCP chart-generator: matplotlib 绘图
      → 返回: workspace/outputs/chart_123.png
   
   → @presentation-builder: 创建 PPT
      → MCP ppt-generator: python-pptx 创建
      → 返回: workspace/outputs/presentation_123.pptx

5. 返回结果给用户
   {
     "success": true,
     "data": {
       "summary": "...",
       "chart": "/outputs/chart_123.png",
       "ppt": "/outputs/presentation_123.pptx"
     }
   }
```

## 🚀 部署建议

### 开发环境

```bash
./start.sh  # 一键启动
```

### 生产环境

```bash
# Docker 部署
docker-compose up -d

# 或手动部署
cd backend && npm run build && npm start
```

### 监控

- 后端日志: `backend.log`
- OpenCode 日志: `~/.openclaw/logs/`
- 任务执行: SchedulerService 控制台输出

## 🎯 核心优势

1. **模块化架构**
   - Backend / Agents / MCP Servers 独立
   - 每个组件可单独测试和部署

2. **标准化协议**
   - 基于 MCP 的工具扩展
   - OpenCode Agent 标准

3. **易于扩展**
   - 新 Agent: 只需添加 .md 文件
   - 新工具: 实现 MCP server
   - 新 API: 添加 Express 路由

4. **开源生态**
   - 基于 OpenCode 开源项目
   - 可复用社区 agents 和工具

## 📝 下一步优化

### Phase 1 (已完成)
- ✅ 基础架构搭建
- ✅ 文件上传和解析
- ✅ 图表和 PPT 生成
- ✅ 定时任务系统
- ✅ 自定义 Agents

### Phase 2 (建议实现)
- [ ] 前端 UI (React + Tailwind)
- [ ] 用户认证和权限
- [ ] 数据库持久化 (PostgreSQL)
- [ ] 任务队列 (Bull + Redis)
- [ ] WebSocket 实时通知

### Phase 3 (未来规划)
- [ ] Agent 市场/插件商店
- [ ] 多租户支持
- [ ] 高级数据分析功能
- [ ] 集成第三方服务 (Slack, Email)
- [ ] 监控和日志系统

## 💡 使用建议

1. **从简单任务开始**
   - 先测试单个功能（上传、图表、PPT）
   - 逐步组合复杂工作流

2. **善用 data-analyst agent**
   - 它是编排器，可以协调多个子任务
   - 用自然语言描述需求

3. **自定义 agents**
   - 根据业务需求创建专门 agents
   - 在 `agents/` 目录添加 .md 文件

4. **监控资源使用**
   - OpenCode 调用 LLM 有成本
   - 使用定时任务时注意频率

## 📚 参考资源

- [OpenCode 文档](https://opencode.ai/docs)
- [MCP 协议规范](https://modelcontextprotocol.io/)
- [项目 README](./README.md)
- [快速上手指南](./SETUP.md)

---

**项目已就绪！开始构建你的 AI Agent 应用吧！** 🚀
