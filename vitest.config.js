import { fileURLToPath } from 'node:url'
import { mergeConfig, defineConfig, configDefaults } from 'vitest/config'
import viteConfig from './vite.config'

// vite.config 使用函数式配置（按命令区分插件），需要先解析再合并
export default defineConfig((env) =>
  mergeConfig(
    typeof viteConfig === 'function' ? viteConfig(env) : viteConfig,
    defineConfig({
      test: {
        environment: 'jsdom',
        exclude: [...configDefaults.exclude, 'e2e/**'],
        root: fileURLToPath(new URL('./', import.meta.url)),
        // 冒烟测试需要挂载完整应用，放宽默认超时
        testTimeout: 20000,
        // element-plus 按需样式以 .css 形式引入，需交给 Vite 转换而非 Node 直接加载
        server: { deps: { inline: ['element-plus'] } },
      },
    }),
  ),
)
