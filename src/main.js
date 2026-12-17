import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'

// Element Plus 采用「页面级按需引入」：各页面自行 import 所需组件与样式，
// 不做全局注册。好处是首屏只加载首页用到的 carousel，其余组件随路由懒加载。
// 新增页面用到 el-* 组件时，在该页面顶部按需 import 组件 + 对应 style/css 即可。
const app = createApp(App)

app.use(createPinia())
app.use(router)

// 兜底错误处理：避免组件异常在控制台静默丢失，便于定位问题
app.config.errorHandler = (err, _instance, info) => {
  console.error('[app error]', info, err)
}

app.mount('#app')
