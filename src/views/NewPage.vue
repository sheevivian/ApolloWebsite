<template>
  <div>
    <!-- 固定背景圖區 -->
    <section class="about-hero">
      <div class="overlayAbout">
        <p class="text-center m-0">最新消息</p>
      </div>
    </section>

    <div class="container text-white mt-2 mb-5">
      <BreadCrumb />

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
      <div class="category-tags my-3 mb-5">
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

      <!-- 內容 -->
      <div class="news-list my-4" data-aos="fade-up" data-aos-delay="200">
        <!-- 載入中 -->
        <div v-if="isLoading" class="loading-message text-center py-5 text-secondary">
          <p class="h4">內容載入中...</p>
        </div>

        <!-- 有資料 -->
        <div v-else-if="news.items && news.items.length > 0">
          <RouterLink
            v-for="item in news.items"
            :key="item.no"
            class="news-item d-flex p-3 mb-4"
            :to="`/new/${item.no}`"
            :class="[ getleftlineClass(item.category)]"
          >
            <div class="news-date-tag flex-shrink-0 me-4 text-center">
              <span :class="['category-tag', getCategoryClass(item.category)]">{{ item.category }}</span>
              <p class="news-month m-0">{{ formatDate(item.publishDate, 'MM') }}</p>
              <p class="news-day m-0">{{ formatDate(item.publishDate, 'DD') }}</p>
              <p class="news-year m-0">{{ formatDate(item.publishDate, 'YYYY') }}</p>
            </div>

            <div class="news-content flex-grow-1">
              <h3 class="news-title m-0">{{ item.title }}</h3>
              <div class="news-summary" v-html="stripHtml(item.content)"></div>
            </div>
          </RouterLink>
        </div>

        <!-- 無資料 -->
        <div v-else class="no-data-message text-center py-5">
          <p class="h4">🚨 找不到相關新聞或公告 🚨</p>
          <p>請嘗試更改搜尋關鍵字或選擇其他分類。</p>
        </div>
      </div>

      <hr>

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
import BreadCrumb from "../components/BreadCrumb.vue";
import PaginationPart from "@/components/PaginationPart.vue";
import { onMounted, ref } from "vue";
import AOS from "aos";
import "aos/dist/aos.css";

const baseFaqsUrl = "https://localhost:7231/api/News";
const query = ref("");
const categories = ["最新消息", "館區動態", "展覽公告", "活動資訊", "系統公告", "其他消息"];
const selectedCategory = ref("all"); // 預設為全部
const currentPage = ref(1);
const pageSize = ref(10);
const pageSizeOptions = [5, 10, 15, 20]; // 下拉選單選項

const news = ref({
  page: 1,
  pageSize: 10,
  total: 0,
  totalPages: 0,
  items: []
});

const isLoading = ref(false);  // 新增載入中狀態
let debounceTimer = null;       // 防抖計時器

// 呼叫 API
async function fetchNews(page) {
  try {
    isLoading.value = true; // 開始載入
    const keywordParam = encodeURIComponent(query.value.trim());
    const allCategories = ["最新消息", "館區動態", "展覽公告", "活動資訊", "系統公告", "其他消息"];
    const activeCategories =
      selectedCategory.value === "all" ? allCategories : [selectedCategory.value];

    const queryString = [
      `page=${page}`,
      `pageSize=${pageSize.value}`,
      `keyword=${keywordParam}`,
      ...activeCategories.map(c => `category=${encodeURIComponent(c)}`)
    ].join("&");

    const res = await fetch(`${baseFaqsUrl}?${queryString}`);
    if (!res.ok) throw new Error("API 取得失敗");
    const data = await res.json();
    news.value = data;
    currentPage.value = data.page;
  } catch (error) {
    console.error(error);
    news.value.items = [];
  } finally {
    isLoading.value = false; // 結束載入
  }
}

function formatDate(dateString, format) {
  if (!dateString) return "";
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  switch (format) {
    case 'YYYY': return year;
    case 'MM': return month;
    case 'DD': return day;
    default: return `${year}/${month}/${day}`;
  }
}

function stripHtml(html) {
  const tmp = document.createElement("DIV");
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || "";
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

function getleftlineClass(category) {
  switch (category) {
    case '最新消息': return 'left-latest';
    case '館區動態': return 'left-venue';
    case '展覽公告': return 'left-exhibit';
    case '活動資訊': return 'left-event';
    case '系統公告': return 'left-system';
    default: return 'left-other';
  }
}

function onPageSizeChange() {
  fetchNews(1);
}

function changeCategory(cat) {
  selectedCategory.value = cat;
  fetchNews(1);
}

function search() {
  clearTimeout(debounceTimer);
  fetchNews(1);
}

function onInput() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    fetchNews(1);
  }, 500);
}

function changePage(page) {
  if (page < 1 || page > news.value.totalPages) return;
  fetchNews(page);
  window.scrollTo({ top: 400, behavior: 'smooth' });
}

onMounted(() => {
  AOS.init({
    duration: 1000,
    once: false,
    mirror: true,
  });

  window.scrollTo({ top: 0, behavior: 'smooth' });
  fetchNews(1);
});
</script>

<style scoped>
/*-------------------------頁首區（背景圖固定）-----------------------------*/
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
/*-------------------------頁首區（背景圖固定）(完)-----------------------------*/

/*-------------------------搜尋篩選區-----------------------------*/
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
/*-------------------------搜尋篩選區(完)-----------------------------*/

/*-------------------------新聞列表區-----------------------------*/
.news-item {
  border-radius: 0px 12px 12px 0px;
  transition: all 0.3s ease;
  cursor: pointer;
  border-left: 5px solid #AE97C7; /* 左側強調色 */
  text-decoration: none; /* 移除底線 */
}

.news-item:hover {
  background-color: rgba(255, 255, 255, 0.1); /* 提升亮度 */
  transform: translateY(-3px); /* 輕微上移 */
}

/* 左側日期與標籤區 */
.news-date-tag {
  /* 圓形或方塊的日期背景 */
  width: 90px;
  background-color: #2e2e2e;
  border-radius: 8px;
  position: relative;
  padding-top: 45px; /* 為標籤留空間 */
}

.news-month {
  font-size: 16px;
  color: #ffa500; /* 月份顏色 */
  font-weight: bold;
}

.news-day {
  font-size: 30px;
  color: #fff; /* 日期顏色 */
  font-weight: bold;
  line-height: 1;
}

.news-year {
  font-size: 16px;
  color: #e4dbdb; /* 年份顏色 */
  margin-bottom: 5px !important;
}

/* 類別標籤 */
.category-tag {
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  font-size: 12px;
  padding: 2px 10px;
  border-radius: 0 0 8px 8px;
  color: #000;
  font-weight: bold;
}

/* 類別顏色 */
.tag-latest { background-color: #B4C672;  }
.tag-venue { background-color: #9BD3CA; }
.tag-exhibit { background-color: #dcb6eb; }
.tag-event { background-color: #ff5858; }
.tag-system { background-color: #ffc977; }
.tag-other { background-color: #ccc; }

/* 邊線顏色 */
.left-latest { border-left: 5px solid #B4C672;  }
.left-venue { border-left: 5px solid #9BD3CA; }
.left-exhibit { border-left: 5px solid #dcb6eb; }
.left-event { border-left: 5px solid #ff5858; }
.left-system { border-left: 5px solid #ffc977; }
.left-other { border-left: 5px solid #ccc; }


/* 右側內容區 */
.news-content {
  padding-top: 5px;
  padding-bottom: 5px;
  padding-right: 10px;
  align-self: center;
}

.news-title {
  color: #fff;
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 8px !important;
  line-height: 1.4;
  /* 點擊時顏色變化 */
  transition: color 0.3s;
  letter-spacing: 2px;
}

.news-item:hover .news-title {
  color: #ae6bf1; /* 懸停時標題變色 */
}

.news-summary {
  color: #ffffffd8;
  font-size: 16px;
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 2; /* 兩行截斷 */
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  text-align: justify; /* 兩端對齊 */
}

/* 沒有資料時的提示 */
.no-data-message {
  border: 1px dashed #aaa;
  border-radius: 8px;
  padding: 30px;
  color: #aaa;
}

.no-data-message p {
  margin-bottom: 0;
}
/*-------------------------新聞列表區(完)-----------------------------*/
</style>
