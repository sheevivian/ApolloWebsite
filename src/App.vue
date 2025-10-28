<script setup>
import { RouterView, useRoute } from 'vue-router'
import { ref, watch } from 'vue'
import TopBar from './components/TopBar.vue'
import ShopTopBar from './components/ShopTopBar.vue'
import BackTotop from './components/BackTotop.vue'
import FooterBar from './components/FooterBar.vue'

const route = useRoute()
const isHome = ref(route.path === '/')

watch(route, (newRoute) => {
  isHome.value = newRoute.path === '/';
})


</script>

<template>
  <div class="page-wrapper">
    <TopBar :isHome="isHome" />
    <ShopTopBar/>
    <main class="content">
      <RouterView />
    </main>
    <BackTotop />
    <FooterBar />
  </div>
</template>

<style>
/* 全局重置 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  overflow-x: hidden;
}

/* 避免被 scoped 覆蓋 */
p, div, span, h1, h2, h3, h4, h5, h6 {
  user-select: text !important;
}

body{
  font-family: font1;
  background-color: #000000;
}

/* Page wrapper 使用 flex column */
.page-wrapper {
  display: flex;
  flex-direction: column;
  min-height: 100vh; /* 保證頁面至少跟視窗一樣高 */
}

/* 內容區撐滿剩餘空間 */
.content {
  flex: 1;
}
</style>
