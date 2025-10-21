<script setup>
import { RouterView, useRoute} from 'vue-router'
import { ref, watch } from 'vue'
import TopBar from './components/TopBar.vue'
import BackTotop from './components/BackTotop.vue'

const route = useRoute()
const isHome = ref(route.path === '/')

watch(route, (newRoute) => {
  isHome.value = newRoute.path === '/'
})
</script>

<template>
  <TopBar :isHome="isHome" />
  <RouterView />
  <BackTotop />
</template>

<style>
  * {
      margin: 0;
      padding: 0;
    }

    body {
    font-family: font1;
    height: 200vh; /* 或你想要的全局高度 */
    width: 100%;
  }
</style>
