import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/

export default defineConfig(({ command }) => ({
  plugins: [
    vue(),
    // 调试插件仅在开发服务器启用，避免进入生产构建链路
    command === 'serve' ? vueDevTools() : null,
  ].filter(Boolean),
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    target: 'es2019',
    // 依赖按体积分组，业务代码更新时第三方包仍可命中浏览器缓存
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          // Element Plus 不指定分包：element-plus 内部存在 barrel（component.mjs 汇总所有组件，
          // 又被部分模块反向引用），手动按组件切 chunk 会形成 chunk 级循环依赖，
          // 生产环境可能出现模块初始化顺序错误（白屏）。交给 Rollup 自动聚合，
          // 循环依赖的模块会被放进同一 chunk，避免该问题。
          if (id.includes('@element-plus/icons-vue')) return 'el-icons'
          if (id.includes('@vue') || id.includes('vue-router') || id.includes('pinia')) {
            return 'vue-vendor'
          }
        },
      },
    },
  },
}))
