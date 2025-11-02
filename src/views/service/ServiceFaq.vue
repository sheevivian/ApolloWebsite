<template>
  <div>
    <!-- 固定背景圖區 -->
    <section class="about-hero">
      <div class="overlayAbout">
        <p class="text-center m-0">常見問題</p>
      </div>
    </section>

    <div class="container text-white mt-2 mb-5">
      <BreadCrumb />

      <!-- 載入中 -->
      <div v-if="isLoading" class="text-center py-5">
        <p class="h4">內容載入中...</p>
      </div>

      <!-- 主要內容 -->
      <div v-else>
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

        <!-- 標籤篩選 -->
        <div class="category-tags mt-3">
          <button
            v-for="cat in categories"
            :key="cat.categoryNo"
            class="btnCategory"
            :class="{ active: selectedCategory === cat.categoryNo }"
            @click="filterByCategory(cat.categoryNo)"
          >
            {{ cat.name }}
          </button>
        </div>

        <!-- FAQ Accordion -->
        <div class="accordion mt-4" id="faqAccordion">
          <div
            v-for="(item, index) in faqs.items"
            :key="item.no"
            class="accordion-item"
          >
            <div class="accordion-header d-flex align-items-center" :id="'heading' + index">
              <button
                class="accordion-button collapsed ps-2"
                type="button"
                data-bs-toggle="collapse"
                :data-bs-target="'#collapse' + index"
                aria-expanded="false"
                :aria-controls="'collapse' + index"
              >
                <div class="d-flex justify-content-between align-items-center w-100">
                  <div class="ms-4">
                    <span class="me-3 text-white">Q{{ index + 1 }}.</span>
                    <span class="text-white" style="font-size: 18px;">{{ item.question }}</span>
                  </div>
                  <span
                    class="badge rounded-pill me-3 custom-badge"
                    :class="getCategoryClass(item.categoryNo)"
                  >
                    {{ item.categoryName || '未分類' }}
                  </span>
                </div>
              </button>
            </div>

            <div
              :id="'collapse' + index"
              class="accordion-collapse collapse"
              data-bs-parent="#faqAccordion"
            >
              <div class="accordion-body">
                <span class="pe-2" style="color: #EEDBFF; font-size: 18px;">A:</span>
                <span v-html="item.answer" style="color: #EEDBFF; font-size: 18px;"></span>

                <div class="text-end mt-2 text-white">
                  更新日期：{{ formatDate(item.updateDate) }}
                </div>
              </div>
            </div>
          </div>

          <PaginationPart
            :currentPage="currentPage"
            :totalPages="faqs.totalPages"
            @changePage="changePage"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
/* global $ */
import BreadCrumb from "../../components/BreadCrumb.vue";
import { onMounted, ref } from "vue";
import PaginationPart from "../../components/PaginationPart.vue"

const baseFaqsUrl = "https://localhost:7231/api/Faqs";
const selectedCategory = ref(""); // 當前選中的標籤
const currentPage = ref(1);
const query = ref(""); // 🔍 搜尋關鍵字
const isLoading = ref(false);
let debounceTimer = null;    // 防抖計時器
const pageSizeOptions = [5, 10, 15, 20, 25, 30]; // 下拉選單選項
const pageSize = ref(10); // 預設 10 筆

const faqs = ref({
  page: 1,
  pageSize: 20,
  total: 0,
  totalPages: 0,
  items: []
});

const categories = ref([
  { categoryNo: 1, name: "帳號 / 會員相關" },
  { categoryNo: 2, name: "商品 / 服務資訊" },
  { categoryNo: 3, name: "訂單 / 購買流程" },
  { categoryNo: 4, name: "付款 / 金流相關" },
  { categoryNo: 5, name: "配送 / 物流相關" },
  { categoryNo: 6, name: "退換貨 / 售後服務" },
  { categoryNo: 7, name: "優惠 / 活動" },
  { categoryNo: 8, name: "聯絡 / 其他" }
]);

//標籤篩選
function filterByCategory(categoryNo) {
  if (selectedCategory.value === categoryNo) {
    selectedCategory.value = null; // 再點一次取消篩選
  } else {
    selectedCategory.value = categoryNo;
  }
  clearTimeout(debounceTimer);
  fetchFaqs(1);
}

//防止輸入時每個字都呼叫 API
function onInput() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    fetchFaqs(1); // 防抖後呼叫 API，從第1頁開始
  }, 500); // 500ms 延遲，可調整
}

// 搜尋按鈕 / Enter 呼叫
function search() {
  clearTimeout(debounceTimer);
  fetchFaqs(1); // 搜尋時從第1頁開始
}

//分頁切換
function changePage(page) {
  if (page < 1 || page > faqs.value.totalPages) return;
  fetchFaqs(page);

  // ✨ 加上這段，分頁時自動滑回最上方
  window.scrollTo({
    top: 400,
    behavior: 'smooth' // 平滑滾動
  });
}

// 格式化日期
function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString();
}

// 對應 MVC GetCategoryClass
function getCategoryClass(categoryNo) {
  switch (categoryNo) {
    case 1:
      return "bg-account";
    case 2:
      return "bg-product";
    case 3:
      return "bg-order";
    case 4:
      return "bg-money";
    case 5:
      return "bg-delivery";
    case 6:
      return "bg-service";
    case 7:
      return "bg-event ";
    case 8:
      return "bg-other";
    default:
      return "bg-secondary";
  }
}

// 下拉選單改變
function onPageSizeChange() {
  fetchFaqs(1); // 改變每頁筆數後從第1頁抓
}

//呼叫API
async function fetchFaqs(page) {
  try {
    isLoading.value = true;
    const keywordParam = encodeURIComponent(query.value.trim());
    const categoryParam = selectedCategory.value ? `&categoryNo=${selectedCategory.value}` : "";
    const res = await fetch(`${baseFaqsUrl}?page=${page}&pageSize=${pageSize.value}&keyword=${keywordParam}${categoryParam}`);
    if (!res.ok) {
      alert("API取得失敗");
      faqs.value.items = [];
      return;
    }
    const data = await res.json();
    faqs.value = data;
    currentPage.value = data.page;
  } catch (error) {
    console.error(error);
  }finally{
    isLoading.value = false;
  }
}

onMounted(() => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
  fetchFaqs(currentPage.value);

  $(document).on('show.bs.collapse', '.accordion-collapse', function () {
      $(this).closest('.accordion-item').addClass('show-left-line');
      $(this).siblings('.accordion-header').addClass('active');
  });

  $(document).on('hide.bs.collapse', '.accordion-collapse', function () {
      $(this).closest('.accordion-item').removeClass('show-left-line');
      $(this).siblings('.accordion-header').removeClass('active');
  });
});
</script>

<style>
.bg-account {
    background-color: rgb(163, 66, 24) !important
}

.bg-product {
    background-color: rgb(43, 122, 139) !important
}

.bg-order {
    background-color: rgb(88, 126, 73) !important
}

.bg-money {
    background-color: #bb7a01 !important
}

.bg-delivery {
    background-color: rgb(116, 65, 139) !important
}

.bg-service {
    background-color: rgb(151, 35, 83) !important
}

.bg-event {
    background-color: rgb(65, 72, 139) !important
}

.bg-other {
    background-color: rgb(197, 60, 60) !important
}
</style>

<style scoped>
/* =============== 頁首區（背景圖固定） =============== */
.about-hero {
  position: relative;
  width: 100%;
  height: 450px;
  background-image: url("https://images.pexels.com/photos/25945248/pexels-photo-25945248.jpeg");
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

.custom-badge {
  font-size: 0.8rem;
}

.custom-badge {
    display: inline-block; /* 讓寬度固定生效 */
    width: 120px; /* 固定寬度，可依需求調整 */
    text-align: center; /* 文字置中 */
    padding: 5px 15px; /* 調整上下左右的空間，使 badge 放大 */
    font-size: 12px; /* 保持文字大小不變 */
    height: auto; /* 讓高度自動配合 padding */
    font-weight: lighter; /* 讓文字加粗 */
}

/* Accordion 項目背景透明、無外框與陰影 */
.accordion .accordion-item {
    background-color: transparent; /* 背景透明 */
    border: none; /* 去掉外框線 */
    box-shadow: none; /* 去掉陰影 */
    border-bottom: 1px solid #7D7483; /* 每列下方分隔線 */
}

/* 最後一個 accordion-item */
.accordion .accordion-item:last-of-type {
  border-bottom: none !important;
}

/* Accordion 按鈕透明 */
.accordion .accordion-button {
    background-color: transparent;
    border: none;
    box-shadow: none;
}

/* 展開時按鈕透明 */
.accordion .accordion-button:focus,
.accordion .accordion-button:not(.collapsed) {
    background-color: transparent;
    box-shadow: none;
}

/* Accordion body 背景透明 */
.accordion .accordion-body {
    background-color: transparent;
    padding: 1rem 4rem; /* 可依需求調整 */
}

.accordion-header:hover {
    background-color: #ebd1f731 !important;
}

.accordion-header.active {
    background-color: #ebd1f731 !important;
}

/* accordion 項目展開時，整個 header + body 左側顯示線 */
.accordion-item.show-left-line {
    border-left: 4px solid #FFB84C; /* 線的顏色與寬度可調整 */
}

.form-check:hover{
    background-color: #EAECF4;
}

/* 改箭頭顏色 */
.accordion-button::after {
  filter: brightness(0) invert(1); /* 改成白色箭頭 */
}

.accordion-button:not(.collapsed)::after {
  filter: brightness(0) invert(1); /* 展開時仍維持白色箭頭 */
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
  background-color: #ffa60059
}

.btnCategory.active {
  background-color: #ffa500;
  color: #000;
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
</style>
