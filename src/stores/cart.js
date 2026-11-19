import { defineStore } from 'pinia'

const STORAGE_KEY = 'book-mall-cart'

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveCart(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch {
    // localStorage 不可用（隐私模式 / 容量超限）时静默降级，内存态仍可用
  }
}

export const useCartStore = defineStore('cart', {
  state: () => ({
    items: loadCart(),
  }),

  getters: {
    getCart: (state) => state.items,
    getTotal: (state) => {
      const total = state.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
      return Math.round(total * 100) / 100
    },
  },

  actions: {
    addToCart(product) {
      const quantity = Number(product.quantity) || 1
      const existingItem = this.items.find((item) => item.id === product.id)
      if (existingItem) {
        existingItem.quantity += quantity
      } else {
        this.items.push({ ...product, quantity })
      }
      saveCart(this.items)
    },

    removeFromCart(index) {
      this.items.splice(index, 1)
      saveCart(this.items)
    },

    updateQuantity(index, quantity) {
      const next = Number(quantity)
      if (!this.items[index] || !Number.isFinite(next) || next < 1) return
      this.items[index].quantity = next
      saveCart(this.items)
    },

    clearCart() {
      this.items = []
      saveCart(this.items)
    },

    // 与服务端购物车对账后回填，避免本地缓存脏数据
    replaceCart(items) {
      this.items = Array.isArray(items) ? items : []
      saveCart(this.items)
    },
  },
})
