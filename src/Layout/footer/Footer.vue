<script setup>
defineOptions({
  name: 'footerIndex',
})
</script>

<template>
  <footer class="global-footer">
    <div class="global-footer-inner">
      <div class="global-footer-upper">
        <div class="global-footer-col global-footer-brand">
          <h2>图书商城</h2>
          <p>正品图书 · 满 100 减 20 · 次日达配送</p>
          <p class="global-footer-note">课程演示项目，商品与订单数据均为本地模拟。</p>
        </div>

        <div class="global-footer-col">
          <h3>购物指南</h3>
          <router-link to="/selective">全部图书</router-link>
          <router-link to="/selective?sort=sales">热销榜单</router-link>
          <router-link to="/cart">我的购物车</router-link>
        </div>

        <div class="global-footer-col">
          <h3>客户服务</h3>
          <router-link to="/service">客服服务</router-link>
          <router-link to="/contact">联系我们</router-link>
          <router-link to="/personal-center?tab=orders">订单查询</router-link>
        </div>

        <div class="global-footer-col">
          <h3>下载与关注</h3>
          <router-link to="/download">下载 App</router-link>
          <router-link to="/service">常见问题</router-link>
          <router-link to="/login-sign">登录 / 注册</router-link>
        </div>
      </div>

      <div class="global-footer-divider"></div>

      <div class="global-footer-bottom">
        <p>© 2026 图书商城 · 本站为 Vue 3 课程演示项目</p>
        <p>计科2班 黄柏霖 202515005988</p>
      </div>
    </div>
  </footer>
</template>

<style lang="scss" scoped>
.global-footer {
  width: 100%;
  background: #222;
  color: #d8d8d8;
  margin-top: 24px;
}

.global-footer-inner {
  width: min(1200px, 94vw);
  margin: 0 auto;
}

.global-footer-upper {
  display: grid;
  grid-template-columns: 1.6fr 1fr 1fr 1fr;
  gap: 24px;
  padding: 34px 0 22px;
}

.global-footer-col {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: flex-start;

  h2 {
    font-size: 20px;
    color: #fff;
  }

  h3 {
    font-size: 14px;
    color: #fff;
    margin-bottom: 4px;
  }

  p {
    font-size: 13px;
    color: #999;
    line-height: 1.7;
  }

  a {
    font-size: 13px;
    color: #aaa;
    text-decoration: none;

    &:hover {
      color: var(--brand);
    }
  }
}

.global-footer-note {
  color: #777 !important;
  font-size: 12px !important;
}

.global-footer-divider {
  height: 1px;
  background: #3a3a3a;
}

.global-footer-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 16px 0 24px;
  font-size: 12px;
  color: #888;
}

@media (max-width: 900px) {
  .global-footer-upper {
    grid-template-columns: 1fr 1fr;
    gap: 20px;
    padding: 24px 0 16px;
  }

  .global-footer-brand {
    grid-column: 1 / -1;
  }

  .global-footer-bottom {
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
  }
}
</style>
