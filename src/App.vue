<script setup>
import { RouterView, useRoute } from 'vue-router'
import { ref, watch, computed } from 'vue'
import TopBar from './components/TopBar.vue'
import ShopTopBar from './components/ShopTopBar.vue'
import TicketTopBar from './components/TicketTopBar.vue'
import BackTotop from './components/BackTotop.vue'
import FooterBar from './components/FooterBar.vue'
import ChatBot from './components/ChatBot.vue'
import OurInformation from './components/OurInformation.vue'

const route = useRoute()
const isHome = ref(route.path === '/')

// 當前是否在會員中心頁面
const isMemberPage = computed(() => route.path.startsWith('/member'))

// 是否顯示 ChatBot
const showChatBot = computed(() => !isHome.value && !isMemberPage.value)

watch(route, (newRoute) => {
  isHome.value = newRoute.path === '/'
})
</script>

<template>
  <div class="page-wrapper">
    <!-- 🔥 只有不是會員中心頁面時才顯示 TopBar、ShopTopBar、TicketTopBar、Footer -->
    <TopBar v-if="!isMemberPage" :isHome="isHome" />
    <ShopTopBar v-if="!isMemberPage" />
    <TicketTopBar v-if="!isMemberPage" />

    <main class="content">
      <RouterView />
    </main>

    <ChatBot v-if="showChatBot" />
    <BackTotop v-if="!isMemberPage" />
    <FooterBar v-if="!isMemberPage" />
    <OurInformation />
  </div>
</template>

<style>
/* 全局重置 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

/* 避免被 scoped 覆蓋 */
p, div, span, h1, h2, h3, h4, h5, h6 {
  user-select: text !important;
}

body {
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
