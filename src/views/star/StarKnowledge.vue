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

      <!-- 旋轉木馬 -->
      <div class="carouselSize">
        <div id="carouselExampleIndicators" class="carousel slide position-relative h-100">
          <!-- 底部小圓點 -->
          <div class="carousel-indicators">
            <button type="button" data-bs-target="#carouselExampleIndicators" data-bs-slide-to="0" class="active"
              aria-current="true" aria-label="Slide 1"></button>
            <button type="button" data-bs-target="#carouselExampleIndicators" data-bs-slide-to="1"
              aria-label="Slide 2"></button>
            <button type="button" data-bs-target="#carouselExampleIndicators" data-bs-slide-to="2"
              aria-label="Slide 3"></button>
          </div>

          <!-- 圖片區 -->
          <div class="carousel-inner h-100">
            <div class="carousel-item active h-100">
              <img
                src="https://media.istockphoto.com/id/184103864/zh/%E7%85%A7%E7%89%87/clouds-on-sky.jpg?s=612x612&w=0&k=20&c=hqHHLtASaARsE9y65V5AsfKmBASBbBiKLDlMUy2wdlY="
                class="d-block w-100 h-100" alt="...">
            </div>
            <div class="carousel-item h-100">
              <img src="https://images.pexels.com/photos/1169754/pexels-photo-1169754.jpeg"
                class="d-block w-100 h-100" alt="...">
            </div>
            <div class="carousel-item h-100">
              <img src="https://images.pexels.com/photos/301599/pexels-photo-301599.jpeg"
                class="d-block w-100 h-100" alt="...">
            </div>
          </div>

          <!-- 左右箭頭 -->
          <button class="carousel-control-prev" type="button" data-bs-target="#carouselExampleIndicators" data-bs-slide="prev">
            <span class="carousel-control-prev-icon" aria-hidden="true"></span>
            <span class="visually-hidden">Previous</span>
          </button>
          <button class="carousel-control-next" type="button" data-bs-target="#carouselExampleIndicators" data-bs-slide="next">
            <span class="carousel-control-next-icon" aria-hidden="true"></span>
            <span class="visually-hidden">Next</span>
          </button>
        </div>
      </div>



    </div>
  </div>
</template>

<script setup>
import BreadCrumb from "../../components/BreadCrumb.vue";
import { ref, onMounted } from "vue";

const baseFaqsUrl = "https://localhost:7231/api/News";
const query = ref("");
const currentPage = ref(1);
const pageSize = ref(10);
const fristNew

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
    const categories = ["宇宙探索", "觀測公告", "最新天象"];
    const queryString = categories.map(c => `category=${encodeURIComponent(c)}`).join("&");
    const res = await fetch(`${baseFaqsUrl}?page=${page}&pageSize=${pageSize.value}&keyword=${keywordParam}&${queryString}`);
    if (!res.ok) throw new Error("API 取得失敗");

    const data = await res.json();
    news.value = data;
    currentPage.value = data.page;
  } catch (error) {
    console.error(error);
    news.value.items = [];
  }
}

// 呼叫 API
async function fetchFristNews() {
  try {
    const res = await fetch(`${baseFaqsUrl}/Latest`);
    if (!res.ok) throw new Error("API 取得失敗");

    const data = await res.json();
    news.value = data;
  } catch (error) {
    console.error(error);
    news.value.items = [];
  }
}

onMounted(()=>{
  window.scrollTo({ top: 0, behavior: 'smooth' });

  fetchNews(1)
})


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
  height: 600px; /* ← 你可以自由改這裡 */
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
}

/* 讓下方圓點回來顯示 */
.carousel-indicators {
  bottom: 10px;
  z-index: 2;
}
</style>
