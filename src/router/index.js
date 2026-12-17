import { createRouter, createWebHistory } from 'vue-router'

const DEFAULT_TITLE = '图书商城'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  // 浏览器前进/后退还原滚动位置，普通跳转回到页首，避免长页面切换后停在半空
  scrollBehavior(to, from, savedPosition) {
    return savedPosition || { top: 0 }
  },
  routes: [
    {
      path: '/',
      name: 'layout',
      component: () => import('../Layout/Layout.vue'),
      children: [
        {
          path: '',
          name: 'home',
          component: () => import('@/views/home/HomePage.vue'),
          meta: { title: '首页' },
        },
        {
          path: 'login-sign',
          name: 'login-sign',
          component: () => import('@/views/login-sign/Login-SignPage.vue'),
          meta: { title: '登录/注册' },
        },
        {
          path: 'personal-center',
          name: 'personal-center',
          component: () => import('@/views/personal-center/Personal-CenterPage.vue'),
          meta: { title: '个人中心' },
        },
        {
          path: 'cart',
          name: 'cart',
          component: () => import('@/views/cart/CartPage.vue'),
          meta: { title: '购物车' },
        },
        {
          path: 'selective',
          name: 'selective',
          component: () => import('@/views/selective/SelectivePage.vue'),
          meta: { title: '全部分类' },
        },
        {
          path: 'commodity-detail',
          name: 'commodity-detail',
          component: () => import('@/views/commodity-detail/Commodity-DetailPage.vue'),
          meta: { title: '商品详情' },
        },
        {
          path: 'pay',
          name: 'pay',
          component: () => import('@/views/pay/PayPage.vue'),
          meta: { title: '订单支付' },
        },
        {
          path: 'service',
          name: 'service',
          component: () => import('@/views/service/ServicePage.vue'),
          meta: { title: '客服服务' },
        },
        {
          path: 'contact',
          name: 'contact',
          component: () => import('@/views/contact/ContactPage.vue'),
          meta: { title: '联系我们' },
        },
        {
          path: 'download',
          name: 'download',
          component: () => import('@/views/download/DownloadPage.vue'),
          meta: { title: '下载 App' },
        },
      ],
    },
  ],
})

router.afterEach((to) => {
  document.title = to.meta?.title ? `${to.meta.title} - ${DEFAULT_TITLE}` : DEFAULT_TITLE
})

export default router
