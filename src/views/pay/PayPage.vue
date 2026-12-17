<script setup>
import { ref, computed, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cart'
import { useCheckoutStore } from '@/stores/checkout'
import { useOrderStore } from '@/stores/order'

const router = useRouter()
const cartStore = useCartStore()
const checkoutStore = useCheckoutStore()
const orderStore = useOrderStore()

// 结算数据：优先取结算暂存（购物车选中 / 立即购买），刷新后回退购物车
const items = computed(() => {
  if (checkoutStore.getItems.length) return checkoutStore.getItems
  return cartStore.getCart.map((item) => ({ ...item }))
})

const mode = computed(() => (checkoutStore.getItems.length ? checkoutStore.mode : 'cart'))

const receiver = reactive({
  name: '李明',
  phone: '13800138000',
  address: '海南省 海口市 美兰区 人民大道 58 号',
})

const draft = reactive({ ...receiver })
const editing = ref(false)
const receiverError = ref('')

const startEdit = () => {
  Object.assign(draft, receiver)
  editing.value = true
  receiverError.value = ''
}

const cancelEdit = () => {
  editing.value = false
  receiverError.value = ''
}

const saveEdit = () => {
  if (!draft.name.trim()) {
    receiverError.value = '请填写收件人姓名'
    return
  }
  if (!/^1\d{10}$/.test(draft.phone.trim())) {
    receiverError.value = '请填写 11 位手机号'
    return
  }
  if (draft.address.trim().length < 6) {
    receiverError.value = '请填写详细收货地址'
    return
  }
  Object.assign(receiver, draft)
  editing.value = false
  receiverError.value = ''
  toast('收货信息已更新')
}

// 配送方式：标准免费，次日达加 8 元
const deliveryOptions = [
  { key: 'standard', label: '标准配送', desc: '预计 3-5 天送达', fee: 0 },
  { key: 'next', label: '次日达', desc: '今日 16:00 前付款，次日送达', fee: 8 },
]
const delivery = ref('standard')
const deliveryFee = computed(
  () => deliveryOptions.find((item) => item.key === delivery.value)?.fee || 0,
)

// 支付方式
const payMethods = [
  { key: 'wechat', label: '微信支付', desc: '推荐使用，扫码即付', icon: '微' },
  { key: 'alipay', label: '支付宝', desc: '支持花呗分期', icon: '支' },
  { key: 'balance', label: '账户余额', desc: '余额 ￥0.00', icon: '余' },
  { key: 'card', label: '银行卡', desc: '储蓄卡 / 信用卡', icon: '卡' },
]
const payMethod = ref('wechat')

const goodsTotal = computed(
  () =>
    Math.round(items.value.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100) / 100,
)

// 满 100 减 20、满 200 减 50，结算页自动展示可用优惠
const autoDiscount = computed(() => {
  if (goodsTotal.value >= 200) return 50
  if (goodsTotal.value >= 100) return 20
  return 0
})

const payable = computed(() =>
  Math.max(0, Math.round((goodsTotal.value + deliveryFee.value - autoDiscount.value) * 100) / 100),
)

const totalCount = computed(() => items.value.reduce((sum, item) => sum + item.quantity, 0))

const toastText = ref('')
let toastTimer = null
const toast = (message) => {
  toastText.value = message
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toastText.value = ''
  }, 1800)
}

const submitting = ref(false)

const submitOrder = () => {
  if (!items.value.length) {
    toast('没有可结算的商品')
    return
  }
  if (!receiver.name || !receiver.phone || !receiver.address) {
    startEdit()
    receiverError.value = '请先完善收货信息'
    return
  }
  if (submitting.value) return
  submitting.value = true

  const order = orderStore.createOrder({
    items: items.value,
    total: payable.value,
    receiver: {
      name: receiver.name,
      phone: receiver.phone,
      address: receiver.address,
      delivery: deliveryOptions.find((item) => item.key === delivery.value)?.label,
    },
    payMethod: payMethods.find((item) => item.key === payMethod.value)?.label,
  })

  // 购物车下单：移除已结算商品；立即购买不影响购物车
  if (mode.value === 'cart') {
    cartStore.removeItems(items.value.map((item) => item.id))
  }
  checkoutStore.clear()

  router.push({ path: '/personal-center', query: { tab: 'orders', created: order.id } })
}
</script>

<template>
  <div class="checkout-page">
    <div class="checkout-container">
      <nav class="checkout-crumb">
        <router-link to="/cart">购物车</router-link>
        <span>/</span>
        <span>确认订单</span>
      </nav>

      <!-- 空结算 -->
      <section v-if="!items.length" class="checkout-empty">
        <h2>没有待结算的商品</h2>
        <p>先从购物车勾选商品，或在商品页点「立即购买」。</p>
        <router-link to="/selective" class="checkout-empty-btn">去挑书</router-link>
      </section>

      <template v-else>
        <!-- 收货信息 -->
        <section class="checkout-card">
          <div class="checkout-card-head">
            <h2>收货信息</h2>
            <button v-if="!editing" type="button" class="checkout-link-btn" @click="startEdit">
              修改
            </button>
          </div>

          <div v-if="!editing" class="checkout-receiver">
            <p>
              <strong>{{ receiver.name }}</strong>
              <span>{{ receiver.phone }}</span>
            </p>
            <p class="checkout-receiver-address">{{ receiver.address }}</p>
          </div>

          <form v-else class="checkout-receiver-form" @submit.prevent="saveEdit">
            <div class="checkout-field-row">
              <label class="checkout-field">
                <span>收件人</span>
                <input v-model="draft.name" type="text" placeholder="姓名" />
              </label>
              <label class="checkout-field">
                <span>手机号</span>
                <input v-model="draft.phone" type="text" maxlength="11" placeholder="11 位手机号" />
              </label>
            </div>
            <label class="checkout-field">
              <span>详细地址</span>
              <input v-model="draft.address" type="text" placeholder="省 / 市 / 区 / 街道门牌" />
            </label>
            <p v-if="receiverError" class="checkout-error">{{ receiverError }}</p>
            <div class="checkout-form-actions">
              <button type="submit" class="checkout-btn-primary">保存</button>
              <button type="button" class="checkout-btn-ghost" @click="cancelEdit">取消</button>
            </div>
          </form>
        </section>

        <!-- 配送方式 -->
        <section class="checkout-card">
          <div class="checkout-card-head">
            <h2>配送方式</h2>
          </div>
          <div class="checkout-options">
            <button
              v-for="option in deliveryOptions"
              :key="option.key"
              type="button"
              class="checkout-option"
              :class="{ active: delivery === option.key }"
              @click="delivery = option.key"
            >
              <span class="checkout-option-label">{{ option.label }}</span>
              <span class="checkout-option-desc">{{ option.desc }}</span>
              <span class="checkout-option-fee">
                {{ option.fee ? `+￥${option.fee}` : '免运费' }}
              </span>
            </button>
          </div>
        </section>

        <!-- 商品清单 -->
        <section class="checkout-card">
          <div class="checkout-card-head">
            <h2>商品清单</h2>
            <span class="checkout-muted">共 {{ totalCount }} 件</span>
          </div>
          <ul class="checkout-items">
            <li v-for="item in items" :key="item.id">
              <img :src="item.cover" :alt="item.title" loading="lazy" />
              <div class="checkout-item-info">
                <p>{{ item.title }}</p>
                <span>￥{{ item.price.toFixed(2) }} × {{ item.quantity }}</span>
              </div>
              <strong>￥{{ (item.price * item.quantity).toFixed(2) }}</strong>
            </li>
          </ul>
        </section>

        <!-- 支付方式 -->
        <section class="checkout-card">
          <div class="checkout-card-head">
            <h2>支付方式</h2>
          </div>
          <div class="checkout-pay-grid">
            <button
              v-for="method in payMethods"
              :key="method.key"
              type="button"
              class="checkout-pay"
              :class="{ active: payMethod === method.key }"
              @click="payMethod = method.key"
            >
              <span class="checkout-pay-icon">{{ method.icon }}</span>
              <span class="checkout-pay-info">
                <strong>{{ method.label }}</strong>
                <em>{{ method.desc }}</em>
              </span>
            </button>
          </div>
        </section>

        <!-- 金额与提交 -->
        <section class="checkout-summary">
          <div class="checkout-summary-lines">
            <p>
              <span>商品金额</span><span>￥{{ goodsTotal.toFixed(2) }}</span>
            </p>
            <p>
              <span>运费</span
              ><span>{{ deliveryFee ? `￥${deliveryFee.toFixed(2)}` : '免运费' }}</span>
            </p>
            <p v-if="autoDiscount">
              <span>满减优惠</span
              ><span class="checkout-discount">-￥{{ autoDiscount.toFixed(2) }}</span>
            </p>
          </div>
          <div class="checkout-summary-total">
            <p>
              应付金额：<strong>￥{{ payable.toFixed(2) }}</strong>
            </p>
            <p class="checkout-summary-tip">点击提交即同意《图书商城购买条款》</p>
          </div>
          <button type="button" class="checkout-submit" :disabled="submitting" @click="submitOrder">
            {{ submitting ? '提交中…' : '提交订单' }}
          </button>
        </section>
      </template>
    </div>

    <transition name="toast">
      <div v-if="toastText" class="checkout-toast">{{ toastText }}</div>
    </transition>
  </div>
</template>

<style lang="scss" scoped>
.checkout-page {
  background: var(--page-bg);
  padding: 16px 0 40px;
}

.checkout-container {
  width: min(1000px, 94vw);
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.checkout-crumb {
  display: flex;
  gap: 6px;
  font-size: 13px;
  color: #999;

  a {
    color: #999;
    text-decoration: none;

    &:hover {
      color: var(--brand);
    }
  }
}

.checkout-empty {
  background: #fff;
  border-radius: var(--radius);
  padding: 64px 20px;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 10px;

  h2 {
    font-size: 18px;
    color: #333;
  }

  p {
    font-size: 13px;
    color: #999;
  }
}

.checkout-empty-btn {
  align-self: center;
  margin-top: 8px;
  background: var(--brand);
  color: #fff;
  text-decoration: none;
  padding: 10px 26px;
  border-radius: 20px;
  font-size: 14px;
}

.checkout-card {
  background: #fff;
  border-radius: var(--radius);
  padding: 20px 22px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
}

.checkout-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;

  h2 {
    font-size: 16px;
    color: #222;
  }
}

.checkout-link-btn {
  border: none;
  background: none;
  color: var(--brand);
  font-size: 13px;
  cursor: pointer;
}

.checkout-muted {
  font-size: 12px;
  color: #999;
}

.checkout-receiver {
  p {
    display: flex;
    gap: 14px;
    font-size: 14px;
    color: #333;
    align-items: center;
  }

  strong {
    font-size: 16px;
  }
}

.checkout-receiver-address {
  margin-top: 8px;
  color: #666;
  font-size: 13px;
}

.checkout-receiver-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.checkout-field-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.checkout-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13px;
  color: #777;

  input {
    height: 38px;
    border: 1px solid #e5e5e5;
    border-radius: 6px;
    padding: 0 12px;
    font-size: 14px;
    outline: none;

    &:focus {
      border-color: var(--brand);
    }
  }
}

.checkout-error {
  font-size: 12px;
  color: #e5433c;
}

.checkout-form-actions {
  display: flex;
  gap: 10px;
}

.checkout-btn-primary {
  border: none;
  background: var(--brand);
  color: #fff;
  border-radius: 16px;
  padding: 8px 22px;
  font-size: 13px;
  cursor: pointer;
}

.checkout-btn-ghost {
  border: 1px solid #eee;
  background: #fff;
  color: #777;
  border-radius: 16px;
  padding: 8px 22px;
  font-size: 13px;
  cursor: pointer;
}

.checkout-options {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.checkout-option {
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: flex-start;
  border: 1px solid #eee;
  background: #fff;
  border-radius: 8px;
  padding: 12px 16px;
  cursor: pointer;
  text-align: left;
  position: relative;

  &.active {
    border-color: var(--brand);
    background: var(--brand-light);
  }
}

.checkout-option-label {
  font-size: 14px;
  color: #222;
  font-weight: 600;
}

.checkout-option-desc {
  font-size: 12px;
  color: #999;
}

.checkout-option-fee {
  position: absolute;
  right: 14px;
  top: 14px;
  font-size: 12px;
  color: var(--brand);
}

.checkout-items {
  list-style: none;

  li {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 10px 0;
    border-bottom: 1px solid #f7f7f7;

    &:last-child {
      border-bottom: none;
    }

    img {
      width: 54px;
      height: 54px;
      object-fit: contain;
      background: #fafafa;
      border-radius: 5px;
      padding: 4px;
    }

    strong {
      margin-left: auto;
      color: var(--brand);
      font-size: 15px;
    }
  }
}

.checkout-item-info {
  min-width: 0;

  p {
    font-size: 14px;
    color: #333;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  span {
    font-size: 12px;
    color: #999;
  }
}

.checkout-pay-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.checkout-pay {
  display: flex;
  align-items: center;
  gap: 10px;
  border: 1px solid #eee;
  border-radius: 8px;
  background: #fff;
  padding: 12px;
  cursor: pointer;
  text-align: left;

  &.active {
    border-color: var(--brand);
    background: var(--brand-light);
  }
}

.checkout-pay-icon {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: #222;
  color: #fff;
  font-size: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.checkout-pay-info {
  display: flex;
  flex-direction: column;
  min-width: 0;

  strong {
    font-size: 13px;
    color: #222;
  }

  em {
    font-style: normal;
    font-size: 11px;
    color: #999;
  }
}

.checkout-summary {
  background: #fff;
  border-radius: var(--radius);
  padding: 18px 22px;
  display: flex;
  align-items: center;
  gap: 24px;
  flex-wrap: wrap;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
}

.checkout-summary-lines {
  font-size: 13px;
  color: #777;
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 180px;

  p {
    display: flex;
    justify-content: space-between;
    gap: 24px;
  }
}

.checkout-discount {
  color: #2f9e44;
}

.checkout-summary-total {
  margin-left: auto;
  text-align: right;

  p {
    font-size: 13px;
    color: #777;
  }

  strong {
    color: var(--brand);
    font-size: 26px;
  }
}

.checkout-summary-tip {
  font-size: 11px;
  color: #aaa;
  margin-top: 4px;
}

.checkout-submit {
  height: 46px;
  padding: 0 40px;
  border: none;
  border-radius: 6px;
  background: var(--brand);
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;

  &:hover:not(:disabled) {
    background: #ff7000;
  }

  &:disabled {
    background: #ddd;
    cursor: not-allowed;
  }
}

.checkout-toast {
  position: fixed;
  left: 50%;
  bottom: 40px;
  transform: translateX(-50%);
  background: rgba(34, 34, 34, 0.88);
  color: #fff;
  font-size: 13px;
  padding: 10px 20px;
  border-radius: 22px;
  z-index: 200;
}

.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.2s;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
}

@media (max-width: 900px) {
  .checkout-card {
    padding: 16px;
  }

  .checkout-field-row,
  .checkout-options {
    grid-template-columns: 1fr;
  }

  .checkout-pay-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .checkout-summary {
    padding: 14px 16px;
    gap: 12px;
  }

  .checkout-summary-total {
    margin-left: 0;
    text-align: left;
  }

  .checkout-summary-total strong {
    font-size: 22px;
  }

  .checkout-submit {
    width: 100%;
    padding: 0;
  }
}
</style>
