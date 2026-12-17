<script setup>
// 应用根组件：仅承载路由出口与全局基础样式
</script>

<template>
  <div id="app">
    <router-view />
  </div>
</template>

<style>
:root {
  --brand: #ff5000;
  --brand-light: #fff5f0;
  --text-main: #222;
  --text-sub: #666;
  --text-light: #999;
  --page-bg: #f5f5f5;
  --border: #eee;
  --radius: 10px;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html,
body {
  background: var(--page-bg);
  color: var(--text-main);
  font-family:
    -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei',
    'Helvetica Neue', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
}

body {
  min-width: 320px;
}

a {
  color: inherit;
}

button {
  font-family: inherit;
}

img {
  display: block;
  max-width: 100%;
}

ul,
ol {
  list-style: none;
}

#app {
  min-height: 100vh;
}
</style>
