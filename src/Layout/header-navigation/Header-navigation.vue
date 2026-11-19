<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

const goToLogin = () => {
  router.push('/login-sign')
}
</script>

<template>
  <div class="global-header">
    <div class="global-header-wrapper">
      <ul class="global-nav-left">
        <li><router-link to="/">图书主页</router-link></li>
        <div class="global-divider"></div>
        <li>
          <router-link to="/selective">开始选购</router-link>
        </li>
        <div class="global-divider"></div>
        <li>
          <router-link to="/pay">成为会员</router-link>
        </li>
        <div class="global-divider"></div>
        <li>
          <router-link to="/service">客服服务</router-link>
        </li>
        <div class="global-divider"></div>
        <li><router-link to="/contact">联系我们</router-link></li>
      </ul>
      <ul class="global-nav-right">
        <li>
          <router-link to="/login-sign">登录</router-link>
        </li>
        <div class="global-divider"></div>
        <li>
          <a href="#" @click.prevent="goToLogin">注册</a>
        </li>
        <div class="global-divider"></div>
        <li>
          <router-link to="/cart" class="cart-link">购物车</router-link>
        </li>
        <div class="global-divider"></div>
        <li>
          <router-link to="/personal-center">个人中心</router-link>
        </li>
      </ul>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.global-header {
  width: 100%;
  background: #222;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

.global-header-wrapper {
  width: 90%;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 48px;
}

.global-nav-left,
.global-nav-right {
  display: flex;
  align-items: center;
}

.global-header li {
  display: flex;
  align-items: center;
}

.global-header a {
  text-decoration: none;
  color: #fff;
  font-size: 17px;
  font-weight: 550;
  transition: color 0.2s;

  &:hover {
    color: #ff9800;
    background-color: #222;
  }
}

.global-divider {
  width: 1px;
  height: 16px;
  background-color: #444;
  margin: 0 10px;
}

.cart-link {
  display: flex;
  align-items: center;
  gap: 4px;
  position: relative;

  &:hover {
    .cart-icon {
      animation: cartShake 0.5s ease-in-out;
    }
  }
}

.cart-icon {
  font-size: 18px;
}

@keyframes cartShake {
  0% {
    transform: rotate(0);
  }
  25% {
    transform: rotate(-15deg);
  }
  50% {
    transform: rotate(15deg);
  }
  75% {
    transform: rotate(-15deg);
  }
  100% {
    transform: rotate(0);
  }
}
</style>
