<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
    <!-- 页面头部 -->
    <header class="bg-white/80 backdrop-blur-md shadow-lg border-b border-white/20 sticky top-0 z-10">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center py-4">
          <div class="flex items-center space-x-4">
            <UButton
icon="i-heroicons-arrow-left" variant="ghost" size="md"
              class="hover:bg-blue-50 transition-all duration-200" @click="handleGoBack">
              返回首页
            </UButton>
            <div class="h-6 w-px bg-gradient-to-b from-transparent via-gray-300 to-transparent" />
            <div>
              <h1 class="text-lg font-semibold text-gray-800">AI平台访问</h1>
              <p class="text-xs text-gray-500">{{ currentTime }}</p>
            </div>
          </div>
          <div class="flex items-center gap-4">
            <!-- 平台选择器 -->
            <ClientOnly>
              <div class="flex items-center gap-3">
                <div class="flex items-center justify-between">
                  <h3 class="text-sm font-medium text-gray-700 mr-2">AI平台</h3>
                  <UBadge :color="selectedPlatform ? 'primary' : 'info'" variant="soft" size="xs">
                    {{ aiPlatforms.length }} 个可用
                  </UBadge>
                </div>
                <USelect
v-model="selectedPlatform" :items="aiPlatforms" option-attribute="label"
                  value-attribute="value" placeholder="请选择AI平台" size="sm" class="w-48 bg-white"
                  :loading="isLoadingPlatform" @change="handlePlatformChange" />
              </div>
              <template #fallback>
                <div class="flex items-center gap-3">
                  <h3 class="text-sm font-medium text-gray-700 mr-2">AI平台</h3>
                  <div class="w-48 h-8 bg-gray-200 rounded animate-pulse" />
                </div>
              </template>
            </ClientOnly>
            <!-- 用户状态显示 -->
            <div class="flex items-center gap-2">
              <template v-if="user">
                <UAvatar :alt="user.email" size="sm" :ui="{ root: 'bg-primary-500' }">
                  {{ user.email?.charAt(0).toUpperCase() }}
                </UAvatar>
                <UDropdownMenu
:items="items" :ui="{
                  content: 'w-48'
                }">
                  <UButton
variant="ghost" size="sm" :label="user.email" trailing-icon="i-heroicons-chevron-down"
                    class="max-w-32 truncate" />
                </UDropdownMenu>
              </template>
              <template v-else>
                <UButton variant="outline" size="sm" icon="i-heroicons-user" @click="$router.push('/login')">
                  登录
                </UButton>
              </template>
            </div>
            <UButton
icon="i-heroicons-arrow-path" variant="outline" size="sm" :loading="isRefreshing"
              @click="refreshPage">
              刷新
            </UButton>
          </div>
        </div>
      </div>
    </header>

    <!-- 主要内容区域 -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="flex gap-6 h-[calc(100vh-140px)]">

        <!-- AI平台页面区域 -->
        <div class="flex-1 bg-white/80 backdrop-blur-md rounded-xl shadow-lg border border-white/20 flex flex-col">

          <!-- 平台页面内容区域 -->
          <div class="flex-1 p-4 overflow-hidden">
            <div class="relative h-full bg-gray-50 rounded-lg overflow-hidden">
              <ClientOnly>
                <!-- 加载状态 -->
                <div
v-if="isLoading"
                  class="absolute inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-10">
                  <div class="text-center">
                    <UIcon name="i-heroicons-arrow-path" class="w-8 h-8 mx-auto mb-3 text-blue-500 animate-spin" />
                    <p class="text-sm text-gray-600 mb-2">正在加载 {{ currentPlatformInfo?.label }}...</p>
                    <div class="w-32 h-1 bg-gray-200 rounded-full overflow-hidden mx-auto">
                      <div class="h-full bg-blue-500 rounded-full animate-pulse" style="width: 60%" />
                    </div>
                  </div>
                </div>



                <!-- iframe -->
                <iframe
v-if="proxyUrl && !isLoading" ref="iframeRef" :src="proxyUrl" class="w-full h-full border-0"
                  :title="selectedPlatform ? `${selectedPlatform} 平台页面` : 'AI平台页面'"
                  sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-top-navigation allow-downloads"
                  @load="handleIframeLoad" @error="handleIframeError" />

                <!-- 空状态 -->
                <div
v-if="!proxyUrl && !isLoading && !selectedPlatform"
                  class="flex items-center justify-center h-full text-gray-500">
                  <div class="text-center">
                    <UIcon name="i-heroicons-computer-desktop" class="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <p class="text-lg font-medium mb-2">请选择AI平台</p>
                    <p class="text-sm mb-4">从头部选择一个AI平台开始使用</p>
                  </div>
                </div>
                <ChatWindow v-if="!proxyUrl && selectedPlatform === 'custom'" />
              </ClientOnly>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">

import type { DropdownMenuItem } from '@nuxt/ui'
import { computed, onMounted, ref, watch } from 'vue'
import ChatWindow from '~/component/ChatWindow.vue'

// 定义组件名称以符合ESLint规范
defineOptions({
  name: 'DepartmentChat'
})

const router = useRouter()
const route = useRoute()
// 响应式数据
const selectedPlatform = ref('custom')
const isLoading = ref(false)
const isRefreshing = ref(false)
const isLoadingPlatform = ref(false)
const hasError = ref(false)
const errorMessage = ref('')
const loadingProgress = ref(0)
const currentTime = ref('')
const iframeRef = useTemplateRef<HTMLIFrameElement>('iframeRef')
  const user = useSupabaseUser()
const iframeStatus = ref('等待加载')
const items = ref<DropdownMenuItem[]>([])
const supabase = useSupabaseClient()
items.value = [
  [
    {
      label: user.value?.email,
      avatar: {
        src: user.value?.user_metadata.avatar_url || ''
      },
      type: 'label'
    }
  ],
  [
    {
      label: 'Logout',
      icon: 'i-lucide-log-out',
      kbds: ['shift', 'meta', 'q'],
      onSelect: () => handleLogout()
    }
  ]
]


// 登出功能
const handleLogout = async () => {
  try {
    // 彻底登出，清除所有会话
    await supabase.auth.signOut({ scope: 'global' })
    

    
    // 清除浏览器本地存储中的Supabase数据
    if (import.meta.client) {
      // 清除localStorage中的supabase相关数据
      const keys = Object.keys(localStorage)
      keys.forEach(key => {
        if (key.startsWith('sb-') || key.includes('supabase')) {
          localStorage.removeItem(key)
        }
      })
      
      // 清除sessionStorage中的supabase相关数据
      const sessionKeys = Object.keys(sessionStorage)
      sessionKeys.forEach(key => {
        if (key.startsWith('sb-') || key.includes('supabase')) {
          sessionStorage.removeItem(key)
        }
      })
    }
    
    // 如果当前在自定义平台，切换到默认平台
    await handlePlatformChange()
    
  } catch (error) {
    console.error('登出失败:', error)
  }
}

// AI平台数据
const aiPlatforms = [
  { 
    label: '文心一言', 
    value: 'wenxin', 
    url: 'https://yiyan.baidu.com',
    icon: 'i-simple-icons-baidu',
    description: '百度开发的大语言模型'
  },
  { 
    label: 'Kimi', 
    value: 'kimi', 
    url: 'https://kimi.moonshot.cn',
    icon: 'i-heroicons-moon',
    description: '月之暗面开发的AI助手'
  },
  { 
    label: '自定义', 
    value: 'custom', 
    icon: 'i-heroicons-question-mark-circle',
  },
]

// 计算属性
const currentPlatformInfo = computed(() => {
  if (!selectedPlatform.value) return null
  return aiPlatforms.find(p => p.value === selectedPlatform.value)
})

const proxyUrl = computed(() => {
  if (!currentPlatformInfo.value) return ''
  if (currentPlatformInfo.value.value === 'custom') {
    return ''
  }else{
    return currentPlatformInfo.value.url
  }
  // 其他非白名单平台使用通用代理
  
})



// 方法
const updateTime = () => {
  currentTime.value = new Date().toLocaleTimeString('zh-CN', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit'
  })
}

const handleGoBack = () => {
  router.push('/')
}

const handlePlatformChange = async () => {
  if (!selectedPlatform.value) return
  if (selectedPlatform.value === 'custom' && !user.value) {
    // 未登录用户选择自定义平台，重定向到登录页面
    await navigateTo({
      path: '/login',
      query: {
        redirect: route.fullPath,
      }
    })
  }
  isLoadingPlatform.value = true
  hasError.value = false
  errorMessage.value = ''
  
  try {
    
    await loadPlatform()
  } catch (error) {
    console.error('平台切换失败:', error)
    hasError.value = true
    errorMessage.value = '平台切换失败，请重试'
  } finally {
    isLoadingPlatform.value = false
  }
}

const loadPlatform = async () => {
  if (!currentPlatformInfo.value) return
  
  isLoading.value = true
  iframeStatus.value = '加载中'
  loadingProgress.value = 0
  
  // 模拟加载进度
  const progressInterval = setInterval(() => {
    if (loadingProgress.value < 90) {
      loadingProgress.value += Math.random() * 20
    }
  }, 200)
  
  try {
    await nextTick()
    // 等待iframe开始加载
    setTimeout(() => {
      clearInterval(progressInterval)
      loadingProgress.value = 100
      setTimeout(() => {
        isLoading.value = false
        iframeStatus.value = '加载完成'
        loadingProgress.value = 0
      }, 300)
    }, 1500)
  } catch (error) {
    clearInterval(progressInterval)
    throw error
  }
}

const handleIframeLoad = () => {
  isLoading.value = false
  hasError.value = false
  iframeStatus.value = '加载完成'
  loadingProgress.value = 0
}

const handleIframeError = () => {
  isLoading.value = false
  hasError.value = true
  iframeStatus.value = '加载失败'
  errorMessage.value = '页面加载失败，可能是网络问题或目标网站限制'
  loadingProgress.value = 0
}

const refreshPage = async () => {
  if (!currentPlatformInfo.value) return
  
  isRefreshing.value = true
  hasError.value = false
  
  try {
    if (iframeRef.value) {
      iframeRef.value.src = iframeRef.value.src || ''
    }
    await loadPlatform()
  } catch (error) {
    console.error('刷新失败:', error)
  } finally {
    isRefreshing.value = false
  }
}

// 根据department参数设置默认平台
// 生命周期


onMounted(() => {
  // 确保只在客户端执行
  if (import.meta.client) {
    // 如果URL参数中指定了自定义平台但用户未登录，重定向到登录页
    if (currentPlatformInfo.value?.value === 'custom' && !user.value) {
      navigateTo({
        path: '/login',
        query: {
          redirect: route.fullPath,
          platform: 'custom'
        }
      })
    }
  }
  // 更新时间
  updateTime()

})


// 监听器
watch(selectedPlatform, (newValue) => {
  if (newValue) {
    handlePlatformChange()
  }
})
</script>