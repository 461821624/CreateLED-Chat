// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from "@tailwindcss/vite"
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  devServer: {
    port: 3288,
    host: "0.0.0.0",
  },
  runtimeConfig: {
    // 当前环境
    public: {
      env: import.meta.env.NODE_ENV,
      REDIRECT_URI:
        import.meta.env.NODE_ENV === "development"
          ? process.env.REDIRECT_DEV
          : process.env.REDIRECT_PROD,
    },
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
    redirectOptions: {
      login: "/login",
      callback: "/confirm",
      exclude: ["/", "/terms", "/privacy"],
      saveRedirectToCookie: true,
    },
    // Cookie配置
    // cookieOptions: {
    //   maxAge: 60 * 60 * 8,
    //   sameSite: "lax",
    //   secure: process.env.NODE_ENV === 'production',
    // },
    // 客户端配置
    // clientOptions: {
    //   auth: {
    //     persistSession: true,
    //     detectSessionInUrl: true,
    //     autoRefreshToken: true,
    //     storageKey: 'sb-auth-token',
    //   }
    // },
    // 环境变量键名
    serviceKey: "SUPABASE_KEY",
  },
  // 启用服务端渲染
  ssr: true,
})