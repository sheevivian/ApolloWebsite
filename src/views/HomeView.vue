<script setup>
/* global bootstrap */
import Homepage from '@/components/Homepage.vue';
import { ref, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue';
import IntroOverlay from '@/components/IntroOverlay.vue';
import { useRouter } from 'vue-router';
import AOS from "aos";
import "aos/dist/aos.css";

const baseFaqsUrl = "https://localhost:7231/api";
const resultNews = ref({});
const resultEvents = ref([]);
const resultExhibis = ref({});
const carousel = ref(null);
const router = useRouter();


// 將 scrollAmount 設為 0，改用計算卡片寬度來決定每次滾動量
const scrollAmount = ref(0);
const showIntro = ref(false);

// API 函數 (保持不變)
async function fetchNews() {
    try {
        const res = await fetch(`${baseFaqsUrl}/News/news5`);
        if (!res.ok) { resultNews.value = []; return; }
        resultNews.value = await res.json();
    } catch (err) { console.error(err); }
}

async function fetchEvents() {
    try {
        const res = await fetch(`${baseFaqsUrl}/Events/eventTop10`);
        if (!res.ok) { resultEvents.value = []; return; }
        resultEvents.value = await res.json();
    } catch (err) { console.error(err); }
}

// 呼叫展覽
const fetchExhibis = async () => {
  try {
    const response = await fetch(`${ baseFaqsUrl }/Tickets/HomePage`);
    if (!response.ok) throw new Error('API 取得失敗');
    const data = await response.json();
    resultExhibis.value = data; // 將資料存入 ref
  } catch (error) {
    console.error(error);
  }
};

// 展覽分組
const pagedExhibis = computed(() => {
    const perPage = 2
    const pages = []
    for (let i = 0; i < resultExhibis.value.length; i += perPage)
    {
      pages.push(resultExhibis.value.slice(i, i + perPage))
    }
    return pages
})


function formatPermanentEventTime(startDateStr) {
    // 保持不變
    if (!startDateStr) return '時間未定';
    const d = new Date(startDateStr);
    const days = ['日','一','二','三','四','五','六'];
    return `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')} (${days[d.getDay()]}) ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
}

function formatPermanentExhibiTime(dateStr) {
    // 保持不變
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const days = ['日','一','二','三','四','五','六'];
    return `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')} (${days[d.getDay()]})`;
}

// 無限循環資料 (保持不變)
const loopEvents = computed(() => {
    return [...resultEvents.value.map((e,i)=>({...e, loopKey:`1-${i}`})),
            ...resultEvents.value.map((e,i)=>({...e, loopKey:`2-${i}`}))];
});


// Helper 函數：計算一個 set 的總寬度 (卡片寬度 + gap)
function getOneSetWidth() {
    if (!carousel.value || resultEvents.value.length === 0) return 0;
    const itemEl = carousel.value.querySelector('.m-permanentList__item');
    // 使用 requestAnimationFrame 等待 DOM 更新
    if (!itemEl) return 0;

    const itemWidth = itemEl.offsetWidth;
    const gapWidth = 20; // 根據 CSS 的 gap
    // 將 scrollAmount 設定為單張卡片滾動量 (卡片寬度 + gap)
    scrollAmount.value = 5*(itemWidth + gapWidth);
    return scrollAmount.value * resultEvents.value.length;
}


// 左右按鈕手動滾動邏輯優化 (單次平滑滾動)
function scrollLeft() {
    if (!carousel.value || resultEvents.value.length === 0) return;
    const oneSetWidth = getOneSetWidth();

    // **修正邏輯**：在滾動前判斷是否需要無行為地瞬間跳轉
    // 如果目前位置小於一個卡片寬度（即已經滾到第一組的開頭處）
    if (carousel.value.scrollLeft <= scrollAmount.value) {
        // 瞬間跳轉到第二組的開頭處，讓下一次滾動看起來像是從末尾開始
        // 注意：這裡只做位置重置，不使用 smooth
        carousel.value.scrollLeft += oneSetWidth;
    }

    // 執行一次平滑滾動
    carousel.value.scrollBy({ left: -scrollAmount.value, behavior: 'smooth' });
}

function scrollRight() {
    if (!carousel.value || resultEvents.value.length === 0) return;
    const oneSetWidth = getOneSetWidth();

    // 執行一次平滑滾動
    carousel.value.scrollBy({ left: scrollAmount.value, behavior: 'smooth' });

    // **修正邏輯**：在滾動後（延遲 300ms），判斷是否需要瞬間跳轉
    // 延遲是為了讓 smooth 滾動完成
    setTimeout(() => {
        // 如果滾動位置已經進入第二組的結尾處（即大於等於一組資料的寬度）
        if (carousel.value.scrollLeft >= oneSetWidth) {
            // 瞬間跳轉回第一組的開頭處
            // 注意：這裡只做位置重置，不使用 smooth
            carousel.value.scrollLeft -= oneSetWidth;
        }
    }, 300); // 延遲時間應大於 CSS 中 `scroll-behavior: smooth` 的時間
}

// 點擊卡片 (保持不變)
function onCardClick(item) {
    router.push({ name: 'event-detail', params: { no: item.no } });
}

function goTo(path) {
  router.push(path);
}

onMounted(() => {
  // 只在 sessionStorage 沒有標記時顯示
  if (!sessionStorage.getItem('introPlayed')) {
    showIntro.value = true;
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
  AOS.init({ duration: 1000, once: false, mirror: true });

    fetchNews();
    fetchEvents();
    fetchExhibis();

  // 確保 DOM 渲染後再計算滾動量
  // 使用 requestAnimationFrame 確保 DOM 渲染完畢，比 setTimeout(500) 更精確
  requestAnimationFrame(() => {
      requestAnimationFrame(getOneSetWidth);
  });
});

onBeforeUnmount(() => {
    // 保持不變
});

  // 展覽更新
  watch(pagedExhibis, async () => {
    await nextTick(); // 確保 DOM 已更新
    const carouselEl = document.getElementById('multiCarousel');
    if (carouselEl) {
      // 重新初始化 Bootstrap Carousel
      const carousel = bootstrap.Carousel.getInstance(carouselEl) || new bootstrap.Carousel(carouselEl, {});
      carousel.to(0); // 跳到第一頁
    }
  });
</script>


<template>
  <!-- 只有 showIntro 為 true 時才渲染 IntroOverlay -->
  <IntroOverlay v-if="showIntro" />
  <div class="homePage">
    <Homepage/>
  </div>

  <!-- 六個按鈕區 -->
  <div class="guide-buttons">
    <button @click="goTo('/guide/about')">
      <i class="fa-solid fa-landmark"></i>
      <span>認識天文館</span>
    </button>
    <button @click="goTo('/guide/time')">
      <i class="fa-solid fa-clock"></i>
      <span>開館時間</span>
    </button>
    <button @click="goTo('/guide/ticket')">
      <i class="fa-solid fa-ticket"></i>
      <span>門票資訊</span>
    </button>
    <button @click="goTo('/guide/map')">
      <i class="fa-solid fa-map"></i>
      <span>館區地圖</span>
    </button>
    <button @click="goTo('/guide/transport')">
      <i class="fa-solid fa-bus"></i>
      <span>來館交通</span>
    </button>
    <button @click="goTo('/guide/rules')">
      <i class="fa-solid fa-book"></i>
      <span>參觀須知</span>
    </button>
  </div>

  <!-- 固定背景圖區 -->
  <section class="about-hero">
    <!-- 浮動新聞卡片 -->
    <div class="news-float" data-aos="fade-right" data-aos-delay="200">
      <h2 class="news-title">最新消息</h2>
      <ul class="news-list">
        <li v-for="news in resultNews" :key="news.no">
          <!-- 使用 RouterLink 導向新聞詳情頁 -->
          <router-link
            :to="`/new/${news.no}`"
            class="news-link"
          >
            <span class="news-date me-4">{{ new Date(news.publishDate).toLocaleDateString() }}</span>
            <span class="news-content">{{ news.title }}</span>
          </router-link>
        </li>
      </ul>
      <!-- 查看更多消息 -->
      <div class="text-end">
        <router-link to="/new" class="btn-more">查看更多消息 →</router-link>
      </div>
    </div>
  </section>

  <section class="events-hero">
    <div class="events-header">
      <h2 class="events-title">活動資訊</h2>
      <router-link to="/show/event" class="btn-more btn-position">查看更多活動 →</router-link>
    </div>

    <div class="carousel-wrapper">
      <button class="carousel-btn left" @click="scrollLeft">‹</button>
      <div class="m-permanentList-carousel" ref="carousel">
        <div class="m-permanentList__item" v-for="item in loopEvents" :key="item.loopKey" @click="onCardClick(item)">
          <div class="m-permanentList__img">
            <img :src="item.image || '/img/eventcover.jpg'" :alt="item.title" loading="lazy"/>
          </div>
          <div v-if="item.isFree" class="free-stamp-logo"></div>
          <div class="m-permanentList__content">
            <h4>{{ item.title }}</h4>
            <div class="floorGuide">
              <i class="fa-solid fa-location-dot" style="color: #ff5449;"></i>
              {{ item.location || "展廳" }}
            </div>
            <div class="m-expoInfo__date">
              <i class="fa-solid fa-clock" style="color: #958e98;"></i>
              <span>{{ formatPermanentEventTime(item.startDate) }}</span>
            </div>
          </div>
        </div>
      </div>

      <button class="carousel-btn right" @click="scrollRight">›</button>
    </div>
  </section>

  <!-- 固定背景圖區 -->
  <section class="user-hero">
    <div class="hero-box">
      <div class="row align-items-center">
        <!-- 左側文字區（由左滑入） -->
        <div class="col-lg-5 col-md-12 text-start" data-aos="fade-right" data-aos-delay="200">
          <p class="fw-bold mb-5" style="font-size: 55px;">加入會員</p>
          <div class="text-end mt-5">
            <router-link to="/login" class="btn-sign">立即註冊</router-link>
          </div>
        </div>

        <!-- 中間分隔線 -->
        <div class="col-lg-1 d-none d-lg-flex justify-content-center">
          <div class="divider"></div>
        </div>

        <!-- 右側會員好處區（由右滑入） -->
        <div class="col-lg-6 col-md-12 text-start" data-aos="fade-left" data-aos-delay="300">
          <ul class="list-unstyled m-0 hero-benefits ">
            <li><i class="fa-regular fa-thumbs-up mb-3"></i>專屬活動搶先報名，享受優先預約的權益</li>
            <li><i class="fa-regular fa-thumbs-up mb-3"></i>論壇收藏與留言功能，隨時保存喜歡的文章</li>
            <li><i class="fa-regular fa-thumbs-up mb-3"></i>生日當月可獲得專屬折扣或驚喜禮品</li>
            <li class="mb-0"><i class="fa-regular fa-thumbs-up mb-3"></i>商城專屬折價券，享受額外優惠</li>
          </ul>
        </div>
      </div>
    </div>
  </section>

  <!-- 展覽資訊 -->
  <section class="exhibitions-hero">
    <div class="exhibitions-header">
      <h2 class="exhibitions-title">展覽介紹</h2>
      <router-link to="/show/exhibition" class="btn-more btn-position">查看更多展覽 →</router-link>
    </div>

    <div id="multiCarousel" class="carousel slide" data-bs-ride="carousel">
      <div class="carousel-inner carousel-box" style="z-index: 1;">
        <!-- 分頁 CarouselItem -->
        <div v-for="(page, pageIndex) in pagedExhibis" :key="pageIndex" :class="['carousel-item', { active: pageIndex === 0 }]">
          <div class="d-flex justify-content-center gap-4 flex-wrap">
            <RouterLink v-for="exhibi in page"
              :key="exhibi.ticketNo"
              :to="`/show/exhibition/${exhibi.ticketNo}`"
              class="d-flex flex-column text-decoration-none text-black"
              style="display: block;">
              <div class="d-flex flex-row bg-white p-3 gap-3 align-items-center" style="width: 890px;">
                <!-- 展覽圖片 -->
                <div style="width:400px; height:400px;">
                  <img :src="exhibi.imageUrl" alt="" style="width:400px; height:400px; object-fit:cover; border-radius: 20px;"/>
                </div>
                <!-- 展覽介紹 -->
                <div>
                  <!-- 分類標籤 -->
                  <div v-if="exhibi.ticCateName" class="rounded-pill fs-6 fw-bold"
                    :class="{
                      'bg-primary text-white': exhibi.ticCateNo === 'TICPER',
                      'bg-warning text-dark': exhibi.ticCateNo === 'TICPLA',
                      'bg-danger text-white': exhibi.ticCateNo === 'TICSPE',
                      'bg-success text-white': exhibi.ticCateNo === 'TICCOA',
                      'bg-dark text-white': exhibi.ticCateNo === 'TICTHE',
                    }"
                    style="width: fit-content; height: 30px; padding: 3px 8px;">
                    {{ exhibi.ticCateName }}
                  </div>
                  <!-- 展覽名稱 -->
                  <div class="text-limit-2 mt-2 ps-1" style="font-size: 24px; font-weight: bold; color: #000000;">
                    {{ exhibi.ticketName }}
                  </div>
                  <!-- 展覽簡介 -->
                  <p class="text-limit-6 ps-1 pe-5" style="color: #948F94;">
                    {{ exhibi.ticketDesc }}
                  </p>
                  <div class="text-limit-2">
                    <!-- 地點 -->
                    <div class="floorGuide">
                      <i class="fa-solid fa-location-dot" style="color: #ff5449;"></i>
                      {{ exhibi.location }}
                    </div>
                    <!-- 時間 -->
                    <template v-if="exhibi.startDate">
                      <div class="m-expoInfo__date">
                        <i class="fa-solid fa-clock" style="color: #958e98;"></i>
                        {{ formatPermanentExhibiTime(exhibi.startDate) }}~{{ formatPermanentExhibiTime(exhibi.endDate) }}
                      </div>
                    </template>
                  </div>
                </div>
              </div>
            </RouterLink>
          </div>
        </div>
      </div>
      <!-- 左右切換按鈕 -->
      <button
        class="carousel-btn left"
        data-bs-target="#multiCarousel" data-bs-slide="prev">
        ‹
      </button>
      <button
        class="carousel-btn right"
        data-bs-target="#multiCarousel"
        data-bs-slide="next">
        ›
      </button>
    </div>
  </section>


</template>

<style scoped>
.homePage {
  position: relative;
  background-color: black;
  width: 100%;
}

.about-hero {
  position: relative;
  width: 100%;
  height: 800px;
  background: url("../../public/img/Astronomical_Museum.jpg") center/cover no-repeat fixed;
}

.user-hero {
  position: relative;
  width: 100%;
  height: 400px;
  background: url("../../../public/img/Museum_inside.jpg") center/cover no-repeat fixed;
  display: flex;
  justify-content: center;
  align-items: center;
}

.hero-box {
  background-color: rgba(255, 255, 255, 0.9);
  width: 1300px;
  height: auto;
  padding: 40px 60px;
  color: #000;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
}

.divider {
  width: 2px;
  height: 100px;
  background-color: #ccc;
}

.hero-benefits li {
  font-size: 1.25rem;
  margin-bottom: 5px;
}

.hero-benefits {
  padding-left: 20px;
}

.btn-sign {
  display: inline-block;
  padding: 10px 20px;
  border: 2px solid #000000ef;
  color: #000000ef;
  font-size: 16px;
  cursor: pointer;
  text-decoration: none;
  transition: all 0.3s ease;
  margin-right: 20px;
}

.btn-sign:hover {
  background-color: #ffb400;
  color: #000;
  border-color: #ffb400;
}

/* 浮動新聞卡片 */
.news-float {
  position: absolute;
  top: 12%;
  left: 5%;
  width: 30%;
  background: rgba(29, 29, 29, 0.55);
  padding: 40px;
  border-radius: 16px;
  box-shadow: 0 8px 20px rgba(0,0,0,0.5);
  backdrop-filter: blur(5px);
  color: #fff;
  z-index: 2;
  border: 1px solid rgba(255,255,255,0.1);
}

/* 平板尺寸 (≤ 1024px) */
@media (max-width: 1580px) {
  .news-float {
    width: 50%;
    padding: 30px;
    top: 10%;
    left: 5%;
  }
}

/* 小螢幕手機尺寸 (≤ 768px) */
@media (max-width: 900px) {
  .news-float {
    position: relative; /* 改為相對定位，避免覆蓋背景圖 */
    width: 90%;
    margin: 20px auto;
    padding: 20px;
    top: 10%;
    left: auto;
  }
}

.news-title {
  font-size: 2.2em;
  font-weight: 300;
  letter-spacing: 3px;
  margin-bottom: 10px;
  padding-bottom: 15px;
  border-bottom: 2px solid #ffb400;
}

.news-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.news-list li {
  margin-bottom: 10px;
  padding: 10px 0;
  border-bottom: 1px dashed rgba(255,255,255,0.2);
  transition: background-color 0.3s;
}

.news-list li:hover {
  background-color: rgba(255,180,0,0.1);
  cursor: pointer;
}

.news-link {
  text-decoration: none;
  color: inherit;
  display: block;
}

.news-date {
  color: #ffb400;
  font-size: 0.85em;
  display: block;
  margin-bottom: 5px;
}

.news-content {
  color: #efefef;
  font-size: 1.1em;
  line-height: 1.5;
  transition: color 0.3s;
}

.news-list li:hover .news-content {
  color: #fff;
}

.btn-more {
  display: inline-block;
  margin-top: 10px;
  padding: 6px 16px;
  border: 2px solid #ffffffef;
  color: #ffffffef;
  font-size: 16px;
  cursor: pointer;
  text-decoration: none;
  transition: all 0.3s ease;
}

.btn-more:hover {
  background-color: #ffb400;
  color: #000;
  border-color: #ffb400;
}

/* 活動輪播 */
.events-hero {
  margin: 40px 50px 60px 50px;
}

.events-title {
  font-size: 2.2em;
  color: #fff;
  font-weight: 300;
  letter-spacing: 3px;
  margin-bottom: 30px;
  padding-bottom: 15px;
  border-bottom: 2px solid #ffb400;
}

.m-permanentList__item {
  flex: 0 0 calc(20% - 16px);
  background: #fff;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  transition: all 0.3s;
  position: relative;
}

.m-permanentList__item:hover {
  box-shadow: 0 6px 20px rgba(0,0,0,0.12);
  transform: translateY(-4px);
  background: #733DB1;
}

.m-permanentList__img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}

.m-permanentList__item:hover .m-permanentList__img img {
  transform: scale(1.05);
}

.m-permanentList__content {
  padding: 20px;
}

.m-permanentList__content h4 {
  margin: 0 0 12px;
  font-size: 18px;
  font-weight: 600;
  color: #333;
  height: 44px;
  line-height: 1.25;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  transition: color 0.3s;
}

.m-permanentList__item:hover .m-permanentList__content h4,
.m-permanentList__item:hover .m-permanentList__content {
  color: #fff;
}

.m-expoInfo__date {
  font-size: 14px;
  color: #958E98;
  margin-top: 8px;
}

.floorGuide i {
  margin-right: 6px;
}

.carousel-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.m-permanentList-carousel {
  display: flex;
  gap: 20px;
  overflow-x: hidden;
  scroll-behavior: smooth;
  flex: 1;
  -ms-overflow-style: none;
  scrollbar-width: none;
  cursor: default;
  user-select: none;
}

.m-permanentList-carousel::-webkit-scrollbar {
  display: none;
}

.carousel-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 10;
  background: rgba(0,0,0,0.5);
  border: none;
  color: #fff;
  font-size: 2rem;
  width: 60px;
  height: 80px;
  cursor: pointer;
}

.carousel-btn.left { left: 0; }
.carousel-btn.right { right: 0; }

.guide-buttons {
  display: flex;
  justify-content: center;
  gap: 50px;
  margin: 40px 40px;
  flex-wrap: wrap;
}

.guide-buttons button {
  background: transparent;
  border: none;
  color: #ffffffd8;
  width: 100px;  /* 正方形 */
  height: 100px; /* 正方形 */
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s;
}

.guide-buttons button i {
  font-size: 2em;
  margin-bottom: 10px;
}

.guide-buttons button span {
  font-size: 1em;
  text-align: center;
}

.guide-buttons button:hover {
  color: #ffa500;
  transform: translateY(-2px);
}

.events-header {
  position: relative;
}

.btn-position{
  position: absolute;
  top: 0;
  right: 10px;
  margin-top: 5px;
}

/* 展覽輪播 */
.exhibitions-hero {
  margin: 40px 50px 60px 50px;
}

.exhibitions-header {
  position: relative;
}

.exhibitions-title {
  font-size: 2.2em;
  color: #fff;
  font-weight: 300;
  letter-spacing: 3px;
  margin-bottom: 30px;
  padding-bottom: 15px;
  border-bottom: 2px solid #ffb400;
}

.exhibis-permanentList_item {
  flex: 0 0 calc(25% - 16px);
}

.text-limit-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;   /* 顯示 2 行 */
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: calc(1.5em * 2); /* 固定高度為 2 行（依字體行高調整） */
  line-height: 1.5em;
}

.text-limit-6 {
  display: -webkit-box;
  -webkit-line-clamp: 6;   /* 顯示 2 行 */
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: calc(1.5em * 6); /* 固定高度為 2 行（依字體行高調整） */
  line-height: 1.5em;
}

</style>
