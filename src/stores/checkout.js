import { defineStore } from 'pinia'

const STORAGE_KEY = 'book-mall-checkout'

/**
 * 结算暂存：购物车「去结算」或详情页「立即购买」时写入，
 * 结算页读取后生成订单。仅内存级，刷新后由结算页回退到购物车数据。
 */
export const useCheckoutStore = defineStore('checkout', {
  state: () => ({
    items: [],
    mode: 'cart',
  }),

  getters: {
    getItems: (state) => state.items,
    getTotal: (state) =>
      Math.round(state.items.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100) /
      100,
    getCount: (state) => state.items.reduce((sum, item) => sum + item.quantity, 0),
  },

  actions: {
    setCheckout(items, mode = 'cart') {
      this.items = Array.isArray(items) ? items.map((item) => ({ ...item })) : []
      this.mode = mode
      // 记录来源，便于结算页刷新后仍能区分「立即购买」
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ mode }))
      } catch {
        // 隐私模式下忽略
      }
    },

    clear() {
      this.items = []
      this.mode = 'cart'
      try {
        sessionStorage.removeItem(STORAGE_KEY)
      } catch {
        // 忽略
      }
    },
  },
})
