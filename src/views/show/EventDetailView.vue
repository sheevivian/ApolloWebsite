<template>
  <div>
    <section class="about-hero">
      <div class="overlayAbout">
        <p class="text-center m-0">活動詳情</p>
      </div>
    </section>

    <div class="container text-white mt-2 mb-5">
      <BreadCrumb :lastTitle="finalEventTitle" />

      <div
        v-if="loading"
        class="text-center py-5"
        style="
          min-height: 500px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        "
      >
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <p class="mt-3">活動資料載入中...</p>
      </div>

      <div v-else-if="error" class="alert alert-danger text-center py-5" style="min-height: 300px">
        <h4>載入錯誤</h4>
        <p>{{ error }}</p>
      </div>

      <div v-else-if="eventDetail">
        <div class="m-shareMedia">
          <span class="m-shareMedia__title">分 享</span>
          <div class="m-shareMedia__list">
            <a href="javascript:void(0);" @click="share('facebook')" class="m-shareMedia__item">
              <span class="-none">facebook</span>
              <i class="fa-brands fa-facebook-f"></i>
            </a>
            <a href="javascript:void(0);" @click="share('line')" class="m-shareMedia__item">
              <span class="-none">LINE</span>
              <i class="fa-brands fa-line"></i>
            </a>
            <a href="javascript:void(0);" @click="share('threads')" class="m-shareMedia__item">
              <span class="-none">Threads</span>
              <i class="fa-brands fa-threads"></i>
            </a>
            <a href="javascript:void(0);" @click="share('twitter')" class="m-shareMedia__item">
              <span class="-none">X-twitter</span>
              <i class="fa-brands fa-x-twitter"></i>
            </a>
            <a href="javascript:void(0);" @click="share('copylink')" class="m-shareMedia__item">
              <span class="-none">複製連結</span>
              <i class="fa-solid fa-link"></i>
            </a>
          </div>
        </div>

        <div class="row align-items-start event-detail-layout">
          <div class="col-lg-6 col-md-12 mb-4" data-aos="fade-right" data-aos-delay="200">
            <h1 class="event-main-title mb-4">{{ eventDetail.title }}</h1>
            <div class="time-card d-flex align-items-start mb-3 p-3 info-card">
              <div class="card-content">
                <div class="card-icon mx-3 text-info">
                  <i class="fi fi-tr-calendar-check"></i>
                </div>
                <div class="card-text">
                  <h5>時間</h5>
                  <p class="mb-0">{{ formattedStartDate }} - {{ formattedEndDate }}</p>
                </div>
              </div>
            </div>

            <div class="time-card d-flex align-items-start mb-3 p-3 info-card">
              <div class="card-content">
                <div class="card-icon mx-3 text-danger">
                  <i class="fi fi-ts-land-layer-location"></i>
                </div>
                <div class="card-text">
                  <h5>地點</h5>
                  <p class="mb-0">{{ eventDetail.location }}</p>
                </div>
              </div>
            </div>

            <div class="time-card d-flex align-items-start mb-3 p-3 info-card">
              <div class="card-content">
                <div class="card-icon mx-3 text-warning">
                  <i class="fi fi-tr-ticket"></i>
                </div>
                <div class="card-text">
                  <h5>費用</h5>
                  <p class="mb-0">{{ formattedFee }}</p>
                </div>
              </div>
            </div>

            <div class="time-card d-flex align-items-start mb-3 p-3 info-card">
              <div class="card-content">
                <div class="card-icon mx-3 text-primary">
                  <i class="fi fi-tr-user-astronaut"></i>
                </div>
                <div class="card-text">
                  <h5>名額限制</h5>
                  <p class="mb-0">{{ formattedCapacity }}</p>
                </div>
              </div>
            </div>

            <div class="mt-0 description-section">
              <p v-html="eventDetail.description.replace(/\n/g, '<br>')"></p>
            </div>
          </div>

          <div class="col-lg-6 col-md-12" data-aos="fade-left" data-aos-delay="300">
            <img
              :src="eventDetail.image || '/img/event_detail_img.jpg'"
              :alt="eventDetail.title"
              loading="lazy"
              class="img-fluid vertical-event-image"
            />
            <div
              v-if="eventDetail.tags && eventDetail.tags.length"
              class="event-tags-container mt-3"
            >
              <RouterLink
                v-for="(tag, index) in eventDetail.tags"
                :key="index"
                :to="{ path: '/show/event/event-filter', query: { tag: tag } }"
                class="event-tag-link"
              >
                #{{ tag }}
              </RouterLink>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="text-center py-5" style="min-height: 300px">
        <p>找不到該活動的資料。</p>
      </div>

      <div v-if="eventDetail" class="fixed-register-button-container">
        <a href="javascript:void(0);" @click="handleRegistrationClick" class="fixed-chimei-button">
          <span class="button-text">我要</span>
          <i class="fa-solid fa-user-astronaut"></i>
          <span class="button-text">報名</span>
        </a>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import BreadCrumb from "../../components/BreadCrumb.vue";
import AOS from "aos";
import "aos/dist/aos.css";
import Swal from "sweetalert2";

const props = defineProps({
  no: {
    type: [String, Number],
    required: true,
  },
});

const API = "https://localhost:7231/api";
const loading = ref(false);
const error = ref(null);
const eventDetail = ref(null);
const finalEventTitle = ref("");
const router = useRouter();

//分享滾動事件
const handleScroll = () => {
  const scrollThreshold = 100;
  const shareMediaElement = document.querySelector(".m-shareMedia");

  if (shareMediaElement) {
    if (window.scrollY > scrollThreshold) {
      shareMediaElement.classList.add("is-visible");
    } else {
      shareMediaElement.classList.remove("is-visible");
    }
  }
};
// 取得 JSON 資料的通用函式
async function getJSON(path, { signal } = {}) {
  const res = await fetch(`${API}${path}`, {
    method: "GET",
    headers: { Accept: "application/json" },
    signal,
  });
  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try {
      const problem = await res.json();
      msg = problem?.detail || problem?.title || msg;
    } catch {
      /* ignore */
    }
    throw new Error(msg);
  }
  return res.json();
}
// 監聽活動
watch(
  eventDetail,
  (newDetail) => {
    if (newDetail && newDetail.title) {
      finalEventTitle.value = newDetail.title;
    }
  },
  { immediate: true }
);
// 載入活動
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

    let rawTags = eventData.tags || eventData.Tags;

    if (Array.isArray(rawTags)) {
      rawTags = rawTags.join(",");
    } else if (typeof rawTags !== "string") {
      rawTags = "";
    }

    const processedTags = rawTags
      .split(/[ ,;]+/)
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0);

    const mappedData = {
      no: eventData.no || eventNo,
      title: eventData.title || eventData.Title || "活動標題載入失敗",
      startDate: eventData.startDate || eventData.StartDate,
      endDate: eventData.endDate || eventData.EndDate,
      location: eventData.location || eventData.Location || "地點未定",
      image: eventData.image || eventData.Image,
      fee: eventData.fee ?? eventData.Fee ?? 0,
      description: eventData.desc || eventData.Desc || "詳細內容待補...",
      capacity: eventData.maxParticipants ?? eventData.MaxParticipants ?? "無限制",
      status: eventData.status || eventData.Status || "未知狀態",
      tags: processedTags, // 使用處理後的陣列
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
//分享功能
function share(platform) {
  const rawTitle = eventDetail.value?.title || "精彩活動不容錯過！";
  const currentUrl = window.location.href;
  let shareUrl = "";
  let shareText = "";

  switch (platform) {
    case "facebook":
      shareText = `⭐阿波羅天文館【${rawTitle}】限時報名中！一起來看星星吧🔭!`;
      shareUrl = `http://www.facebook.com/sharer.php?u=${encodeURIComponent(
        currentUrl
      )}&t=${encodeURIComponent(shareText)}`;
      break;
    case "threads":
      shareText = `阿波羅天文館超酷ㄉ活動【${rawTitle}】！要不要衝一波？#天文館 #星空探險 \n[連結] ${currentUrl}`;
      shareUrl = `https://www.threads.net/intent/post?text=${encodeURIComponent(shareText)}`;
      break;
    case "line":
      shareText = `阿波羅天文館精彩活動【${rawTitle}】，想約你去看天文展，有空嗎？`;
      shareUrl = `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(
        currentUrl
      )}&text=${encodeURIComponent(shareText)}`;
      break;
    case "twitter": {
      shareText = `🪐天文迷注意！你絕對不能錯過的活動：${rawTitle}！ 快來APOLLO阿波羅天文館，一起探索宇宙奧秘吧！🔭🌌 #天文館 #星空探險`;
      shareUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(
        currentUrl
      )}&text=${encodeURIComponent(shareText)}`;
      break;
    }
    case "copylink":
      if (navigator.clipboard) {
        navigator.clipboard
          .writeText(currentUrl)
          .then(() => {
            Swal.fire({
              icon: "success",
              title: "已複製！",
              text: "活動連結已成功複製到您的剪貼簿。",
              showConfirmButton: false,
              timer: 1500,
            });
          })
          .catch((err) => {
            console.error("複製失敗:", err);
            Swal.fire({
              icon: "error",
              title: "複製失敗",
              text: "瀏覽器剪貼簿權限不足。請手動複製下方連結。",
              input: "text",
              inputValue: currentUrl,
              confirmButtonText: "確定",
            });
          });
      } else {
        Swal.fire({
          icon: "warning",
          title: "手動複製",
          text: "您的瀏覽器不支援自動複製。請手動複製下方連結:",
          input: "text",
          inputValue: currentUrl,
          confirmButtonText: "確定",
        });
      }
      return;
  }
  // 所有需要開新視窗的平台
  window.open(shareUrl, "_blank", "width=600,height=400,resizable=yes");
}
// 取得星期幾字串
function getDayOfWeek(dayIndex) {
  const days = ["日", "一", "二", "三", "四", "五", "六"];
  return `(${days[dayIndex]})`;
}
// 格式化活動時間
function formatEventTime(dateString) {
  if (!dateString) return "時間未定";
  const date = new Date(dateString);
  if (isNaN(date.getTime())) {
    console.warn(`[formatEventTime] 無效的日期字串: ${dateString}`);
    return dateString;
  }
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
// 格式化開始與結束日期
const formattedStartDate = computed(() =>
  eventDetail.value?.startDate ? formatEventTime(eventDetail.value.startDate) : "..."
);
const formattedEndDate = computed(() =>
  eventDetail.value?.endDate ? formatEventTime(eventDetail.value.endDate) : "..."
);
// 格式化費用與名額
const formattedFee = computed(() => {
  const feeValue = eventDetail.value?.fee;

  if (feeValue === 0 || feeValue === "0" || feeValue === "未設定費用") {
    return "免費";
  }
  if (!feeValue) {
    return "依報名方案而定 (請參考報名頁面)";
  }

  return `NT$ ${feeValue} 元`;
});
const formattedCapacity = computed(() => {
  const capacityValue = eventDetail.value?.capacity;

  if (!capacityValue || capacityValue === "無限制") {
    return {
      text: "無限制",
    };
  }

  return `${capacityValue} 人`;
});

function handleRegistrationClick() {
  const status = eventDetail.value?.status;
  const eventNo = eventDetail.value?.no;

  if (!eventNo || !status) {
    // 使用 Swal 替換 alert 處理載入中或狀態不明
    Swal.fire({
      icon: "warning",
      title: "資料錯誤",
      text: "活動資料載入中或狀態不明，請稍候再試。",
      confirmButtonText: "確定",
    });
    return;
  }

  // 判斷活動狀態
  if (status === "報名中") {
    // 狀態為「報名中」，執行跳轉
    // 不需要 Swal 彈窗，直接跳轉到報名頁面
    router.push({ name: "registration", params: { no: eventNo } });
  } else {
    // 狀態非「報名中」，彈出警告視窗 (使用 Swal.fire)
    let message = `此活動目前狀態為【${status}】，無法報名。`;
    let swalTitle = "無法報名";
    let swalIcon = "warning";
    let swalFooter = "";

    if (status === "已結束") {
      message = "很抱歉，此活動報名已截止或活動已結束。";
      swalIcon = "warning";
      swalTitle = "報名截止";
    } else if (status === "已額滿") {
      message = "很抱歉，此活動名額已額滿。";
      swalTitle = "活動額滿";
      swalIcon = "error";
    } else if (status === "已取消") {
      message = "此活動已取消舉辦。";
      swalTitle = "活動取消";
      swalIcon = "error";
    }

    Swal.fire({
      icon: swalIcon,
      title: swalTitle,
      text: message,
      footer: swalFooter,
      confirmButtonText: "了解",
    });
  }
}

// 初始化載入
onMounted(() => {
  loadEventDetail();
  AOS.init({
    duration: 1000,
    once: false,
    mirror: true,
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
  window.addEventListener("scroll", handleScroll);
  handleScroll();
});

//分享滾動事件解除
onBeforeUnmount(() => {
  window.removeEventListener("scroll", handleScroll);
});
</script>

<style scoped>
/* =============== 頁首區 (Hero) - 保持不變 =============== */
.about-hero {
  position: relative;
  width: 100%;
  height: 450px;
  background: url("/img/eventcover.jpg") center bottom/cover no-repeat;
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
  background: rgba(107, 105, 105, 0.24);
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  font-size: 60px;
  font-weight: 500;
  text-align: center;
  letter-spacing: 20px;
}

.event-detail-layout {
  display: flex;
  flex-wrap: wrap;
}

.event-detail-layout > div:nth-child(1) {
  flex: 0 0 70%;
  max-width: 70%;
  padding-right: 25px;
}

.event-detail-layout > div:nth-child(2) {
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
  background-color: #733db1;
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
  color: #ae97c7;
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
  border-radius: 2px;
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

.fixed-register-button-container {
  position: fixed;
  right: 70px;
  bottom: 160px;
  z-index: 1050;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.4);
  border-radius: 60%;
  overflow: hidden;
}

.fixed-chimei-button {
  background-color: #ffcc00;
  color: #733db1;
  border: none;
  width: 100px;
  height: 100px;
  border-radius: 60%;
  padding: 10px;
  transition: background-color 0.3s ease, transform 0.3s;
  text-decoration: none;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  font-weight: bold;
  font-size: 18px;
  gap: 2px;
  text-align: center;
}

.fixed-chimei-button:hover {
  background-color: #733db1;
  color: #e0b400;
  /* transform: scale(1.05); */
}

.button-text {
  display: block;
  font-size: 19px;
}

.event-main-title {
  color: #733db1;
  font-weight: bold;
  position: relative;
  padding-left: 15px;
  margin-bottom: 25px !important;
}

.m-shareMedia {
  position: fixed;
  left: 120px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 1000;
  visibility: hidden;
  opacity: 0;
  flex-direction: column;
  padding: 10px 0;
  transition: opacity 0.3s ease-in-out, visibility 0.3s;
}

.m-shareMedia.is-visible {
  opacity: 1;
  visibility: visible;
}

.m-shareMedia__title {
  writing-mode: vertical-rl;
  transform-origin: top left;
  position: absolute;
  top: 0;
  left: 14px;
  font-size: 23px;
  color: #fff;
  white-space: nowrap;
}

.m-shareMedia__list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 60px;
}

.m-shareMedia__item {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background-color: #ffffff;
  color: #733db1;
  text-decoration: none;
  font-size: 20px;
  transition: background-color 0.3s, color 0.3s;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
}

.m-shareMedia__item:hover {
  border: 1px solid transparent;
  background-color: #733db1;
  color: white;
}

.m-shareMedia__item:hover i {
  color: #fff;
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

.event-tag-link {
  text-decoration: none;
  display: inline-block;
  background-color: none;
  color: #fff;
  padding: 4px 10px;
  font-size: 16px;
  transition: background-color 0.3s;
  cursor: pointer;
}

.event-tag-link:hover {
  color: #ffcc00;
}

.event-tags-container {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 10px 0;
  margin-top: 15px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

/* =============== 響應式 =============== */
@media (max-width: 991px) {
  .event-detail-layout > div:nth-child(1),
  .event-detail-layout > div:nth-child(2) {
    flex: 0 0 100%;
    max-width: 100%;
    padding: 0 15px;
  }

  .event-detail-layout {
    flex-direction: column;
  }

  .fixed-register-button-container {
    right: 30px;
    bottom: 100px;
  }

  .fixed-chimei-button {
    width: 85px;
    height: 85px;
    padding: 8px;
  }

  .button-text {
    font-size: 0.8rem;
  }

  .m-shareMedia {
    left: 10px;
  }

  .m-shareMedia__title {
    font-size: 20px;
    right: 5px;
  }

  .m-shareMedia__item {
    width: 40px;
    height: 40px;
    font-size: 16px;
  }

  .event-tags-container {
    justify-content: center;
    margin-top: 10px;
    padding-left: 0;
    padding-right: 0;
  }
}
</style>
