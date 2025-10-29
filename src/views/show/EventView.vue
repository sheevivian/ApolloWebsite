<script setup>
import { ref, reactive, watch, onMounted, onBeforeUnmount } from "vue";
import { useRoute, useRouter } from "vue-router";
import BreadCrumb from "@/components/BreadCrumb.vue";
import EventCard from "@/components/EventCard.vue";

const API = "https://localhost:7231/api";
const route = useRoute();
const router = useRouter();

// ── 資料 ─────────────────────────────

const specialEvents = ref([]); // 特展
const permanentEvents = ref([]); // 常設展
const activities = ref([]); // 活動與節目

// ── UI 狀態 ────────────────────────────

const loading = ref(false);
const error = ref(null);
const openTime = ref(false);
const openTags = ref(false);
const timeBoxRef = ref(null);
const tagsBoxRef = ref(null);

// ── 搜尋／篩選 ─────────────────────────

const query = reactive({
  keyword: (route.query.keyword ?? "").toString(),
  startDate: (route.query.startDate ?? "").toString(),
  endDate: (route.query.endDate ?? "").toString(),
  tag: (route.query.tag ?? "").toString(),
});

const tags = ref([]);
const noResult = ref(false);

// ── 小工具：日期與 QueryString ─────────────────────

function fmtLocal(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function toQuery(obj) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null || v === "") continue;
    if (Array.isArray(v)) p.append(k, v.join(","));
    else p.append(k, v);
  }
  return p.toString();
}

// ── 小工具：fetch 包裝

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

// ── 後端回傳 -> 前端卡片格式 ──────────────────────────
const mapToCard = (it) => ({
  no: it?.no ?? it?.No ?? it?.eventNo ?? it?.Event_No,
  title: it?.title ?? it?.Title,
  startDate: it?.startDate ?? it?.StartDate,
  endDate: it?.endDate ?? it?.EndDate,
  location: it?.location ?? it?.Location,
  image: it?.image ?? it?.Image,
  category: it?.category ?? it?.Category,
  fee: it?.fee ?? it?.Fee,
  type: it?.type ?? it?.Type,
  tag: it?.tag ?? it?.Tag,

  isFree: it?.fee === "免費" || it?.isFree,
});

// ── 載入資料（直接打 EventsController：GET /api/Events） ─────────
let abort; // 取消前一次請求，避免連點抖動
async function load() {
  loading.value = true;
  error.value = null;
  noResult.value = false;
  abort?.abort();
  abort = new AbortController();
  const common = {
    Q: (query.keyword ?? "").trim() || undefined,

    From: query.startDate || undefined,
    To: query.endDate || undefined,
    Tag: query.tag || undefined,
    IncludePast: false,
    IncludeFutureRegardlessStatus: true, // 你原本 includeFuture: true
    Sort: "TimeAsc",
  };

  try {
    await loadFeatured();
    const [specialResult, permanentResult, activityResult] = await Promise.all([
      getJSON(`/Events?${toQuery({ ...common, Page: 1, PageSize: 4, Status: "已結束" })}`, {
        signal: abort.signal,
      }),

      getJSON(`/Events?${toQuery({ ...common, Page: 1, PageSize: 20, Category: "活動" })}`, {
        signal: abort.signal,
      }),
    ]);
    permanentEvents.value = (permanentResult?.items ?? []).map(mapToCard);
    activities.value = (activityResult?.items ?? []).map(mapToCard);
    noResult.value =
      specialEvents.value.length === 0 &&
      permanentEvents.value.length === 0 &&
      activities.value.length === 0;
  } catch (e) {
    if (e.name === "AbortError") return;
    console.error("[EventView] load error", e);
    error.value = e?.message || "發生未知錯誤";
    specialEvents.value = [];
    permanentEvents.value = [];
    activities.value = [];
  } finally {
    loading.value = false;
  }
}

async function loadFeatured() {
  try {
    const result = await getJSON("/Events/home-blocks", { signal: abort.signal });
    if (result?.featured) {
      // 只取 featured 活動，並用 mapToCard 轉換
      specialEvents.value = [mapToCard(result.featured)];
    } else {
      specialEvents.value = [];
    }
  } catch (e) {
    console.error("[EventView] load featured error", e);
  }
}

// ── 標籤（如果你暫時沒有 Controller，就先給空陣列） ─────────────
async function loadTags() {
  try {
    // 若未來有 /api/EventTags 或 /api/Events/tags，可在這裡改成：
    // const data = await getJSON('/EventTags')
    const data = [];
    tags.value = (data || []).map((t) => ({ no: t.no ?? t.No, name: t.name ?? t.Name ?? t }));
  } catch {
    tags.value = [];
  }
}

// ── 同步網址 ───────────────────────────────────────
function syncQueryToUrl() {
  router.replace({
    query: {
      keyword: query.keyword || undefined,
      startDate: query.startDate || undefined,
      endDate: query.endDate || undefined,
      tag: query.tag || undefined,
    },
  });
}

// ── 互動邏輯 ──────────────────────
function onSearch() {
  syncQueryToUrl();
  load();
}

function setDay(dayOffset) {
  const base = new Date();
  base.setHours(0, 0, 0, 0);
  base.setDate(base.getDate() + dayOffset);
  const d = fmtLocal(base);
  query.startDate = d;
  query.endDate = d;
  openTime.value = false;
  syncQueryToUrl();
  load();
}

function clearDate() {
  query.startDate = "";
  query.endDate = "";
  openTime.value = false;
  syncQueryToUrl();
  load();
}

function onSelectTag(t) {
  query.tag = t?.name ?? t
  openTags.value = false
  syncQueryToUrl()
  load();
}

function clearTag() {
  query.tag = "";
  openTags.value = false;
  syncQueryToUrl();
  load();
}

function removeAllFilters() {
  query.keyword = "";
  query.startDate = "";
  query.endDate = "";
  query.tag = "";
  syncQueryToUrl();
  load();
}

function toggleTime() {
  openTime.value = !openTime.value;
  openTags.value = false;
}

function toggleTags() {
  openTags.value = !openTags.value;
  openTime.value = false;
}

function clickOutside(e) {
  const t = e.target;
  if (openTime.value && timeBoxRef.value && !timeBoxRef.value.contains(t)) openTime.value = false;
  if (openTags.value && tagsBoxRef.value && !tagsBoxRef.value.contains(t)) openTags.value = false;
}

// 路由參數改變時，同步本地查詢狀態
watch(
  () => route.query,
  (q) => {
    query.keyword = (q.keyword ?? "").toString();
    query.startDate = (q.startDate ?? "").toString();
    query.endDate = (q.endDate ?? "").toString();
    query.tag = (q.tag ?? "").toString();
  }
);

onMounted(() => {
  document.addEventListener("click", clickOutside);
  load();
  loadTags();
});

onBeforeUnmount(() => {
  document.removeEventListener("click", clickOutside);
  abort?.abort();
});
</script>

<template>
  <div class="page">
    <!-- Hero -->
    <section class="hero">
      <div class="hero__overlay">
        <p class="hero__title">活動總覽</p>
      </div>
    </section>

    <div class="page__container">
      <BreadCrumb class="page__breadcrumb" />
      <!-- 篩選工具列 -->
      <section class="m-filter">
        <div class="m-filter__date" ref="timeBoxRef">
          <div class="m-filter__item" @click="toggleTime">
            <h6>選擇日期</h6>
            <i class="fa-solid fa-calendar-days" style="color: #733db1"></i>
          </div>
          <div v-if="openTime" class="m-filter__dropdown">
            <button class="m-filter__option" @click="setDay(0)">今天</button>
            <button class="m-filter__option" @click="setDay(1)">明天</button>
            <div class="m-filter__sep"></div>
            <button class="m-filter__option" @click="clearDate">清除篩選</button>
          </div>
        </div>
        <div class="m-filter__tag" ref="tagsBoxRef">
          <div class="m-filter__item" @click="toggleTags">
            <h6>你感興趣的項目</h6>
            <i class="fa-solid fa-tag" style="color: #733db1"></i>
          </div>
          <div v-if="openTags" class="m-filter__tagPanel">
            <ul class="tagPanel">
              <li v-for="tag in tags" :key="tag.no || tag.name" class="tagPanel__item" @click="onSelectTag(tag)">
                <p>{{ tag.name }}</p>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <!-- 搜尋條件顯示 -->
      <section v-if="query.startDate || query.tag" class="m-searchPanel">
        <div class="searchPanel">
          <p class="searchPanel__title">搜尋條件:</p>
          <ul class="searchPanel__list">
            <li v-if="query.startDate" @click="clearDate">
              <i class="icon-close">✕</i>
              <p>{{ query.startDate }}</p>
            </li>
            <li v-if="query.tag" @click="clearTag">
              <i class="icon-close">✕</i>
              <p>{{ query.tag }}</p>
            </li>
          </ul>
          <div class="searchPanel__btn">
            <button class="m-button-clear" @click="removeAllFilters">清除選項</button>
          </div>
        </div>
      </section>

      <!-- 特展區塊 -->
      <section v-if="!noResult && specialEvents.length > 0" class="s-specialEvents">
        <div class="m-titleBox">
          <div class="m-titleBox__txt">
            <h4 class="m-titleDeco"><span>推薦</span></h4>
            <p>期間限定</p>
          </div>
          <div class="m-titleBox__btn">
            <RouterLink to="/exhibitions/special" class="m-arrowRight">了解更多 <i class="fa-solid fa-meteor"
                style="color: #ff5449"></i></RouterLink>
          </div>
        </div>
        <div class="m-specialList">
          <div v-for="item in specialEvents" :key="item.no" class="m-specialList__post">
            <RouterLink :to="`/events/${item.no}`" class="m-specialList__pic"
              :style="{ backgroundImage: `url(${item.image || '/img/eventcover.jpg'})` }">
            </RouterLink>
            <div class="m-specialList__infoBox">
              <RouterLink :to="`/events/${item.no}`" class="m-expoInfo">
                <div class="m-specialList__infoInner">
                  <div v-if="item.tag" class="m-specialList__tag">
                    <span>{{ item.tag }}</span>
                  </div>
                  <div class="m-specialList__txt">
                    <h3>{{ item.title }}</h3>
                    <p>{{ item.category }}</p>
                  </div>
                  <div class="m-specialList__info">
                    <div v-if="item.isFree" class="m-expoInfo__priceFree">
                      <i class="icon-ticket">🎫</i>
                      <span>免費入場</span>
                    </div>
                    <div class="m-expoInfo__date">
                      <i class="icon-clock">🕒</i>
                      <span>{{ item.startDate}}<span v-if="item.endDate"> - {{ item.endDate }}</span></span>
                    </div>
                  </div>
                </div>
              </RouterLink>
            </div>
          </div>
        </div>
      </section>

      <!-- 當期活動區塊 -->
      <section v-if="!noResult && activities.length > 0" class="s-expoEvents">
        <div class="m-titleBox">
          <div class="m-titleBox__txt">
            <h4 class="m-titleDeco"><span>當期</span></h4>
            <p>預約下一趟星際旅程</p>
          </div>
          <div class="m-titleBox__btn">
            <RouterLink to="/events/all" class="m-arrowRight">了解更多 <i class="fa-brands fa-space-awesome"
                style="color: #ff5449"></i></RouterLink>
          </div>
        </div>
        <div class="m-eventlist">
          <RouterLink v-for="item in activities" :key="item.no" :to="`/events/${item.no}`" class="m-eventlist__list">
            <div class="m-eventlist__item">
              <div class="m-eventlist__img">
                <img :src="item.image || '/img/eventcover.jpg'" :alt="item.title" />
              </div>
              <div class="m-eventlist__content">
                <span v-if="item.tag" class="m-eventlist__tag">{{ item.tag }}</span>
                <div class="m-eventlist__subtitle">
                  {{ item.type || "活動" }}<span>│</span>{{ item.location || "博物館" }}
                </div>
                <h5 class="m-eventlist__title">{{ item.title }}</h5>
                <div v-if="item.isFree" class="m-expoInfo__priceFree">
                  <i class="icon-ticket">🎫</i>
                  <span>免費入場</span>
                </div>
                <div class="m-expoInfo__date">
                  <i class="icon-clock">🕒</i>
                  <span>{{ item.startDate}}<span v-if="item.endDate"> - {{ item.endDate }}</span></span>
                </div>
              </div>
            </div>
          </RouterLink>
        </div>
      </section>

      <!-- 回顧區塊 -->
      <section v-if="!noResult && permanentEvents.length > 0" class="s-permanentEvents">
        <div class="m-titleBox">
          <div class="m-titleBox__txt">
            <h4 class="m-titleDeco"><span>回顧</span></h4>
            <p>重溫星空下的美好</p>
          </div>
          <div class="m-titleBox__btn">
            <RouterLink to="/exhibitions/permanent" class="m-arrowRight">了解更多 <i class="fa-solid fa-satellite"
                style="color: #ff5449"></i></RouterLink>
          </div>
        </div>
        <div class="m-permanentList">
          <div v-for="item in permanentEvents" :key="item.no" class="m-permanentList__item">
            <RouterLink :to="`/events/${item.no}`">
              <div class="m-permanentList__img">
                <img :src="item.image || '/img/eventcover.jpg'" :alt="item.title" />
              </div>
              <div class="m-permanentList__content">
                <div class="floorGuide">{{ item.location || "展廳" }}</div>
                <h4>{{ item.title }}</h4>
                <p>{{ item.category }}</p>
              </div>
            </RouterLink>
          </div>
        </div>
      </section>

      <!-- 無結果 -->
      <section v-if="noResult" class="s-empty">
        <div class="emptyBox">
          <div class="emptyBox__item">
            <span>0</span>
            <p>Result</p>
          </div>

          <p>無符合條件的項目，請重新設定搜尋條件</p>
        </div>
      </section>

      <!-- Loading -->
      <div v-if="loading" class="m-loading">
        <div class="loading-spinner"></div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 基底 */
.page {
  color: #4d4d4d;
}

.page__container {
  width: min(1200px, 92%);
  margin: 0 auto;
  padding: 24px 0 56px;
}

.page__breadcrumb {
  margin: 12px 0 24px;
}

/* Hero */
.hero {
  position: relative;
  width: 100%;
  height: 450px;
  background: url("/img/eventcover.jpg") center bottom / cover no-repeat;
}

.hero__overlay {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgba(0, 0, 0, 0.3);
}

.hero__title {
  margin: 0;
  font-size: 56px;
  /* font-weight: 600; */
  letter-spacing: 18px;
  text-align: center;
  color: #fff;
}

/* 篩選工具 */

.m-filter {
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
  flex-wrap: wrap;
}

.m-filter__date,
.m-filter__tag {
  position: relative;
}

.m-filter__item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 24px;
  background: #fff;
  border: 1px solid #ddd;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
}

.m-filter__item:hover {
  border-color: #999;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.m-filter__item h6 {
  margin: 0;
  font-size: 15px;
  font-weight: 500;
  color: #333;
}

.m-filter__dropdown {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  z-index: 10;
  min-width: 180px;
  background: #fff;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

.m-filter__option {
  display: block;
  width: 100%;
  text-align: left;
  padding: 10px 16px;
  border: none;
  background: transparent;
  color: #333;
  cursor: pointer;
  border-radius: 4px;
  transition: background 0.2s;
}

.m-filter__option:hover {
  background: #f5f5f5;
}

.m-filter__sep {
  height: 1px;
  background: #e0e0e0;
  margin: 8px 0;
}

.m-filter__tagPanel {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  z-index: 10;
  min-width: 500px;
  background: #fff;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

.tagPanel {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  list-style: none;
  padding: 0;
  margin: 0;
}

.tagPanel__item {
  padding: 12px 16px;

  background: #f8f8f8;

  border: 1px solid #e0e0e0;

  border-radius: 6px;

  cursor: pointer;

  transition: all 0.2s;
}

.tagPanel__item:hover {
  background: #e8e8e8;

  border-color: #999;
}

.tagPanel__item p {
  margin: 0;

  font-size: 14px;

  color: #333;
}

/* 搜尋條件面板 */

.m-searchPanel {
  margin-bottom: 24px;
}

.searchPanel {
  display: flex;

  align-items: center;

  gap: 16px;

  padding: 16px 24px;

  background: #fff;

  border: 1px solid #ddd;

  border-radius: 8px;
}

.searchPanel__title {
  margin: 0;

  font-size: 14px;

  font-weight: 600;

  color: #666;

  white-space: nowrap;
}

.searchPanel__list {
  display: flex;

  gap: 8px;

  flex-wrap: wrap;

  list-style: none;

  padding: 0;

  margin: 0;

  flex: 1;
}

.searchPanel__list li {
  display: flex;

  align-items: center;

  gap: 8px;

  padding: 6px 12px;

  background: #f0f0f0;

  border-radius: 20px;

  cursor: pointer;

  transition: background 0.2s;
}

.searchPanel__list li:hover {
  background: #e0e0e0;
}

.searchPanel__list li p {
  margin: 0;

  font-size: 13px;

  color: #333;
}

.icon-close {
  font-style: normal;

  font-size: 12px;

  color: #666;
}

.m-button-clear {
  padding: 8px 20px;

  background: transparent;

  border: 1px solid #999;

  border-radius: 20px;

  color: #333;

  font-size: 14px;

  cursor: pointer;

  transition: all 0.2s;

  white-space: nowrap;
}

.m-button-clear:hover {
  background: #f5f5f5;

  border-color: #666;
}

/* 標題區塊 */

.m-titleBox {
  display: flex;

  justify-content: space-between;

  align-items: flex-end;

  margin-bottom: 24px;

  padding-bottom: 16px;

  /* border-bottom: 2px solid #D4EBFF ; */
}

.m-titleBox__txt h4 {
  margin: 0 0 8px;

  font-size: 28px;

  font-weight: 600;

  color: #d4ebff;

  letter-spacing: 4px;

  display: inline-block;

  border-bottom: 2px solid #ddd;

  padding-bottom: 8px;
}

.m-titleDeco span {
  position: relative;
}

.m-titleBox__txt p {
  margin: 0;

  font-size: 14px;

  color: #948f94;
}

.m-arrowRight {
  padding: 10px 24px;

  background: transparent;

  border: 2px solid #733db1;

  border-radius: 20px;

  color: #d4ebff;

  font-size: 14px;

  text-decoration: none;

  transition: all 0.2s;

  white-space: nowrap;
}

.m-arrowRight:hover {
  background: #733db1;

  color: #fff;

  /* border-color: #FF5449 ; */
}

/* 推薦活動*/

.s-specialEvents {
  margin-bottom: 56px;
}

.m-specialList {
  margin-top: 25px;
}

.m-specialList__post {
  display: flex;

  flex-direction: column;

  align-items: center;
}

.m-specialList__post:first-child~div {
  margin-top: 30px;
}

.m-specialList__pic {
  min-height: 56vw;

  background-size: cover;

  background-position: 50%;

  background-repeat: no-repeat;

  width: 100%;
}

.m-specialList__infoBox {
  position: relative;

  background-color: #f8f8f8;

  transition: 0.6s cubic-bezier(0.45, 0, 0.55, 1);

  width: 100%;

  margin-left: 0;

  margin-right: 0;
}

.m-specialList__infoInner {
  padding-left: 3%;

  padding-right: 3%;

  padding-bottom: 40px;
}

.m-specialList__tag {
  display: flex;

  justify-content: flex-end;
}

.m-specialList__tag>span {
  padding: 8px 34px 6px;

  color: #fff;

  background-color: #733db1;

  transition: 0.6s cubic-bezier(0.45, 0, 0.55, 1);

  display: inline-block;
}

.m-specialList__tag-upComing>span {
  background-color: #536e47;
}

.m-specialList__txt {
  margin-top: 16px;

  color: #4d4d4d;

  transition: 0.6s cubic-bezier(0.45, 0, 0.55, 1);
}

.m-specialList__txt>h3 {
  line-height: 1.2;

  padding-bottom: 15px;

  font-weight: 600;

  margin: 0;

  /* 確保標題無預設 margin */
}

.m-specialList__txt>p {
  margin: 0;
}

.m-specialList__info {
  display: flex;

  flex-direction: row-reverse;

  justify-content: flex-end;

  flex-wrap: wrap-reverse;

  align-items: flex-end;

  gap: 12px;
}

.m-specialList__infoBox:hover {
  background-color: #733db1;
}

.m-specialList__infoBox:hover .m-specialList__tag>span {
  background-color: #fff;

  color: #733db1;
}

/* -------------------------------------------------- */

/* IE 兼容性樣式 (保留) */

@media (-ms-high-contrast: none),
screen and (-ms-high-contrast: active) {
  .m-specialList__info {
    align-items: flex-start;
  }
}

/* --- 響應式設計：768px 以上開始交錯 --- */

@media (min-width: 768px) {
  .m-specialList__post {
    align-items: center;

    flex-direction: row;
    /* 圖片和文字並排 */
  }

  .m-specialList__post:first-child~div {
    margin-top: 100px;
  }

  .m-specialList__post:nth-child(2n) {
    flex-direction: row-reverse;
    /* 第二個卡片文字區塊在左，圖片在右 */
  }

  .m-specialList__post:nth-child(2n) .m-specialList__infoBox {
    z-index: 1;

    margin-left: 0;

    margin-right: -16%;
    /* 資訊框向右偏移，與圖片重疊 */
  }

  .m-specialList__post:nth-child(2n) .m-specialList__tag {
    justify-content: flex-start;
    /* 標籤在文字區塊左側對齊 */
  }

  .m-specialList__infoBox {
    width: 50%;

    flex-shrink: 0;

    margin-left: -16%;
    /* 資訊框向左偏移，與圖片重疊 */
  }

  .m-specialList__infoBox:hover {
    background-color: #733db1;
  }

  .m-specialList__infoBox:hover .m-specialList__tag>span {
    background-color: #fff;

    color: #733db1;
  }

  /* 您先前詢問的，當 hover 時文字變色的效果也包含在此 */

  .m-specialList__infoBox:hover .m-specialList__txt {
    color: #fff;
  }

  .m-specialList__infoInner {
    padding-left: 9%;

    padding-right: 9%;

    padding-bottom: 40px;
  }

  .m-specialList__txt {
    margin-top: 32px;
  }

  .m-specialList__txt>h3 {
    line-height: 50px;

    padding-bottom: 20px;
  }

  .m-specialList__info {
    margin-top: 44px;
  }

  .m-specialList__pic {
    min-height: 530px;

    width: 66%;

    flex-shrink: 0;
  }
}

@media (min-width: 992px) {
  .m-specialList {
    margin-top: 50px;
  }

  .m-specialList__post {
    align-items: center;
  }

  .m-specialList__post:nth-child(2n) .m-specialList__infoBox {
    margin-right: -6%;
  }

  .m-specialList__infoBox {
    width: 40%;

    margin-left: -6%;
  }
}

.icon-ticket,
.icon-clock {
  font-style: normal;
}

/* 常設展列表 */

.s-permanentEvents {
  margin-bottom: 56px;
}

.m-permanentList {
  display: grid;

  grid-template-columns: repeat(4, 1fr);

  gap: 24px;
}

@media (max-width: 1024px) {
  .m-permanentList {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .m-permanentList {
    grid-template-columns: 1fr;
  }
}

.m-permanentList__item {
  background: #fff;

  border-radius: 8px;

  overflow: hidden;

  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);

  transition: all 0.3s;
}

.m-permanentList__item:hover {
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.12);

  transform: translateY(-4px);
}

.m-permanentList__item a {
  text-decoration: none;

  color: inherit;

  display: block;
}

.m-permanentList__img {
  width: 100%;


  overflow: hidden;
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
  font-size: 12px;

  color: #999;

  margin-bottom: 8px;

  letter-spacing: 1px;
}

.m-permanentList__content h4 {
  margin: 0 0 12px;

  font-size: 18px;

  font-weight: 600;

  color: #333;
}

.m-permanentList__content p {
  margin: 0;

  font-size: 14px;

  color: #666;

  line-height: 1.6;
}

/* 活動列表 */

.s-expoEvents {
  margin-bottom: 56px;
}

.m-eventlist {
  display: grid;

  gap: 20px;
}

.m-eventlist__list {
  text-decoration: none;

  color: inherit;
}

.m-eventlist__item {
  display: grid;

  grid-template-columns: 280px 1fr;

  gap: 24px;

  background: #fff;

  border-radius: 8px;

  overflow: hidden;

  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);

  transition: all 0.3s;
}

.m-eventlist__item:hover {
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.12);

  transform: translateY(-2px);
}

.m-eventlist__img {
  width: 280px;

  height: 200px;

  overflow: hidden;
}

.m-eventlist__img img {
  width: 100%;

  height: 100%;

  object-fit: cover;

  transition: transform 0.3s;
}

.m-eventlist__item:hover .m-eventlist__img img {
  transform: scale(1.05);
}

.m-eventlist__content {
  padding: 24px 24px 24px 0;

  display: flex;

  flex-direction: column;

  gap: 12px;
}

.m-eventlist__tag {
  display: inline-block;

  padding: 4px 12px;

  background: #4caf50;

  color: #fff;

  font-size: 11px;

  font-weight: 600;

  border-radius: 4px;

  letter-spacing: 1px;

  align-self: flex-start;
}

.m-eventlist__subtitle {
  font-size: 13px;

  color: #999;
}

.m-eventlist__subtitle span {
  margin: 0 8px;
}

.m-eventlist__title {
  margin: 0;

  font-size: 20px;

  font-weight: 600;

  color: #333;

  line-height: 1.4;
}

@media (max-width: 768px) {
  .m-eventlist__item {
    grid-template-columns: 1fr;
  }

  .m-eventlist__img {
    width: 100%;

    height: 180px;
  }

  .m-eventlist__content {
    padding: 20px;
  }

  .m-specialList__post {
    grid-template-columns: 1fr;
  }

  .m-specialList__pic {
    min-height: 240px;
  }

  .tagPanel {
    grid-template-columns: repeat(2, 1fr);
  }
}

/* 空結果 */

.s-empty {
  padding: 80px 0;
}

.emptyBox {
  text-align: center;
}

.emptyBox__item {
  margin-bottom: 24px;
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

/* Loading */

.m-loading {
  position: fixed;

  top: 0;

  left: 0;

  right: 0;

  bottom: 0;

  background: rgba(255, 255, 255, 0.9);

  display: flex;

  align-items: center;

  justify-content: center;

  z-index: 9999;
}

.loading-spinner {
  width: 50px;

  height: 50px;

  border: 4px solid #f0f0f0;

  border-top-color: #333;

  border-radius: 50%;

  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
