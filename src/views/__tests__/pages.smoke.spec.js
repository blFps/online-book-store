import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'

import App from '@/App.vue'
import router from '@/router'

// jsdom 未实现 ResizeObserver / matchMedia，部分 UI 依赖它们
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeAll(() => {
  globalThis.ResizeObserver = globalThis.ResizeObserver || ResizeObserverStub
  window.matchMedia =
    window.matchMedia ||
    (() => ({ matches: false, addEventListener() {}, removeEventListener() {} }))
  // jsdom 未实现 scrollTo，路由的滚动还原会触发 not-implemented 报错，这里置空即可
  window.scrollTo = () => {}
})

const consoleError = console.error
const consoleWarn = console.warn
afterAll(() => {
  console.error = consoleError
  console.warn = consoleWarn
})

// marker 断言页面主体已渲染，selector 断言关键区块存在（避免只渲染了骨架）
const pages = [
  { path: '/', marker: '猜你喜欢', selector: '.home-grid' },
  { path: '/login-sign', marker: '其他登录方式', selector: '.login-sign-page' },
  { path: '/personal-center', marker: '我的订单', selector: '.center-profile' },
  { path: '/cart', marker: '购物车', selector: '.cart-page' },
  { path: '/selective', marker: '价格不限', selector: '.selective-filter' },
  { path: '/commodity-detail', marker: '立即购买', selector: '.detail-main' },
  { path: '/pay', marker: '确认订单', selector: '.checkout-page' },
  { path: '/service', marker: '常见问题', selector: '.service-page-faq' },
  { path: '/contact', marker: '留言反馈', selector: '.contact-page-form' },
  { path: '/download', marker: '扫码下载', selector: '.download-page-steps' },
]

const mountApp = () =>
  mount(App, {
    global: { plugins: [router, createPinia()] },
    attachTo: document.body,
  })

describe('页面挂载冒烟测试', () => {
  it.each(pages)('$path 正常渲染且无运行时异常', async ({ path, marker, selector }) => {
    const errors = []
    console.error = (...args) => {
      errors.push(args.map(String).join(' '))
    }
    console.warn = (...args) => {
      const text = args.map(String).join(' ')
      if (text.includes('Failed to resolve component')) errors.push(text)
    }

    await router.push(path)
    await router.isReady()

    const wrapper = mountApp()

    await vi.waitFor(() => {
      expect(wrapper.text()).toContain(marker)
    })

    expect(wrapper.find(selector).exists()).toBe(true)
    expect(errors).toEqual([])

    wrapper.unmount()
    console.error = consoleError
    console.warn = consoleWarn
  })

  it('搜索页按关键词过滤，且可切换价格区间', async () => {
    await router.push({ path: '/selective', query: { q: '算法' } })
    await router.isReady()

    const wrapper = mountApp()

    await vi.waitFor(() => {
      expect(wrapper.findAll('.product-card').length).toBeGreaterThan(0)
    })
    expect(wrapper.text()).toContain('算法导论')
    // 商品数据会继续扩充，断言「每条结果都命中关键词」而不是固定条数
    wrapper.findAll('.product-card').forEach((card) => expect(card.text()).toContain('算法'))

    // 清除关键词后结果变多
    await wrapper.find('.selective-keyword button').trigger('click')
    await vi.waitFor(() => {
      expect(wrapper.findAll('.product-card').length).toBeGreaterThan(1)
    })

    // 选择 30 元以下价格区间，结果应只剩低价书
    const priceRow = wrapper.findAll('.selective-row')[1]
    await priceRow.findAll('button')[1].trigger('click')
    const prices = wrapper
      .findAll('.product-card-price')
      .map((node) => Number(node.text().replace('￥', '')))
    expect(prices.length).toBeGreaterThan(0)
    expect(Math.max(...prices)).toBeLessThan(30)

    wrapper.unmount()
  })

  it('详情页加入购物车：写入缓存并给出反馈', async () => {
    localStorage.clear()
    await router.push({ path: '/commodity-detail', query: { id: 'b01' } })
    await router.isReady()

    const wrapper = mountApp()

    await vi.waitFor(() => {
      expect(wrapper.find('.detail-btn-cart').exists()).toBe(true)
    })

    await wrapper.find('.detail-btn-cart').trigger('click')
    expect(wrapper.text()).toContain('已加入购物车')

    await wrapper.find('.detail-btn-cart').trigger('click')
    const stored = JSON.parse(localStorage.getItem('book-mall-cart'))
    expect(stored).toHaveLength(1)
    expect(stored[0].id).toBe('b01')
    expect(stored[0].quantity).toBe(2)

    wrapper.unmount()
    localStorage.clear()
  })

  it('立即购买到提交订单：生成订单并回到个人中心', async () => {
    localStorage.clear()
    await router.push({ path: '/commodity-detail', query: { id: 'b02' } })
    await router.isReady()

    const wrapper = mountApp()

    await vi.waitFor(() => {
      expect(wrapper.find('.detail-btn-buy').exists()).toBe(true)
    })

    await wrapper.find('.detail-btn-buy').trigger('click')

    await vi.waitFor(() => {
      expect(wrapper.find('.checkout-submit').exists()).toBe(true)
    })
    expect(wrapper.text()).toContain('深入理解计算机系统')
    expect(wrapper.text()).toContain('应付金额')

    await wrapper.find('.checkout-submit').trigger('click')

    await vi.waitFor(() => {
      expect(wrapper.text()).toContain('已提交')
    })
    expect(wrapper.find('.center-order').exists()).toBe(true)

    const orders = JSON.parse(localStorage.getItem('book-mall-orders'))
    expect(orders[0].items[0].id).toBe('b02')
    expect(orders[0].total).toBeGreaterThan(0)

    wrapper.unmount()
    localStorage.clear()
  })

  it('购物车：数量调整、优惠券校验与合计变化', async () => {
    localStorage.setItem(
      'book-mall-cart',
      JSON.stringify([
        { id: 'b07', title: '活着', price: 28, quantity: 2, cover: '' },
        { id: 'b11', title: '人类简史', price: 49, quantity: 1, cover: '' },
      ]),
    )

    await router.push('/cart')
    await router.isReady()

    const wrapper = mountApp()

    await vi.waitFor(() => {
      expect(wrapper.text()).toContain('活着')
    })
    // 28*2 + 49 = 105，满足满 100 减 20
    expect(wrapper.text()).toContain('￥105.00')

    await wrapper.findAll('.cart-coupon-codes button')[0].trigger('click')
    await wrapper.find('.cart-coupon-input button').trigger('click')
    await vi.waitFor(() => {
      expect(wrapper.text()).toContain('已使用：满 100 减 20')
    })
    expect(wrapper.text()).toContain('￥85.00')

    // 数量 +1 后小计与合计同步变化
    await wrapper.findAll('.cart-item-quantity button')[1].trigger('click')
    await vi.waitFor(() => {
      expect(wrapper.text()).toContain('￥133.00')
    })

    wrapper.unmount()
    localStorage.clear()
  })
})
