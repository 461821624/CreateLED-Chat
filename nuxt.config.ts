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
  // 启用服务端渲染
  ssr: true,
})