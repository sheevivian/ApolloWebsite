<template>
  <nav style="--bs-breadcrumb-divider: '>';" aria-label="breadcrumb">
    <ol class="breadcrumb m-0">
      <li class="breadcrumb-item">
        <RouterLink to="/shop"><i class="fa-solid fa-house me-2"></i>首頁</RouterLink>
      </li>
      <li v-for="(crumb, index) in crumbs" :key="index" class="breadcrumb-item" :class="{ active: index === crumbs.length - 1 }" aria-current="page" >
        <template v-if="index !== crumbs.length - 1">
          <router-link :to="crumb.path">{{ crumb.name }}</router-link>
        </template>
        <template v-else>
          {{ crumb.name }}
        </template>
      </li>
    </ol>
  </nav>
</template>

<script setup>
import { computed } from 'vue';
import { RouterLink, useRoute } from 'vue-router';

const route = useRoute();

// 可選：URL 與顯示名稱對照表
const nameMap = {
  search: '搜尋結果',
  PROCAR: '卡片書籤',
  PROCLO: '服包飾品',
  PROGAM: '益智桌遊',
  PROGLO: '地球儀',
  PROGRO: '生活雜貨',
  PROJOU: '書籍刊物',
  PROKIT: '餐廚用品',
  PROPAS: '交通卡',
  PROSTA: '設計文具',
  PROTEL: '望遠鏡'
};

const crumbs = computed(() => {
  const paths = route.path.split('/').filter(p => p !== 'shop' && p !== ''); // 去掉空字串
  const result = [];
  let fullPath = '';
  paths.forEach(p => {
    fullPath += '/shop/' + p;
    result.push({
      name: nameMap[p] || '商品介紹',
      path: fullPath,
    });
  });
  return result;
});
</script>

<style scoped>
nav{
  margin-bottom: 1.5rem;
}

.breadcrumb-item+.breadcrumb-item::before{
  color: #733DB1 !important;
}

.breadcrumb {
  background-color: transparent;
  padding: 0.5rem 0;
}

.breadcrumb-item a {
  text-decoration: none;
  color: #733DB1;
}

.breadcrumb-item.active {
  color: #958E98;
}
</style>
