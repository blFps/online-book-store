import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'

const STORAGE_KEY = 'book-mall-cart'

// 购物车 store 在模块加载时读取 localStorage，因此每个用例重新导入模块
async function loadStore() {
  vi.resetModules()
  const { useCartStore } = await import('../cart')
  return useCartStore
}

describe('cart store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it('加入新商品并按数量累加', async () => {
    const useCartStore = await loadStore()
    const store = useCartStore()

    store.addToCart({ id: 'p1', name: '书A', price: 10 })
    store.addToCart({ id: 'p1', name: '书A', price: 10, quantity: 2 })

    expect(store.getCart).toHaveLength(1)
    expect(store.getCart[0].quantity).toBe(3)
    expect(store.getTotal).toBe(30)
  })

  it('总价保留两位小数，避免浮点误差', async () => {
    const useCartStore = await loadStore()
    const store = useCartStore()

    store.addToCart({ id: 'p1', price: 0.1, quantity: 3 })

    expect(store.getTotal).toBe(0.3)
  })

  it('修改数量时忽略非法值', async () => {
    const useCartStore = await loadStore()
    const store = useCartStore()
    store.addToCart({ id: 'p1', price: 10, quantity: 1 })

    store.updateQuantity(0, 0)
    store.updateQuantity(0, -5)
    store.updateQuantity(0, 'abc')
    expect(store.getCart[0].quantity).toBe(1)

    store.updateQuantity(0, 4)
    expect(store.getCart[0].quantity).toBe(4)
  })

  it('删除指定下标商品后总价同步变化', async () => {
    const useCartStore = await loadStore()
    const store = useCartStore()
    store.addToCart({ id: 'p1', price: 10, quantity: 1 })
    store.addToCart({ id: 'p2', price: 20, quantity: 1 })

    store.removeFromCart(0)

    expect(store.getCart).toHaveLength(1)
    expect(store.getCart[0].id).toBe('p2')
    expect(store.getTotal).toBe(20)
  })

  it('写操作会同步持久化到 localStorage，重新加载后仍可恢复', async () => {
    const useCartStore = await loadStore()
    const store = useCartStore()
    store.addToCart({ id: 'p1', price: 10, quantity: 2 })

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    expect(saved).toHaveLength(1)
    expect(saved[0].quantity).toBe(2)

    const ReloadedStore = await loadStore()
    const reloaded = ReloadedStore()
    expect(reloaded.getCart).toHaveLength(1)
    expect(reloaded.getTotal).toBe(20)
  })

  it('缓存损坏或结构非法时降级为空购物车', async () => {
    localStorage.setItem(STORAGE_KEY, '{not-json')
    let useCartStore = await loadStore()
    expect(useCartStore().getCart).toEqual([])

    // 同一 pinia 会复用已创建的 store 实例，重新读取缓存前需换新的 pinia
    setActivePinia(createPinia())
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ items: [] }))
    useCartStore = await loadStore()
    expect(useCartStore().getCart).toEqual([])

    // 缺少价格、数量非正的脏数据被过滤，避免总价 NaN
    setActivePinia(createPinia())
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        { id: 'bad', price: 'x', quantity: 1 },
        { id: 'ok', price: '8.5', quantity: 2 },
      ]),
    )
    useCartStore = await loadStore()
    const store = useCartStore()
    expect(store.getCart).toHaveLength(1)
    expect(store.getTotal).toBe(17)
  })

  it('replaceCart 过滤非法数据并清洗数量', async () => {
    const useCartStore = await loadStore()
    const store = useCartStore()

    store.replaceCart([
      { id: 'p1', price: 10, quantity: '3' },
      null,
      { id: 'p2', price: 5, quantity: 0 },
    ])

    expect(store.getCart).toHaveLength(1)
    expect(store.getCart[0].quantity).toBe(3)
    expect(store.getTotal).toBe(30)
  })

  it('clearCart 清空内存与缓存', async () => {
    const useCartStore = await loadStore()
    const store = useCartStore()
    store.addToCart({ id: 'p1', price: 10, quantity: 1 })

    store.clearCart()

    expect(store.getCart).toEqual([])
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY))).toEqual([])
  })
})
