<template>
  <div>
    <!-- 固定背景圖區 -->
    <section class="about-hero">
      <div class="overlayAbout">
        <p class="text-center m-0">最新消息</p>
      </div>
    </section>

    <div class="container text-white mt-2 mb-5">
      <BreadCrumb :lastTitle="result.category"/>

      <div class="news-detail-container mt-3" v-if="result && result.no">
        <header class="detail-header pb-3 mb-4">
          <h1 class="detail-title mb-3">{{ result.title }}</h1>
          <div class="detail-meta d-flex justify-content-between align-items-center">
            <span :class="['category-tag', getCategoryClass(result.category)]">{{ result.category }}</span>
            <p class="publish-date m-0">
              發布日期：{{ formatDate(result.publishDate) }}
            </p>
          </div>
        </header>

        <div class="row align-items-top justify-content-between mb-4 mx-4">
        <!-- 左側文字區（由左滑入） -->
          <div
            :class="[
              shouldShowImages && result.images && result.images.length > 0
                ? 'col-lg-8'
                : 'col-lg-12',
              'col-md-12',
              'd-flex',
              'flex-column',
              'justify-content-between'
            ]"
            data-aos="fade-right"
            data-aos-delay="200"
          >
            <div class="detail-content" v-html="result.content"></div>
          </div>

          <!-- 右側圖片區（由右滑入） -->
          <div class="col-lg-4 col-md-12" data-aos="fade-left" data-aos-delay="300">
            <div class="detail-images" v-if="shouldShowImages && result.images && result.images.length > 0">
            <img
              v-for="(img, index) in result.images"
              :key="index"
              :src="img"
              :alt="result.title"
              class="news-image img-fluid rounded-3 shadow-lg"
            />
            </div>
          </div>
        </div>

        <hr>

        <div class="d-flex justify-content-between align-items-center">
          <!-- 上一則 -->
          <div v-if="preNext.prev" class="nav-prev">
            <button class="btn-nav btn-nav-pre" @click="goToNews(preNext.prev.no)">
              <p class="title-pre"><i class="fas fa-arrow-left me-2"></i> 上一則</p>
              <p>{{ shortenTitle(preNext.prev.title) }}</p>
            </button>
          </div>

          <div v-else></div>

          <!-- 下一則 -->
          <div v-if="preNext.next" class="nav-next text-end">
            <button class="btn-nav btn-nav-next" @click="goToNews(preNext.next.no)">
              <p class="title-next">下一則<i class="fas fa-arrow-right ms-2"></i></p>
              <p>{{ shortenTitle(preNext.next.title) }}</p>
            </button>
          </div>

          <div v-else></div>
        </div>

        <div class="text-center">
          <button class="btn-back-list" @click="goBack">
            <i class="fas fa-arrow-left me-2"></i> 回到 最新消息
          </button>
        </div>
      </div>

      <div v-else-if="!result.no && id" class="text-center py-5">
        <p class="h4 text-danger">⚠️ 找不到該筆新聞資料 (ID: {{ id }})</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import BreadCrumb from "../components/BreadCrumb.vue";
import { onMounted, ref, computed, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import AOS from "aos";
import "aos/dist/aos.css";

const baseFaqsUrl = "https://localhost:7231/api/News"
const result = ref({})
const preNext = ref({})
const route = useRoute()
const router = useRouter()
const id = route.params.id;
const shouldShowImages = computed(() => {
  return ['展覽公告', '活動資訊'].includes(result.value.category);
});
const goBack = () => {
  router.push('/new')
}


//呼叫單個NewAPI
async function fetchNewById(id) {
  try {
    const res = await fetch(`${baseFaqsUrl}/${id}`);
    if (!res.ok) {
      alert("API取得失敗");
      result.value = [];
      return;
    }
    const data = await res.json();
    result.value = data;
  } catch (error) {
    console.error(error);
  }
}

//呼叫前後NewsAPI
async function fetchNewsAdjacent(id) {
  try {
    const res = await fetch(`${baseFaqsUrl}/adjacent/${id}`);
    if (!res.ok) {
      alert("API取得失敗");
      preNext.value = [];
      return;
    }
    const data = await res.json();
    console.log(data)
    preNext.value = data;
  } catch (error) {
    console.error(error);
  }
}

function formatDate(dateString) {
  const d = new Date(dateString);
  return `${d.getFullYear()}/${(d.getMonth()+1).toString().padStart(2,'0')}/${d.getDate().toString().padStart(2,'0')}`;
}

function shortenTitle(title, maxLength = 15) {
  if (!title) return "";
  return title.length > maxLength ? title.slice(0, maxLength) + "..." : title;
}

function getCategoryClass(category) {
  switch (category) {
    case '最新消息': return 'tag-latest';
    case '館區動態': return 'tag-venue';
    case '展覽公告': return 'tag-exhibit';
    case '活動資訊': return 'tag-event';
    case '系統公告': return 'tag-system';
    default: return 'tag-other';
  }
}

// 切換新聞
function goToNews(no) {
  router.push(`/new/${no}`);
}

onMounted(async ()=>{
  window.scrollTo({ top: 0, behavior: 'smooth' });
  
  AOS.init({
    duration: 1000,
    once: false,
    mirror: true,
  });

  await fetchNewById(id)
  await fetchNewsAdjacent(id)
})

watch(
  () => route.params.id,
  async (newId, oldId) => {
    if (newId !== oldId) {
      await fetchNewById(newId)
      await fetchNewsAdjacent(newId)
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
);

</script>

<style scoped>
/* =============== 頁首區（背景圖固定） =============== */
.about-hero {
  position: relative;
  width: 100%;
  height: 450px;
  background-image: url("https://images.pexels.com/photos/1421898/pexels-photo-1421898.jpeg");
  background-repeat: no-repeat;
  background-position: center bottom; /* 水平置中，底部對齊 */
  background-size: cover;             /* 填滿容器 */
  background-attachment: fixed;       /* 背景固定 */
}

/* 遮罩與文字 */
.overlayAbout {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(107, 107, 107, 0.082); /* 半透明遮罩 */
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  font-size: 60px;
  font-weight: 500;
  text-align: center;
  letter-spacing: 20px;
}

/* =============== 新聞詳情頁面樣式 =============== */

/* 標題與資訊 */
.detail-header {
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
}

.detail-title {
  color: #fff;
  font-size: 36px;
  font-weight: 700;
  line-height: 1.5;
  letter-spacing: 2px;
}

/* 發布日期 */
.publish-date {
  color: #e2e0e0;
  font-size: 16px;
}

/* 類別標籤 (與列表頁保持一致，但稍微大一點) */
.category-tag {
  font-size: 14px;
  padding: 4px 15px;
  border-radius: 15px;
  color: #000; /* 文字預設黑色 */
  font-weight: bold;
}

/* 類別顏色定義 (與列表頁保持一致) */
.tag-latest { background-color: #B4C672;  }
.tag-venue { background-color: #9BD3CA; }
.tag-exhibit { background-color: #dcb6eb; }
.tag-event { background-color: #ff5858; }
.tag-system { background-color: #ffc977; }
.tag-other { background-color: #ccc; }


/* 內容區 */
.detail-content {
  color: #eee;
  font-size: 18px;
  line-height: 2;
}

/* 處理 API 傳來的 HTML 標籤樣式 (需加深色背景適配) */
.detail-content :deep(p) {
  margin-bottom: 0;
}

.detail-content :deep(ul),
.detail-content :deep(ol) {
  margin-left: 20px;
  margin-bottom: 1.5rem;
  padding-left: 40px;
}

.detail-content :deep(li) {
  margin-bottom: 0.5rem;
}

.detail-content :deep(strong) {
  color: #ffa500; /* 強調文字 */
}

/* 圖片樣式 */
.detail-images {
  text-align: center; /* 圖片置中 */
}
.news-image {
  max-width: 100%;
}

/* 返回按鈕 */
.btn-back-list {
  display: inline-block;
  margin-top: 30px;
  padding: 10px 30px;
  color: #fff;
  background: transparent; /* 背景透明 */
  border: 2px solid #ffa500; /* 淡紫色邊框 */
  border-radius: 25px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-back-list:hover {
  background-color: #ffa500; /* hover 時變主色 */
  color: #1a1a1a; /* 反轉字色 */
  transform: translateY(-2px);
}

.btn-nav {
  background: transparent;
  border: none;
  color: #e3a2f7b9;
  font-size: 16px;
  cursor: pointer;
  transition: color 0.3s;
  font-weight: 600;
}

.btn-nav-pre {
  text-align: start;
}

.btn-nav-next {
  text-align: end;
}

.btn-nav:hover {
  color: #ffffffe1;
}

.nav-prev, .nav-next {
  flex: 1;
  max-width: 45%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.title-pre{
  margin-bottom: 10px;
  font-size: 18px;
}

.title-next{
  margin-bottom: 10px;
  font-size: 18px;
}
</style>
