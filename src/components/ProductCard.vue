<script setup>
import { ref, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cart'

const props = defineProps({
  product: { type: Object, required: true },
  // compact 用于推荐位等窄卡片场景
  compact: { type: Boolean, default: false },
})

const router = useRouter()
const cartStore = useCartStore()

const added = ref(false)
let timer = null

const goDetail = () => {
  router.push({ path: '/commodity-detail', query: { id: props.product.id } })
}

const addToCart = () => {
  cartStore.addToCart({
    id: props.product.id,
    title: props.product.title,
    price: props.product.price,
    cover: props.product.cover,
    quantity: 1,
  })
  added.value = true
  clearTimeout(timer)
  timer = setTimeout(() => {
    added.value = false
  }, 1400)
}

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <article class="product-card" :class="{ compact }">
    <button type="button" class="product-card-cover" @click="goDetail">
      <img :src="product.cover" :alt="product.title" loading="lazy" />
      <span v-if="product.promo" class="product-card-promo">{{ product.promo }}</span>
      <span v-if="added" class="product-card-toast">已加入购物车</span>
    </button>

    <div class="product-card-body">
      <div class="product-card-tags">
        <span v-for="tag in product.tags.slice(0, 2)" :key="tag">{{ tag }}</span>
      </div>

      <h3 class="product-card-title" @click="goDetail">{{ product.title }}</h3>
      <p class="product-card-meta">{{ product.author }} · {{ product.publisher }}</p>

      <div class="product-card-price-row">
        <span class="product-card-price"><i>￥</i>{{ product.price }}</span>
        <span class="product-card-origin">￥{{ product.originalPrice }}</span>
        <span class="product-card-sales">{{ product.sales }}人付款</span>
      </div>

      <div class="product-card-footer">
        <span class="product-card-rating">★ {{ product.rating }}</span>
        <button type="button" class="product-card-add" @click="addToCart">加入购物车</button>
      </div>
    </div>
  </article>
</template>

<style lang="scss" scoped>
.product-card {
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: var(--radius);
  overflow: hidden;
  border: 1px solid #f0f0f0;
  transition:
    transform 0.2s,
    box-shadow 0.2s,
    border-color 0.2s;

  &:hover {
    transform: translateY(-4px);
    border-color: #ffd6c2;
    box-shadow: 0 10px 24px rgba(255, 80, 0, 0.12);
  }
}

.product-card-cover {
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 1 / 1;
  border: none;
  padding: 14px;
  background: #fafafa;
  cursor: pointer;
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    transition: transform 0.3s;
  }

  &:hover img {
    transform: scale(1.05);
  }
}

.product-card-promo {
  position: absolute;
  top: 10px;
  left: 10px;
  background: #ff5000;
  color: #fff;
  font-size: 11px;
  padding: 3px 8px;
  border-radius: 4px;
}

.product-card-toast {
  position: absolute;
  left: 50%;
  bottom: 10px;
  transform: translateX(-50%);
  background: rgba(34, 34, 34, 0.85);
  color: #fff;
  font-size: 12px;
  padding: 5px 12px;
  border-radius: 20px;
  white-space: nowrap;
}

.product-card-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 14px 16px 16px;
}

.product-card-tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;

  span {
    font-size: 11px;
    color: #ff5000;
    border: 1px solid #ffcdb8;
    border-radius: 3px;
    padding: 1px 5px;
    line-height: 1.5;
  }
}

.product-card-title {
  font-size: 15px;
  font-weight: 600;
  color: #222;
  line-height: 1.45;
  cursor: pointer;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 43px;

  &:hover {
    color: #ff5000;
  }
}

.product-card-meta {
  font-size: 12px;
  color: #999;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.product-card-price-row {
  display: flex;
  align-items: baseline;
  gap: 6px;
  flex-wrap: wrap;
}

.product-card-price {
  color: #ff5000;
  font-size: 20px;
  font-weight: 700;

  i {
    font-style: normal;
    font-size: 13px;
  }
}

.product-card-origin {
  color: #bbb;
  font-size: 12px;
  text-decoration: line-through;
}

.product-card-sales {
  margin-left: auto;
  font-size: 11px;
  color: #999;
}

.product-card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 2px;
}

.product-card-rating {
  font-size: 12px;
  color: #ff8a00;
}

.product-card-add {
  border: 1px solid #ff5000;
  background: #fff;
  color: #ff5000;
  font-size: 12px;
  padding: 6px 10px;
  border-radius: 14px;
  cursor: pointer;
  transition:
    background 0.2s,
    color 0.2s;

  &:hover {
    background: #ff5000;
    color: #fff;
  }
}

.product-card.compact {
  .product-card-cover {
    padding: 10px;
  }

  .product-card-body {
    padding: 10px 12px 12px;
    gap: 6px;
  }

  .product-card-title {
    font-size: 13px;
    min-height: 38px;
  }

  .product-card-price {
    font-size: 17px;
  }

  .product-card-add {
    display: none;
  }
}
</style>
