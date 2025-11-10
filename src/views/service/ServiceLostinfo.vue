<template>
  <div>
    <!-- 頁首背景 -->
    <section class="about-hero">
      <div class="overlayAbout">
        <p class="text-center m-0">失物招領</p>
      </div>
    </section>

    <div class="container text-white mt-2 mb-5">
      <BreadCrumb />

      <!-- 搜尋 + 每頁顯示數量 -->
      <div class="search-box mb-0 d-flex align-items-center gap-2">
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

        <div class="page-size-select">
          <select id="pageSizeSelect" v-model.number="pageSize" @change="onPageSizeChange">
            <option v-for="size in pageSizeOptions" :key="size" :value="size">
              每頁 {{ size }} 筆
            </option>
          </select>
        </div>

        <button class="btnSearch" @click="search">搜尋</button>
      </div>

      <!-- 載入中 -->
      <div v-if="isLoading" class="text-center py-5 text-secondary">
        <p class="h4">內容載入中...</p>
      </div>

      <div v-else>
        <!-- 篩選標籤 -->
        <div class="category-tags my-3">
          <!-- 全部選項 -->
          <button
            :class="['btnCategory', { active: selectedStatus === 'all' }]"
            @click="changeCategory('all')"
          >
            全部
          </button>
          <button
            v-for="statu in status"
            :key="statu"
            :class="['btnCategory', { active: selectedStatus === statu }]"
            @click="changeCategory(statu)"
          >
            {{ statu }}
          </button>
        </div>

        <!-- 類別篩選標籤 -->
        <div class="category-tags my-3 mb-5">
          <!-- 全部選項 -->
          <button
            :class="['btnCategory', { active: selectedCategory === 'all' }]"
            @click="changeCategoryFilter('all')"
          >
            全部
          </button>
          <button
            v-for="cat in categories"
            :key="cat"
            :class="['btnCategory', { active: selectedCategory === cat }]"
            @click="changeCategoryFilter(cat)"
          >
            {{ cat }}
          </button>
        </div>

        <!-- 卡片區 -->
        <div
          class="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 g-4 mt-3 justify-content-center"
          data-aos="fade-up"
          data-aos-delay="200"
        >
          <div class="col" v-for="item in lostInfo.items" :key="item.no">
            <div
              class="lost-square-card max-w-300 rounded-3 h-100 mx-auto clickable-card"
              @click="showContact(item)"
              role="button"
              tabindex="0"
            >
              <div class="lost-square-img-wrap position-relative">
                <img
                  :src="item.image || 'https://placehold.co/300x300?text=No+Image'"
                  alt="失物圖片"
                  class="lost-square-img" loading="lazy"
                />
                <span
                  class="status-square-badge position-absolute top-0 start-0 m-2 px-2 py-1"
                  :class="item.status === '已領取' ? 'bg-success' : 'bg-warning text-dark'"
                >
                  {{ item.status }}
                </span>
              </div>

              <div class="p-3">
                <h4 class="text-white text-truncate-1 mb-1 fw-bold">{{ item.name }}</h4>
                <p class="fs16px mb-0">
                  <i class="bi bi-calendar-event me-1"></i>
                  {{ formatDate(item.foundDate) }}
                </p>
              </div>
            </div>
          </div>

          <div v-if="!lostInfo.items || lostInfo.items.length === 0" class="text-center py-5">
            <p class="text-secondary" style="font-size: 22px;">目前沒有符合條件的失物記錄</p>
          </div>
        </div>

        <!-- 物品詳情 Modal -->
        <div v-if="selectedItem" class="modal-mask">
          <div class="modal-wrapper">
            <div class="modal-container">
              <div class="modal-header">
                <h3>{{ selectedItem.name }}</h3>
                <button class="modal-close" @click="closeModal"><i class="fa-solid fa-xmark"></i></button>
              </div>

              <hr>

              <div class="modal-body">
                <img
                  :src="selectedItem.image || 'https://placehold.co/400x300?text=No+Image'"
                  alt="失物圖片"
                  class="modal-img"
                  loading="lazy"
                />
                <div>
                  <p><strong>狀態：</strong>
                  <span :class="selectedItem.status === '已領取' ? 'text-success' : 'text-warning'">
                    {{ selectedItem.status }}
                  </span>
                  </p>
                  <p><strong>拾獲日期：</strong> {{ formatDate(selectedItem.foundDate) }}</p>
                  <p><strong>類別：</strong> {{ selectedItem.category }}</p>
                  <p><strong>描述：</strong> {{ selectedItem.desc || "無詳細描述" }}</p>
                  <hr />
                  <p v-if="selectedItem.ownerName"></p>
                  <p v-else><strong>備註：</strong>請聯繫館方以確認領取資訊。</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 分頁 -->
      <PaginationPart
        :currentPage="currentPage"
        :totalPages="lostInfo.totalPages"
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

const baseFaqsUrl = "https://localhost:7231/api/LostInfoes";
const query = ref("");
const currentPage = ref(1);
const isLoading = ref(false);
const pageSizeOptions = [12, 24, 36, 48];
const pageSize = ref(12);
let debounceTimer = null;

// 可選分類
const status = ["已領取", "待領取"];
const selectedStatus = ref("all");

// 類別（可依實際資料修改）
const categories = ["一般物品", "電子產品", "證件", "金融票證", "其他"];
const selectedCategory = ref("all");

const selectedItem = ref(null);

const lostInfo = ref({
  page: 1,
  pageSize: 10,
  total: 0,
  totalPages: 0,
  items: []
});

// 呼叫 API
async function fetchLostInfoes(page) {
  try {
    isLoading.value = true;
    const keywordParam = encodeURIComponent(query.value.trim());
    const statusParam = selectedStatus.value === 'all' ? '' : encodeURIComponent(selectedStatus.value);
    const categoryParam = selectedCategory.value === 'all' ? '' : encodeURIComponent(selectedCategory.value);

    const res = await fetch(
      `${baseFaqsUrl}?page=${page}&pageSize=${pageSize.value}&keyword=${keywordParam}&status=${statusParam}&category=${categoryParam}`
    );

    if (!res.ok) throw new Error("API 取得失敗");
    const data = await res.json();

    lostInfo.value = data;
    currentPage.value = data.page;
  } catch (error) {
    console.error(error);
    lostInfo.value.items = [];
  }finally{
    isLoading.value = false;
  }
}

function search() {
  clearTimeout(debounceTimer);
  fetchLostInfoes(1);
}

function onInput() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    fetchLostInfoes(1);
  }, 500);
}

function changePage(page) {
  if (page < 1 || page > lostInfo.value.totalPages) return;
  fetchLostInfoes(page);
  window.scrollTo({ top: 400, behavior: "smooth" });
}

function onPageSizeChange() {
  fetchLostInfoes(1);
}

function showContact(item) {
  selectedItem.value = item; // 顯示彈窗
  document.documentElement.style.overflow = 'hidden'; // 鎖住 <html>
  document.body.style.overflow = 'hidden';            // 鎖住 <body>
}

function closeModal() {
  selectedItem.value = null;
  document.documentElement.style.overflow = ''; // 恢復 <html>
  document.body.style.overflow = '';            // 恢復 <body>
}

// 切換分類
function changeCategory(statu) {
  selectedStatus.value = statu;
  fetchLostInfoes(1); // 點擊標籤後重新抓資料
}

function changeCategoryFilter(cat) {
  if (selectedCategory.value === cat) return;
  selectedCategory.value = cat;
  fetchLostInfoes(1);
}

function formatDate(dateStr) {
  if (!dateStr) return "未知";
  return new Date(dateStr).toLocaleDateString("zh-TW");
}

onMounted(() => {
  window.scrollTo({ top: 0, behavior: "smooth" });
  AOS.init({ duration: 1000, once: false });
  fetchLostInfoes(currentPage.value);
});
</script>

<style scoped>
/* =============== 頁首區 =============== */
.about-hero {
  position: relative;
  width: 100%;
  height: 450px;
  background-image: url("https://images.squarespace-cdn.com/content/v1/6494678b67b42e6fd1a6de8b/1690214426549-JWNLRQ5IQHJNQRVIWU4I/UK21-195+Milky+Way%2C+Kynance+Cove%2C+Cornwall.jpg?format=1500w");
  background-repeat: no-repeat;
  background-position: center bottom;
  background-size: cover;
  background-attachment: fixed;
}

.overlayAbout {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(107, 107, 107, 0.082);
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  font-size: 60px;
  font-weight: 500;
  letter-spacing: 20px;
}

/* =============== 搜尋區 =============== */
.search-box {
  display: flex;
  align-items: center;
  gap: 10px;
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

.search-box label {
  position: absolute;
  left: 0;
  top: 12px;
  color: #aaa;
  font-size: 18px;
  pointer-events: none;
  transition: all 0.3s ease;
}

.search-box input:focus + label,
.search-box input:not(:placeholder-shown) + label {
  top: -10px;
  font-size: 14px;
  color: #b294ff;
}

.btnSearch {
  width: 120px;
  background-color: transparent;
  border: #b294ff solid 2px;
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
/* =============== 下拉選單 =============== */
.page-size-select {
  position: relative;
}

.page-size-select select {
  background-color: transparent;
  color: #fff;
  border: none;
  border-bottom: 2px solid #b294ff;
  padding: 9px 16px;
  font-size: 16px;
  cursor: pointer;
  appearance: none;
  min-width: 130px;
}

.page-size-select::after {
  content: "▼";
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #b294ff;
  font-size: 12px;
}

.page-size-select select option {
  background-color: #2e2e2e;
  color: #fff;
  font-size: 15px;
}

/* =============== 卡片樣式 =============== */
.lost-square-img-wrap {
  width: 100%;
  padding-top: 100%;
  position: relative;
  overflow: hidden;
}

.lost-square-img {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 8px;
}

.status-square-badge {
  font-size: 14px;
  z-index: 10;
  border-radius: 8px;
}

.bg-success {
  background-color: #66bb6a !important;
}

.bg-warning {
  background-color: #ffb74d !important;
}

.text-truncate-1 {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.fs16px {
  font-size: 16px;
  color: #bdbbb8;
  text-align: end;
  font-weight: 600;
}

.max-w-300 {
  max-width: 300px;
}

.clickable-card {
  cursor: pointer;
}

.clickable-card:hover {
  transform: translateY(-2px);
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
  width: 110px;
}

.btnCategory:hover {
  background-color: #ffa60059
}

.btnCategory.active {
  background-color: #ffa500;
  color: #000;
}

/* =============== Modal =============== */
.modal-mask {
  position: fixed;
  z-index: 9999;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.65);
  display: flex;
  align-items: center;
  justify-content: center;
  animation: fadeIn 0.3s ease;
}

.modal-wrapper {
  width: 100%;
  max-width: 600px;
  padding: 15px;
}

.modal-container {
  background: #1e1e1e;
  color: white;
  border-radius: 12px;
  padding: 25px;
  position: relative;
  animation: slideIn 0.35s ease;
  box-shadow: 0 0 20px rgba(0, 0, 0, 0.5);
}

.modal-header h3 {
  margin: 0;
  font-size: 32px;
  color: #b168f5;
  font-weight: bolder;
}

.modal-body {
  font-size: 18px;
  line-height: 1.5;
}

.modal-body p {
  margin-bottom: 8px;
}

.modal-img {
  width: 90%;
  aspect-ratio: 1 / 1;       /* 固定為正方形 */
  display: block;
  margin: 0 auto 15px auto;  /* 水平置中 */
  object-fit: cover;         /* 保持比例，裁切四周 */
  object-position: center;   /* 圖片中心顯示 */
  border-radius: 8px;
}

.modal-footer {
  text-align: right;
  margin-top: 15px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: relative;
}

.modal-close {
  position: absolute;
  right: 10px;
  background: transparent;
  border: none;
  color: #b168f5;
  font-size: 28px;
  font-weight: bold;
  cursor: pointer;
  transition: color 0.2s ease;
}

.modal-close:hover {
  color: #FFFFFF;
}

.text-success{
  color: #5cff64 !important;
}

/* 動畫 */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes slideIn {
  from { transform: translateY(-20px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

</style>
