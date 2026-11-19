<script setup>
defineOptions({
  name: 'LayoutIndex',
})
import Footer from './footer/Footer.vue'
import headernavigation from './header-navigation/Header-navigation.vue'
</script>

<template>
  <div>
    <headernavigation />

    <router-view />

    <Footer />
  </div>
</template>

<style lang="scss" scoped></style>
