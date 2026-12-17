import { defineStore } from 'pinia'
import { resolveCover } from '@/data/products'

const STORAGE_KEY = 'book-mall-cart'

// 缓存可能被历史版本或手动修改污染，读取/回填时统一做一次结构与数值校验，
// 避免脏数据导致总价出现 NaN、表格渲染异常。
function normalizeItems(items) {
  if (!Array.isArray(items)) return []
  return items
    .filter(
      (item) =>
        item &&
        item.id !== undefined &&
        Number.isFinite(Number(item.price)) &&
        Number.isFinite(Number(item.quantity)) &&
        Number(item.quantity) > 0,
    )
    .map((item) => ({
      ...item,
      price: Number(item.price),
      quantity: Number(item.quantity),
      // 老缓存的封面指向已下线的位图，这里回落到当前生成的封面
      cover: resolveCover(item),
    }))
}

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return normalizeItems(parsed)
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
    getCount: (state) => state.items.reduce((sum, item) => sum + item.quantity, 0),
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

    // 下单成功后按商品 id 批量移除，避免用下标删除时错位
    removeItems(ids) {
      const removing = new Set(ids.map(String))
      this.items = this.items.filter((item) => !removing.has(String(item.id)))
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
      this.items = normalizeItems(items)
      saveCart(this.items)
    },
  },
})
