<script setup>
import { ref, computed, reactive, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useOrderStore, ORDER_STATUS } from '@/stores/order'
import { useCartStore } from '@/stores/cart'
import { products, getProductById } from '@/data/products'

const route = useRoute()
const router = useRouter()
const orderStore = useOrderStore()
const cartStore = useCartStore()

const tabs = [
  { key: 'orders', label: '我的订单' },
  { key: 'address', label: '收货地址' },
  { key: 'favorite', label: '我的收藏' },
  { key: 'account', label: '账户信息' },
]

const activeTab = ref(
  tabs.some((tab) => tab.key === route.query.tab) ? String(route.query.tab) : 'orders',
)

watch(
  () => route.query.tab,
  (tab) => {
    if (tab && tabs.some((item) => item.key === tab)) activeTab.value = String(tab)
  },
)

// 下单成功回到个人中心时的提示
const createdOrderId = ref(route.query.created ? String(route.query.created) : '')
const createdBanner = computed(() => {
  if (!createdOrderId.value) return ''
  const order = orderStore.getOrderById(createdOrderId.value)
  return order
    ? `订单 ${order.id} 已提交，共 ${order.items.length} 种商品，支付金额 ￥${order.total.toFixed(2)}`
    : ''
})

const dismissBanner = () => {
  createdOrderId.value = ''
  router.replace({ path: '/personal-center', query: { tab: activeTab.value } })
}

// ===== 订单 =====
const statusFilters = [
  { key: 'all', label: '全部' },
  { key: 'unpaid', label: ORDER_STATUS.unpaid },
  { key: 'toShip', label: ORDER_STATUS.toShip },
  { key: 'toReceive', label: ORDER_STATUS.toReceive },
  { key: 'done', label: ORDER_STATUS.done },
  { key: 'canceled', label: ORDER_STATUS.canceled },
]

const statusFilter = ref('all')

const orderList = computed(() =>
  orderStore.getOrders.filter(
    (order) => statusFilter.value === 'all' || order.status === ORDER_STATUS[statusFilter.value],
  ),
)

const countByStatus = computed(
  () => (key) =>
    key === 'all'
      ? orderStore.getOrders.length
      : orderStore.getOrders.filter((order) => order.status === ORDER_STATUS[key]).length,
)

const formatDate = (timestamp) => {
  const date = new Date(timestamp)
  const pad = (num) => String(num).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

const toast = ref('')
let toastTimer = null
const showToast = (message) => {
  toast.value = message
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toast.value = ''
  }, 1800)
}

const payOrder = (order) => {
  orderStore.payOrder(order.id)
  showToast('支付成功，商家将尽快发货')
}

const cancelOrder = (order) => {
  orderStore.cancelOrder(order.id)
  showToast('订单已取消')
}

const remindShip = () => showToast('已提醒商家发货，请耐心等待')

const confirmReceipt = (order) => {
  orderStore.confirmReceipt(order.id)
  showToast('已确认收货，感谢购买')
}

const buyAgain = (order) => {
  order.items.forEach((item) => {
    const product = getProductById(item.id)
    cartStore.addToCart({
      id: item.id,
      title: item.title,
      price: item.price,
      cover: product?.cover || item.cover,
      quantity: item.quantity,
    })
  })
  showToast('已加入购物车')
  router.push('/cart')
}

// ===== 收货地址 =====
const addresses = ref([
  {
    id: 1,
    name: '李明',
    phone: '13800138000',
    address: '海南省 海口市 美兰区 人民大道 58 号 3 栋 502',
    isDefault: true,
  },
  {
    id: 2,
    name: '李明',
    phone: '13800138000',
    address: '海南省 海口市 龙华区 滨海大道 12 号 写字楼 A 座 1801',
    isDefault: false,
  },
])

const addressForm = reactive({ name: '', phone: '', address: '' })
const addressError = ref('')
const showAddressForm = ref(false)

const setDefaultAddress = (id) => {
  addresses.value = addresses.value.map((item) => ({ ...item, isDefault: item.id === id }))
  showToast('已设为默认地址')
}

const saveAddress = () => {
  addressError.value = ''
  if (!addressForm.name.trim()) {
    addressError.value = '请填写收件人'
    return
  }
  if (!/^1\d{10}$/.test(addressForm.phone.trim())) {
    addressError.value = '请填写 11 位手机号'
    return
  }
  if (addressForm.address.trim().length < 6) {
    addressError.value = '请填写详细地址'
    return
  }
  addresses.value.push({
    id: Date.now(),
    name: addressForm.name.trim(),
    phone: addressForm.phone.trim(),
    address: addressForm.address.trim(),
    isDefault: addresses.value.length === 0,
  })
  addressForm.name = ''
  addressForm.phone = ''
  addressForm.address = ''
  showAddressForm.value = false
  showToast('地址已保存')
}

const removeAddress = (id) => {
  addresses.value = addresses.value.filter((item) => item.id !== id)
  showToast('地址已删除')
}

// ===== 收藏 =====
const favoriteIds = ref(['b07', 'b11', 'b21', 'b03', 'b15', 'b23'])
const favorites = computed(() => favoriteIds.value.map((id) => getProductById(id)).filter(Boolean))

const removeFavorite = (id) => {
  favoriteIds.value = favoriteIds.value.filter((item) => item !== id)
  showToast('已取消收藏')
}

const addFavoriteToCart = (book) => {
  cartStore.addToCart({
    id: book.id,
    title: book.title,
    price: book.price,
    cover: book.cover,
    quantity: 1,
  })
  showToast('已加入购物车')
}

// ===== 账户 =====
const account = reactive({
  nickname: '爱读书的小李',
  phone: '138****8000',
  level: 'VIP 3',
  joinedAt: '2025-06-18',
  coupons: 3,
  points: 1280,
})

const totalSpent = computed(
  () =>
    Math.round(
      orderStore.getOrders
        .filter((order) => order.status !== ORDER_STATUS.canceled)
        .reduce((sum, order) => sum + order.total, 0) * 100,
    ) / 100,
)

const logout = () => {
  showToast('已退出登录')
  setTimeout(() => router.push('/login-sign'), 600)
}

const recommended = products.slice(0, 3)
</script>

<template>
  <div class="center-page">
    <div class="center-container">
      <nav class="center-crumb">
        <router-link to="/">首页</router-link>
        <span>/</span>
        <span>个人中心</span>
      </nav>

      <!-- 用户卡片 -->
      <section class="center-profile">
        <div class="center-avatar">{{ account.nickname.slice(0, 1) }}</div>
        <div class="center-profile-info">
          <h1>
            {{ account.nickname }} <span class="center-level">{{ account.level }}</span>
          </h1>
          <p>{{ account.phone }} · 注册于 {{ account.joinedAt }}</p>
        </div>
        <div class="center-profile-stats">
          <div>
            <strong>{{ orderStore.getOrders.length }}</strong>
            <span>全部订单</span>
          </div>
          <div>
            <strong>{{ account.coupons }}</strong>
            <span>优惠券</span>
          </div>
          <div>
            <strong>{{ favoriteIds.length }}</strong>
            <span>收藏</span>
          </div>
          <div>
            <strong>￥{{ totalSpent.toFixed(2) }}</strong>
            <span>累计消费</span>
          </div>
        </div>
      </section>

      <div class="center-body">
        <!-- 侧边导航 -->
        <aside class="center-nav">
          <button
            v-for="tab in tabs"
            :key="tab.key"
            type="button"
            :class="{ active: activeTab === tab.key }"
            @click="activeTab = tab.key"
          >
            {{ tab.label }}
            <em v-if="tab.key === 'orders'">{{ orderStore.getOrders.length }}</em>
          </button>
        </aside>

        <div class="center-content">
          <!-- 下单成功提示 -->
          <div v-if="createdBanner && activeTab === 'orders'" class="center-success">
            <span>{{ createdBanner }}</span>
            <button type="button" @click="dismissBanner">知道了</button>
          </div>

          <!-- 订单 -->
          <section v-if="activeTab === 'orders'" class="center-panel">
            <div class="center-status-tabs">
              <button
                v-for="status in statusFilters"
                :key="status.key"
                type="button"
                :class="{ active: statusFilter === status.key }"
                @click="statusFilter = status.key"
              >
                {{ status.label }}（{{ countByStatus(status.key) }}）
              </button>
            </div>

            <div v-if="!orderList.length" class="center-empty">
              <p>暂无该状态的订单</p>
              <router-link to="/selective">去挑几本书 ›</router-link>
            </div>

            <ul v-else class="center-orders">
              <li v-for="order in orderList" :key="order.id" class="center-order">
                <div class="center-order-head">
                  <span class="center-order-no">订单号：{{ order.id }}</span>
                  <span class="center-order-time">{{ formatDate(order.createdAt) }}</span>
                  <span class="center-order-status">{{ order.status }}</span>
                </div>

                <div class="center-order-items">
                  <router-link
                    v-for="item in order.items"
                    :key="item.id"
                    :to="{ path: '/commodity-detail', query: { id: item.id } }"
                    class="center-order-item"
                  >
                    <img :src="item.cover" :alt="item.title" loading="lazy" />
                    <span>{{ item.title }}</span>
                    <em>￥{{ item.price.toFixed(2) }} × {{ item.quantity }}</em>
                  </router-link>
                </div>

                <div class="center-order-foot">
                  <span class="center-order-total">
                    共 {{ order.items.reduce((sum, item) => sum + item.quantity, 0) }} 件，合计
                    <strong>￥{{ order.total.toFixed(2) }}</strong>
                  </span>
                  <span class="center-order-pay">{{ order.payMethod }}</span>
                  <div class="center-order-actions">
                    <button
                      v-if="order.status === ORDER_STATUS.unpaid"
                      type="button"
                      class="center-btn center-btn-primary"
                      @click="payOrder(order)"
                    >
                      立即付款
                    </button>
                    <button
                      v-if="order.status === ORDER_STATUS.unpaid"
                      type="button"
                      class="center-btn"
                      @click="cancelOrder(order)"
                    >
                      取消订单
                    </button>
                    <button
                      v-if="order.status === ORDER_STATUS.toShip"
                      type="button"
                      class="center-btn"
                      @click="remindShip"
                    >
                      提醒发货
                    </button>
                    <button
                      v-if="order.status === ORDER_STATUS.toReceive"
                      type="button"
                      class="center-btn center-btn-primary"
                      @click="confirmReceipt(order)"
                    >
                      确认收货
                    </button>
                    <button
                      v-if="order.status === ORDER_STATUS.done"
                      type="button"
                      class="center-btn"
                      @click="buyAgain(order)"
                    >
                      再次购买
                    </button>
                    <router-link
                      v-if="order.status === ORDER_STATUS.canceled"
                      to="/service"
                      class="center-btn center-btn-link"
                    >
                      联系客服
                    </router-link>
                  </div>
                </div>
              </li>
            </ul>
          </section>

          <!-- 地址 -->
          <section v-else-if="activeTab === 'address'" class="center-panel">
            <div class="center-panel-head">
              <h2>收货地址</h2>
              <button
                type="button"
                class="center-btn center-btn-primary"
                @click="showAddressForm = !showAddressForm"
              >
                {{ showAddressForm ? '收起' : '新增地址' }}
              </button>
            </div>

            <form v-if="showAddressForm" class="center-address-form" @submit.prevent="saveAddress">
              <input v-model="addressForm.name" type="text" placeholder="收件人" />
              <input v-model="addressForm.phone" type="text" maxlength="11" placeholder="手机号" />
              <input
                v-model="addressForm.address"
                type="text"
                placeholder="省 / 市 / 区 / 详细地址"
              />
              <button type="submit" class="center-btn center-btn-primary">保存地址</button>
              <p v-if="addressError" class="center-form-error">{{ addressError }}</p>
            </form>

            <ul class="center-addresses">
              <li v-for="address in addresses" :key="address.id">
                <div class="center-address-main">
                  <p>
                    <strong>{{ address.name }}</strong>
                    <span>{{ address.phone }}</span>
                    <em v-if="address.isDefault">默认</em>
                  </p>
                  <p class="center-address-detail">{{ address.address }}</p>
                </div>
                <div class="center-address-actions">
                  <button
                    v-if="!address.isDefault"
                    type="button"
                    @click="setDefaultAddress(address.id)"
                  >
                    设为默认
                  </button>
                  <button type="button" @click="removeAddress(address.id)">删除</button>
                </div>
              </li>
            </ul>
          </section>

          <!-- 收藏 -->
          <section v-else-if="activeTab === 'favorite'" class="center-panel">
            <div class="center-panel-head">
              <h2>我的收藏（{{ favorites.length }}）</h2>
            </div>
            <div v-if="!favorites.length" class="center-empty">
              <p>还没有收藏的图书</p>
              <router-link to="/selective">去逛逛 ›</router-link>
            </div>
            <ul v-else class="center-favorites">
              <li v-for="book in favorites" :key="book.id">
                <router-link :to="{ path: '/commodity-detail', query: { id: book.id } }">
                  <img :src="book.cover" :alt="book.title" loading="lazy" />
                  <p>{{ book.title }}</p>
                  <span>￥{{ book.price }}</span>
                </router-link>
                <div class="center-favorite-actions">
                  <button type="button" class="center-btn" @click="removeFavorite(book.id)">
                    取消收藏
                  </button>
                  <button
                    type="button"
                    class="center-btn center-btn-primary"
                    @click="addFavoriteToCart(book)"
                  >
                    加入购物车
                  </button>
                </div>
              </li>
            </ul>
          </section>

          <!-- 账户 -->
          <section v-else class="center-panel">
            <div class="center-panel-head">
              <h2>账户信息</h2>
            </div>
            <dl class="center-account">
              <div>
                <dt>昵称</dt>
                <dd>{{ account.nickname }}</dd>
              </div>
              <div>
                <dt>手机号</dt>
                <dd>{{ account.phone }}</dd>
              </div>
              <div>
                <dt>会员等级</dt>
                <dd>{{ account.level }}</dd>
              </div>
              <div>
                <dt>积分</dt>
                <dd>{{ account.points }}</dd>
              </div>
              <div>
                <dt>注册时间</dt>
                <dd>{{ account.joinedAt }}</dd>
              </div>
              <div>
                <dt>累计消费</dt>
                <dd>￥{{ totalSpent.toFixed(2) }}</dd>
              </div>
            </dl>
            <div class="center-account-actions">
              <router-link to="/contact" class="center-btn center-btn-link"
                >修改资料（联系客服）</router-link
              >
              <button type="button" class="center-btn" @click="logout">退出登录</button>
            </div>

            <h3 class="center-recommend-title">为你推荐</h3>
            <ul class="center-recommend">
              <li v-for="book in recommended" :key="book.id">
                <router-link :to="{ path: '/commodity-detail', query: { id: book.id } }">
                  <img :src="book.cover" :alt="book.title" loading="lazy" />
                  <span>{{ book.title }}</span>
                </router-link>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>

    <transition name="toast">
      <div v-if="toast" class="center-toast">{{ toast }}</div>
    </transition>
  </div>
</template>

<style lang="scss" scoped>
.center-page {
  background: var(--page-bg);
  padding: 16px 0 40px;
}

.center-container {
  width: min(1200px, 94vw);
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.center-crumb {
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

.center-profile {
  background: linear-gradient(120deg, #2b2b2b, #4a4a4a);
  color: #fff;
  border-radius: var(--radius);
  padding: 22px 26px;
  display: flex;
  align-items: center;
  gap: 18px;
  flex-wrap: wrap;
}

.center-avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: var(--brand);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  font-weight: 700;
  flex-shrink: 0;
}

.center-profile-info {
  h1 {
    font-size: 19px;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  p {
    font-size: 12px;
    opacity: 0.7;
    margin-top: 5px;
  }
}

.center-level {
  font-size: 11px;
  background: #ffb400;
  color: #3a2a00;
  border-radius: 3px;
  padding: 1px 6px;
  font-weight: 600;
}

.center-profile-stats {
  margin-left: auto;
  display: flex;
  gap: 30px;

  div {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 3px;
  }

  strong {
    font-size: 17px;
  }

  span {
    font-size: 11px;
    opacity: 0.7;
  }
}

.center-body {
  display: grid;
  grid-template-columns: 180px minmax(0, 1fr);
  gap: 14px;
  align-items: start;
}

.center-nav {
  background: #fff;
  border-radius: var(--radius);
  padding: 8px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);

  button {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border: none;
    background: none;
    padding: 12px 14px;
    border-radius: 6px;
    font-size: 14px;
    color: #555;
    cursor: pointer;
    text-align: left;

    em {
      font-style: normal;
      font-size: 11px;
      color: #bbb;
    }

    &:hover {
      color: var(--brand);
      background: var(--brand-light);
    }

    &.active {
      background: var(--brand-light);
      color: var(--brand);
      font-weight: 600;

      em {
        color: var(--brand);
      }
    }
  }
}

.center-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}

.center-success {
  background: #f0faf1;
  border: 1px solid #cdeccf;
  color: #2f7d34;
  border-radius: 8px;
  padding: 12px 16px;
  font-size: 13px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;

  button {
    border: none;
    background: none;
    color: #2f7d34;
    text-decoration: underline;
    cursor: pointer;
    font-size: 13px;
  }
}

.center-panel {
  background: #fff;
  border-radius: var(--radius);
  padding: 18px 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
}

.center-panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;

  h2 {
    font-size: 16px;
    color: #222;
  }
}

.center-status-tabs {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 16px;
  border-bottom: 1px solid #f5f5f5;
  padding-bottom: 12px;

  button {
    border: 1px solid #eee;
    background: #fff;
    border-radius: 14px;
    padding: 5px 14px;
    font-size: 12px;
    color: #666;
    cursor: pointer;

    &.active {
      border-color: var(--brand);
      background: var(--brand-light);
      color: var(--brand);
      font-weight: 600;
    }
  }
}

.center-empty {
  text-align: center;
  padding: 40px 0;
  font-size: 13px;
  color: #999;
  display: flex;
  flex-direction: column;
  gap: 8px;

  a {
    color: var(--brand);
    text-decoration: none;
  }
}

.center-orders {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.center-order {
  border: 1px solid #f2f2f2;
  border-radius: 8px;
  overflow: hidden;
}

.center-order-head {
  display: flex;
  align-items: center;
  gap: 16px;
  background: #fafafa;
  padding: 10px 14px;
  font-size: 12px;
  color: #888;
  flex-wrap: wrap;
}

.center-order-status {
  margin-left: auto;
  color: var(--brand);
  font-weight: 600;
}

.center-order-items {
  padding: 6px 14px;
  display: flex;
  flex-direction: column;
}

.center-order-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
  text-decoration: none;
  font-size: 13px;
  color: #333;

  img {
    width: 46px;
    height: 46px;
    object-fit: contain;
    background: #fafafa;
    border-radius: 4px;
    padding: 4px;
  }

  span {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  em {
    font-style: normal;
    color: #999;
    font-size: 12px;
  }

  &:hover span {
    color: var(--brand);
  }
}

.center-order-foot {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 14px;
  border-top: 1px dashed #f2f2f2;
  flex-wrap: wrap;
  font-size: 13px;
  color: #666;
}

.center-order-total strong {
  color: var(--brand);
  font-size: 16px;
}

.center-order-pay {
  font-size: 12px;
  color: #999;
}

.center-order-actions {
  margin-left: auto;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.center-btn {
  border: 1px solid #ddd;
  background: #fff;
  border-radius: 14px;
  padding: 5px 14px;
  font-size: 12px;
  color: #555;
  cursor: pointer;
  text-decoration: none;

  &:hover {
    border-color: var(--brand);
    color: var(--brand);
  }
}

.center-btn-primary {
  background: var(--brand);
  border-color: var(--brand);
  color: #fff;

  &:hover {
    background: #ff7000;
    color: #fff;
  }
}

.center-btn-link {
  display: inline-flex;
  align-items: center;
}

.center-address-form {
  display: grid;
  grid-template-columns: 140px 160px minmax(0, 1fr) auto;
  gap: 10px;
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px dashed #f0f0f0;

  input {
    height: 36px;
    border: 1px solid #e5e5e5;
    border-radius: 6px;
    padding: 0 10px;
    font-size: 13px;
    outline: none;

    &:focus {
      border-color: var(--brand);
    }
  }
}

.center-form-error {
  grid-column: 1 / -1;
  font-size: 12px;
  color: #e5433c;
}

.center-addresses {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.center-addresses li {
  display: flex;
  align-items: center;
  gap: 12px;
  border: 1px solid #f2f2f2;
  border-radius: 8px;
  padding: 14px;
  flex-wrap: wrap;
}

.center-address-main {
  min-width: 0;

  p {
    font-size: 13px;
    color: #333;
    display: flex;
    align-items: center;
    gap: 10px;
  }

  span {
    color: #888;
  }

  em {
    font-style: normal;
    font-size: 11px;
    color: var(--brand);
    border: 1px solid #ffcdb8;
    border-radius: 3px;
    padding: 0 5px;
  }
}

.center-address-detail {
  margin-top: 6px;
  color: #666 !important;
  font-size: 13px;
}

.center-address-actions {
  margin-left: auto;
  display: flex;
  gap: 8px;

  button {
    border: none;
    background: none;
    color: #999;
    font-size: 12px;
    cursor: pointer;

    &:hover {
      color: var(--brand);
    }
  }
}

.center-favorites {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;

  li {
    border: 1px solid #f2f2f2;
    border-radius: 8px;
    padding: 14px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  img {
    width: 100%;
    height: 120px;
    object-fit: contain;
    background: #fafafa;
    border-radius: 6px;
  }

  a {
    text-decoration: none;
    color: #333;
  }

  p {
    font-size: 13px;
    margin: 8px 0 4px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  span {
    color: var(--brand);
    font-size: 15px;
    font-weight: 600;
  }
}

.center-favorite-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.center-account {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px 24px;

  div {
    display: flex;
    gap: 12px;
    font-size: 13px;
    border-bottom: 1px dashed #f5f5f5;
    padding-bottom: 8px;
  }

  dt {
    color: #999;
    width: 80px;
    flex-shrink: 0;
  }

  dd {
    color: #333;
  }
}

.center-account-actions {
  display: flex;
  gap: 10px;
  margin-top: 18px;
}

.center-recommend-title {
  font-size: 15px;
  color: #222;
  margin: 24px 0 12px;
}

.center-recommend {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;

  a {
    display: flex;
    align-items: center;
    gap: 10px;
    text-decoration: none;
    color: #333;
    font-size: 13px;
    border: 1px solid #f2f2f2;
    border-radius: 6px;
    padding: 8px;
  }

  img {
    width: 40px;
    height: 40px;
    object-fit: contain;
  }
}

.center-toast {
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
  .center-profile {
    padding: 16px;
  }

  .center-avatar {
    width: 48px;
    height: 48px;
    font-size: 20px;
  }

  .center-profile-stats {
    margin-left: 0;
    width: 100%;
    justify-content: space-between;
    gap: 0;
    padding-top: 12px;
    border-top: 1px solid rgba(255, 255, 255, 0.12);
  }

  .center-profile-stats strong {
    font-size: 15px;
  }

  .center-body {
    grid-template-columns: minmax(0, 1fr);
  }

  .center-nav {
    flex-direction: row;
    overflow-x: auto;
    gap: 4px;

    button {
      white-space: nowrap;
      padding: 10px 14px;
    }
  }

  .center-panel {
    padding: 14px;
  }

  .center-favorites,
  .center-recommend,
  .center-account {
    grid-template-columns: 1fr;
  }

  .center-address-form {
    grid-template-columns: 1fr;
  }

  .center-order-status {
    margin-left: 0;
  }

  .center-order-actions {
    margin-left: 0;
    width: 100%;
  }
}
</style>
