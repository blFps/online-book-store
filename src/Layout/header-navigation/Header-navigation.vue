<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cart'
import { CATEGORIES } from '@/data/products'

const router = useRouter()
const cartStore = useCartStore()

const keyword = ref('')
const categoryOpen = ref(false)
const cartCount = computed(() => cartStore.getCount)

const hotKeywords = ['算法导论', '活着', '小王子', '人类简史']

const submitSearch = (word) => {
  const q = (word ?? keyword.value).trim()
  router.push({ path: '/selective', query: q ? { q } : {} })
}

const goCategory = (key) => {
  categoryOpen.value = false
  router.push({ path: '/selective', query: key === 'all' ? {} : { category: key } })
}
</script>

<template>
  <header class="site-header">
    <div class="site-header-top">
      <div class="site-header-inner site-header-top-inner">
        <span class="site-header-slogan">正品图书 · 满 100 减 20 · 次日达</span>
        <nav class="site-header-top-nav">
          <router-link to="/personal-center">我的订单</router-link>
          <span class="site-header-split">|</span>
          <router-link to="/service">客服服务</router-link>
          <span class="site-header-split">|</span>
          <router-link to="/contact">联系我们</router-link>
          <span class="site-header-split">|</span>
          <router-link to="/login-sign">登录/注册</router-link>
        </nav>
      </div>
    </div>

    <div class="site-header-main">
      <div class="site-header-inner site-header-main-inner">
        <router-link to="/" class="site-header-logo">
          <span class="site-header-logo-mark">书</span>
          <span class="site-header-logo-text">图书商城<em>BOOK MALL</em></span>
        </router-link>

        <div class="site-header-search-wrap">
          <form class="site-header-search" @submit.prevent="submitSearch()">
            <input
              v-model="keyword"
              type="search"
              class="site-header-search-input"
              placeholder="搜索书名、作者、出版社"
              aria-label="搜索图书"
            />
            <button type="submit" class="site-header-search-btn">搜索</button>
          </form>
          <div class="site-header-hotwords">
            <button
              v-for="word in hotKeywords"
              :key="word"
              type="button"
              class="site-header-hotword"
              @click="submitSearch(word)"
            >
              {{ word }}
            </button>
          </div>
        </div>

        <router-link to="/cart" class="site-header-cart">
          <span class="site-header-cart-icon">🛒</span>
          <span class="site-header-cart-text">购物车</span>
          <span v-if="cartCount" class="site-header-cart-badge">{{
            cartCount > 99 ? '99+' : cartCount
          }}</span>
        </router-link>
      </div>
    </div>

    <div class="site-header-nav">
      <div class="site-header-inner site-header-nav-inner">
        <div
          class="site-header-category"
          @mouseenter="categoryOpen = true"
          @mouseleave="categoryOpen = false"
        >
          <button
            type="button"
            class="site-header-category-btn"
            @click="categoryOpen = !categoryOpen"
          >
            全部商品分类
          </button>
          <ul v-show="categoryOpen" class="site-header-category-list">
            <li v-for="item in CATEGORIES" :key="item.key">
              <button type="button" @click="goCategory(item.key)">{{ item.label }} ›</button>
            </li>
          </ul>
        </div>

        <nav class="site-header-links">
          <router-link to="/">首页推荐</router-link>
          <router-link to="/selective">全部图书</router-link>
          <router-link to="/selective?sort=sales">热销榜</router-link>
          <router-link to="/selective?category=kids">少儿教育</router-link>
          <router-link to="/download">下载 App</router-link>
        </nav>
      </div>
    </div>
  </header>
</template>

<style lang="scss" scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: #fff;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

.site-header-inner {
  width: min(1200px, 94vw);
  margin: 0 auto;
}

.site-header-top {
  background: #f5f5f5;
  border-bottom: 1px solid #eee;
  font-size: 12px;
  color: #666;
}

.site-header-top-inner {
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.site-header-slogan {
  color: #ff5000;
}

.site-header-top-nav {
  display: flex;
  align-items: center;
  gap: 8px;

  a {
    color: #666;
    text-decoration: none;

    &:hover {
      color: #ff5000;
    }
  }
}

.site-header-split {
  color: #ddd;
}

.site-header-main-inner {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 16px 0 10px;
}

.site-header-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  flex-shrink: 0;
}

.site-header-logo-mark {
  width: 42px;
  height: 42px;
  border-radius: 10px;
  background: linear-gradient(135deg, #ff7000, #ff3d00);
  color: #fff;
  font-size: 22px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.site-header-logo-text {
  display: flex;
  flex-direction: column;
  font-size: 20px;
  font-weight: 700;
  color: #222;
  line-height: 1.2;

  em {
    font-style: normal;
    font-size: 10px;
    letter-spacing: 2px;
    color: #ff5000;
    font-weight: 500;
  }
}

.site-header-search-wrap {
  flex: 1;
  min-width: 0;
}

.site-header-search {
  display: flex;
  height: 40px;
  border: 2px solid #ff5000;
  border-radius: 6px;
  overflow: hidden;
  background: #fff;
}

.site-header-search-input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  padding: 0 14px;
  font-size: 14px;
  color: #333;

  &::placeholder {
    color: #aaa;
  }
}

.site-header-search-btn {
  border: none;
  background: #ff5000;
  color: #fff;
  font-size: 15px;
  padding: 0 26px;
  cursor: pointer;

  &:hover {
    background: #ff7000;
  }
}

.site-header-hotwords {
  display: flex;
  gap: 12px;
  margin-top: 6px;
  flex-wrap: wrap;
}

.site-header-hotword {
  border: none;
  background: none;
  padding: 0;
  font-size: 12px;
  color: #999;
  cursor: pointer;

  &:hover {
    color: #ff5000;
  }
}

.site-header-cart {
  position: relative;
  display: flex;
  align-items: center;
  gap: 6px;
  height: 40px;
  padding: 0 18px;
  border: 1px solid #ff5000;
  border-radius: 6px;
  color: #ff5000;
  text-decoration: none;
  font-size: 15px;
  flex-shrink: 0;
  background: #fff8f4;

  &:hover {
    background: #ff5000;
    color: #fff;
  }
}

.site-header-cart-icon {
  font-size: 18px;
}

.site-header-cart-badge {
  position: absolute;
  top: -8px;
  right: -8px;
  min-width: 20px;
  height: 20px;
  padding: 0 5px;
  border-radius: 10px;
  background: #ff3d00;
  color: #fff;
  font-size: 11px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.site-header-nav {
  border-top: 1px solid #f0f0f0;
}

.site-header-nav-inner {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 42px;
}

.site-header-category {
  position: relative;
}

.site-header-category-btn {
  width: 180px;
  height: 42px;
  white-space: nowrap;
  border: none;
  background: #ff5000;
  color: #fff;
  font-size: 15px;
  cursor: pointer;
}

.site-header-category-list {
  position: absolute;
  top: 42px;
  left: 0;
  width: 180px;
  background: #fff;
  border: 1px solid #eee;
  border-top: none;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.08);
  list-style: none;
  padding: 6px 0;

  button {
    width: 100%;
    text-align: left;
    border: none;
    background: none;
    padding: 9px 18px;
    font-size: 14px;
    color: #444;
    cursor: pointer;

    &:hover {
      background: #fff5f0;
      color: #ff5000;
    }
  }
}

.site-header-links {
  display: flex;
  align-items: center;
  gap: 26px;
  margin-left: 18px;
  overflow-x: auto;

  a {
    font-size: 15px;
    color: #333;
    text-decoration: none;
    white-space: nowrap;

    &:hover {
      color: #ff5000;
    }
  }
}

@media (max-width: 900px) {
  .site-header-top {
    display: none;
  }

  .site-header-main-inner {
    flex-wrap: wrap;
    gap: 12px;
    padding: 12px 0;
  }

  .site-header-logo-text {
    font-size: 17px;

    em {
      display: none;
    }
  }

  .site-header-logo-mark {
    width: 36px;
    height: 36px;
    font-size: 18px;
  }

  .site-header-search-wrap {
    order: 3;
    flex-basis: 100%;
  }

  .site-header-search-btn {
    padding: 0 16px;
  }

  .site-header-cart {
    margin-left: auto;
  }

  .site-header-cart-text {
    display: none;
  }

  .site-header-category-btn {
    width: auto;
    padding: 0 14px;
    font-size: 14px;
  }

  .site-header-category-list {
    width: 150px;
  }

  .site-header-links {
    gap: 18px;
    margin-left: 8px;

    a {
      font-size: 14px;
    }
  }
}
</style>
