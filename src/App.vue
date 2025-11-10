<script setup>
import { RouterView, useRoute } from 'vue-router'
import { ref, watch, computed, onMounted } from 'vue'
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

// 🔹監聽路由變化，切換背景顏色
watch(
  () => route.path,
  (newPath) => {
    if (newPath.startsWith('/shop') || newPath.startsWith('/ticket')) {
      document.body.style.backgroundColor = '#ffffff'
    } else {
      document.body.style.backgroundColor = '#000000'
    }
  },
  { immediate: true }
)

watch(route, (newRoute) => {
  isHome.value = newRoute.path === '/'
})

// ShopTopbar的購物車數量更新
const cartCount = ref(0); // 購物車數量
const baseAddress = "https://localhost:7231";

const fetchCartCount = async () => {
  try {
    const userData = JSON.parse(localStorage.getItem("user"));
    const token = localStorage.getItem("token");
      if (!userData || !token) return;

    const headers = { "Content-Type": "application/json" };
      if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${baseAddress}/api/Cart/Count/${userData.No}`,{ method: "GET", headers });

    if (!res.ok) throw new Error("抓購物車數量失敗");

    cartCount.value = await res.json();
    console.log("購物車數量更新：", cartCount.value);
  } catch (err) {
    console.error(err);
  }
};

// 頁面載入時抓一次
onMounted(() => {
  fetchCartCount();
});
// 監聽
// watch(
//   () => route.fullPath,
//   () => {
//     fetchCartCount(); // 每次路由變化就刷新購物車數量
//   }
// );
</script>

<template>
  <div class="page-wrapper">
    <TopBar v-if="!isMemberPage" :isHome="isHome" />
    <ShopTopBar v-if="!isMemberPage" :cart-count="cartCount" @refresh-cart="fetchCartCount" />
    <TicketTopBar v-if="!isMemberPage" :cart-count="cartCount" @refresh-cart="fetchCartCount" />

    <main class="content">
      <RouterView @refresh-cart="fetchCartCount"/>
    </main>

    <ChatBot v-if="showChatBot" />
    <BackTotop v-if="!isMemberPage" />
    <FooterBar v-if="!isMemberPage" />
    <OurInformation/>
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

p, div, span, h1, h2, h3, h4, h5, h6 {
  user-select: text !important;
}

body {
  font-family: font1;
  background-color: #000000; /* 預設黑色 */
}

.page-wrapper {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.content {
  flex: 1;
}
</style>
