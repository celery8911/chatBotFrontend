# Cloudflare Workers + GraphQL + OpenAI 实施指南

本指南将帮助你从零开始创建 Cloudflare Workers，使用 GraphQL 连接 OpenAI API。

## 前置准备

### 1. 注册 Cloudflare 账号
- 访问 https://dash.cloudflare.com/sign-up
- 创建免费账号

### 2. 获取 OpenAI API Key
- 访问 https://platform.openai.com/api-keys
- 创建新的 API Key 并保存

### 3. 安装 Wrangler CLI
```bash
npm install -g wrangler
```

## 步骤 1: 创建 Workers 项目

在项目根目录的上一级创建 Workers 项目：

```bash
cd /Users/zhangqin/Desktop/web3-journey
mkdir chatBotWorker
cd chatBotWorker
npm init -y
```

## 步骤 2: 安装依赖

```bash
npm install hono @hono/graphql-server graphql graphql-tag
npm install -D wrangler @cloudflare/workers-types typescript
```

依赖说明：
- `hono`: 轻量级 Web 框架，专为 Cloudflare Workers 优化
- `@hono/graphql-server`: Hono 的 GraphQL 服务器插件
- `graphql`: GraphQL 核心库
- `graphql-tag`: GraphQL 查询标签

## 步骤 3: 创建项目文件

### 3.1 创建 `wrangler.toml` 配置文件

```toml
name = "chatbot-worker"
main = "src/index.ts"
compatibility_date = "2024-01-01"

[vars]
# 开发环境变量在这里设置（非敏感信息）

# 注意：敏感信息（如 OPENAI_API_KEY）需要通过命令行设置
# 运行: wrangler secret put OPENAI_API_KEY
```

### 3.2 创建 TypeScript 配置 `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2021",
    "lib": ["ES2021"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "types": ["@cloudflare/workers-types"],
    "jsx": "react",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules"]
}
```

### 3.3 创建主要源文件 `src/index.ts`

```typescript
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { graphqlServer } from '@hono/graphql-server'
import { buildSchema } from 'graphql'

// GraphQL Schema 定义
const schema = buildSchema(`
  type Message {
    role: String!
    content: String!
  }

  input MessageInput {
    role: String!
    content: String!
  }

  type Query {
    health: String!
  }

  type Mutation {
    chat(messages: [MessageInput!]!): String!
  }
`)

// 环境变量类型定义
type Env = {
  OPENAI_API_KEY: string
}

// GraphQL Resolvers
const createResolvers = (env: Env) => ({
  health: () => 'OK',

  chat: async ({ messages }: { messages: Array<{ role: string; content: string }> }) => {
    try {
      // 调用 OpenAI API
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: messages,
          stream: false, // 先用非流式测试
        }),
      })

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.statusText}`)
      }

      const data = await response.json()
      return data.choices[0].message.content
    } catch (error) {
      console.error('Chat error:', error)
      throw new Error('Failed to get response from AI')
    }
  },
})

// 创建应用
const app = new Hono<{ Bindings: Env }>()

// 配置 CORS
app.use('/*', cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'], // 开发环境
  allowMethods: ['GET', 'POST', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}))

// GraphQL 端点
app.use('/graphql', async (c, next) => {
  const env = c.env
  const graphql = graphqlServer({
    schema,
    rootValue: createResolvers(env),
  })
  return graphql(c, next)
})

// 健康检查端点
app.get('/health', (c) => {
  return c.json({ status: 'ok' })
})

export default app
```

### 3.4 创建流式版本（推荐）`src/index-stream.ts`

```typescript
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { stream } from 'hono/streaming'

type Env = {
  OPENAI_API_KEY: string
}

const app = new Hono<{ Bindings: Env }>()

// 配置 CORS
app.use('/*', cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  allowMethods: ['GET', 'POST', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}))

// 流式聊天端点
app.post('/chat', async (c) => {
  try {
    const { messages } = await c.req.json()

    // 调用 OpenAI API (流式)
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${c.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: messages,
        stream: true,
      }),
    })

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.statusText}`)
    }

    // 返回流式响应
    return stream(c, async (stream) => {
      const reader = response.body?.getReader()
      const decoder = new TextDecoder()

      if (!reader) {
        throw new Error('No response body')
      }

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value, { stream: true })
        await stream.write(chunk)
      }
    })
  } catch (error) {
    console.error('Chat error:', error)
    return c.json({ error: 'Failed to process chat' }, 500)
  }
})

// 健康检查
app.get('/health', (c) => {
  return c.json({ status: 'ok' })
})

export default app
```

## 步骤 4: 配置环境变量

### 4.1 本地开发环境

创建 `.dev.vars` 文件（不要提交到 Git）：

```env
OPENAI_API_KEY=your_openai_api_key_here
```

### 4.2 生产环境

使用 Wrangler CLI 设置密钥：

```bash
wrangler secret put OPENAI_API_KEY
# 然后输入你的 OpenAI API Key
```

## 步骤 5: 本地测试

### 5.1 启动本地开发服务器

```bash
npx wrangler dev
```

默认运行在 http://localhost:8787

### 5.2 测试健康检查

```bash
curl http://localhost:8787/health
```

### 5.3 测试聊天（流式版本）

```bash
curl -X POST http://localhost:8787/chat \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [
      {"role": "user", "content": "你好"}
    ]
  }'
```

### 5.4 测试 GraphQL（如果使用 GraphQL 版本）

```bash
curl -X POST http://localhost:8787/graphql \
  -H "Content-Type: application/json" \
  -d '{
    "query": "mutation { chat(messages: [{role: \"user\", content: \"你好\"}]) }"
  }'
```

## 步骤 6: 部署到 Cloudflare

### 6.1 登录 Cloudflare

```bash
wrangler login
```

### 6.2 部署

```bash
wrangler deploy
```

部署成功后会得到一个 URL，例如：
`https://chatbot-worker.your-subdomain.workers.dev`

### 6.3 设置生产环境密钥

```bash
wrangler secret put OPENAI_API_KEY
```

## 步骤 7: 更新前端配置

修改前端项目的 `.env` 文件：

### 开发环境
```env
VITE_API_URL=http://localhost:8787
```

### 生产环境
```env
VITE_API_URL=https://chatbot-worker.your-subdomain.workers.dev
```

## 步骤 8: 更新前端 API 代码

由于使用了简单的 REST API 而非 GraphQL，前端的 `src/services/api.ts` 已经可以直接使用，无需修改。

但如果你想使用 GraphQL，需要安装客户端：

```bash
cd /Users/zhangqin/Desktop/web3-journey/chatBotFrontend
npm install graphql-request graphql
```

然后修改 `src/services/api.ts`:

```typescript
import { GraphQLClient, gql } from 'graphql-request'
import type { Message } from '../types/index.js';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8787';
const client = new GraphQLClient(`${API_URL}/graphql`);

export interface SendMessageOptions {
  messages: Message[];
  onChunk?: (chunk: string) => void;
  signal?: AbortSignal;
}

export async function sendMessage({
  messages,
}: SendMessageOptions): Promise<string> {
  const mutation = gql`
    mutation Chat($messages: [MessageInput!]!) {
      chat(messages: $messages)
    }
  `;

  const variables = {
    messages: messages.map(msg => ({
      role: msg.role,
      content: msg.content,
    })),
  };

  const data = await client.request(mutation, variables);
  return data.chat;
}
```

## 推荐方案：使用 REST 流式 API

我**强烈推荐**使用 REST 流式 API（`src/index-stream.ts`），因为：

1. ✅ GraphQL 不太适合流式传输
2. ✅ REST API 更简单，性能更好
3. ✅ 前端代码已经准备好支持流式 API
4. ✅ 无需额外的 GraphQL 客户端依赖

### 使用流式 REST API

在 `src/index.ts` 中使用上面的 `index-stream.ts` 内容，然后：

1. Worker 使用 `/chat` REST 端点
2. 前端的 `api.ts` 已经配置好流式支持
3. 无需修改前端代码

## 完整的项目结构

```
chatBotWorker/
├── src/
│   └── index.ts          # 主要源文件（使用流式版本）
├── .dev.vars             # 本地环境变量（不提交）
├── .gitignore
├── package.json
├── tsconfig.json
└── wrangler.toml         # Cloudflare Workers 配置
```

## 故障排查

### 问题 1: CORS 错误
**解决方案**: 确保在 Workers 中正确配置了 CORS，包括前端的 origin

### 问题 2: OpenAI API Key 无效
**解决方案**:
- 检查 `.dev.vars` 文件中的 key
- 确保生产环境使用 `wrangler secret put` 设置了 key

### 问题 3: 流式响应不工作
**解决方案**:
- 确保 Workers 使用了 `stream` 函数
- 检查前端 `api.ts` 中的流式处理逻辑

### 问题 4: 429 错误（速率限制）
**解决方案**: OpenAI API 有速率限制，考虑：
- 升级 OpenAI 账户
- 添加请求节流
- 实现重试逻辑

## 下一步优化

1. **添加错误处理**: 更好的错误消息和重试逻辑
2. **添加日志**: 使用 Cloudflare Analytics
3. **添加速率限制**: 防止滥用
4. **优化成本**: 使用 Cloudflare KV 缓存常见问题
5. **添加认证**: 保护你的 API

## 参考资源

- [Cloudflare Workers 文档](https://developers.cloudflare.com/workers/)
- [Hono 文档](https://hono.dev/)
- [OpenAI API 文档](https://platform.openai.com/docs/api-reference)
- [Wrangler CLI 文档](https://developers.cloudflare.com/workers/wrangler/)

## 总结

按照以上步骤，你将拥有：
- ✅ 一个运行在 Cloudflare Workers 上的后端
- ✅ 流式 AI 对话支持
- ✅ 完整的前后端集成
- ✅ 本地开发和生产部署环境

**推荐使用流式 REST API 方案，而不是 GraphQL**，因为它更适合这个用例。
