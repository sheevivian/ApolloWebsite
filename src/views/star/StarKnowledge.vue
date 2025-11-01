<template>
  <div>
    <!-- 固定背景圖區 -->
    <section class="about-hero">
      <div class="overlayAbout">
        <p class="text-center m-0">宇宙新知</p>
      </div>
    </section>

    <div class="container text-white mt-2 mb-5">
      <BreadCrumb />

      <div class="row align-items-center mb-4">
        <!-- 左側文字區（由左滑入） -->
        <div class="col-lg-7 col-md-12 mb-4" data-aos="fade-right" data-aos-delay="200">
          <!-- 旋轉木馬 -->
           <RouterLink :to="`/star/knowledge/${fristNew.no}`" class="carousel-link">
              <div class="carouselSize position-relative">
              <div id="carouselExampleIndicators" class="carousel slide position-relative h-100" data-bs-ride="carousel">
                <!-- 圖片區 -->
                <div class="carousel-inner h-100">
                  <div
                    v-for="(img, index) in fristNew.images"
                    :key="index"
                    class="carousel-item h-100"
                    :class="{ active: index === 0 }"
                  >
                    <img :src="img" class="d-block w-100 h-100" alt="news image" />
                  </div>
                </div>

                <!-- 左右箭頭 -->
                <button
                  class="carousel-control-prev"
                  type="button"
                  data-bs-target="#carouselExampleIndicators"
                  data-bs-slide="prev"
                >
                  <span class="carousel-control-prev-icon" aria-hidden="true"></span>
                  <span class="visually-hidden">Previous</span>
                </button>
                <button
                  class="carousel-control-next"
                  type="button"
                  data-bs-target="#carouselExampleIndicators"
                  data-bs-slide="next"
                >
                  <span class="carousel-control-next-icon" aria-hidden="true"></span>
                  <span class="visually-hidden">Next</span>
                </button>
              </div>
              <!-- ✅ 固定不動的遮罩層 -->
              <div class="carousel-fixed-overlay">
                <div class="overlay-text">
                  <h3 class="carousel-title">{{ fristNew.title }}</h3>
                  <div class="text-end">
                    <p class="carousel-more">閱讀更多 <i class="fa-solid fa-arrow-right"></i></p>
                  </div>

                </div>
              </div>
            </div>
           </RouterLink>
        </div>

        <!-- 右側圖片區（由右滑入） -->
        <div class="col-lg-5 col-md-12 mb-4" data-aos="fade-left" data-aos-delay="300">
          <div class="news-container">
            <RouterLink
              v-for="item in thirdNews"
              :key="item.id"
              :to="`/star/knowledge/${item.no}`"
              class="news-card-link"
            >
              <div class="news-card">
                <!-- 取第一張圖，如果沒有就放預設圖 -->
                <img :src="item.images?.[0] || 'https://picsum.photos/200/120?random=99'" alt="新聞圖" />

                <div class="news-content">
                  <div>
                    <!-- 類別標籤與日期同列 -->
                    <div class="news-meta">
                      <span :class="['news-category', categoryClass(item.category)]">{{ item.category }}</span>
                      <span class="news-date">{{ formatDate(item.publishDate) }}</span>
                    </div>

                    <div class="news-title">{{ item.title }}</div>
                    <div class="news-text">{{ stripHtml(item.content) }}</div>
                  </div>
                </div>
              </div>
            </RouterLink>
          </div>
        </div>
      </div>

      <!-- 搜尋區 + 每頁顯示數量 -->
      <div class="search-box mb-0 d-flex align-items-center gap-2">
        <!-- 搜尋輸入 -->
        <div class="position-relative flex-grow-1">
          <input
            id="faqSearchInput"
            type="text"
            placeholder=""
            v-model="query"
            @input="onInput"
          />
          <label for="faqSearchInput">請輸入關鍵字</label>
        </div>

        <!-- 每頁顯示數量 -->
        <div class="page-size-select">
          <select id="pageSizeSelect" v-model.number="pageSize" @change="onPageSizeChange">
            <option v-for="size in pageSizeOptions" :key="size" :value="size">
              每頁 {{ size }} 筆
            </option>
          </select>
        </div>

        <!-- 搜尋按鈕 -->
        <button class="btnSearch" @click="search">搜尋</button>
      </div>

      <!-- 篩選標籤 -->
      <div class="category-tags my-3">
        <!-- 全部選項 -->
        <button
          :class="['btnCategory', { active: selectedCategory === 'all' }]"
          @click="changeCategory('all')"
        >
          全部
        </button>
        <button
          v-for="cat in categories"
          :key="cat"
          :class="['btnCategory', { active: selectedCategory === cat }]"
          @click="changeCategory(cat)"
        >
          {{ cat }}
        </button>
      </div>

      <div class="row align-items-center mb-4">
        <!-- 右側圖片區（由右滑入） -->
        <div class="col-lg-12 col-md-12 mb-4 mt-5" data-aos="fade-up" data-aos-delay="300">
          <div class="allnews-container">
            <RouterLink
              v-for="(item, index) in news.items"
              :key="index.no"
              :to="`/star/knowledge/${item.no}`"
              class="allnews-card-link"
            >
              <div class="allnews-card">
                <!-- 取第一張圖，如果沒有就放預設圖 -->
                <img :src="item.images?.[0] || 'https://picsum.photos/200/120?random=99'" alt="新聞圖" />

                <div class="allnews-content">
                  <div>
                    <!-- 類別標籤與日期同列 -->
                    <div class="allnews-meta">
                      <span :class="['allnews-category', categoryClass(item.category)]">{{ item.category }}</span>
                      <span class="allnews-date">{{ formatDate(item.publishDate) }}</span>
                    </div>

                    <div class="allnews-title">{{ item.title }}</div>
                    <div class="allnews-text">{{ stripHtml(item.content) }}</div>
                  </div>
                </div>
              </div>
              <hr>
            </RouterLink>
          </div>
        </div>
      </div>

      <!-- 分頁 -->
      <PaginationPart
        :currentPage="currentPage"
        :totalPages="news.totalPages"
        @changePage="changePage"
      />
    </div>
  </div>
</template>

<script setup>
import BreadCrumb from "../../components/BreadCrumb.vue";
import PaginationPart from "@/components/PaginationPart.vue";
import { ref, onMounted } from "vue";
import AOS from "aos";
import "aos/dist/aos.css";

const baseFaqsUrl = "https://localhost:7231/api/News";
const query = ref("");
const currentPage = ref(1);
const pageSize = ref(10);
const fristNew = ref([]);
const thirdNews = ref([]);
let debounceTimer = null;    // 防抖計時器
const pageSizeOptions = [5, 10, 15, 20]; // 下拉選單選項
// 可選分類
const categories = ["宇宙探索", "觀測公告", "最新天象"];
const selectedCategory = ref("all"); // 預設為全部


const news = ref({
  page: 1,
  pageSize: 10,
  total: 0,
  totalPages: 0,
  items: []
});

// 呼叫 API
async function fetchNews(page) {
  try {
    const keywordParam = encodeURIComponent(query.value.trim());
     //定義所有可選分類
    const allCategories = ["宇宙探索", "觀測公告", "最新天象"];

    //根據使用者選擇組合參數
    const activeCategories =
      selectedCategory.value === "all"
        ? allCategories
        : [selectedCategory.value];

    //取得要排除的編號（最新一筆 + 右側三筆）
    const excludeIds = [
      fristNew.value.no,
      ...(thirdNews.value?.map(n => n.no) || [])
    ].filter(Boolean);

    //組合查詢字串
    const queryString = [
      `page=${page}`,
      `pageSize=${pageSize.value}`,
      `keyword=${keywordParam}`,
      ...activeCategories.map(c => `category=${encodeURIComponent(c)}`),
      ...excludeIds.map(id => `excludeNos=${id}`)
    ].join("&");

    const res = await fetch(`${baseFaqsUrl}?${queryString}`);
    if (!res.ok) throw new Error("API 取得失敗");

    const data = await res.json();
    console.log(data)
    news.value = data;
    currentPage.value = data.page;
  } catch (error) {
    console.error(error);
    news.value.items = [];
  }
}

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return `${d.getFullYear()}/${(d.getMonth()+1).toString().padStart(2,'0')}/${d.getDate().toString().padStart(2,'0')}`;
}

function stripHtml(html) {
  const tmp = document.createElement("DIV");
  tmp.innerHTML = html;
  // 去掉圖片或 script 等標籤，只留下文字
  return tmp.textContent || tmp.innerText || "";
}

function categoryClass(category) {
  switch(category) {
    case "宇宙探索":
      return "category-space";
    case "觀測公告":
      return "category-announcement";
    case "最新天象":
      return "category-astronomy";
    default:
      return "category-default";
  }
}

// 搜尋按鈕 / Enter 呼叫
function search() {
  clearTimeout(debounceTimer);
  fetchNews(1); // 搜尋時從第1頁開始
}

//防止輸入時每個字都呼叫 API
function onInput() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    fetchNews(1); // 防抖後呼叫 API，從第1頁開始
  }, 500); // 500ms 延遲，可調整
}

//分頁切換
function changePage(page) {
  if (page < 1 || page > news.value.totalPages) return;
  fetchNews(page);

  // ✨ 加上這段，分頁時自動滑回最上方
  window.scrollTo({
    top: 400,
    behavior: 'smooth' // 平滑滾動
  });
}

// 切換分類
function changeCategory(cat) {
  selectedCategory.value = cat;
  fetchNews(1); // 點擊標籤後重新抓資料
}

// 下拉選單改變
function onPageSizeChange() {
  fetchNews(1); // 改變每頁筆數後從第1頁抓
}

onMounted(async () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });

  AOS.init({
    duration: 1000,
    once: false,
    mirror: true,
  });

  try {
    // 1️⃣ 先抓最新一筆
    const res1 = await fetch(`${baseFaqsUrl}/Knowledge/Latest`);
    fristNew.value = await res1.json();

    // 2️⃣ 再抓右側三則
    const res2 = await fetch(`${baseFaqsUrl}/Knowledge/news3/${fristNew.value.no}`);
    thirdNews.value = await res2.json();

    // 3️⃣ 最後抓剩下列表
    fetchNews(1);
  } catch (error) {
    console.error(error);
  }
});
</script>

<style scoped>
/* =============== 頁首區（背景圖固定） =============== */
.about-hero {
  position: relative;
  width: 100%;
  height: 450px;
  background-image: url("https://images.pexels.com/photos/1169754/pexels-photo-1169754.jpeg");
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

.carouselSize {
  width: 100%;
  height: 460px; /* ← 你可以自由改這裡 */
  position: relative;
  overflow: hidden;
  border-radius: 20px;        /* ← 加上圓角 */
}

.carouselSize img {
  width: 100%;
  height: 100%;
  object-fit: cover; /* 依比例填滿，不變形 */
  object-position: center; /* 顯示中間 */
  border-radius: 20px;        /* ← 加上圓角 */
}

/* 讓箭頭垂直置中 */
.carousel-control-prev,
.carousel-control-next {
  top: 50%;
  transform: translateY(-50%);
  width: 10%;
  height: 100%;
}

/* 讓下方圓點回來顯示 */
.carousel-indicators {
  bottom: 10px;
  z-index: 2;
}

/* 圓點大小與顏色可調整 */
.carousel-indicators button {
  width: 40px;
}

/* 新聞卡片 */
.news-container {
  display: flex;
  flex-direction: column;
  gap: 20px; /* 區塊間距 */
}

.news-card {
  display: flex;
  align-items: center; /* 垂直置中 */
  gap: 5px; /* 圖片與文字間距 */
}

.news-card img {
  width: 200px;
  height: 140px;
  object-fit: cover;
  flex-shrink: 0;
  border-radius: 15px;
}

.news-content, .allnews-content {
  padding: 0px 15px;
  display: flex;
  flex-direction: column;
  justify-content: center; /* 文字垂直置中 */
  flex: 1; /* 文字區域自動填滿剩餘寬度 */
}

.news-date {
  font-size: 16px;
  color: #ffffff;
}

.news-title {
  font-size: 20px;
  font-weight: bold;
  color: #C695FF;
  margin: 5px 0;
  text-align: justify; /* 兩端對齊 */
}

.news-text {
  font-size: 15px;
  color: #ffffffe1;
  display: -webkit-box;
  -webkit-line-clamp: 2; /* 兩行截斷 */
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  text-align: justify; /* 兩端對齊 */
}

.news-card-link, .allnews-card-link {
  text-decoration: none; /* 移除底線 */
  color: inherit;        /* 文字顏色跟卡片一樣 */
  display: block;
}

.news-card-link:hover .news-card {
  transform: translateY(-5px);
  transition: 0.5s;
}

.news-meta {
  display: flex;
  justify-content: space-between; /* 左邊標籤、右邊日期 */
  align-items: center;
  margin-bottom: 4px;
}

.news-category {
  font-size: 12px;
  padding: 2px 15px;
  border-radius: 15px;
  color: rgb(53, 53, 53);
  font-weight: 600;
  letter-spacing: 1px;
}

/* 三個分類不同顏色 */
.category-space {
  background-color: #aaf08f; /* 宇宙探索紫色 */
}
.category-announcement {
  background-color: #f7817a; /* 觀測公告紅色 */
}
.category-astronomy {
  background-color: #bedeff; /* 最新天象綠色 */
}
.category-default {
  background-color: #888888; /* 預設灰色 */
}


.allnews-container {
  display: flex;
  flex-direction: column;
}

.allnews-card {
  display: flex;
  align-items: center; /* 垂直置中 */
  gap: 10px; /* 圖片與文字間距 */
  margin: 0px 20px;
  padding: 10px 0px;
}

.allnews-card img {
  width: 250px;
  height: 160px;
  object-fit: cover;
  flex-shrink: 0;
  border-radius: 15px;
}

.allnews-date {
  font-size: 18px;
  color: #ffffff;
}

.allnews-title {
  font-size: 24px;
  font-weight: bold;
  color: #C695FF;
  margin: 5px 0;
  text-align: justify; /* 兩端對齊 */
}

.allnews-text {
  font-size: 15px;
  color: #ffffffe1;
  display: -webkit-box;
  -webkit-line-clamp: 3; /* 兩行截斷 */
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  text-align: justify; /* 兩端對齊 */
}

.allnews-card-link:hover .allnews-card {
  transform: translateY(-5px);
  transition: 0.5s;
}

.allnews-meta {
  display: flex;
  justify-content: space-between; /* 左邊標籤、右邊日期 */
  align-items: center;
  margin-bottom: 4px;
}

.allnews-category {
  font-size: 14px;
  padding: 2px 15px;
  border-radius: 115px;
  color: rgb(53, 53, 53);
  font-weight: 600;
  letter-spacing: 1px;
}

/* 固定覆蓋在最上層的遮罩 */
.carousel-fixed-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 40%; /* ⬅️ 增加遮罩高度（可調整 30~50%） */
  background: linear-gradient(to top, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0) 100%);
  color: white;
  z-index: 3;
  display: flex;
  flex-direction: column;
  justify-content: flex-end; /* ⬅️ 讓文字靠下方 */
  padding: 40px 50px; /* ⬅️ 控制文字距離底部與左右邊距 */
  border-radius: 0 0 20px 20px; /* ⬅️ 保持圓角一致 */
}

/* 標題與日期樣式 */
.carousel-title {
  font-size: 30px;
  font-weight: 600;
  margin: 0 0 10px 0;
  text-align: left; /* ⬅️ 靠左 */
  text-shadow: 0 2px 5px rgba(0, 0, 0, 0.6);
}

.carousel-more {
  position: relative;
  font-size: 20px;
  color: #e6c786;
  font-weight: bold;
  display: inline-block;
  cursor: pointer;
  text-decoration: none;
  transition: color 0.3s ease;
}

/* 底線動畫：初始寬度為 0 */
.carousel-more::after {
  content: "";
  position: absolute;
  bottom: 0;
  right: 0; /* 從右往左滑 */
  width: 0;
  height: 2px;
  background-color: #ffb400;
  transition: width 0.3s ease;
}

.carousel-more {
  display: inline-block;
  padding: 6px 16px;           /* 內距 */
  border: 2px solid #ffffffb9;   /* 外框 */
  color: #ffffffd3;               /* 文字顏色 */
  font-weight: bold;
  font-size: 16px;
  cursor: pointer;
  text-decoration: none;        /* 移除底線 */
  transition: all 0.3s ease;    /* 平滑過渡 */
}

/* hover 狀態 */
.carousel-more:hover {
  background-color: #ffb400;    /* 背景變色 */
  color: #000000;               /* 文字顏色變黑 */
  border-color: #ffb400;        /* 邊框顏色變化 */
}

.carousel-link {
  display: block;
  position: relative;
  text-decoration: none;
  color: inherit;
  border-radius: 20px;
  overflow: hidden;
  cursor: pointer;
}

.carousel-link img {
  transition: transform 0.8s ease;
}

.carousel-link:hover img {
  transform: scale(1.08);
}

.search-box {
  display: flex;
  align-items: center;
  gap: 10px;
  position: relative;
  margin-bottom: 20px;
}

.search-box{
  position: relative;
  flex: 1;
}

.search-box input {
  width: 100%;
  border: none;
  border-bottom: 2px solid #ccc;
  background: transparent;
  padding: 8px 0 6px;
  color: #fff;
  font-size: 18px;
  transition: all 0.3s ease;
}

.search-box input:focus {
  border-color: #b294ff;
  outline: none;
}

/* 標籤 */
.search-box label {
  position: absolute;
  left: 0;
  top: 12px;
  color: #aaa;
  font-size: 18px;
  pointer-events: none;
  transition: all 0.3s ease;
}

/* 聚焦或有值時，標籤上移縮小 */
.search-box input:focus + label,
.search-box input:not(:placeholder-shown) + label {
  top: -10px;
  font-size: 14px;
  color: #b294ff;
}

/* 搜尋按鈕 */
.btnSearch {
  width: 120px;
  background-color: #b294ff00;
  border:#b294ff solid 2px;
  color: #fff;
  font-size: 16px;
  padding: 8px;
  border-radius: 8px;
  cursor: pointer;
  transition: 0.3s;
}

.btnSearch:hover {
  background-color: rgba(157, 122, 255, 0.397);
}

.page-size-select{
  position: relative;
}

.page-size-select select {
  background-color: transparent; /* 背景透明 */
  color: #fff; /* 白色文字 */
  border: none;
  border-bottom: 2px solid #b294ff; /* 主題紫色邊框 */
  padding: 9px 16px;
  font-size: 16px;
  cursor: pointer;
  transition: 0.3s ease;
  appearance: none; /* 隱藏預設箭頭 */
  -webkit-appearance: none;
  -moz-appearance: none;
  min-width: 130px; /* 給一個固定寬度 */
}

/* focus 效果 */
.page-size-select select:focus {
  outline: none;
}

/* 自訂箭頭圖示 */
.page-size-select::after {
  content: "▼";
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #b294ff;
  pointer-events: none;
  font-size: 12px;
}

/* 選單選項樣式 */
.page-size-select select option {
  background-color: #2e2e2e; /* 深色背景 */
  color: #fff;
  font-size: 15px;
}

.category-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.btnCategory {
  background-color: #ffa6001c;
  border: 2px solid #ffa500;
  color: #fff;
  padding: 4px 22px;
  border-radius: 20px;
  cursor: pointer;
  transition: 0.3s;
  font-size: 14px;
}

.btnCategory:hover {
  background-color: #ffa60059;
}

.btnCategory.active {
  background-color: #ffa500;
  color: #000;
}
</style>
