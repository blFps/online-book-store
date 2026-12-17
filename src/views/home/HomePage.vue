<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import ProductCard from '@/components/ProductCard.vue'
import { bannerImages } from '@/assets/images'
import {
  CATEGORIES,
  flashProducts,
  recommendProducts,
  products,
  CATEGORY_MAP,
} from '@/data/products'

const router = useRouter()

// ===== 轮播 =====
const bannerIndex = ref(0)
let bannerTimer = null

const banners = [
  {
    image: bannerImages[0],
    title: '开学季 · 全场满 100 减 20',
    desc: '教材教辅 / 计算机 / 文学经典',
    keyword: '算法',
  },
  {
    image: bannerImages[1],
    title: '经典文学专场 · 低至 5 折',
    desc: '余华、马尔克斯、钱钟书代表作',
    keyword: '文学',
  },
  {
    image: bannerImages[2],
    title: '亲子共读 · 少儿好书 3 件 9 折',
    desc: '绘本、科普、成长故事精选',
    keyword: '小王子',
  },
]

const currentBanner = computed(() => banners[bannerIndex.value])

const goBanner = () => {
  router.push({ path: '/selective', query: { q: currentBanner.value.keyword } })
}

const nextBanner = () => {
  bannerIndex.value = (bannerIndex.value + 1) % banners.length
}

const startBanner = () => {
  bannerTimer = setInterval(nextBanner, 4500)
}

// ===== 限时特惠倒计时（真实计时，结束归零） =====
const secondsLeft = ref(2 * 3600 + 18 * 60 + 36)
let countdownTimer = null

const countdown = computed(() => {
  const total = Math.max(0, secondsLeft.value)
  const h = String(Math.floor(total / 3600)).padStart(2, '0')
  const m = String(Math.floor((total % 3600) / 60)).padStart(2, '0')
  const s = String(total % 60).padStart(2, '0')
  return [h, m, s]
})

onMounted(() => {
  startBanner()
  countdownTimer = setInterval(() => {
    secondsLeft.value = Math.max(0, secondsLeft.value - 1)
  }, 1000)
})

onBeforeUnmount(() => {
  clearInterval(bannerTimer)
  clearInterval(countdownTimer)
})

// ===== 分类快捷入口（取每个分类销量最高的一本做代表） =====
const categoryEntries = CATEGORIES.filter((item) => item.key !== 'all').map((item) => {
  const top = [...products]
    .filter((book) => book.category === item.key)
    .sort((a, b) => b.sales - a.sales)[0]
  return {
    ...item,
    cover: top?.cover,
    count: products.filter((book) => book.category === item.key).length,
  }
})

const goCategory = (key) => router.push({ path: '/selective', query: { category: key } })

const goTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })

const hotRanking = [...products].sort((a, b) => b.sales - a.sales).slice(0, 5)
</script>

<template>
  <div class="home-page">
    <div class="home-container">
      <!-- 首屏：分类 + 轮播 + 促销栏 -->
      <section class="home-hero">
        <aside class="home-category-panel">
          <h2>图书分类</h2>
          <ul>
            <li v-for="item in CATEGORIES.slice(1)" :key="item.key">
              <button type="button" @click="goCategory(item.key)">
                {{ item.label }}<span>›</span>
              </button>
            </li>
          </ul>
        </aside>

        <div class="home-banner">
          <div
            class="home-banner-slide"
            :style="{ backgroundImage: `url(${currentBanner.image})` }"
          >
            <div class="home-banner-mask">
              <h1>{{ currentBanner.title }}</h1>
              <p>{{ currentBanner.desc }}</p>
              <button type="button" class="home-banner-btn" @click="goBanner">立即抢购</button>
            </div>
            <div class="home-banner-dots">
              <button
                v-for="(banner, index) in banners"
                :key="banner.title"
                type="button"
                :class="{ active: index === bannerIndex }"
                @click="bannerIndex = index"
              ></button>
            </div>
          </div>
        </div>

        <aside class="home-side-promo">
          <div class="home-side-promo-card">
            <h3>新人专享</h3>
            <p>注册即领 20 元无门槛券</p>
            <button type="button" @click="router.push('/login-sign')">立即领取</button>
          </div>
          <div class="home-side-promo-card alt">
            <h3>热销榜单</h3>
            <ol class="home-ranking">
              <li v-for="(book, index) in hotRanking" :key="book.id">
                <span class="home-ranking-num">{{ index + 1 }}</span>
                <button
                  type="button"
                  @click="router.push({ path: '/commodity-detail', query: { id: book.id } })"
                >
                  {{ book.title }}
                </button>
              </li>
            </ol>
          </div>
        </aside>
      </section>

      <!-- 服务承诺 -->
      <section class="home-service-strip">
        <div
          v-for="item in ['正品保障', '满 100 减 20', '七天无理由退换', '次日达配送']"
          :key="item"
        >
          <span class="home-service-icon">✓</span>{{ item }}
        </div>
      </section>

      <!-- 限时特惠 -->
      <section class="home-section">
        <div class="home-section-head">
          <div class="home-section-title">
            <h2>限时特惠</h2>
            <span class="home-section-sub">折扣好书，售完即止</span>
          </div>
          <div class="home-countdown">
            <span>距结束</span>
            <b>{{ countdown[0] }}</b
            >:<b>{{ countdown[1] }}</b
            >:<b>{{ countdown[2] }}</b>
          </div>
          <router-link to="/selective?sort=priceAsc" class="home-section-more"
            >更多特惠 ›</router-link
          >
        </div>

        <div class="home-grid">
          <ProductCard v-for="book in flashProducts" :key="book.id" :product="book" />
        </div>
      </section>

      <!-- 分类快捷入口 -->
      <section class="home-section">
        <div class="home-section-head">
          <div class="home-section-title">
            <h2>分类逛书</h2>
            <span class="home-section-sub">按兴趣找到下一本</span>
          </div>
        </div>
        <div class="home-category-grid">
          <button
            v-for="item in categoryEntries"
            :key="item.key"
            type="button"
            class="home-category-card"
            @click="goCategory(item.key)"
          >
            <img :src="item.cover" :alt="item.label" loading="lazy" />
            <span class="home-category-name">{{ item.label }}</span>
            <span class="home-category-count">{{ item.count }} 本</span>
          </button>
        </div>
      </section>

      <!-- 猜你喜欢 -->
      <section class="home-section">
        <div class="home-section-head">
          <div class="home-section-title">
            <h2>猜你喜欢</h2>
            <span class="home-section-sub">根据销量与评分推荐</span>
          </div>
          <router-link to="/selective" class="home-section-more">查看全部 ›</router-link>
        </div>
        <div class="home-grid">
          <ProductCard v-for="book in recommendProducts" :key="book.id" :product="book" />
        </div>
      </section>

      <!-- 分类速览 -->
      <section class="home-section home-category-list-section">
        <div class="home-section-head">
          <div class="home-section-title">
            <h2>全部类别</h2>
            <span class="home-section-sub">共 {{ products.length }} 本在售图书</span>
          </div>
        </div>
        <div class="home-chip-list">
          <router-link
            v-for="item in CATEGORIES"
            :key="item.key"
            :to="{ path: '/selective', query: item.key === 'all' ? {} : { category: item.key } }"
            class="home-chip"
          >
            {{ item.label }}
          </router-link>
        </div>
        <p class="home-category-note">
          当前分类：
          <span
            >{{ CATEGORY_MAP.literature }}、{{ CATEGORY_MAP.tech }}、{{ CATEGORY_MAP.kids }} 等
            {{ CATEGORIES.length - 1 }} 个类别，支持关键词、价格与标签组合筛选。</span
          >
        </p>
      </section>
    </div>

    <button
      type="button"
      class="home-back-top"
      title="返回顶部"
      aria-label="返回顶部"
      @click="goTop"
    >
      ↑
    </button>
  </div>
</template>

<style lang="scss" scoped>
.home-page {
  background: var(--page-bg);
  padding-bottom: 40px;
}

.home-container {
  width: min(1200px, 94vw);
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding-top: 16px;
}

.home-hero {
  display: grid;
  grid-template-columns: 200px minmax(0, 1fr) 260px;
  gap: 12px;
  min-height: 340px;
}

.home-category-panel {
  background: #fff;
  border-radius: var(--radius);
  padding: 14px 0;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);

  h2 {
    font-size: 15px;
    color: #333;
    padding: 0 18px 10px;
    border-bottom: 1px solid #f3f3f3;
    margin-bottom: 6px;
  }

  button {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border: none;
    background: none;
    padding: 9px 18px;
    font-size: 14px;
    color: #555;
    cursor: pointer;

    span {
      color: #ccc;
    }

    &:hover {
      background: var(--brand-light);
      color: var(--brand);
    }
  }
}

.home-banner-slide {
  position: relative;
  height: 100%;
  border-radius: var(--radius);
  background-size: cover;
  background-position: center;
  overflow: hidden;
  transition: background-image 0.4s;
}

.home-banner-mask {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    100deg,
    rgba(0, 0, 0, 0.62) 0%,
    rgba(0, 0, 0, 0.18) 60%,
    rgba(0, 0, 0, 0.05)
  );
  color: #fff;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 12px;
  padding: 0 6%;

  h1 {
    font-size: clamp(20px, 2.4vw, 30px);
    max-width: 420px;
  }

  p {
    font-size: 14px;
    opacity: 0.9;
  }
}

.home-banner-btn {
  align-self: flex-start;
  border: none;
  background: var(--brand);
  color: #fff;
  padding: 11px 26px;
  border-radius: 22px;
  font-size: 15px;
  cursor: pointer;

  &:hover {
    background: #ff7000;
  }
}

.home-banner-dots {
  position: absolute;
  bottom: 16px;
  left: 6%;
  display: flex;
  gap: 8px;

  button {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    border: none;
    background: rgba(255, 255, 255, 0.5);
    cursor: pointer;

    &.active {
      width: 22px;
      border-radius: 6px;
      background: #fff;
    }
  }
}

.home-side-promo {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.home-side-promo-card {
  background: linear-gradient(135deg, #ff7a18, #ff3d00);
  color: #fff;
  border-radius: var(--radius);
  padding: 18px;

  h3 {
    font-size: 17px;
  }

  p {
    font-size: 13px;
    opacity: 0.9;
    margin: 6px 0 12px;
  }

  button {
    border: none;
    background: #fff;
    color: #ff3d00;
    font-size: 13px;
    padding: 7px 16px;
    border-radius: 16px;
    cursor: pointer;
  }

  &.alt {
    flex: 1;
    background: #fff;
    color: var(--text-main);
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);

    h3 {
      font-size: 15px;
      color: #333;
      margin-bottom: 10px;
    }
  }
}

.home-ranking {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 9px;

  li {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
  }

  button {
    border: none;
    background: none;
    color: #555;
    font-size: 13px;
    text-align: left;
    cursor: pointer;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;

    &:hover {
      color: var(--brand);
    }
  }
}

.home-ranking-num {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  border-radius: 4px;
  background: #f5f5f5;
  color: #999;
  font-size: 11px;
  display: flex;
  align-items: center;
  justify-content: center;

  li:nth-child(-n + 3) & {
    background: var(--brand);
    color: #fff;
  }
}

.home-service-strip {
  background: #fff;
  border-radius: var(--radius);
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  padding: 16px 0;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);

  div {
    text-align: center;
    font-size: 14px;
    color: #444;
    border-right: 1px solid #f2f2f2;

    &:last-child {
      border-right: none;
    }
  }
}

.home-service-icon {
  color: var(--brand);
  font-weight: 700;
  margin-right: 6px;
}

.home-section {
  background: #fff;
  border-radius: var(--radius);
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
}

.home-section-head {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}

.home-section-title {
  display: flex;
  align-items: baseline;
  gap: 10px;

  h2 {
    font-size: 20px;
    color: #222;
  }
}

.home-section-sub {
  font-size: 12px;
  color: #999;
}

.home-section-more {
  margin-left: auto;
  font-size: 13px;
  color: #999;
  text-decoration: none;

  &:hover {
    color: var(--brand);
  }
}

.home-countdown {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: #666;

  b {
    background: #222;
    color: #fff;
    border-radius: 3px;
    padding: 2px 6px;
    font-size: 13px;
    font-weight: 600;
  }
}

.home-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.home-category-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 12px;
}

.home-category-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  border: 1px solid #f2f2f2;
  border-radius: 8px;
  padding: 12px 8px;
  background: #fff;
  cursor: pointer;
  transition:
    border-color 0.2s,
    transform 0.2s;

  img {
    width: 54px;
    height: 54px;
    object-fit: contain;
  }

  &:hover {
    border-color: #ffd6c2;
    transform: translateY(-3px);
  }
}

.home-category-name {
  font-size: 13px;
  color: #333;
}

.home-category-count {
  font-size: 11px;
  color: #aaa;
}

.home-chip-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.home-chip {
  font-size: 13px;
  color: #555;
  text-decoration: none;
  border: 1px solid #eee;
  border-radius: 16px;
  padding: 6px 16px;

  &:hover {
    border-color: var(--brand);
    color: var(--brand);
    background: var(--brand-light);
  }
}

.home-category-note {
  margin-top: 14px;
  font-size: 12px;
  color: #999;
  line-height: 1.8;

  span {
    color: #777;
  }
}

.home-back-top {
  position: fixed;
  right: 24px;
  bottom: 32px;
  width: 46px;
  height: 46px;
  border-radius: 50%;
  border: 1px solid #eee;
  background: #fff;
  color: #666;
  font-size: 12px;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.1);
  font-size: 18px;
  line-height: 1;
  font-size: 18px;
  line-height: 1;

  &:hover {
    color: var(--brand);
    border-color: var(--brand);
  }
}

@media (max-width: 1100px) {
  .home-hero {
    grid-template-columns: 180px minmax(0, 1fr);
  }

  .home-side-promo {
    display: none;
  }

  .home-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .home-category-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

@media (max-width: 900px) {
  .home-hero {
    grid-template-columns: minmax(0, 1fr);
  }

  .home-category-panel {
    display: none;
  }

  .home-banner-slide {
    min-height: 180px;
  }

  .home-service-strip {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px 0;

    div:nth-child(2) {
      border-right: none;
    }
  }

  .home-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .home-section {
    padding: 16px;
  }

  .home-section-title h2 {
    font-size: 17px;
  }

  .home-category-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .home-back-top {
    right: 14px;
    bottom: 18px;
    width: 40px;
    height: 40px;
  }
}
</style>
