// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from "@tailwindcss/vite"
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  devServer: {
    port: 3288,
    host: "0.0.0.0",
  },
  modules: [
    "@nuxt/eslint",
    "@nuxt/image",
    "@nuxt/scripts",
    "@nuxt/ui",
    "@nuxtjs/supabase",
  ],
  css: ["~/assets/css/global.css"],
  vite: {
    plugins: [tailwindcss()],
  },
  // Vercel 部署配置
  nitro: {
    preset: "vercel",
    // 禁用预渲染以避免部署问题
    // prerender: {
    //   routes: ["/"]
    // }
  },
  // supabase 配置
  supabase: {
    // redirect: false
    redirectOptions: {
      login: "/login",
      callback: "/confirm",
      exclude: ["/", "/chat/*", "/terms", "/privacy"],
      saveRedirectToCookie: true,
    },
    // 添加错误处理配置
    cookieOptions: {
      maxAge: 60 * 60 * 8,
      sameSite: "lax",
      secure: true,
    },
    // 客户端配置
    clientOptions: {
      auth: {
        // 强制重新授权，防止自动登录
        persistSession: true,
        detectSessionInUrl: true,
        autoRefreshToken: true,
        // 登出时清除所有存储
        storageKey: 'sb-auth-token',
        storage: {
          getItem: (key: string) => {
            if (typeof window !== 'undefined') {
              return window.localStorage.getItem(key)
            }
            return null
          },
          setItem: (key: string, value: string) => {
            if (typeof window !== 'undefined') {
              window.localStorage.setItem(key, value)
            }
          },
          removeItem: (key: string) => {
            if (typeof window !== 'undefined') {
              window.localStorage.removeItem(key)
            }
          }
        }
      }
    }
  },
  // 启用服务端渲染
  ssr: true,
})