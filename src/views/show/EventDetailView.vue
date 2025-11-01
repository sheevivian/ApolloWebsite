<template>
  <div>
    <section class="about-hero">
      <div class="overlayAbout">
        <p class="text-center m-0">活動詳情</p>
      </div>
    </section>

    <div class="container text-white mt-2 mb-5">
      <BreadCrumb class="mb-4" :final-name="finalEventTitle" />

      <div v-if="loading" class="text-center py-5">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <p>活動資料載入中...</p>
      </div>
      <div v-else-if="error" class="alert alert-danger text-center py-5">
        <h4>載入錯誤</h4>
        <p>{{ error }}</p>
      </div>

      <div v-if="eventDetail" class="m-shareMedia">
        <span class="m-shareMedia__title">Share on</span>
        <div class="m-shareMedia__list">
          <a href="javascript:void(0);" @click="share('facebook')" class="m-shareMedia__item">
            <span class="-none">facebook</span>
            <i class="fi fi-brands-facebook"></i> </a>

          <a href="javascript:void(0);" @click="share('line')" class="m-shareMedia__item">
            <span class="-none">line</span>
            <i class="fi fi-brands-line"></i> </a>

          <a href="javascript:void(0);" @click="share('twitter')" class="m-shareMedia__item">
            <span class="-none">twitter</span>
            <i class="fi fi-brands-twitter"></i> </a>
        </div>
      </div>

      <div v-else-if="eventDetail" class="row align-items-start event-detail-layout">

        <div v-else-if="eventDetail" class="row align-items-start event-detail-layout">

          <div class="col-lg-6 col-md-12 mb-4" data-aos="fade-right" data-aos-delay="200">
            <h1 class="event-main-title mb-4">{{ eventDetail.title }}</h1>
          </div>

          <div class="col-lg-6 col-md-12" data-aos="fade-left" data-aos-delay="300">
          </div>
        </div>

        <div v-else-if="eventDetail === null && !loading && !error" class="text-center py-5">
          <p>找不到該活動的資料。</p>
        </div>

      </div>
    </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from "vue";
import { useRoute } from "vue-router";
import BreadCrumb from "../../components/BreadCrumb.vue";
import AOS from "aos";
import "aos/dist/aos.css";

const props = defineProps({
  no: {
    type: [String, Number],
    required: true,
  },
});

const API = "https://localhost:7231/api";
const route = useRoute();
const loading = ref(false);
const error = ref(null);
const eventDetail = ref(null);
const finalEventTitle = ref('');

async function getJSON(path, { signal } = {}) {
  const res = await fetch(`${API}${path}`, { method: "GET", headers: { Accept: "application/json" }, signal });
  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try { const problem = await res.json(); msg = problem?.detail || problem?.title || msg; } catch {/* ignore */ }
    throw new Error(msg);
  }
  return res.json();
}

watch(eventDetail, (newDetail) => {
  if (newDetail && newDetail.title) {
    finalEventTitle.value = newDetail.title;
    document.title = `${newDetail.title} - 活動詳情`;
  }
}, { immediate: true });

async function loadEventDetail() {
  loading.value = true;
  error.value = null;
  const eventNo = props.no;

  if (!eventNo) {
    error.value = "未指定活動編號。";
    loading.value = false;
    return;
  }

  try {
    const result = await getJSON(`/Events/${eventNo}`);
    const eventData = result?.event;

    if (!eventData) {
      throw new Error("API 回應結構錯誤或活動資料不存在。");
    }

    const mappedData = {
      no: eventData.no || eventNo,
      title: eventData.title || eventData.Title || "活動標題載入失敗",
      startDate: eventData.startDate || eventData.StartDate,
      endDate: eventData.endDate || eventData.EndDate,
      location: eventData.location || eventData.Location || "地點未定",
      image: eventData.image || eventData.Image,
      fee: eventData.fee ?? eventData.Fee ?? 0,
      description: eventData.desc || eventData.Desc || "詳細內容待補...",
      capacity: eventData.maxParticipants ?? eventData.MaxParticipants ?? '無限制',
    };
    eventDetail.value = mappedData;
  } catch (e) {
    console.error(`[EventDetailView] 載入活動 ${eventNo} 失敗:`, e);
    error.value = e?.message || `載入活動詳情失敗 (no: ${eventNo})`;
    eventDetail.value = null;
  } finally {
    loading.value = false;
  }
}

function share(platform) {
  const url = encodeURIComponent(window.location.href);
  let shareUrl = '';

  switch (platform) {
    case 'facebook':
      // Facebook 官方分享 URL
      shareUrl = `http://www.facebook.com/sharer/sharer.php?u=${url}`;
      break;
    case 'line':
      // Line 官方分享 URL (可選：加上 utm 參數追蹤來源)
      shareUrl = `https://social-plugins.line.me/lineit/share?url=${url}`;
      break;
    case 'twitter': {
      // Twitter 官方分享 URL (可選：加上活動標題作為推文內容)
      const text = encodeURIComponent(eventDetail.value?.title || '精彩活動不容錯過！');
      shareUrl = `https://twitter.com/intent/tweet?url=${url}&text=${text}`;
      break;
    }
    default:
      return;
  }

  // 開啟新視窗，設定視窗大小以獲得較好的分享體驗
  window.open(shareUrl, '_blank', 'width=600,height=400,resizable=yes');
}

onMounted(() => {
  loadEventDetail();
  AOS.init({
    duration: 1000,
    once: false,
    mirror: true,
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
});

function getDayOfWeek(dayIndex) {
  const days = ['日', '一', '二', '三', '四', '五', '六'];
  return `(${days[dayIndex]})`;
}

function formatEventTime(dateString) {
  if (!dateString) return '時間未定';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) { console.warn(`[formatEventTime] 無效的日期字串: ${dateString}`); return dateString; }
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const datePart = `${y}.${m}.${d}`;
  const dayOfWeekPart = getDayOfWeek(date.getDay());
  const h = String(date.getHours()).padStart(2, "0");
  const min = String(date.getMinutes()).padStart(2, "0");
  const timePart = `${h}:${min}`;
  return `${datePart} ${dayOfWeekPart} ${timePart}`;
}

const formattedStartDate = computed(() =>
  eventDetail.value?.startDate ? formatEventTime(eventDetail.value.startDate) : '...'
);
const formattedEndDate = computed(() =>
  eventDetail.value?.endDate ? formatEventTime(eventDetail.value.endDate) : '...'
);

const formattedFee = computed(() => {
  const feeValue = eventDetail.value?.fee;

  if (feeValue === 0 || feeValue === '0' || feeValue === '未設定費用') {
    return '免費';
  }
  if (!feeValue) {
    return '依報名方案而定 (請參考報名頁面)';
  }

  return `${feeValue}`;
});


// 新增：處理人數限制顯示邏輯
const formattedCapacity = computed(() => {
  const capacityValue = eventDetail.value?.capacity;

  if (!capacityValue || capacityValue === '無限制') {
    return {
      text: '無限制'
    };
  }

  return `${capacityValue} 人`;
});
</script>

<style scoped>
/* =============== 頁首區 (Hero) - 保持不變 =============== */
.about-hero {
  position: relative;
  width: 100%;
  height: 450px;
  background: url("/img/eventcover.jpg")center bottom/cover no-repeat;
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
  background: rgba(151, 150, 150, 0.281);
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  font-size: 60px;
  font-weight: 500;
  text-align: center;
  letter-spacing: 20px;
}

/* =============== 內容區 - 深色模式樣式調整 =============== */

/* 使用 Flexbox 替換 Bootstrap 的 col-* 類別來實現精確比例 (70/30) */
.event-detail-layout {
  display: flex;
  flex-wrap: wrap;
}

.event-detail-layout>div:nth-child(1) {
  /* 左側：70% */
  flex: 0 0 70%;
  max-width: 70%;
  padding-right: 25px;
}

.event-detail-layout>div:nth-child(2) {
  /* 右側：30% */
  flex: 0 0 30%;
  max-width: 30%;
  padding-left: 25px;
}


.event-detail-layout {
  color: #333;
}


.time-card {
  position: relative;
  overflow: hidden;
  background-color: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  padding: 14px 14px 14px 0 !important;
}

.time-card::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 10px;
  height: 100%;
  background-color: #733DB1;

}

/* .info-card {
  padding: 14px !important;
} */

.card-content {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-left: 15px;
}

.card-icon {
  flex-shrink: 0;
  font-size: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.card-text h5 {
  color: #AE97C7;
  font-weight: 600;
  font-size: 1.25rem;
  margin-bottom: 5px;
}



/* *** 核心調整：縮小資訊內容文字大小 *** */
.card-text p,
.card-text ul {
  margin: 0;
  font-size: 0.95rem;
  line-height: 1.5;
  color: #ccc;

}

/* 活動說明區塊 */
.description-section h4 {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 10px;
  color: #fff;
}

.description-section p {
  font-size: 1rem;
  line-height: 1.8;
  color: #e0e0e0;
}

/* 右側圖片樣式 */
.vertical-event-image {
  width: 100%;
  height: auto;
  border-radius: 8px;
  box-shadow: 0 4px 15px rgba(255, 255, 255, 0.1);
}

/* 報名按鈕樣式 */
.chimei-button {
  background-color: #ffcc00;
  color: #111;
  border: none;
  padding: 12px 30px;
  border-radius: 5px;
  transition: background-color 0.3s ease;
  text-decoration: none;
  display: block;
  text-align: center;
  font-weight: bold;
}

.chimei-button:hover {
  background-color: #e0b400;
  color: #111;
}

.event-main-title {
  color: #733DB1;
  font-weight: bold;
  position: relative;
  padding-left: 15px;
  margin-bottom: 25px !important;
}

.m-shareMedia {
  position: fixed;
  left: 20px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 1000;
  display: flex;
  flex-direction: column;
  padding: 10px 0;
}

.m-shareMedia__title {
  transform: rotate(-90deg);
  transform-origin: top left;
  position: absolute;
  top: 0;
  left: -15px;
  font-size: 14px;
  color: #ccc;
  white-space: nowrap;
}

.m-shareMedia__list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 50px;
}

.m-shareMedia__item {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.1);
  color: #fff;
  text-decoration: none;
  font-size: 20px;
  transition: background-color 0.3s, color 0.3s;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
}

.m-shareMedia__item:hover {
  background-color: #007bff;
  color: white;
}

.m-shareMedia__item:nth-child(2):hover {
  background-color: #00b900;
}

.m-shareMedia__item:nth-child(3):hover {
  background-color: #1DA1F2;
}

.-none {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  border: 0;
}

@media (max-width: 1200px) {
  .m-shareMedia {
    display: none;
  }
}

/* =============== 響應式調整 =============== */
@media (max-width: 991px) {

  .event-detail-layout>div:nth-child(1),
  .event-detail-layout>div:nth-child(2) {
    flex: 0 0 100%;
    max-width: 100%;
    padding: 0 15px;
  }

  .event-detail-layout {
    flex-direction: column;
  }
}
</style>
