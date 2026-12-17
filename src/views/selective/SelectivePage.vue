<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ProductCard from '@/components/ProductCard.vue'
import {
  CATEGORIES,
  PRICE_RANGES,
  SORT_OPTIONS,
  SERVICE_TAGS,
  filterProducts,
  CATEGORY_MAP,
} from '@/data/products'

const route = useRoute()
const router = useRouter()

const PAGE_SIZE = 12

const filters = reactive({
  keyword: '',
  category: 'all',
  price: 'all',
  tags: [],
  onlyStock: false,
  sort: 'default',
})

const page = ref(1)

// URL 为主导：头部搜索、分类导航、热销榜入口都会带 query 进来
const readQuery = () => {
  const { q = '', category = 'all', sort = 'default' } = route.query
  filters.keyword = String(q)
  filters.category = CATEGORIES.some((item) => item.key === category) ? String(category) : 'all'
  filters.sort = SORT_OPTIONS.some((item) => item.key === sort) ? String(sort) : 'default'
  page.value = 1
}

watch(() => route.query, readQuery, { immediate: true })

const searchInput = ref('')
watch(
  () => filters.keyword,
  (value) => {
    searchInput.value = value
  },
  { immediate: true },
)

const results = computed(() => filterProducts(filters))

const totalPages = computed(() => Math.max(1, Math.ceil(results.value.length / PAGE_SIZE)))

const pageItems = computed(() => {
  const start = (page.value - 1) * PAGE_SIZE
  return results.value.slice(start, start + PAGE_SIZE)
})

watch(results, () => {
  if (page.value > totalPages.value) page.value = 1
})

const pageNumbers = computed(() => {
  const total = totalPages.value
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1)
  const current = page.value
  const pages = new Set([1, total, current, current - 1, current + 1])
  return [...pages].filter((item) => item >= 1 && item <= total).sort((a, b) => a - b)
})

const pushQuery = () => {
  const query = {}
  if (filters.keyword) query.q = filters.keyword
  if (filters.category !== 'all') query.category = filters.category
  if (filters.sort !== 'default') query.sort = filters.sort
  router.replace({ path: '/selective', query })
}

const setCategory = (key) => {
  filters.category = key
  pushQuery()
}

const setSort = (key) => {
  filters.sort = key
  pushQuery()
}

const submitKeyword = () => {
  filters.keyword = searchInput.value.trim()
  page.value = 1
  pushQuery()
}

const clearKeyword = () => {
  searchInput.value = ''
  filters.keyword = ''
  page.value = 1
  pushQuery()
}

const setPrice = (key) => {
  filters.price = key
  page.value = 1
}

const toggleTag = (tag) => {
  const index = filters.tags.indexOf(tag)
  if (index >= 0) filters.tags.splice(index, 1)
  else filters.tags.push(tag)
  page.value = 1
}

const resetFilters = () => {
  searchInput.value = ''
  filters.keyword = ''
  filters.category = 'all'
  filters.price = 'all'
  filters.tags = []
  filters.onlyStock = false
  filters.sort = 'default'
  page.value = 1
  pushQuery()
}

const activeCategoryLabel = computed(() => CATEGORY_MAP[filters.category] || '全部图书')
const hasFilters = computed(
  () =>
    filters.keyword ||
    filters.category !== 'all' ||
    filters.price !== 'all' ||
    filters.tags.length > 0 ||
    filters.onlyStock,
)
</script>

<template>
  <div class="selective-page">
    <div class="selective-container">
      <!-- 面包屑 -->
      <nav class="selective-crumb">
        <router-link to="/">首页</router-link>
        <span>/</span>
        <span>{{ activeCategoryLabel }}</span>
      </nav>

      <!-- 筛选面板 -->
      <section class="selective-filter">
        <form class="selective-search" @submit.prevent="submitKeyword">
          <input
            v-model="searchInput"
            type="search"
            placeholder="在当前结果中搜索书名、作者、出版社"
          />
          <button type="submit">搜索</button>
        </form>

        <div v-if="filters.keyword" class="selective-keyword">
          当前关键词：
          <strong>{{ filters.keyword }}</strong>
          <button type="button" @click="clearKeyword">清除</button>
        </div>

        <div class="selective-row">
          <span class="selective-row-label">分类</span>
          <div class="selective-row-items">
            <button
              v-for="item in CATEGORIES"
              :key="item.key"
              type="button"
              :class="{ active: filters.category === item.key }"
              @click="setCategory(item.key)"
            >
              {{ item.label }}
            </button>
          </div>
        </div>

        <div class="selective-row">
          <span class="selective-row-label">价格</span>
          <div class="selective-row-items">
            <button
              v-for="item in PRICE_RANGES"
              :key="item.key"
              type="button"
              :class="{ active: filters.price === item.key }"
              @click="setPrice(item.key)"
            >
              {{ item.label }}
            </button>
          </div>
        </div>

        <div class="selective-row">
          <span class="selective-row-label">服务</span>
          <div class="selective-row-items">
            <button
              v-for="tag in SERVICE_TAGS"
              :key="tag"
              type="button"
              :class="{ active: filters.tags.includes(tag) }"
              @click="toggleTag(tag)"
            >
              {{ tag }}
            </button>
            <label class="selective-stock">
              <input v-model="filters.onlyStock" type="checkbox" />
              仅看有货
            </label>
          </div>
        </div>

        <div class="selective-row selective-row-sort">
          <span class="selective-row-label">排序</span>
          <div class="selective-row-items">
            <button
              v-for="item in SORT_OPTIONS"
              :key="item.key"
              type="button"
              :class="{ active: filters.sort === item.key }"
              @click="setSort(item.key)"
            >
              {{ item.label }}
            </button>
          </div>
        </div>
      </section>

      <!-- 结果统计 -->
      <div class="selective-summary">
        <p>
          共 <strong>{{ results.length }}</strong> 件商品
          <span v-if="filters.category !== 'all'">· {{ activeCategoryLabel }}</span>
          <span v-if="filters.price !== 'all'">
            · {{ PRICE_RANGES.find((item) => item.key === filters.price)?.label }}
          </span>
        </p>
        <button v-if="hasFilters" type="button" class="selective-reset" @click="resetFilters">
          重置筛选
        </button>
      </div>

      <!-- 商品列表 -->
      <div v-if="pageItems.length" class="selective-grid">
        <ProductCard v-for="book in pageItems" :key="book.id" :product="book" />
      </div>

      <div v-else class="selective-empty">
        <p>没有找到符合条件的图书</p>
        <span>试试更换关键词，或放宽价格与标签条件</span>
        <button type="button" @click="resetFilters">清除全部筛选</button>
      </div>

      <!-- 分页 -->
      <div v-if="totalPages > 1" class="selective-pagination">
        <button type="button" :disabled="page === 1" @click="page -= 1">上一页</button>
        <template v-for="(num, index) in pageNumbers" :key="num">
          <span
            v-if="index > 0 && num - pageNumbers[index - 1] > 1"
            class="selective-pagination-gap"
          >
            …
          </span>
          <button type="button" :class="{ active: page === num }" @click="page = num">
            {{ num }}
          </button>
        </template>
        <button type="button" :disabled="page === totalPages" @click="page += 1">下一页</button>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.selective-page {
  background: var(--page-bg);
  padding: 16px 0 40px;
}

.selective-container {
  width: min(1200px, 94vw);
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.selective-crumb {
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

.selective-filter {
  background: #fff;
  border-radius: var(--radius);
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.04);
}

.selective-search {
  display: flex;
  max-width: 560px;
  height: 38px;
  border: 1px solid #ddd;
  border-radius: 6px;
  overflow: hidden;

  input {
    flex: 1;
    border: none;
    outline: none;
    padding: 0 12px;
    font-size: 14px;
  }

  button {
    border: none;
    background: #222;
    color: #fff;
    padding: 0 20px;
    font-size: 14px;
    cursor: pointer;

    &:hover {
      background: var(--brand);
    }
  }
}

.selective-keyword {
  font-size: 13px;
  color: #666;
  display: flex;
  align-items: center;
  gap: 8px;

  strong {
    color: var(--brand);
  }

  button {
    border: 1px solid #eee;
    background: #fff;
    border-radius: 12px;
    padding: 2px 10px;
    font-size: 12px;
    color: #888;
    cursor: pointer;
  }
}

.selective-row {
  display: flex;
  gap: 12px;
  font-size: 13px;
}

.selective-row-sort {
  border-top: 1px solid #f5f5f5;
  padding-top: 12px;
}

.selective-row-label {
  flex-shrink: 0;
  width: 48px;
  color: #999;
  line-height: 28px;
}

.selective-row-items {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;

  button {
    border: none;
    background: none;
    padding: 5px 10px;
    border-radius: 4px;
    font-size: 13px;
    color: #444;
    cursor: pointer;

    &:hover {
      color: var(--brand);
    }

    &.active {
      background: var(--brand-light);
      color: var(--brand);
      font-weight: 600;
    }
  }
}

.selective-stock {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 13px;
  color: #666;
  margin-left: 6px;
  cursor: pointer;

  input {
    accent-color: var(--brand);
  }
}

.selective-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  color: #666;

  strong {
    color: var(--brand);
    font-size: 15px;
  }
}

.selective-reset {
  border: 1px solid #eee;
  background: #fff;
  border-radius: 14px;
  padding: 4px 14px;
  font-size: 12px;
  color: #777;
  cursor: pointer;

  &:hover {
    border-color: var(--brand);
    color: var(--brand);
  }
}

.selective-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 14px;
}

.selective-empty {
  background: #fff;
  border-radius: var(--radius);
  padding: 60px 20px;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 10px;

  p {
    font-size: 17px;
    color: #333;
  }

  span {
    font-size: 13px;
    color: #999;
  }

  button {
    align-self: center;
    margin-top: 8px;
    border: none;
    background: var(--brand);
    color: #fff;
    padding: 9px 22px;
    border-radius: 18px;
    font-size: 13px;
    cursor: pointer;
  }
}

.selective-pagination {
  display: flex;
  gap: 6px;
  justify-content: center;
  align-items: center;
  padding-top: 6px;

  button {
    min-width: 34px;
    height: 34px;
    border: 1px solid #eee;
    background: #fff;
    border-radius: 6px;
    font-size: 13px;
    color: #555;
    cursor: pointer;
    padding: 0 10px;

    &:hover:not(:disabled) {
      border-color: var(--brand);
      color: var(--brand);
    }

    &.active {
      background: var(--brand);
      border-color: var(--brand);
      color: #fff;
    }

    &:disabled {
      color: #ccc;
      cursor: not-allowed;
    }
  }
}

.selective-pagination-gap {
  color: #bbb;
}

@media (max-width: 1100px) {
  .selective-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

@media (max-width: 900px) {
  .selective-filter {
    padding: 14px;
  }

  .selective-search {
    max-width: none;
  }

  .selective-row {
    flex-direction: column;
    gap: 4px;
  }

  .selective-row-label {
    width: auto;
    line-height: 1.6;
  }

  .selective-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }
}
</style>
