<script setup>
import { ref } from 'vue'
import { serviceBanner } from '@/assets/images'

// 常见问题：默认展开第一条，其余折叠
const activeFaq = ref(0)

const faqs = [
  {
    q: '订单多久发货？',
    a: '工作日 16:00 前支付的订单当天出库，其余顺延至次日；偏远地区可能延迟 1-2 天。',
  },
  {
    q: '如何申请退换货？',
    a: '签收后 7 天内可在「个人中心 - 历史订单」发起退换货；图书需保持无笔记、无破损，赠品需一并寄回。',
  },
  {
    q: '发票怎么开具？',
    a: '下单时可在商品详情页勾选「开具发票」，支持电子普通发票；企业抬头请在留言中补充税号。',
  },
  {
    q: '支付失败怎么办？',
    a: '请先确认银行卡余额与支付限额；若已扣款但订单未更新，通常 30 分钟内自动冲正，超时请联系在线客服。',
  },
  {
    q: '会员权益包含哪些？',
    a: '会员享指定图书折扣、每月免运费券与优先发货；权益随账户生效，不与优惠券叠加。',
  },
]

const toggleFaq = (index) => {
  activeFaq.value = activeFaq.value === index ? -1 : index
}

// 自助服务入口（当前均为站内跳转或提示，后续可对接真实工单系统）
const selfServices = [
  { label: '订单查询', desc: '查看物流与订单状态', to: '/personal-center' },
  { label: '退换货申请', desc: '7 天无理由退换', to: '/personal-center' },
  { label: '发票开具', desc: '电子发票随时下载', to: '/personal-center' },
  { label: '账号与安全', desc: '密码、手机号变更', to: '/personal-center' },
]
</script>

<template>
  <div class="service-page">
    <div class="service-page-navbar">
      <div class="service-page-navbar-wrapper">
        <h1 class="service-page-navbar-title-left">客服服务</h1>
        <h1 class="service-page-navbar-title-right">
          <router-link to="/">首页</router-link>
        </h1>
      </div>
      <div class="service-page-navbar-divider"></div>
    </div>

    <div class="service-page-main">
      <!-- 服务概览 -->
      <div class="service-page-card service-page-overview">
        <img class="service-page-overview-img" :src="serviceBanner" alt="客服服务" />
        <div class="service-page-overview-info">
          <h2>7×12 小时人工客服</h2>
          <p>每日 08:00 - 20:00 在线，非服务时段可留言，次日 10:00 前回复。</p>
          <div class="service-page-overview-actions">
            <router-link to="/contact" class="service-page-btn service-page-btn-primary">
              联系人工客服
            </router-link>
            <a href="tel:4008001234" class="service-page-btn">400-800-1234</a>
          </div>
        </div>
      </div>

      <!-- 自助服务 -->
      <section class="service-page-card">
        <h2 class="service-page-section-title">自助服务</h2>
        <div class="service-page-grid">
          <router-link
            v-for="item in selfServices"
            :key="item.label"
            :to="item.to"
            class="service-page-grid-item"
          >
            <div class="service-page-grid-item-label">{{ item.label }}</div>
            <div class="service-page-grid-item-desc">{{ item.desc }}</div>
          </router-link>
        </div>
      </section>

      <!-- 常见问题 -->
      <section class="service-page-card">
        <h2 class="service-page-section-title">常见问题</h2>
        <ul class="service-page-faq">
          <li
            v-for="(item, index) in faqs"
            :key="item.q"
            class="service-page-faq-item"
            :class="{ active: activeFaq === index }"
          >
            <button
              class="service-page-faq-question"
              type="button"
              :aria-expanded="activeFaq === index"
              @click="toggleFaq(index)"
            >
              <span>{{ item.q }}</span>
              <span class="service-page-faq-icon">{{ activeFaq === index ? '−' : '+' }}</span>
            </button>
            <p v-show="activeFaq === index" class="service-page-faq-answer">{{ item.a }}</p>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.service-page {
  width: 100%;
  min-height: 100vh;
  background: #f7f7f7;
  padding-bottom: 48px;
}

.service-page-navbar {
  width: 90%;
  margin: 0 auto;
  padding-top: 24px;
}

.service-page-navbar-wrapper {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.service-page-navbar-title-left {
  font-size: 30px;
  font-weight: 600;
  color: #222;
}

.service-page-navbar-title-right {
  font-size: 16px;

  a {
    color: #666;
    text-decoration: none;

    &:hover {
      color: #ff9800;
    }
  }
}

.service-page-navbar-divider {
  height: 1px;
  background: #e5e5e5;
  margin-top: 16px;
}

.service-page-main {
  width: 90%;
  margin: 24px auto 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.service-page-card {
  background: #fff;
  border-radius: 12px;
  padding: 28px 32px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
}

.service-page-overview {
  display: flex;
  gap: 28px;
  align-items: center;
}

.service-page-overview-img {
  width: 160px;
  height: 160px;
  object-fit: contain;
  flex-shrink: 0;
}

.service-page-overview-info {
  h2 {
    font-size: 22px;
    color: #222;
    margin-bottom: 10px;
  }

  p {
    color: #666;
    line-height: 1.8;
    font-size: 15px;
  }
}

.service-page-overview-actions {
  display: flex;
  gap: 12px;
  margin-top: 18px;
}

.service-page-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 42px;
  padding: 0 22px;
  border-radius: 8px;
  border: 1px solid #ddd;
  color: #333;
  text-decoration: none;
  font-size: 15px;
  transition:
    color 0.2s,
    border-color 0.2s;

  &:hover {
    color: #ff9800;
    border-color: #ff9800;
  }
}

.service-page-btn-primary {
  background: #222;
  border-color: #222;
  color: #fff;

  &:hover {
    background: #ff9800;
    border-color: #ff9800;
    color: #fff;
  }
}

.service-page-section-title {
  font-size: 20px;
  color: #222;
  margin-bottom: 18px;
}

.service-page-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.service-page-grid-item {
  border: 1px solid #eee;
  border-radius: 10px;
  padding: 18px 20px;
  text-decoration: none;
  transition:
    border-color 0.2s,
    transform 0.2s;

  &:hover {
    border-color: #ff9800;
    transform: translateY(-2px);
  }
}

.service-page-grid-item-label {
  font-size: 16px;
  color: #222;
  font-weight: 600;
  margin-bottom: 8px;
}

.service-page-grid-item-desc {
  font-size: 13px;
  color: #888;
}

.service-page-faq {
  list-style: none;
}

.service-page-faq-item {
  border-bottom: 1px solid #f0f0f0;

  &:last-child {
    border-bottom: none;
  }
}

.service-page-faq-question {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  background: none;
  border: none;
  padding: 16px 0;
  font-size: 16px;
  color: #222;
  cursor: pointer;
  text-align: left;

  &:hover {
    color: #ff9800;
  }
}

.service-page-faq-icon {
  color: #bbb;
  font-size: 20px;
  line-height: 1;
}

.service-page-faq-answer {
  color: #666;
  font-size: 14px;
  line-height: 1.9;
  padding: 0 0 16px;
}

@media (max-width: 960px) {
  .service-page-overview {
    flex-direction: column;
    align-items: flex-start;
  }

  .service-page-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
