<template>
  <div class="page">
    <section class="about-hero">
      <div class="overlayAbout">
        <span class="text-center m-0">活動回顧</span>
      </div>
    </section>

    <div class="container text-white mt-2 mb-5">
      <BreadCrumb />

      <div class="m-titleBox">
        <div class="m-titleBox__txt" data-aos="fade-right">
          <h4 class="m-titleDeco"><span>回顧</span></h4>
          <p>重溫過往的精彩活動</p>
        </div>

        <div v-if="!loading" class="search-box">
          <div class="position-relative flex-grow-1">
            <input id="eventSearchInput" type="text" placeholder="" v-model="query" @input="onInput"
              @keyup.enter="search" />
            <label for="eventSearchInput"><i class="fa-solid fa-meteor" style="color: #FFD43B;"></i> 探索宇宙回顧</label>
          </div>
          <button class="btnSearch" @click="search">搜尋 🔎</button>
        </div>
      </div>
      <div v-if="loading" class="s-loading-placeholder">
        <div class="container text-white text-center"
          style="min-height: 500px; padding: 56px 0; display: flex; align-items: center; justify-content: center;">
          <h4 style="color: #AE97C7;">活動內容載入中...</h4>
        </div>
        <div style="min-height: 480px;"></div>
      </div>

      <template v-else>
        <section v-if="pastEvents.length > 0" class="s-permanentEvents">
          <div class="m-permanentList">
            <div v-for="item in pastEvents" :key="item.no" class="m-permanentList__item" data-aos="zoom"
              data-aos-delay="200">
              <RouterLink :to="{ name: 'event-detail', params: { no: item.no } }">
                <div class="m-permanentList__img">
                  <img :src="item.image || '/img/eventcover.jpg'" :alt="item.title" />
                </div>

                <div class="m-permanentList__content">
                  <h4>{{ item.title }}</h4>
                  <div class="floorGuide"><i class="fa-solid fa-location-dot" style="color: #ff5449;"></i> {{
                    item.location || "展廳" }}</div>
                  <div class="m-expoInfo__date"><i class="fa-solid fa-clock" style="color: #958e98;"></i><span>{{
                    formatPermanentEventTime(item.startDate) }}</span></div>
                </div>
              </RouterLink>
            </div>
          </div>
          <PaginationPart :currentPage="currentPage" :totalPages="totalPages" @changePage="handlePageChange" />
        </section>

        <section v-if="pastEvents.length === 0 && !loading" class="s-empty">
          <div class="emptyBox">
            <div class="emptyBox__item"><span>0</span>
              <p>Result</p>
            </div>
            <p>目前沒有可供回顧的活動項目。</p>
          </div>
        </section>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import BreadCrumb from "@/components/BreadCrumb.vue";
import PaginationPart from "@/components/PaginationPart.vue";
import AOS from "aos";
import "aos/dist/aos.css";

const API = "https://localhost:7231/api";
const pastEvents = ref([]);
const loading = ref(false);
const error = ref(null);

const query = ref("");
let debounceTimer = null;

const currentPage = ref(1);
const totalPages = ref(1);
const pageSize = ref(12);

onMounted(() => {
  window.scrollTo({ top: 0, behavior: "auto" });
  loadPastEvents();
  AOS.init({
    duration: 1000,
    once: false,
    mirror: true,
  });
});

onBeforeUnmount(() => {
  abort?.abort();
  clearTimeout(debounceTimer);
});

function toQuery(obj) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null || v === "") continue;
    if (Array.isArray(v)) p.append(k, v.join(","));
    else p.append(k, v);
  }
  return p.toString();
}

async function getJSON(path, { signal } = {}) {
  const res = await fetch(`${API}${path}`, { method: "GET", headers: { Accept: "application/json" }, signal, });
  if (!res.ok) {
    let msg = `HTTP ${res.status}`;
    try { const problem = await res.json(); msg = problem?.detail || problem?.title || msg; } catch {/* ignore */ }
    throw new Error(msg);
  }
  return res.json();
}

const mapToCard = (it) => ({
  no: it?.no || it?.no || it?.eventNo || it?.Event_No,
  title: it?.title || it?.Title,
  startDate: it?.startDate || it?.StartDate,
  endDate: it?.endDate || it?.EndDate,
  location: it?.location || it?.Location,
  image: it?.image || it?.Image,
  category: it?.category || it?.Category,
  fee: it?.fee || it?.Fee,
  type: it?.type || it?.Type,
  tag: it?.tag || it?.Tag,
  isFree: it?.fee == "0" || it?.isFree,
});

function getDayOfWeek(dayIndex) {
  const days = ['日', '一', '二', '三', '四', '五', '六'];
  return `(${days[dayIndex]})`;
}

function formatPermanentEventTime(startDateStr) {
  if (!startDateStr) return '時間未定';
  const startDate = new Date(startDateStr);
  if (isNaN(startDate.getTime())) { console.warn(`[formatPermanentEventTime] 無效的日期字串: ${startDateStr}`); return startDateStr; }
  const startDayOfWeek = getDayOfWeek(startDate.getDay());
  const startY = startDate.getFullYear();
  const startM = String(startDate.getMonth() + 1).padStart(2, "0");
  const startD = String(startDate.getDate()).padStart(2, "0");
  const startTime = `${String(startDate.getHours()).padStart(2, "0")}:${String(startDate.getMinutes()).padStart(2, "0")}`;
  let formattedTime = `${startY}.${startM}.${startD} ${startDayOfWeek} ${startTime}`;
  return formattedTime;
}

function onInput() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    currentPage.value = 1;
    // loadPastEvents();

  }, 1000);
}

function search() {
  clearTimeout(debounceTimer);
  currentPage.value = 1;
  loadPastEvents();
}


let abort;
async function loadPastEvents() {
  loading.value = true; error.value = null;
  abort?.abort();
  abort = new AbortController();

  const common = {
    IncludePast: true,
    Sort: "TimeDesc",
    Status: "已結束",
    Page: currentPage.value,
    PageSize: pageSize.value,
    Keyword: query.value.trim() || undefined,
  };

  try {
    const result = await getJSON(`/Events?${toQuery(common)}`, { signal: abort.signal });

    pastEvents.value = (result?.items || []).map(mapToCard);
    totalPages.value = result?.totalPages || 1;
    currentPage.value = result?.page || 1;

    if (pastEvents.value.length === 0 && currentPage.value > 1) {
      currentPage.value = currentPage.value - 1;
      loadPastEvents();
      return;
    }

  } catch (e) {
    if (e.name === "AbortError") return;
    console.error("[EventPastView] load error", e);
    error.value = e?.message || "發生未知錯誤";
    pastEvents.value = [];
    totalPages.value = 1;
  } finally {
    loading.value = false;
    AOS.refreshHard();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function handlePageChange(page) {
  if (page !== currentPage.value) {
    currentPage.value = page;
    loadPastEvents();
  }
}
</script>

<style scoped>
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

.page {
  color: #4d4d4d;
}

page__breadcrumb {
  margin: 12px 0 24px;
}

.m-titleBox {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 24px;
  padding-bottom: 16px;
}

.m-titleBox__txt {
  flex-shrink: 0;
}

.m-titleBox__txt h4 {
  margin: 0 0 8px;
  font-size: 28px;
  font-weight: 600;
  color: #d4ebff;
  letter-spacing: 4px;
  display: inline-block;
  border-bottom: 2px solid #733db1;
  padding-bottom: 8px;
}

.m-titleDeco span {
  position: relative;
}

.m-titleBox__txt p {
  margin: 0;
  font-size: 14px;
  color: #a7a7a7;
}

.m-arrowRight {
  padding: 10px 14px;
  background: transparent;
  border: 2px solid #733db1;
  color: #d4ebff;
  font-size: 14px;
  text-decoration: none;
  transition: all 0.2s;
  white-space: nowrap;
}

.m-arrowRight:hover {
  background: #733db1;
  color: #fff;
}

.m-expoInfo {
  text-decoration: none;
  color: inherit;
}

.m-expoInfo:hover {
  text-decoration: none;
}

.s-permanentEvents {
  margin-bottom: 56px;
}

.m-permanentList {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
}

@media(max-width:1024px) {
  .m-permanentList {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media(max-width:640px) {
  .m-permanentList {
    grid-template-columns: 1fr;
  }
}

.m-permanentList__item {
  background: #fff;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s;
  position: relative;
}

.m-permanentList__item:hover {
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.12);
  transform: translateY(-4px);
  background: #733DB1;
}

.m-permanentList__item a {
  text-decoration: none;
  color: inherit;
  display: block;
  position: relative;
}

.m-item__freeBadge {
  display: none !important;
}

.m-permanentList__img {
  width: 100%;
  overflow: visible;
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

.floorGuide {
  font-size: 14px;
  color: #AE97C7;
  margin-bottom: 8px;
  letter-spacing: 1px;
}

.m-permanentList__content h4 {
  margin: 0 0 12px;
  font-size: 18px;
  font-weight: 600;
  color: #333;
  transition: color 0.3s;
  height: 44px;
  line-height: 1.25;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.m-permanentList__item:hover .m-permanentList__content {
  color: #fff;
}

.m-permanentList__item:hover .m-permanentList__content h4 {
  color: #fff;
}

.m-permanentList__item:hover .floorGuide {
  color: #fff;
}

.m-permanentList__item:hover .m-expoInfo__date i {
  color: #fff !important;
}

.m-permanentList__item:hover .m-expoInfo__date span {
  color: #fff;
}

.free-stamp-logo {
  position: absolute;
  bottom: 10px;
  right: 10px;
  width: 70px;
  height: 70px;
  z-index: 5;
  background: url("/img/freelogo.png") center center / contain no-repeat;
  transform: rotate(15deg);
  opacity: 0.95;
}

.s-empty {
  padding: 80px 0;
}

.emptyBox {
  text-align: center;
}

.emptyBox__item span {
  display: block;
  font-size: 80px;
  font-weight: 700;
  color: #ddd;
  line-height: 1;
}

.emptyBox__item p {
  margin: 8px 0 0;
  font-size: 24px;
  color: #999;
  font-weight: 600;
}

.emptyBox>p {
  font-size: 16px;
  color: #666;
  margin: 0;
}

.m-expoInfo__date {
  color: #958E98;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 10px;
  position: relative;
  width: 40%;
  max-width: 400px;
}

@media (max-width: 768px) {
  .m-titleBox {
    flex-direction: column;
    align-items: flex-start;
  }

  .search-box {
    width: 100%;
    max-width: none;
    margin-top: 20px;
  }
}

.search-box {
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

.search-box label {
  position: absolute;
  left: 0;
  top: 12px;
  color: #aaa;
  font-size: 18px;
  pointer-events: none;
  transition: all 0.3s ease;
}

.search-box input:focus+label,
.search-box input:not(:placeholder-shown)+label {
  top: -10px;
  font-size: 14px;
  color: #b294ff;
}

.btnSearch {
  width: 120px;
  background-color: #b294ff00;
  border: #b294ff solid 2px;
  color: #fff;
  font-size: 18px;
  padding: 8px;
  cursor: pointer;
  transition: 0.3s;
}

.btnSearch:hover {
  background-color: #733db1;
  border: #fff solid 2px;
}
</style>
