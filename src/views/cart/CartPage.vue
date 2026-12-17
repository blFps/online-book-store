<script setup>
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cart'
import { useCheckoutStore } from '@/stores/checkout'

const router = useRouter()
const cartStore = useCartStore()
const checkoutStore = useCheckoutStore()

const selectedIds = ref([])
const couponInput = ref('')
const appliedCoupon = ref(null)
const couponError = ref('')
const toast = ref('')
const clearConfirm = ref(false)
let toastTimer = null
let clearTimer = null

const COUPONS = [
  { code: 'SAVE20', label: '满 100 减 20', min: 100, amount: 20 },
  { code: 'BOOK50', label: '满 200 减 50', min: 200, amount: 50 },
  { code: 'NEW10', label: '新人无门槛 10 元', min: 0, amount: 10 },
]

const cartItems = computed(() =>
  cartStore.getCart.map((item, index) => ({
    ...item,
    index,
    subtotal: Math.round(item.price * item.quantity * 100) / 100,
  })),
)

const selectedItems = computed(() =>
  cartItems.value.filter((item) => selectedIds.value.includes(item.id)),
)

const allSelected = computed(
  () => cartItems.value.length > 0 && selectedIds.value.length === cartItems.value.length,
)

const selectedTotal = computed(
  () => Math.round(selectedItems.value.reduce((sum, item) => sum + item.subtotal, 0) * 100) / 100,
)

// 购物车数据变化（删除/新增）后同步选中项，避免残留已不存在的 id
watch(
  cartItems,
  (items) => {
    const ids = items.map((item) => item.id)
    const kept = selectedIds.value.filter((id) => ids.includes(id))
    // 首次进入默认全选，之后保留用户手动选择
    selectedIds.value = kept.length || selectedIds.value.length ? kept : ids
  },
  { immediate: true },
)

const discount = computed(() => {
  if (!appliedCoupon.value) return 0
  if (selectedTotal.value < appliedCoupon.value.min) return 0
  return Math.min(appliedCoupon.value.amount, selectedTotal.value)
})

const payable = computed(() =>
  Math.max(0, Math.round((selectedTotal.value - discount.value) * 100) / 100),
)

const showToast = (message) => {
  toast.value = message
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toast.value = ''
  }, 1800)
}

const toggleAll = () => {
  selectedIds.value = allSelected.value ? [] : cartItems.value.map((item) => item.id)
}

const toggleItem = (id) => {
  const index = selectedIds.value.indexOf(id)
  if (index >= 0) selectedIds.value.splice(index, 1)
  else selectedIds.value.push(id)
}

const changeQuantity = (item, delta) => {
  const next = Math.min(10, Math.max(1, item.quantity + delta))
  if (next === item.quantity) return
  cartStore.updateQuantity(item.index, next)
}

const removeItem = (item) => {
  cartStore.removeFromCart(item.index)
  selectedIds.value = selectedIds.value.filter((id) => id !== item.id)
  showToast(`已移除《${item.title}》`)
}

const requestClear = () => {
  if (!clearConfirm.value) {
    clearConfirm.value = true
    clearTimeout(clearTimer)
    clearTimer = setTimeout(() => {
      clearConfirm.value = false
    }, 3500)
    return
  }
  cartStore.clearCart()
  selectedIds.value = []
  appliedCoupon.value = null
  clearConfirm.value = false
  showToast('购物车已清空')
}

const applyCoupon = () => {
  const code = couponInput.value.trim().toUpperCase()
  couponError.value = ''
  if (!code) {
    couponError.value = '请输入优惠券码'
    return
  }
  const coupon = COUPONS.find((item) => item.code === code)
  if (!coupon) {
    couponError.value = '优惠券无效，可试试 SAVE20 / BOOK50 / NEW10'
    return
  }
  if (selectedTotal.value < coupon.min) {
    couponError.value = `需满 ￥${coupon.min} 才能使用，当前已选 ￥${selectedTotal.value}`
    return
  }
  appliedCoupon.value = coupon
  couponInput.value = ''
  showToast(`已使用优惠券：${coupon.label}`)
}

const removeCoupon = () => {
  appliedCoupon.value = null
  couponError.value = ''
}

const goCheckout = () => {
  if (!selectedItems.value.length) return
  checkoutStore.setCheckout(selectedItems.value, 'cart')
  router.push('/pay')
}

onBeforeUnmount(() => {
  clearTimeout(toastTimer)
  clearTimeout(clearTimer)
})
</script>

<template>
  <div class="cart-page">
    <div class="cart-container">
      <nav class="cart-crumb">
        <router-link to="/">首页</router-link>
        <span>/</span>
        <span>购物车</span>
      </nav>

      <!-- 空购物车 -->
      <section v-if="!cartItems.length" class="cart-empty">
        <div class="cart-empty-icon">🛒</div>
        <h2>购物车还是空的</h2>
        <p>挑几本好书，满 100 立减 20</p>
        <router-link to="/selective" class="cart-empty-btn">去逛逛</router-link>
      </section>

      <template v-else>
        <section class="cart-list">
          <div class="cart-list-head">
            <label class="cart-check">
              <input type="checkbox" :checked="allSelected" @change="toggleAll" />
              全选
            </label>
            <span class="cart-col-product">商品</span>
            <span class="cart-col-price">单价</span>
            <span class="cart-col-quantity">数量</span>
            <span class="cart-col-subtotal">小计</span>
            <span class="cart-col-action">操作</span>
          </div>

          <ul class="cart-items">
            <li v-for="item in cartItems" :key="item.id" class="cart-item">
              <label class="cart-check">
                <input
                  type="checkbox"
                  :checked="selectedIds.includes(item.id)"
                  @change="toggleItem(item.id)"
                />
              </label>

              <router-link
                :to="{ path: '/commodity-detail', query: { id: item.id } }"
                class="cart-item-product"
              >
                <img :src="item.cover" :alt="item.title" loading="lazy" />
                <div>
                  <p class="cart-item-title">{{ item.title }}</p>
                  <p class="cart-item-tag">现货 · 满 100 减 20</p>
                </div>
              </router-link>

              <span class="cart-item-price">￥{{ item.price.toFixed(2) }}</span>

              <div class="cart-item-quantity">
                <button
                  type="button"
                  :disabled="item.quantity <= 1"
                  @click="changeQuantity(item, -1)"
                >
                  −
                </button>
                <span>{{ item.quantity }}</span>
                <button
                  type="button"
                  :disabled="item.quantity >= 10"
                  @click="changeQuantity(item, 1)"
                >
                  ＋
                </button>
              </div>

              <span class="cart-item-subtotal">￥{{ item.subtotal.toFixed(2) }}</span>

              <button type="button" class="cart-item-remove" @click="removeItem(item)">删除</button>
            </li>
          </ul>

          <div class="cart-list-foot">
            <button
              type="button"
              class="cart-clear"
              :class="{ confirm: clearConfirm }"
              @click="requestClear"
            >
              {{ clearConfirm ? '确认清空？再点一次' : '清空购物车' }}
            </button>
            <span class="cart-count">共 {{ cartItems.length }} 种商品</span>
          </div>
        </section>

        <!-- 优惠券 -->
        <section class="cart-coupon">
          <div class="cart-coupon-input">
            <input
              v-model="couponInput"
              type="text"
              placeholder="输入优惠券码"
              @keyup.enter="applyCoupon"
            />
            <button type="button" @click="applyCoupon">使用</button>
          </div>
          <div class="cart-coupon-codes">
            <button
              v-for="coupon in COUPONS"
              :key="coupon.code"
              type="button"
              @click="couponInput = coupon.code"
            >
              {{ coupon.code }} · {{ coupon.label }}
            </button>
          </div>
          <div v-if="couponError" class="cart-coupon-error">{{ couponError }}</div>
          <div v-if="appliedCoupon" class="cart-coupon-applied">
            已使用：{{ appliedCoupon.label }}，优惠 ￥{{ discount.toFixed(2) }}
            <button type="button" @click="removeCoupon">取消使用</button>
          </div>
        </section>

        <!-- 结算栏 -->
        <section class="cart-summary">
          <div class="cart-summary-text">
            <span
              >已选 <strong>{{ selectedItems.length }}</strong> 种，共
              <strong>{{ selectedItems.reduce((s, i) => s + i.quantity, 0) }}</strong> 件</span
            >
            <span v-if="appliedCoupon">优惠券抵扣 ￥{{ discount.toFixed(2) }}</span>
          </div>
          <div class="cart-summary-total">
            <p>商品合计：￥{{ selectedTotal.toFixed(2) }}</p>
            <p class="cart-summary-payable">
              应付：<strong>￥{{ payable.toFixed(2) }}</strong>
            </p>
          </div>
          <button
            type="button"
            class="cart-checkout"
            :disabled="!selectedItems.length"
            @click="goCheckout"
          >
            去结算
          </button>
        </section>
      </template>
    </div>

    <transition name="toast">
      <div v-if="toast" class="cart-toast">{{ toast }}</div>
    </transition>
  </div>
</template>

<style lang="scss" scoped>
.cart-page {
  background: var(--page-bg);
  padding: 16px 0 40px;
}

.cart-container {
  width: min(1200px, 94vw);
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.cart-crumb {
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

.cart-empty {
  background: #fff;
  border-radius: var(--radius);
  padding: 70px 20px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);

  h2 {
    font-size: 18px;
    color: #333;
  }

  p {
    font-size: 13px;
    color: #999;
  }
}

.cart-empty-icon {
  font-size: 46px;
}

.cart-empty-btn {
  margin-top: 8px;
  background: var(--brand);
  color: #fff;
  text-decoration: none;
  padding: 10px 26px;
  border-radius: 20px;
  font-size: 14px;
}

.cart-list {
  background: #fff;
  border-radius: var(--radius);
  overflow: hidden;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
}

.cart-list-head,
.cart-item {
  display: grid;
  grid-template-columns: 70px minmax(0, 1fr) 110px 130px 110px 80px;
  align-items: center;
  gap: 10px;
  padding: 0 20px;
}

.cart-list-head {
  height: 46px;
  background: #fafafa;
  border-bottom: 1px solid #f0f0f0;
  font-size: 13px;
  color: #999;
}

.cart-check {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 13px;
  color: #666;
  cursor: pointer;

  input {
    width: 16px;
    height: 16px;
    accent-color: var(--brand);
    cursor: pointer;
  }
}

.cart-items {
  list-style: none;
}

.cart-item {
  padding-top: 18px;
  padding-bottom: 18px;
  border-bottom: 1px solid #f7f7f7;
  font-size: 14px;

  &:last-child {
    border-bottom: none;
  }
}

.cart-item-product {
  display: flex;
  gap: 14px;
  text-decoration: none;
  align-items: center;
  min-width: 0;

  img {
    width: 72px;
    height: 72px;
    object-fit: contain;
    background: #fafafa;
    border-radius: 6px;
    padding: 6px;
    flex-shrink: 0;
  }
}

.cart-item-title {
  font-size: 14px;
  color: #333;
  line-height: 1.5;

  &:hover {
    color: var(--brand);
  }
}

.cart-item-tag {
  font-size: 12px;
  color: #ff5000;
  margin-top: 6px;
}

.cart-item-price {
  color: #666;
}

.cart-item-quantity {
  display: flex;
  align-items: center;

  button {
    width: 28px;
    height: 28px;
    border: 1px solid #e5e5e5;
    background: #fff;
    color: #555;
    cursor: pointer;
    font-size: 14px;

    &:disabled {
      color: #ccc;
      cursor: not-allowed;
    }
  }

  span {
    width: 44px;
    height: 28px;
    border-top: 1px solid #e5e5e5;
    border-bottom: 1px solid #e5e5e5;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
  }
}

.cart-item-subtotal {
  color: var(--brand);
  font-weight: 600;
}

.cart-item-remove {
  border: none;
  background: none;
  color: #999;
  font-size: 13px;
  cursor: pointer;
  justify-self: start;

  &:hover {
    color: var(--brand);
  }
}

.cart-list-foot {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 20px;
  border-top: 1px solid #f7f7f7;
  background: #fff;
}

.cart-clear {
  border: 1px solid #eee;
  background: #fff;
  border-radius: 14px;
  padding: 5px 14px;
  font-size: 12px;
  color: #888;
  cursor: pointer;

  &.confirm {
    border-color: #ff5000;
    color: #ff5000;
  }
}

.cart-count {
  font-size: 12px;
  color: #aaa;
}

.cart-coupon {
  background: #fff;
  border-radius: var(--radius);
  padding: 16px 20px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
}

.cart-coupon-input {
  display: flex;
  height: 34px;
  border: 1px solid #e5e5e5;
  border-radius: 5px;
  overflow: hidden;

  input {
    border: none;
    outline: none;
    padding: 0 10px;
    font-size: 13px;
    width: 150px;
  }

  button {
    border: none;
    background: #222;
    color: #fff;
    padding: 0 14px;
    font-size: 13px;
    cursor: pointer;

    &:hover {
      background: var(--brand);
    }
  }
}

.cart-coupon-codes {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;

  button {
    border: 1px dashed #ffcdb8;
    background: #fff8f4;
    color: #ff5000;
    font-size: 12px;
    border-radius: 4px;
    padding: 4px 9px;
    cursor: pointer;
  }
}

.cart-coupon-error {
  width: 100%;
  font-size: 12px;
  color: #e5433c;
}

.cart-coupon-applied {
  width: 100%;
  font-size: 13px;
  color: #2f9e44;
  display: flex;
  align-items: center;
  gap: 10px;

  button {
    border: none;
    background: none;
    color: #999;
    font-size: 12px;
    text-decoration: underline;
    cursor: pointer;
  }
}

.cart-summary {
  position: sticky;
  bottom: 0;
  background: #fff;
  border-radius: var(--radius);
  padding: 16px 20px;
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
  box-shadow: 0 -2px 14px rgba(0, 0, 0, 0.06);
}

.cart-summary-text {
  font-size: 13px;
  color: #777;
  display: flex;
  flex-direction: column;
  gap: 4px;

  strong {
    color: #333;
  }
}

.cart-summary-total {
  margin-left: auto;
  text-align: right;
  font-size: 13px;
  color: #777;
}

.cart-summary-payable {
  strong {
    color: var(--brand);
    font-size: 24px;
  }
}

.cart-checkout {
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

.cart-toast {
  position: fixed;
  left: 50%;
  bottom: 96px;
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
  transition:
    opacity 0.2s,
    transform 0.2s;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translate(-50%, 8px);
}

@media (max-width: 900px) {
  .cart-list-head {
    display: none;
  }

  .cart-item {
    grid-template-columns: 26px minmax(0, 1fr) auto;
    grid-template-areas:
      'check product subtotal'
      '. quantity remove';
    row-gap: 10px;
    padding: 14px;
  }

  .cart-item .cart-check {
    grid-area: check;
  }

  .cart-item-product {
    grid-area: product;

    img {
      width: 60px;
      height: 60px;
    }
  }

  .cart-item-price {
    display: none;
  }

  .cart-item-quantity {
    grid-area: quantity;
  }

  .cart-item-subtotal {
    grid-area: subtotal;
    text-align: right;
  }

  .cart-item-remove {
    grid-area: remove;
    justify-self: end;
  }

  .cart-summary {
    border-radius: 0;
    margin: 0 -3vw;
    padding: 12px 4vw;
    gap: 10px;
  }

  .cart-summary-text {
    font-size: 12px;
  }

  .cart-summary-total {
    font-size: 12px;
  }

  .cart-summary-payable strong {
    font-size: 20px;
  }

  .cart-checkout {
    width: 100%;
    order: 3;
  }
}
</style>
