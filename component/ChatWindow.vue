<template>
  <div class="chat-window">
    <!-- 侧边栏 -->
    <div class="sidebar">
      <div class="sidebar-header">
        <UButton
icon="i-lucide-plus" class='w-full' label="新对话" color="primary" variant="outline"
          @click="startNewChat" />
      </div>

      <div class="chat-list">
        <EConversations
:current-chat-id="currentChatId" :items="chatHistory" :load-more="loadMoreItems"
          :is-loading="isLoadingConversations" @menu-command="handleMenuCommand"
          @conversation-change="conversationsChange" />
      </div>
    </div>

    <!-- 主体区域 -->
    <div class="main-content">
      <!-- 聊天内容区域 -->
      <div ref="chatContentRef" class="chat-content">
        <EBubble v-if="messages.length > 0" ref="bubbleRef" :items="messages" />
        <EWelcome
v-else :welcome-title="welcomeTitle" :welcome-extra="welcomeExtra"
          :welcome-description="welcomeDescription" />
      </div>
      <div class="input-area">
        <ESender ref="editorSenderContainer" :sender-loading="senderLoading" @submit-sender="handleSubmitSender">
          <template v-if="attachmentsVisible" #header>
            <EAttachments />
          </template>
          <template #prefix>
            <div class="flex items-center">
              <UButton
icon="i-lucide-paperclip" color="neutral" size="sm" variant="outline"
                @click="attachmentsVisible = !attachmentsVisible" />
              <USelect v-model="modelValue" :items="modelItems" class="w-36 m-1" size="sm" />
            </div>
          </template>
        </ESender>
      </div>
      <UModal
v-model:open="showModal" :title="modalContent.key === 'delete' ? '删除聊天？' : '重命名聊天'"
        :description="modalContent.key === 'delete' ? '这会删除聊天记录' : '请输入新名称'" :ui="{ footer: 'justify-end' }">
        <template #body>
          <div v-if="modalContent.key === 'delete'">
            <p>这会删除 <span class="font-bold">"{{ modalContent.content.label }}"</span></p>
          </div>
          <div v-else>
            <UInput v-model="modalContent.content.label" placeholder="请输入新名称" />
          </div>
        </template>
        <template #footer>
          <UButton label="取消" color="neutral" variant="outline" @click="showModal = false" />
          <UButton
v-if="modalContent.key === 'delete'" label="删除" color="error" variant="solid"
            @click="deleteChat(modalContent.content)" />
          <UButton v-else label="确定" color="primary" variant="solid" @click="renameChat(modalContent.content)" />
        </template>
      </UModal>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import EConversations from './EChat/EConversations.vue'
import ESender from './EChat/ESender.vue'

import type { ConversationItem, ConversationMenuCommand } from 'vue-element-plus-x/types/Conversations'
import type { SubmitResult } from 'vue-element-plus-x/types/EditorSender'
import EAttachments from './EChat/EAttachments.vue'
import EBubble from './EChat/EBubble.vue'
import EWelcome from './EChat/EWelcome.vue'
const user = useSupabaseUser()
console.log(user)
const bubbleRef = ref()
const showModal = ref(false)
const modalContent = ref({
  key: '',
  content: {} as ConversationItem
})
// 欢迎标题
const welcomeTitle = ref('欢迎使用 智能助手')
// 写一个欢迎副标题文案
const welcomeExtra = ref('AI助手')
// 写一个欢迎描述文案，介绍智能助手的功能
const welcomeDescription = ref('智能助手是一个基于大模型的智能助手，它可以帮助你解决问题，提供服务。')
const avatarAI =
  'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png';
const avatarUser = 'https://avatars.githubusercontent.com/u/76239030?v=4';

// 模型选择
const modelItems = ref<{
  label: string,
  value: number,
}[]>([
  
])
// 发送中loading
const senderLoading = ref(false)
// 模型选择
const modelValue = ref<number>()

// 附件弹出层
const attachmentsVisible = ref(false)
interface MessageItem {
  id: string,
  placement: 'end' | 'start',
  avatar: string,
  loading: boolean,
  shape: 'round' | 'square',
  content: {
    content: string;
    reasoning?: string;
  }, //对象
  avatarSize: string,
}
const messages = ref<MessageItem[]>([])
const isLoadingConversations = ref(false)
// 分页
const paginationConversation = ref({
  limit: 10,
  offset: 0,
  total: 0,
})
// 会话列表
const chatHistory = ref<ConversationItem<{ id: string; label: string }>[]>([])
/**
 * 处理会话菜单命令
 * @param command 命令
 * @param item 会话项
 */
const handleMenuCommand = (command: ConversationMenuCommand, item: ConversationItem) => {
  modalContent.value = {
    key: command as string,
    content: item
  }
  if (command === 'delete') {
   
    showModal.value = true
  } else if (command === 'rename') {
    showModal.value = true
  }
}
/**
 * 删除聊天
 * @param id 会话ID
 * @param label 会话名称
 */
const deleteChat = async (item: ConversationItem) => {
  const { success } = await $fetch('/api/conversations', {
    method: 'DELETE',
    query: {
      id: item.id
    }
  })
  showModal.value = false
  if (success) {
  
    // 刷新会话列表
    chatHistory.value = chatHistory.value.filter(item => item.id !== item.id)
    // 如果会话列表为空，清空当前会话ID，并且清空消息列表
    if (chatHistory.value.length === 0) {
      currentChatId.value = ''
      messages.value = []
    }
  }
  
}
/**
 * 重命名聊天
 * @param item 会话项
 */
const renameChat = async (item: ConversationItem) => {
  item.label = modalContent.value.content.label
  const { success } = await $fetch('/api/conversations', {
    method: 'PUT',
    body: {
      id: item.id,
      label: item.label,
    }
  })
  showModal.value = false
  if (success) {
 
    // 刷新会话列表
    chatHistory.value = chatHistory.value.map(oldItem => {
      if (oldItem.id === item.id) {
        oldItem.label = item.label || ''
      }
      return oldItem
    })
  }
}
/**
 * 加载更多
 * @param item 会话项
 */
const loadMoreItems = async () => {
  if (paginationConversation.value.offset >= paginationConversation.value.total) {
    return
  }
  isLoadingConversations.value = true
  paginationConversation.value.offset += paginationConversation.value.limit
  await getConversations(paginationConversation.value.limit, paginationConversation.value.offset)
  isLoadingConversations.value = false
}
const conversationsChange = (item: ConversationItem<{ id: string; label: string }>) => {
  if (item.id) {
    currentChatId.value = item.id
    getCurrentChatMessages(item.id)
  }
}
const currentChatId = ref('')
// 输入框
const editorSenderContainer = ref()

const handleSubmitSender = (payload: SubmitResult) => {
  senderLoading.value = true
  
  // 添加用户消息
  messages.value.push({
    id: Date.now().toString(),
    placement: 'end',
    avatar: avatarUser,
    loading: false,
    shape: 'round',
    avatarSize: '32px',
    content: {
      content: payload.text,
      reasoning: '',
    },
  })
  
  // 添加AI消息，初始为空的reasoning
  // 生成唯一ID的函数
  const generateId = () => crypto.randomUUID()
  const aiMessageId = generateId()
  const aiMessage: MessageItem = {
    id: aiMessageId,
    placement: 'start',
    avatar: avatarAI,
    loading: true,
    shape: 'round',
    avatarSize: '32px',
    content: {
      content: '',
      reasoning: '',
    },
  }
  messages.value.push(aiMessage)
  

  
  // 开始流式传输reasoning内容
  simulateReasoningStream(payload.text, modelValue.value, aiMessageId,   currentChatId.value)
  
  if(bubbleRef.value) {
    bubbleRef.value.scrollBottom()
  }
  // 清空输入框
  if (editorSenderContainer.value) {
    editorSenderContainer.value.clear()
  }


}

// 模拟reasoning内容的流式传输
const simulateReasoningStream = async (message: string, platformId: number | undefined, messageId: string, conversationId?: string) => {
  try {
    const response = await fetch('/api/ai-request', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messageId,
        message,
        platformId,
        conversationId,
      })
    })
    console.log('response', response)
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    // 检查是否支持流式响应
    if (!response.body) {
      throw new Error('ReadableStream not supported')
    }
    const messageIndex = messages.value.findIndex(msg => msg.id === messageId)
    messages.value[messageIndex].loading = false
    const reader = response.body.getReader()
    const decoder = new TextDecoder()

    let buffer = '' // 用于处理不完整的 JSON 行
    try {
      while (true) {
        const { done, value } = await reader.read()

        if (done) {
          break
        }

        // 解码数据块
        const chunk = decoder.decode(value, { stream: true })
        buffer += chunk

        // 按行分割处理 JSON 数据
        const lines = buffer.split('\n')
        buffer = lines.pop() || '' // 保留最后一个可能不完整的行
        
        for (const line of lines) {
          // 跳过空行
          if (!line.trim()) {
            continue
          }
          
          try {
            const parsed = JSON.parse(line)
            const { type, data } = parsed
            
        
            
            // 重新查找消息索引，确保数据更新到正确的消息
            const currentMessageIndex = messages.value.findIndex(msg => msg.id === messageId)
            if (currentMessageIndex === -1) {
              console.warn('消息未找到:', messageId)
              continue
            }
            console.log(data, currentMessageIndex)
            if (type === 'content') {
              // 累积内容数据 - 强制触发响应式更新
              const currentContent = messages.value[currentMessageIndex].content.content || ''
              messages.value[currentMessageIndex].content.content = currentContent + data
              // 强制触发视图更新
              messages.value[currentMessageIndex] = { ...messages.value[currentMessageIndex] }
              
            } else if (type === 'reasoning') {
              // 累积推理数据 - 强制触发响应式更新
              const currentReasoning = messages.value[currentMessageIndex].content.reasoning || ''
              messages.value[currentMessageIndex].content.reasoning = currentReasoning + data
              // 强制触发视图更新
              messages.value[currentMessageIndex] = { ...messages.value[currentMessageIndex] }
              
            } else if (type === 'title') {
              // 发射标题更新事件给父组件


              // 检查chatHistory中是否已存在相同id的项目
              const existingIndex = chatHistory.value.findIndex(item => item.id === data.id)
              if (existingIndex === -1) {
                // 如果不存在，则添加到数组前面
                chatHistory.value.unshift({
                  id: data.id,
                  label: data.title,
                  group: getTimeGroup(data.updated_at),
                })
              }
              currentChatId.value = data.id
            }
    
            // 确保DOM更新后再滚动
            nextTick(() => {
              if(bubbleRef.value) {
                bubbleRef.value.scrollBottom()
              }
            })
          } catch (parseError) {
            console.warn('解析 JSON 失败:', line, parseError)
          }
        }
      }
    } finally {
      reader.releaseLock()
    }
  } catch (error) {
    console.error('Error fetching reasoning stream:', error)
    // 撤销添加的AI消息
    const messageIndex = messages.value.findIndex(msg => msg.id === messageId)
    if (messageIndex !== -1) {
      messages.value.splice(messageIndex, 1)
    }
  } finally {
    // 输入框loading
    senderLoading.value = false
  }
  // 旧的模拟流式传输逻辑已移除，现在使用真实的SSE实现
}







const startNewChat = () => {
  messages.value = []
  // chatHistory.value = []
  currentChatId.value = ''
  // currentChatId.value = Date.now().toString()
}


// 生命周期
onMounted(async () => {
  await getConversations(10, 0)
  if (chatHistory.value?.[0]?.id) {
    currentChatId.value = chatHistory.value[0].id
    await getCurrentChatMessages(chatHistory.value[0].id)
  }
  // 获取自定义模型
  await getCustomModel()
 
})
// 获取会话列表
const getConversations = async (limit: number, offset: number) => {
  isLoadingConversations.value = true
  const res = await $fetch(`/api/conversations?limit=${limit}&offset=${offset}`, {
    method: 'GET',
  })
  console.log(res)
  isLoadingConversations.value = false
  if (res.success) {
    chatHistory.value = res.data.map(item => ({
      id: item.id,
      owner: item.owner,
      label: item.title,
      group: getTimeGroup(item.updated_at),
    }))
    paginationConversation.value = {
      limit: Number(limit),
      offset: Number(offset),
      total: res.pagination?.total || 0,
    }
  }
}
// 获取当前会话的所有对话
const getCurrentChatMessages = async (conversation_id:string) => {
  if (!conversation_id) {
    return
  }
  const res = await $fetch(`/api/messages?conversation_id=${conversation_id}`, {
    method: 'GET',
  })
  if (res.success) {
    messages.value.splice(0, messages.value.length, ...res.data.map(item => ({
      id: item.id,
      placement: item.role === 'user' ? ('end' as const) : ('start' as const),
      avatar: item.role === 'user' ? avatarUser : avatarAI,
      shape: 'round' as const,
      loading: false,
      avatarSize: '32px',
      content: item.content,

    })))
    if (bubbleRef.value&& messages.value.length>0) {
      bubbleRef.value.scrollBottom()
    }
  }
}
// 获取自定义模型
const getCustomModel = async () => {
  const res = await $fetch('/api/ai-platforms', {
    method: 'GET',
  })
  if (res.success) {
    modelItems.value = res.data.map(item => ({
      label: `${item.model} | ${item.name}`,
      value: item.id,
    }))
    if(modelItems.value?.[0]){
      modelValue.value = modelItems.value[0]?.value
    }
  }
}
</script>

<style scoped>
.chat-window {
  display: flex;
  height: 100%;
  background: #f5f5f5;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

/* 侧边栏样式 */
.sidebar {
  width: 280px;
  background: #ffffff;
  border-right: 1px solid #e5e5e5;
  display: flex;
  flex-direction: column;
  height: calc(100vh - 76px - 64px - 32px);
}

.sidebar-header {
  padding: 20px;
  border-bottom: 1px solid #e5e5e5;
}

.sidebar-title {
  margin: 0 0 16px 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.new-chat-btn {
  width: 100%;
  padding: 12px 16px;
  background: #007bff;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 500;
  transition: background-color 0.2s;
}

.new-chat-btn:hover {
  background: #0056b3;
}

.chat-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
  min-height: 0;
}

.chat-item {
  padding: 12px 16px;
  margin-bottom: 4px;
  border-radius: 8px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.chat-item:hover {
  background: #f8f9fa;
}

.chat-item.active {
  background: #e3f2fd;
  border-left: 3px solid #007bff;
}

.chat-title {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chat-time {
  font-size: 12px;
  color: #666;
}

/* 主体区域样式 */
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: #ffffff;
}

.chat-content {
  flex: 1;

}

.messages-container {
  max-width: 800px;
  margin: 0 auto;
}

.message {
  display: flex;
  margin-bottom: 24px;
  align-items: flex-start;
  gap: 12px;
}

.message.user {
  flex-direction: row-reverse;
}

.message-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.user-avatar {
  background: #007bff;
  color: white;
}

.ai-avatar {
  background: #28a745;
  color: white;
}

.icon {
  width: 20px;
  height: 20px;
}

.message-content {
  flex: 1;
  max-width: 70%;
}

.message.user .message-content {
  text-align: right;
}

.message-text {
  background: #f8f9fa;
  padding: 12px 16px;
  border-radius: 18px;
  font-size: 14px;
  line-height: 1.5;
  color: #333;
  word-wrap: break-word;
}

.message.user .message-text {
  background: #007bff;
  color: white;
}

.message-time {
  font-size: 12px;
  color: #666;
  margin-top: 4px;
  padding: 0 16px;
}

/* 加载状态 */
.loading .message-text {
  background: #f8f9fa;
  padding: 16px;
}

.typing-indicator {
  display: flex;
  gap: 4px;
  align-items: center;
}

.typing-indicator span {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #666;
  animation: typing 1.4s infinite ease-in-out;
}

.typing-indicator span:nth-child(1) { animation-delay: -0.32s; }
.typing-indicator span:nth-child(2) { animation-delay: -0.16s; }

@keyframes typing {
  0%, 80%, 100% {
    transform: scale(0.8);
    opacity: 0.5;
  }
  40% {
    transform: scale(1);
    opacity: 1;
  }
}

/* 输入区域样式 */
.input-area {
  border-top: 1px solid #e5e5e5;
  background: #ffffff;
  padding: 20px;
}

.input-container {
  max-width: 800px;
  margin: 0 auto;
  display: flex;
  gap: 12px;
  align-items: flex-end;
}

.message-input {
  flex: 1;
  min-height: 44px;
  max-height: 120px;
  padding: 12px 16px;
  border: 2px solid #e5e5e5;
  border-radius: 22px;
  font-size: 14px;
  line-height: 1.5;
  resize: none;
  outline: none;
  transition: border-color 0.2s;
}

.message-input:focus {
  border-color: #007bff;
}

.send-btn {
  width: 44px;
  height: 44px;
  border: none;
  border-radius: 50%;
  background: #007bff;
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s;
  flex-shrink: 0;
}

.send-btn:hover:not(:disabled) {
  background: #0056b3;
}

.send-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.input-footer {
  max-width: 800px;
  margin: 8px auto 0;
  text-align: center;
}

.input-hint {
  font-size: 12px;
  color: #666;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .sidebar {
    width: 240px;
  }
  
  .message-content {
    max-width: 85%;
  }
  
  .input-area {
    padding: 16px;
  }
}

@media (max-width: 640px) {
  .chat-window {
    flex-direction: column;
  }
  
  .sidebar {
    width: 100%;
    height: 200px;
  }
  
  .main-content {
    flex: 1;
  }
}
.header-self-wrap {
  display: flex;
  flex-direction: column;
  padding: 16px;
  height: 200px;

  .header-self-title {
    width: 100%;
    display: flex;
    height: 30px;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 8px;
  }

  .header-self-content {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    color: #626aef;
    font-weight: 600;
  }
}

.prefix-self-wrap {
  display: flex;
}
</style>