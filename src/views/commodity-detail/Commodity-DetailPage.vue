<script setup>
import { ref, computed, watch, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ProductCard from '@/components/ProductCard.vue'
import { useCartStore } from '@/stores/cart'
import { useCheckoutStore } from '@/stores/checkout'
import { getProductById, getRelatedProducts, products, CATEGORY_MAP } from '@/data/products'

const route = useRoute()
const router = useRouter()
const cartStore = useCartStore()
const checkoutStore = useCheckoutStore()

const product = computed(() => getProductById(String(route.query.id)) || products[0])

// 图集：主图 + 同分类两张实拍/封面，点击缩略图切换
const gallery = computed(() => {
  const others = getRelatedProducts(product.value, 4).slice(0, 2)
  return [product.value.cover, ...others.map((item) => item.cover)]
})

const activeImage = ref(0)
const quantity = ref(1)
const activeTab = ref('detail')
const addedTip = ref(false)
let tipTimer = null

watch(product, () => {
  activeImage.value = 0
  quantity.value = 1
  activeTab.value = 'detail'
})

const tabs = [
  { key: 'detail', label: '商品详情' },
  { key: 'specs', label: '规格参数' },
  { key: 'reviews', label: '用户评价' },
]

const clampQuantity = (value) => Math.min(Math.max(1, Number(value) || 1), 10)

const changeQuantity = (step) => {
  quantity.value = clampQuantity(quantity.value + step)
}

const buildCartItem = () => ({
  id: product.value.id,
  title: product.value.title,
  price: product.value.price,
  cover: product.value.cover,
  quantity: quantity.value,
})

const flashAdded = () => {
  addedTip.value = true
  clearTimeout(tipTimer)
  tipTimer = setTimeout(() => {
    addedTip.value = false
  }, 1800)
}

const addToCart = () => {
  cartStore.addToCart(buildCartItem())
  flashAdded()
}

const buyNow = () => {
  checkoutStore.setCheckout([buildCartItem()], 'buynow')
  router.push('/pay')
}

const related = computed(() => getRelatedProducts(product.value, 5))

const reviews = computed(() => {
  const p = product.value
  return [
    {
      user: '书友_1024',
      level: 'VIP 3',
      content: `装帧完好，纸张厚实，${p.title}内容比想象中更系统，值得反复读。`,
      tags: ['包装严实', '内容专业'],
      date: '2026-11-28',
    },
    {
      user: 'reading_cat',
      level: 'VIP 1',
      content: `下单第二天就到了，${p.publisher}的这版排版很舒服，价格也比实体店划算。`,
      tags: ['物流很快', '性价比高'],
      date: '2026-11-16',
    },
    {
      user: '夜读者',
      level: 'VIP 5',
      content: '买来送朋友，对方很喜欢。客服回复也及时，下次还会回购。',
      tags: ['客服耐心', '会回购'],
      date: '2026-10-30',
    },
  ]
})

const ratingBars = computed(() => [
  { label: '5 星', value: 82 },
  { label: '4 星', value: 12 },
  { label: '3 星', value: 4 },
  { label: '2 星', value: 1 },
  { label: '1 星', value: 1 },
])

onBeforeUnmount(() => clearTimeout(tipTimer))
</script>

<template>
  <div class="detail-page">
    <div class="detail-container">
      <nav class="detail-crumb">
        <router-link to="/">首页</router-link>
        <span>/</span>
        <router-link :to="{ path: '/selective', query: { category: product.category } }">
          {{ CATEGORY_MAP[product.category] }}
        </router-link>
        <span>/</span>
        <span class="detail-crumb-current">{{ product.title }}</span>
      </nav>

      <section class="detail-main">
        <!-- 图集 -->
        <div class="detail-gallery">
          <div class="detail-gallery-main">
            <img :src="gallery[activeImage]" :alt="product.title" />
            <span v-if="product.promo" class="detail-gallery-badge">{{ product.promo }}</span>
          </div>
          <div class="detail-gallery-thumbs">
            <button
              v-for="(image, index) in gallery"
              :key="index"
              type="button"
              :class="{ active: activeImage === index }"
              @click="activeImage = index"
            >
              <img :src="image" alt="" loading="lazy" />
            </button>
          </div>
        </div>

        <!-- 购买信息 -->
        <div class="detail-info">
          <h1 class="detail-title">{{ product.title }}</h1>
          <p class="detail-subtitle">{{ product.desc }}</p>

          <div class="detail-price-box">
            <div class="detail-price-row">
              <span class="detail-price-label">促销价</span>
              <span class="detail-price"><i>￥</i>{{ product.price }}</span>
              <span class="detail-price-origin">定价 ￥{{ product.originalPrice }}</span>
              <span class="detail-price-save"
                >省 ￥{{ (product.originalPrice - product.price).toFixed(2) }}</span
              >
            </div>
            <div class="detail-price-row small">
              <span class="detail-price-label">累计销量</span>
              <span>{{ product.sales }} 件</span>
              <span class="detail-divider">|</span>
              <span class="detail-price-label">评分</span>
              <span class="detail-rating">★ {{ product.rating }}</span>
              <span class="detail-divider">|</span>
              <span>{{ product.reviews }} 条评价</span>
            </div>
          </div>

          <div class="detail-meta-row">
            <span class="detail-meta-label">服务</span>
            <div class="detail-meta-values">
              <span v-for="tag in product.tags" :key="tag" class="detail-meta-tag">{{ tag }}</span>
            </div>
          </div>

          <div class="detail-meta-row">
            <span class="detail-meta-label">配送</span>
            <div class="detail-meta-values detail-delivery">
              配送至 <strong>海南省 海口市 美兰区</strong>
              <span class="detail-delivery-tip">现货，16:00 前付款今日发货</span>
            </div>
          </div>

          <div class="detail-meta-row">
            <span class="detail-meta-label">数量</span>
            <div class="detail-quantity">
              <button type="button" :disabled="quantity <= 1" @click="changeQuantity(-1)">−</button>
              <input
                :value="quantity"
                type="number"
                min="1"
                max="10"
                @change="quantity = clampQuantity($event.target.value)"
              />
              <button type="button" :disabled="quantity >= 10" @click="changeQuantity(1)">
                ＋
              </button>
              <span class="detail-stock">库存 {{ product.stock }} 件</span>
            </div>
          </div>

          <div class="detail-actions">
            <button type="button" class="detail-btn detail-btn-buy" @click="buyNow">
              立即购买
            </button>
            <button type="button" class="detail-btn detail-btn-cart" @click="addToCart">
              加入购物车
            </button>
            <transition name="fade">
              <span v-if="addedTip" class="detail-added-tip"
                >已加入购物车，共 {{ quantity }} 件</span
              >
            </transition>
          </div>

          <div class="detail-guarantee">
            <span>✓ 正品保障</span>
            <span>✓ 七天无理由</span>
            <span>✓ 满 100 减 20</span>
            <span>✓ 支持电子发票</span>
          </div>
        </div>
      </section>

      <!-- 详情 tabs -->
      <section class="detail-tabs">
        <div class="detail-tabs-head">
          <button
            v-for="tab in tabs"
            :key="tab.key"
            type="button"
            :class="{ active: activeTab === tab.key }"
            @click="activeTab = tab.key"
          >
            {{ tab.label }}
            <em v-if="tab.key === 'reviews'">{{ product.reviews }}</em>
          </button>
        </div>

        <div v-if="activeTab === 'detail'" class="detail-tab-body detail-desc">
          <h3>{{ product.title }}</h3>
          <p>{{ product.desc }}</p>
          <p>
            本书由 {{ product.publisher }} 出版，作者 {{ product.author }}。适合
            {{ CATEGORY_MAP[product.category] }}方向的学习者与爱好者阅读；内页采用双色印刷，
            纸张克重适中，长时间阅读不易疲劳。
          </p>
          <ul>
            <li>开本：{{ product.specs.join(' / ') }}</li>
            <li>发货：现货直发，支持次日达（偏远地区顺延）</li>
            <li>包装：气泡袋 + 加厚纸箱，运输破损可拒收</li>
          </ul>
        </div>

        <div v-else-if="activeTab === 'specs'" class="detail-tab-body">
          <table class="detail-spec-table">
            <tbody>
              <tr>
                <th>书名</th>
                <td>{{ product.title }}</td>
              </tr>
              <tr>
                <th>作者</th>
                <td>{{ product.author }}</td>
              </tr>
              <tr>
                <th>出版社</th>
                <td>{{ product.publisher }}</td>
              </tr>
              <tr>
                <th>分类</th>
                <td>{{ CATEGORY_MAP[product.category] }}</td>
              </tr>
              <tr>
                <th>装帧</th>
                <td>{{ product.specs.join('，') }}</td>
              </tr>
              <tr>
                <th>库存</th>
                <td>{{ product.stock }} 件</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-else class="detail-tab-body detail-reviews">
          <div class="detail-rating-summary">
            <div class="detail-rating-score">
              <strong>{{ product.rating }}</strong>
              <span>综合评分</span>
            </div>
            <div class="detail-rating-bars">
              <div v-for="bar in ratingBars" :key="bar.label" class="detail-rating-bar">
                <span>{{ bar.label }}</span>
                <div><i :style="{ width: `${bar.value}%` }"></i></div>
                <em>{{ bar.value }}%</em>
              </div>
            </div>
          </div>

          <ul class="detail-review-list">
            <li v-for="review in reviews" :key="review.user">
              <div class="detail-review-head">
                <span class="detail-review-user">{{ review.user }}</span>
                <span class="detail-review-level">{{ review.level }}</span>
                <span class="detail-review-date">{{ review.date }}</span>
              </div>
              <p>{{ review.content }}</p>
              <div class="detail-review-tags">
                <span v-for="tag in review.tags" :key="tag">{{ tag }}</span>
              </div>
            </li>
          </ul>
        </div>
      </section>

      <!-- 相关推荐 -->
      <section class="detail-related">
        <h2>相关推荐</h2>
        <div class="detail-related-grid">
          <ProductCard v-for="book in related" :key="book.id" :product="book" compact />
        </div>
      </section>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.detail-page {
  background: var(--page-bg);
  padding: 16px 0 40px;
}

.detail-container {
  width: min(1200px, 94vw);
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.detail-crumb {
  display: flex;
  gap: 6px;
  font-size: 13px;
  color: #999;
  flex-wrap: wrap;

  a {
    color: #999;
    text-decoration: none;

    &:hover {
      color: var(--brand);
    }
  }
}

.detail-crumb-current {
  color: #666;
  max-width: 50vw;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.detail-main {
  display: grid;
  grid-template-columns: 420px minmax(0, 1fr);
  gap: 28px;
  background: #fff;
  border-radius: var(--radius);
  padding: 24px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
}

.detail-gallery-main {
  position: relative;
  aspect-ratio: 1 / 1;
  background: #fafafa;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;

  img {
    width: 82%;
    height: 82%;
    object-fit: contain;
  }
}

.detail-gallery-badge {
  position: absolute;
  top: 14px;
  left: 14px;
  background: var(--brand);
  color: #fff;
  font-size: 12px;
  padding: 4px 10px;
  border-radius: 4px;
}

.detail-gallery-thumbs {
  display: flex;
  gap: 10px;
  margin-top: 12px;

  button {
    width: 68px;
    height: 68px;
    border: 2px solid transparent;
    border-radius: 6px;
    background: #fafafa;
    padding: 6px;
    cursor: pointer;

    &.active {
      border-color: var(--brand);
    }

    img {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
  }
}

.detail-title {
  font-size: clamp(20px, 2.2vw, 26px);
  line-height: 1.4;
  color: #222;
}

.detail-subtitle {
  margin-top: 8px;
  font-size: 14px;
  color: #888;
  line-height: 1.7;
}

.detail-price-box {
  margin: 16px 0;
  padding: 16px 18px;
  border-radius: 8px;
  background: linear-gradient(100deg, #fff5f0, #fffaf7);
}

.detail-price-row {
  display: flex;
  align-items: baseline;
  gap: 10px;
  flex-wrap: wrap;
}

.detail-price-row.small {
  margin-top: 10px;
  font-size: 13px;
  color: #777;
}

.detail-price-label {
  font-size: 13px;
  color: #999;
}

.detail-price {
  color: var(--brand);
  font-size: 32px;
  font-weight: 700;

  i {
    font-style: normal;
    font-size: 18px;
  }
}

.detail-price-origin {
  color: #bbb;
  font-size: 13px;
  text-decoration: line-through;
}

.detail-price-save {
  background: #ffe8dd;
  color: #ff5000;
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 10px;
}

.detail-rating {
  color: #ff8a00;
}

.detail-divider {
  color: #e5e5e5;
}

.detail-meta-row {
  display: flex;
  gap: 14px;
  padding: 11px 0;
  border-bottom: 1px dashed #f2f2f2;
  font-size: 13px;
}

.detail-meta-label {
  flex-shrink: 0;
  width: 42px;
  color: #999;
}

.detail-meta-values {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  color: #555;
}

.detail-meta-tag {
  font-size: 12px;
  color: #ff5000;
  border: 1px solid #ffcdb8;
  border-radius: 3px;
  padding: 1px 6px;
}

.detail-delivery {
  align-items: center;

  strong {
    color: #333;
  }
}

.detail-delivery-tip {
  color: #999;
  font-size: 12px;
}

.detail-quantity {
  display: flex;
  align-items: center;
  gap: 8px;

  button {
    width: 30px;
    height: 30px;
    border: 1px solid #e5e5e5;
    background: #fff;
    border-radius: 4px;
    font-size: 16px;
    color: #555;
    cursor: pointer;

    &:disabled {
      color: #ccc;
      cursor: not-allowed;
    }
  }

  input {
    width: 52px;
    height: 30px;
    border: 1px solid #e5e5e5;
    border-radius: 4px;
    text-align: center;
    font-size: 14px;
    outline: none;

    &::-webkit-outer-spin-button,
    &::-webkit-inner-spin-button {
      appearance: none;
    }
  }
}

.detail-stock {
  font-size: 12px;
  color: #999;
}

.detail-actions {
  position: relative;
  display: flex;
  gap: 14px;
  margin-top: 20px;
}

.detail-btn {
  height: 50px;
  padding: 0 40px;
  border-radius: 6px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  border: none;
}

.detail-btn-buy {
  background: var(--brand);
  color: #fff;

  &:hover {
    background: #ff7000;
  }
}

.detail-btn-cart {
  background: #fff;
  color: var(--brand);
  border: 1px solid var(--brand);

  &:hover {
    background: var(--brand-light);
  }
}

.detail-added-tip {
  position: absolute;
  left: 0;
  bottom: -34px;
  font-size: 13px;
  color: #2f9e44;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.detail-guarantee {
  display: flex;
  gap: 18px;
  flex-wrap: wrap;
  margin-top: 24px;
  font-size: 12px;
  color: #888;
}

.detail-tabs {
  background: #fff;
  border-radius: var(--radius);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
  overflow: hidden;
}

.detail-tabs-head {
  display: flex;
  border-bottom: 1px solid #f0f0f0;

  button {
    border: none;
    background: none;
    padding: 15px 28px;
    font-size: 15px;
    color: #666;
    cursor: pointer;
    position: relative;

    em {
      font-style: normal;
      font-size: 12px;
      color: #bbb;
      margin-left: 3px;
    }

    &.active {
      color: var(--brand);
      font-weight: 600;

      &::after {
        content: '';
        position: absolute;
        left: 24px;
        right: 24px;
        bottom: 0;
        height: 2px;
        background: var(--brand);
      }
    }
  }
}

.detail-tab-body {
  padding: 24px;
  font-size: 14px;
  color: #555;
  line-height: 1.9;
}

.detail-desc {
  h3 {
    font-size: 18px;
    color: #222;
    margin-bottom: 10px;
  }

  p {
    margin-bottom: 10px;
  }

  ul {
    list-style: disc;
    padding-left: 20px;
    color: #777;
  }
}

.detail-spec-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;

  th,
  td {
    border: 1px solid #f0f0f0;
    padding: 11px 14px;
    text-align: left;
  }

  th {
    width: 140px;
    background: #fafafa;
    color: #888;
    font-weight: 500;
  }
}

.detail-rating-summary {
  display: flex;
  gap: 32px;
  align-items: center;
  flex-wrap: wrap;
  padding-bottom: 20px;
  border-bottom: 1px solid #f5f5f5;
  margin-bottom: 8px;
}

.detail-rating-score {
  display: flex;
  flex-direction: column;
  align-items: center;

  strong {
    font-size: 40px;
    color: #ff8a00;
    line-height: 1.1;
  }

  span {
    font-size: 12px;
    color: #999;
    margin-top: 4px;
  }
}

.detail-rating-bars {
  flex: 1;
  min-width: 240px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.detail-rating-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 12px;
  color: #999;

  div {
    flex: 1;
    height: 6px;
    background: #f3f3f3;
    border-radius: 3px;
    overflow: hidden;

    i {
      display: block;
      height: 100%;
      background: #ffb400;
    }
  }

  em {
    font-style: normal;
    width: 34px;
    text-align: right;
  }
}

.detail-review-list {
  list-style: none;

  li {
    padding: 16px 0;
    border-bottom: 1px solid #f7f7f7;
  }
}

.detail-review-head {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
}

.detail-review-user {
  color: #333;
  font-weight: 600;
}

.detail-review-level {
  font-size: 11px;
  color: #ff8a00;
  border: 1px solid #ffd8a8;
  border-radius: 3px;
  padding: 0 4px;
}

.detail-review-date {
  margin-left: auto;
  color: #bbb;
  font-size: 12px;
}

.detail-review-list p {
  margin: 8px 0;
  font-size: 14px;
  color: #555;
}

.detail-review-tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;

  span {
    font-size: 12px;
    color: #888;
    background: #f7f7f7;
    border-radius: 10px;
    padding: 1px 10px;
  }
}

.detail-related {
  background: #fff;
  border-radius: var(--radius);
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);

  h2 {
    font-size: 18px;
    color: #222;
    margin-bottom: 14px;
  }
}

.detail-related-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 14px;
}

@media (max-width: 1100px) {
  .detail-main {
    grid-template-columns: 340px minmax(0, 1fr);
    gap: 20px;
  }

  .detail-related-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 900px) {
  .detail-main {
    grid-template-columns: minmax(0, 1fr);
    padding: 16px;
  }

  .detail-gallery-main {
    max-height: 320px;
  }

  .detail-price {
    font-size: 26px;
  }

  .detail-actions {
    gap: 10px;
  }

  .detail-btn {
    flex: 1;
    padding: 0;
    height: 46px;
    font-size: 15px;
  }

  .detail-tabs-head button {
    padding: 13px 16px;
    font-size: 14px;
  }

  .detail-tab-body {
    padding: 16px;
  }

  .detail-related-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }
}
</style>
