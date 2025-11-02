<template>
  <nav style="--bs-breadcrumb-divider: '>';" aria-label="breadcrumb">
    <ol class="breadcrumb m-0">
      <li class="breadcrumb-item">
        <a href="http://localhost:5173/"><i class="fa-solid fa-house me-2"></i>首頁</a>
      </li>
      <li v-for="(crumb, index) in crumbs" :key="index" class="breadcrumb-item"
        :class="{ active: index === crumbs.length - 1 }" aria-current="page">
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
import { useRoute } from 'vue-router';

const route = useRoute();

//YY活動詳情最後一項欲顯示活動標題而非編號
const props = defineProps({
  finalName: {
    type: String,
    default: null,
  }
});

// 可選：URL 與顯示名稱對照表
const nameMap = {
  guide: '參觀指南',
  about: '認識天文館',
  time: '開館時間',
  ticket: '門票資訊',
  transport: '來館交通',
  rules: '參觀須知',

  show: '展覽活動',
  exhibition: '展覽資訊',
  event: '活動總覽',
  'event-filter': '活動篩選結果',
  registration: '活動報名',
  'event-past':'過往活動回顧',
  //YY

  star: '星空探索',
  knowledge: '宇宙新知',
  forecast: '天象預報',
  staronline: '線上觀星',
  starmap: '觀星指南',

  forum: '星際論壇',
  shop: '線上商城',

  service: '服務中心',
  faq: '常見問題',
  lost: '失物招領',
  contact: '聯絡我們',

  aboutus: '關於我們',
};

const crumbs = computed(() => {
  const paths = route.path.split('/').filter(p => p); // 去掉空字串
  const result = [];
  let fullPath = '';
  paths.forEach(p => {
    fullPath += '/' + p;
    result.push({
      name: nameMap[p] || p.charAt(0).toUpperCase() + p.slice(1),
      path: fullPath,
    });
  });
  // YY如果有傳入 finalName，則替換最後一個 crumb 的名稱
  if (props.finalName && result.length > 0) {
    result[result.length - 1].name = props.finalName;
  }
  return result;
});
</script>

<style scoped>
nav {
  margin-bottom: 1.5rem;
}

.breadcrumb-item+.breadcrumb-item::before {
  color: #d6dadf !important;
}

.breadcrumb {
  background-color: transparent;
  padding: 0.5rem 0;
}

.breadcrumb-item a {
  text-decoration: none;
  color: #d6dadf;
}

.breadcrumb-item.active {
  color: #ae7ae6;
}
</style>
