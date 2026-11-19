import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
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
        },
        {
          path: 'login-sign',
          name: 'login-sign',
          component: () => import('@/views/login-sign/Login-SignPage.vue'),
        },
        {
          path: 'personal-center',
          name: 'personal-center',
          component: () => import('@/views/personal-center/Personal-CenterPage.vue'),
        },
        {
          path: 'cart',
          name: 'cart',
          component: () => import('@/views/cart/CartPage.vue'),
        },
        {
          path: 'selective',
          name: 'selective',
          component: () => import('@/views/selective/SelectivePage.vue'),
        },
        {
          path: 'commodity-detail',
          name: 'commodity-detail',
          component: () => import('@/views/commodity-detail/Commodity-DetailPage.vue'),
        },
        {
          path: 'pay',
          name: 'pay',
          component: () => import('@/views/pay/PayPage.vue'),
        },
      ],
    },
  ],
})

export default router
