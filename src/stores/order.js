import { defineStore } from 'pinia'
import { getProductById, resolveCover } from '@/data/products'

const STORAGE_KEY = 'book-mall-orders'

export const ORDER_STATUS = {
  unpaid: '待付款',
  toShip: '待发货',
  toReceive: '待收货',
  done: '已完成',
  canceled: '已取消',
}

function seedOrders() {
  const now = Date.now()
  const build = (id, itemIds, status, daysAgo) => {
    const items = itemIds
      .map((itemId) => getProductById(itemId))
      .filter(Boolean)
      .map((product) => ({
        id: product.id,
        title: product.title,
        price: product.price,
        quantity: 1,
        cover: product.cover,
      }))
    return {
      id,
      items,
      total:
        Math.round(items.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100) / 100,
      status,
      payMethod: '微信支付',
      receiver: { name: '李明', phone: '13800138000', address: '海南省海口市美兰区人民大道 58 号' },
      createdAt: now - daysAgo * 24 * 60 * 60 * 1000,
    }
  }
  return [
    build('BM202406180001', ['b07', 'b21'], ORDER_STATUS.toReceive, 3),
    build('BM202406150002', ['b11'], ORDER_STATUS.done, 9),
  ]
}

function loadOrders() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : null
    if (Array.isArray(parsed)) {
      // 旧订单里可能存着已下线位图的地址，读回时统一刷新封面
      return parsed.map((order) => ({
        ...order,
        items: (Array.isArray(order.items) ? order.items : []).map((item) => ({
          ...item,
          cover: resolveCover(item),
        })),
      }))
    }
  } catch {
    // 缓存损坏时回退到演示数据
  }
  return seedOrders()
}

function saveOrders(orders) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders))
  } catch {
    // 存储不可用时仅保留内存态
  }
}

export const useOrderStore = defineStore('order', {
  state: () => ({
    orders: loadOrders(),
  }),

  getters: {
    getOrders: (state) => [...state.orders].sort((a, b) => b.createdAt - a.createdAt),
    getCountByStatus: (state) => (status) =>
      status ? state.orders.filter((order) => order.status === status).length : state.orders.length,
    getOrderById: (state) => (id) => state.orders.find((order) => order.id === id) || null,
  },

  actions: {
    createOrder({ items, total, receiver, payMethod }) {
      const order = {
        id: `BM${Date.now()}`,
        items: items.map((item) => ({
          id: item.id,
          title: item.title,
          price: item.price,
          quantity: item.quantity,
          cover: resolveCover(item),
        })),
        total: Math.round(Number(total) * 100) / 100,
        status: ORDER_STATUS.toShip,
        payMethod,
        receiver: { ...receiver },
        createdAt: Date.now(),
      }
      this.orders.unshift(order)
      saveOrders(this.orders)
      return order
    },

    updateStatus(id, status) {
      const order = this.orders.find((item) => item.id === id)
      if (!order) return
      order.status = status
      saveOrders(this.orders)
    },

    payOrder(id) {
      this.updateStatus(id, ORDER_STATUS.toShip)
    },

    confirmReceipt(id) {
      this.updateStatus(id, ORDER_STATUS.done)
    },

    cancelOrder(id) {
      this.updateStatus(id, ORDER_STATUS.canceled)
    },
  },
})
