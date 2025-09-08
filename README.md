# CreateLed Chat - 智能对话应用

基于 Vue 3 + Nuxt 3 构建的现代化 AI 对话应用，支持实时流式传输、多模态交互和智能推理展示。

## ✨ 功能特性

### 🚀 核心功能
- **实时流式对话**：支持 SSE 流式传输，实时显示 AI 回复内容
- **智能推理展示**：可视化 AI 思考过程，提供透明的推理链路
- **多模态交互**：支持文本、图片等多种输入方式
- **会话管理**：完整的对话历史记录和会话切换功能
- **响应式设计**：适配各种屏幕尺寸，提供优秀的用户体验

### 🎯 技术亮点
- **Vue 3 Composition API**：使用最新的 Vue 3 语法和响应式系统
- **TypeScript 全覆盖**：完整的类型安全保障
- **组件化架构**：高度模块化的组件设计
- **实时数据同步**：基于 reactive 的响应式数据管理
- **流式数据处理**：高效的 SSE 数据流处理机制

## 🛠️ 技术栈

### 前端框架
- **Vue 3** ^3.3.0 - 渐进式 JavaScript 框架
- **Nuxt 3** - 全栈 Vue 框架
- **TypeScript** - 类型安全的 JavaScript 超集

### UI 组件
- **Ant Design Vue** ^4.x - 企业级 UI 设计语言
- **vue-element-plus-x** - 扩展 UI 组件库
- **Iconify/Vue** - 统一图标解决方案

### 开发工具
- **Vite** ^5.0.0 - 下一代前端构建工具
- **ESLint** - 代码质量检查
- **pnpm** - 高效的包管理器

### AI 服务
- **OpenAI API** - AI 对话能力
- **DeepSeek** - 深度学习模型集成
- **SSE (Server-Sent Events)** - 实时数据流传输

## 📁 项目结构

```
createled-chat/
├── component/                 # 核心组件
│   ├── ChatWindow.vue        # 主聊天窗口
│   └── EChat/               # 聊天相关组件
│       ├── EBubble.vue      # 消息气泡组件
│       ├── EConversations.vue # 会话列表
│       ├── ESender.vue      # 消息发送器
│       ├── EWelcome.vue     # 欢迎页面
│       ├── EXMarkdown.vue   # Markdown 渲染
│       └── EAttachments.vue # 附件处理
├── pages/                   # 页面路由
│   ├── index.vue           # 首页
│   └── chat/               # 聊天页面
├── server/                  # 服务端 API
│   └── api/                # API 接口
│       ├── ai-request.post.ts    # AI 请求处理
│       ├── conversations.get.ts  # 会话管理
│       └── messages.get.ts       # 消息处理
├── assets/                  # 静态资源
├── utils/                   # 工具函数
└── public/                  # 公共文件
```

## 🚀 快速开始

### 环境要求
- Node.js >= 18.0.0
- pnpm >= 8.0.0 (推荐)

### 安装依赖

```bash
# 使用 pnpm (推荐)
pnpm install

# 或使用 npm
npm install

# 或使用 yarn
yarn install
```

### 环境配置

1. 复制环境变量文件：
```bash
cp .env.example .env
```

2. 配置 AI 服务密钥：
```env
# .env
OPENAI_API_KEY=your_openai_api_key
DEEPSEEK_API_KEY=your_deepseek_api_key
```

### 开发服务器

启动开发服务器 `http://localhost:3000`：

```bash
# pnpm
pnpm dev

# npm
npm run dev

# yarn
yarn dev
```

## 📦 构建部署

### 生产构建

```bash
# pnpm
pnpm build

# npm
npm run build

# yarn
yarn build
```

### 本地预览

```bash
# pnpm
pnpm preview

# npm
npm run preview

# yarn
yarn preview
```

### 部署选项

项目支持多种部署方式：

- **Vercel**：零配置部署，已包含 `vercel.json` 配置
- **Netlify**：包含 `netlify.toml` 配置文件
- **自托管**：支持 Docker 容器化部署

## 🔧 开发指南

### 代码规范

- 使用 **TypeScript** 进行类型安全开发
- 遵循 **Vue 3 Composition API** 最佳实践
- 使用 **ESLint** 保证代码质量
- 组件命名采用 **PascalCase**
- 文件命名采用 **kebab-case**

### 组件开发

```vue
<script setup lang="ts">
import { ref, reactive } from 'vue'

// 使用 TypeScript 接口定义
interface MessageItem {
  id: string
  content: string
  timestamp: number
}

// 响应式数据
const messages = reactive<MessageItem[]>([])
const loading = ref(false)
</script>

<template>
  <div class="chat-container">
    <!-- 组件内容 -->
  </div>
</template>

<style scoped>
.chat-container {
  /* 样式定义 */
}
</style>
```

### API 开发

```typescript
// server/api/example.post.ts
export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  
  // 处理逻辑
  return {
    success: true,
    data: result
  }
})
```

## 🎯 核心功能实现

### 流式对话

项目实现了完整的 SSE 流式传输机制：

1. **客户端**：使用 `fetch` API 处理流式响应
2. **服务端**：返回 `text/event-stream` 格式数据
3. **数据处理**：实时解析 JSON 数据并更新 UI
4. **响应式更新**：基于 Vue 3 reactive 系统自动更新视图

### 智能推理展示

- 实时显示 AI 思考过程
- 支持推理内容的流式更新
- 可视化推理链路和逻辑步骤

### 会话管理

- 支持多会话并行
- 会话历史持久化
- 智能会话标题生成

## 📋 开发计划

### 已完成 ✅
- [x] 基础聊天界面
- [x] 流式数据传输
- [x] 智能推理展示
- [x] 响应式数据管理
- [x] 组件化架构
- [x] 第一次提问自动修改会话标题
- [x] 会话标题可修改
- [x] 会话列表可删除功能

### 进行中 🚧
- [ ] 第一次提问自动修改会话标题
- [ ] 会话标题可修改
- [ ] 会话列表可删除功能

### 计划中 📅
- [ ] 用户认证系统
- [ ] 提问时上传附件
- [ ] 多语言支持
- [ ] 主题切换功能
- [ ] 消息搜索功能
- [ ] 导出对话记录

## 🤝 贡献指南

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

### 提交规范

使用 [Conventional Commits](https://conventionalcommits.org/) 规范：

- `feat`: 新功能
- `fix`: 修复问题
- `docs`: 文档更新
- `style`: 代码格式调整
- `refactor`: 代码重构
- `test`: 测试相关
- `chore`: 构建过程或辅助工具的变动

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 🙏 致谢

感谢以下开源项目的支持：

- [Vue.js](https://vuejs.org/) - 渐进式 JavaScript 框架
- [Nuxt.js](https://nuxt.com/) - Vue.js 全栈框架
- [Ant Design Vue](https://antdv.com/) - 企业级 UI 组件库
- [TypeScript](https://www.typescriptlang.org/) - JavaScript 的超集

---

**CreateLed Chat** - 让 AI 对话更智能、更透明、更高效 🚀
