<template>
  <div>
    <!-- 固定背景圖區 -->
    <section class="about-hero">
      <div class="overlayAbout">
        <p class="text-center m-0">觀星指南</p>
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

      <!-- 觀星地圖 -->
      <div class="row row-cols-1 row-cols-md-3 row-cols-lg-4 g-4 my-3">
        <div
          v-for="(item, index) in starMap.items"
          :key = "index.no"
          class="col rounded-lg"
          data-aos="fade-up"
          :data-aos-delay="index * 50"
          >

          <div class="card h-100 position-relative cardDetail rounded-4">
            <!-- 固定圖片大小 -->
            <div class="card-img-container">
                <img :src="item.image" class="card-img-top" alt="景點照片">
            </div>

            <!-- flex-column 讓內容上下排列 -->
            <div class="card-body d-flex flex-column">
                <p class="card-title fw-bold text-truncate-1 ">{{item.name}}</p>

                <!-- 限制描述文字只顯示兩行 -->
                <span class="card-text text-truncate-2 mb-2 ">
                    {{ item.desc }}
                </span>

                <!-- 地址固定在最下面 -->
                <span class="card-text text-light fs12px mt-2 text-truncate-1">
                    {{ item.address }}
                </span>

                <button type="button" class="btn btn-color btn-sm rounded-pill mt-2 btn-detail text-light" @click="goDetail(item.no)">
                    詳細內容
                </button>
            </div>
        </div>

        </div>
      </div>

      <!-- 分頁 -->
      <PaginationPart
        :currentPage="currentPage"
        :totalPages="starMap.totalPages"
        @changePage="changePage"
      />
    </div>
  </div>
</template>

<script setup>
import BreadCrumb from "../../components/BreadCrumb.vue";
import PaginationPart from "@/components/PaginationPart.vue";
import { ref, onMounted } from "vue";
import { useRouter } from 'vue-router'
import AOS from 'aos';
import 'aos/dist/aos.css';

const baseFaqsUrl = "https://localhost:7231/api/StarMap";
const query = ref("") //關鍵字
const currentPage = ref(1);
let debounceTimer = null;    // 防抖計時器
const router = useRouter();
const pageSizeOptions = [12, 24, 36, 48]; // 下拉選單選項
const pageSize = ref(12); // 預設 10 筆

const starMap = ref({
  page: 1,
  pageSize: 12,
  total: 0,
  totalPages: 0,
  items: []
});

//呼叫API
async function fetchStarMaps(page) {
  try{
    const keywordParam = encodeURIComponent(query.value.trim());
    const res = await fetch(`${baseFaqsUrl}?page=${page}&pageSize=${pageSize.value}&keyword=${keywordParam}`)
     if (!res.ok) {
      alert("API取得失敗");
      starMap.value.items = [];
      return;
    }
    const data = await res.json();
    starMap.value = data;
    console.log(data)
    currentPage.value = data.page;
  }
  catch (error){
    console.log(error)
  }
}

// 搜尋按鈕 / Enter 呼叫
function search() {
  clearTimeout(debounceTimer);
  fetchStarMaps(1); // 搜尋時從第1頁開始
}

//防止輸入時每個字都呼叫 API
function onInput() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    fetchStarMaps(1); // 防抖後呼叫 API，從第1頁開始
  }, 500); // 500ms 延遲，可調整
}

//分頁切換
function changePage(page) {
  if (page < 1 || page > starMap.value.totalPages) return;
  fetchStarMaps(page);

  // ✨ 加上這段，分頁時自動滑回最上方
  window.scrollTo({
    top: 400,
    behavior: 'smooth' // 平滑滾動
  });
}

//換StarDetail
function goDetail(id) {
  router.push({ name: "StarDetail", params: { id } });
}

// 下拉選單改變
function onPageSizeChange() {
  fetchStarMaps(1); // 改變每頁筆數後從第1頁抓
}

onMounted (()=>{
  window.scrollTo({ top: 0, behavior: 'smooth' });
  AOS.init({
    duration: 1000, // 動畫持續時間
    once: false     // 滾動一次就停留動畫
  });

  fetchStarMaps(currentPage.value);
});
</script>

<style scoped>
/* =============== 頁首區（背景圖固定） =============== */
.about-hero {
  position: relative;
  width: 100%;
  height: 450px;
  background-image: url("https://images.pexels.com/photos/1417651/pexels-photo-1417651.jpeg");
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

/* ===== 觀星地圖卡片 ===== */
.row.row-cols-1.row-cols-md-3.row-cols-lg-4.g-4.my-3 {
    margin-top: 20px;
}

/* 卡片主體 */
.cardDetail {
    border: none;
    border-radius: 1rem;
    background: #2e2e2e; /* 深色卡片 */
    box-shadow: 0 4px 12px rgba(0,0,0,0.6); /* 卡片陰影 */
    transition: transform 0.3s ease, box-shadow 0.3s ease;
    display: flex;
    flex-direction: column;
    height: 100%;
}

/* 滑鼠移入效果 */
.cardDetail:hover {
    transform: translateY(-5px);
    box-shadow: 0 10px 20px rgba(0,0,0,0.7);
}

/* 圖片區 */
.card-img-container {
    width: 100%;
    height: 200px;
    overflow: hidden;
    border-top-left-radius: 1rem;
    border-top-right-radius: 1rem;
    position: relative;
}

.card-img-container img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.3s ease;
}

.cardDetail:hover img {
    transform: scale(1.1);
    filter: brightness(1.1); /* 略亮 */
}

/* 卡片內容 */
.card-body {
    flex: 1;
    padding: 15px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
}

/* 標題 */
.card-title {
    font-size: 20px;
    font-weight: 600;
    color: #ffffff;
    margin-bottom: 6px;
}

/* 描述文字 */
.card-text {
    color: #F9EDFF;
    font-size: 14px;
}

/* 地址 */
.card-text.fs12px {
    color: #c9c3c3;
    margin-top: auto;
}

/* 按鈕 */
.btn-detail {
    background-color: #6a48b92d;
    color: #1e1e1e;
    font-weight: 500;
    font-size: 14px;
    padding: 5px 12px;
    border-radius: 20px;
    border: none;
    transition: 0.3s;
    margin-top: 10px;
    border: #733DB1 solid 1px;
}

.btn-detail:hover {
    background-color: #733DB1;
    color: #fff;
}

/* 限制文字顯示兩行，多的用 ... */
.text-truncate-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2; /* 顯示 2 行 */
    -webkit-box-orient: vertical;
    overflow: hidden;
}

.text-truncate-1{
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.fs12px{
    font-size:12px;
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
