<script setup>
import { computed, ref } from 'vue'
import { phoneApp } from '@/assets/images'

// 下载按钮点击提示（正式环境替换为应用商店/安装包地址）
const tip = ref('')

const platforms = [
  { key: 'android', label: 'Android 版下载', desc: '支持 Android 8.0 及以上' },
  { key: 'ios', label: 'iOS 版下载', desc: '支持 iOS 14 及以上' },
]

const handleDownload = (platform) => {
  tip.value =
    platform.key === 'ios'
      ? 'iOS 版将在 App Store 上架，可先扫码用手机浏览器打开体验版'
      : 'Android 安装包即将上线，可先扫码用手机浏览器打开移动版商城'
}

// 二维码占位图案：由固定种子生成的 21×21 点阵，仅用于视觉占位，不对应真实链接
const QR_SIZE = 21
const qrMatrix = computed(() => {
  const cells = []
  let seed = 20251214
  for (let row = 0; row < QR_SIZE; row += 1) {
    for (let col = 0; col < QR_SIZE; col += 1) {
      const inFinder =
        (row < 7 && col < 7) || (row < 7 && col >= QR_SIZE - 7) || (row >= QR_SIZE - 7 && col < 7)
      if (inFinder) {
        const r = row < 7 ? row : row - (QR_SIZE - 7)
        const c = col < 7 ? col : col - (QR_SIZE - 7)
        const ring = r === 0 || r === 6 || c === 0 || c === 6
        const core = r >= 2 && r <= 4 && c >= 2 && c <= 4
        cells.push(ring || core)
        continue
      }
      seed = (seed * 1103515245 + 12345) % 2147483648
      cells.push(seed % 100 < 46)
    }
  }
  return cells
})

const steps = [
  { title: '扫码或下载', desc: '扫码打开移动版，或安装对应平台客户端' },
  { title: '登录账号', desc: '使用网页端手机号直接登录，购物车与订单自动同步' },
  { title: '下单更便捷', desc: '支持订单推送、物流提醒与专属 App 优惠券' },
]
</script>

<template>
  <div class="download-page">
    <div class="download-page-navbar">
      <div class="download-page-navbar-wrapper">
        <h1 class="download-page-navbar-title-left">下载 App</h1>
        <h1 class="download-page-navbar-title-right">
          <router-link to="/">首页</router-link>
        </h1>
      </div>
      <div class="download-page-navbar-divider"></div>
    </div>

    <div class="download-page-main">
      <!-- 主视觉 -->
      <section class="download-page-card download-page-hero">
        <img class="download-page-hero-img" :src="phoneApp" alt="图书商城 App" />
        <div class="download-page-hero-info">
          <h2>图书商城 App</h2>
          <p>手机选书、查订单、看物流，随时随地逛书店。</p>

          <div class="download-page-qr">
            <div
              class="download-page-qr-code"
              :style="{ gridTemplateColumns: `repeat(${QR_SIZE}, 1fr)` }"
            >
              <span
                v-for="(on, index) in qrMatrix"
                :key="index"
                class="download-page-qr-cell"
                :class="{ on }"
              ></span>
            </div>
            <div class="download-page-qr-text">
              <strong>扫码下载</strong>
              <span>手机浏览器扫码，立即体验移动版</span>
            </div>
          </div>

          <div class="download-page-platforms">
            <button
              v-for="platform in platforms"
              :key="platform.key"
              type="button"
              class="download-page-platform"
              @click="handleDownload(platform)"
            >
              <span class="download-page-platform-label">{{ platform.label }}</span>
              <span class="download-page-platform-desc">{{ platform.desc }}</span>
            </button>
          </div>

          <p v-if="tip" class="download-page-tip" role="status">{{ tip }}</p>
        </div>
      </section>

      <!-- 使用指引 -->
      <section class="download-page-card">
        <h2 class="download-page-section-title">三步开始</h2>
        <ol class="download-page-steps">
          <li v-for="(step, index) in steps" :key="step.title" class="download-page-step">
            <span class="download-page-step-index">{{ index + 1 }}</span>
            <div class="download-page-step-info">
              <div class="download-page-step-title">{{ step.title }}</div>
              <div class="download-page-step-desc">{{ step.desc }}</div>
            </div>
          </li>
        </ol>
      </section>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.download-page {
  width: 100%;
  min-height: 100vh;
  background: #f7f7f7;
  padding-bottom: 48px;
}

.download-page-navbar {
  width: 90%;
  margin: 0 auto;
  padding-top: 24px;
}

.download-page-navbar-wrapper {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.download-page-navbar-title-left {
  font-size: 30px;
  font-weight: 600;
  color: #222;
}

.download-page-navbar-title-right {
  font-size: 16px;

  a {
    color: #666;
    text-decoration: none;

    &:hover {
      color: #ff9800;
    }
  }
}

.download-page-navbar-divider {
  height: 1px;
  background: #e5e5e5;
  margin-top: 16px;
}

.download-page-main {
  width: 90%;
  margin: 24px auto 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.download-page-card {
  background: #fff;
  border-radius: 12px;
  padding: 32px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
}

.download-page-hero {
  display: flex;
  gap: 40px;
  align-items: center;
}

.download-page-hero-img {
  width: 220px;
  height: 220px;
  object-fit: contain;
  flex-shrink: 0;
}

.download-page-hero-info {
  h2 {
    font-size: 26px;
    color: #222;
    margin-bottom: 10px;
  }

  > p {
    color: #666;
    font-size: 15px;
    line-height: 1.8;
  }
}

.download-page-qr {
  display: flex;
  align-items: center;
  gap: 16px;
  margin: 22px 0;
}

.download-page-qr-code {
  display: grid;
  grid-auto-rows: 1fr;
  width: 108px;
  height: 108px;
  padding: 6px;
  background: #fff;
  border: 1px solid #eee;
  border-radius: 6px;
}

.download-page-qr-cell {
  background: transparent;

  &.on {
    background: #222;
  }
}

.download-page-qr-text {
  display: flex;
  flex-direction: column;
  gap: 6px;

  strong {
    font-size: 16px;
    color: #222;
  }

  span {
    font-size: 13px;
    color: #999;
  }
}

.download-page-platforms {
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
}

.download-page-platform {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  min-width: 190px;
  padding: 12px 20px;
  border: 1px solid #e0e0e0;
  border-radius: 10px;
  background: #fff;
  cursor: pointer;
  transition:
    border-color 0.2s,
    box-shadow 0.2s;

  &:hover {
    border-color: #ff9800;
    box-shadow: 0 4px 14px rgba(255, 152, 0, 0.15);
  }
}

.download-page-platform-label {
  font-size: 15px;
  color: #222;
  font-weight: 600;
}

.download-page-platform-desc {
  font-size: 12px;
  color: #999;
}

.download-page-tip {
  margin-top: 14px;
  font-size: 13px;
  color: #ff9800;
}

.download-page-section-title {
  font-size: 20px;
  color: #222;
  margin-bottom: 20px;
}

.download-page-steps {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
}

.download-page-step {
  display: flex;
  gap: 14px;
  align-items: flex-start;
  border: 1px solid #f0f0f0;
  border-radius: 10px;
  padding: 18px 20px;
}

.download-page-step-index {
  width: 26px;
  height: 26px;
  flex-shrink: 0;
  border-radius: 50%;
  background: #222;
  color: #fff;
  font-size: 13px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.download-page-step-title {
  font-size: 15px;
  color: #222;
  font-weight: 600;
  margin-bottom: 6px;
}

.download-page-step-desc {
  font-size: 13px;
  color: #888;
  line-height: 1.7;
}

@media (max-width: 960px) {
  .download-page-hero {
    flex-direction: column;
    align-items: flex-start;
  }

  .download-page-steps {
    grid-template-columns: 1fr;
  }
}
</style>
