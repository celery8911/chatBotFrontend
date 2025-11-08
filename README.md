# AI Chat Frontend

一个类似 ChatGPT 的前端聊天界面，使用 React + TypeScript + Vite 构建。

## 功能特性

- ✅ **GraphQL 通信**: 通过 GraphQL mutation 与 Cloudflare Worker 交互
- ✅ **Markdown 渲染**: 完整支持 Markdown 语法和代码高亮
- ✅ **会话管理**: 创建、切换和删除多个会话
- ✅ **本地存储**: 会话数据保存在浏览器本地
- ✅ **深色模式**: 支持浅色/深色主题切换
- ✅ **响应式设计**: 完美适配移动端和桌面端
- ✅ **错误提示**: 友好的错误信息展示

## 技术栈

- **React 18**: UI 框架
- **TypeScript**: 类型安全
- **Vite**: 快速构建工具
- **Tailwind CSS**: 样式框架
- **React Markdown**: Markdown 渲染
- **React Syntax Highlighter**: 代码高亮
- **Lucide React**: 图标库

## 开始使用

### 1. 安装依赖

```bash
npm install
```

### 2. 配置 API

在项目根目录创建 `.env` 文件（或修改现有文件）：

```env
VITE_API_URL=https://your-worker.workers.dev
```

该地址应当指向 Worker 根路径，前端会自动请求 `https://your-worker.workers.dev/graphql`。

### 3. 启动开发服务器

```bash
npm run dev
```

访问 http://localhost:5173/ 即可查看应用。

### 4. 构建生产版本

```bash
npm run build
```

构建产出将生成在 `dist` 目录中。

## API 接口说明

前端通过 GraphQL mutation 与后端通信，所有请求都发送到 `/graphql`。

### Mutation: `sendMessage`

**请求示例**
```graphql
mutation SendMessage($messages: [MessageInput!]!) {
  sendMessage(messages: $messages) {
    content
  }
}
```

**变量示例**
```json
{
  "messages": [
    {
      "role": "user",
      "content": "你好"
    }
  ]
}
```

**响应示例**
```json
{
  "data": {
    "sendMessage": {
      "content": "你好！今天我能帮你什么？"
    }
  }
}
```

## 项目结构

```
chatBotFrontend/
├── public/              # 静态资源
├── src/
│   ├── components/      # React 组件
│   │   ├── ChatMessage.tsx
│   │   ├── ChatInput.tsx
│   │   ├── ChatContainer.tsx
│   │   ├── Sidebar.tsx
│   │   ├── ThemeToggle.tsx
│   │   ├── ErrorAlert.tsx
│   │   └── MarkdownRenderer.tsx
│   ├── hooks/           # 自定义 Hooks
│   │   ├── useChat.ts
│   │   ├── useTheme.ts
│   │   └── useLocalStorage.ts
│   ├── services/        # API 服务
│   │   └── api.ts
│   ├── types/           # TypeScript 类型
│   │   └── index.ts
│   ├── App.tsx          # 主应用组件
│   ├── main.tsx         # 入口文件
│   └── index.css        # 全局样式
├── .env                 # 环境变量
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.js
```

## 主要功能说明

### 会话管理

- 点击左侧边栏的 "New Chat" 创建新会话
- 点击会话项可切换到该会话
- 悬停在会话上会显示删除按钮

### 主题切换

点击右上角的太阳/月亮图标可切换浅色/深色主题，设置会自动保存。

### Markdown 支持

AI 回复支持完整的 Markdown 语法，包括：
- 标题
- 列表
- 代码块（带语法高亮）
- 表格
- 引用
- 链接

### 移动端适配

在移动设备上，侧边栏可以通过左上角的菜单按钮折叠/展开。

## 开发说明

### 环境要求

- Node.js 20.0.0+
- npm 9.6.4+

### 常用命令

```bash
# 开发模式
npm run dev

# 构建生产版本
npm run build

# 预览生产构建
npm run preview

# 代码检查
npm run lint
```

## 许可证

MIT
