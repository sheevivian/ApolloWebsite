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

      <!-- 卡片區 -->
      <!-- 表格區 -->
<table class="table table-dark table-hover mt-3 text-white">
  <thead>
    <tr>
      <th scope="col">圖片</th>
      <th scope="col">物品名稱</th>
      <th scope="col">描述</th>
      <th scope="col">撿到日期</th>
      <th scope="col">狀態</th>
      <th scope="col">聯絡資訊</th>
    </tr>
  </thead>
  <tbody>
    <tr v-for="item in lostInfo.items" :key="item.no" data-aos="fade-up">
      <td>
        <img
          :src="item.image || 'https://placehold.co/100x80?text=No+Image'"
          alt="失物圖片"
          style="width:100px; height:80px; object-fit:cover; border-radius:8px;"
        />
      </td>
      <td>{{ item.name }}</td>
      <td>{{ item.desc }}</td>
      <td>{{ formatDate(item.foundDate) }}</td>
      <td>
        <span
          class="px-2 py-1 rounded"
          :class="item.status === '已領取' ? 'bg-success' : 'bg-warning text-dark'"
        >
          {{ item.status }}
        </span>
      </td>
      <td>
        <button class="btn btn-sm btn-outline-light" @click="showContact(item)">
          聯絡
        </button>
      </td>
    </tr>
  </tbody>
</table>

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
const pageSizeOptions = [10, 15, 20, 25];
const pageSize = ref(10);
let debounceTimer = null;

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
    const keywordParam = encodeURIComponent(query.value.trim());
    const res = await fetch(`${baseFaqsUrl}?page=${page}&pageSize=${pageSize.value}&keyword=${keywordParam}`);
    if (!res.ok) throw new Error("API 取得失敗");

    const data = await res.json();
    lostInfo.value = data;
    currentPage.value = data.page;
  } catch (error) {
    console.error(error);
    lostInfo.value.items = [];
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
  alert(`領取人姓名：${item.ownerName}\n領取人電話：${item.ownerPhone || "無資料"}`);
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

/* 選單選項樣式 */
.page-size-select select option {
  background-color: #2e2e2e; /* 深色背景 */
  color: #fff;
  font-size: 15px;
}

/* =============== 卡片樣式 =============== */
.lost-card {
  background: #2e2e2e;
  border: none;
  border-radius: 1rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.6);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}
.lost-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.7);
}
.card-img-container {
  position: relative;
  height: 200px;
  overflow: hidden;
  border-top-left-radius: 1rem;
  border-top-right-radius: 1rem;
}
.card-img-container img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}
.lost-card:hover img {
  transform: scale(1.1);
  filter: brightness(1.1);
}

/* 狀態標籤 */
.status-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  padding: 4px 10px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: bold;
  color: #fff;
}
.status-pending {
  background-color: #ffb74d;
}
.status-done {
  background-color: #66bb6a;
}

.card-body {
  padding: 15px;
}
.card-title {
  font-size: 20px;
  color: #fff;
}
.card-text {
  color: #ddd;
  font-size: 14px;
}
.fs12px {
  font-size: 12px;
  color: #aaa;
}
.btn-detail {
  background-color: #6a48b92d;
  color: #fff;
  font-weight: 500;
  font-size: 14px;
  padding: 6px 12px;
  border-radius: 20px;
  border: #733db1 solid 1px;
  transition: 0.3s;
}
.btn-detail:hover {
  background-color: #733db1;
}
.text-truncate-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.text-truncate-1 {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
