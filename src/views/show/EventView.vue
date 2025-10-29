<script setup>
import { ref, reactive, watch, onMounted, onBeforeUnmount } from "vue";
import { useRoute, useRouter } from "vue-router";
import BreadCrumb from "@/components/BreadCrumb.vue";
import EventCard from "@/components/EventCard.vue";

const API = "https://localhost:7231/api";
const route = useRoute();
const router = useRouter();

// ── 資料 ─────────────────────────────
const specialEvents = ref([]);// 推薦活動
const activities = ref([]);// 當期活動
const permanentEvents = ref([]);// 回顧活動
// ── UI 狀態 ────────────────────────────
const loading = ref(false);
const error = ref(null);
const openTime = ref(false);
const openTags = ref(false);
const timeBoxRef = ref(null);
const tagsBoxRef = ref(null);
// ── 搜尋／篩選 ─────────────────────────
const query = reactive({
  title: (route.query.title ?? "").toString(),
  startDate: (route.query.startDate ?? "").toString(),
  endDate: (route.query.endDate ?? "").toString(),
  tag: (route.query.tag ?? "").toString(),
});

const tags = ref([]);
const noResult = ref(false);
const searchInput = ref(query.keyword);

function clearKeyword() {
  query.title = "";
  searchInput.value = "";
  syncQueryToUrl();
}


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

function getDayOfWeek(dayIndex) {
  const days = ['日', '一', '二', '三', '四', '五', '六'];
  return `(${days[dayIndex]})`;
}

function formatSpecialEventTime(dateString) {
  if (!dateString) return '';

  const date = new Date(dateString);

  if (isNaN(date.getTime())) {
    console.warn(`[formatSpecialEventTime] 無效的日期字串: ${dateString}`);
    return dateString; // 無法解析時返回原始字串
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

// fetch JSON 小工具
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
    } catch {/* ignore */}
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

  isFree: it?.fee == "0" || it?.isFree,
});

// 載入資料
let abort;
async function load() {
  loading.value = true;
  error.value = null;
  noResult.value = false;
  abort?.abort();
  abort = new AbortController();
  const common = {
    title: (query.title ?? "").trim() || undefined,
    From: query.startDate || undefined,
    To: query.endDate || undefined,
    Tag: query.tag || undefined,
    IncludePast: false,
    IncludeFutureRegardlessStatus: true,
    Sort: "TimeAsc",
  };

  try {
    await loadFeatured();
    const [permanentResult, activityResult] = await Promise.all([
      getJSON(`/Events?${toQuery({ ...common, Page: 1, PageSize: 4, Status: "已結束" })}`, {
        signal: abort.signal,
      }),
      getJSON(`/Events?${toQuery({ ...common, Page: 1, PageSize: 20, Status: "報名中" })}`, {
        signal: abort.signal,
      }),
    ]);
    permanentEvents.value = (permanentResult?.items ?? []).map(mapToCard).reverse();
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
      specialEvents.value = [mapToCard(result.featured)];
    } else {
      specialEvents.value = [];
    }
  } catch (e) {
    console.error("[EventView] load featured error", e);
  }
}

// ── 標籤─────────────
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

// 同步網址
function syncQueryToUrl() {
  router.push({
    path: '/show/EventSearchView.vue',
    query: {
      title: query.title || undefined,
      startDate: query.startDate || undefined,
      endDate: query.endDate || undefined,
      tag: query.tag || undefined,
    },
  });
}

// 互動邏輯
function onSearch() {
  query.title = searchInput.value.trim();
  syncQueryToUrl();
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
}

function removeAllFilters() {
  query.title = "";
  searchInput.value = "";
  query.startDate = "";
  query.endDate = "";
  query.tag = "";
  syncQueryToUrl();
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
    query.title = (q.title ?? "").toString();
    searchInput.value = query.keyword;
    query.startDate = (q.startDate ?? "").toString();
    query.endDate = (q.endDate ?? "").toString();
    query.tag = (q.tag ?? "").toString();
  }
);

//重載入跳回最上面
onMounted(() => {
  window.scrollTo({top: 0, behavior:"smooth"});
  document.addEventListener("click", clickOutside);
  load();
  loadTags();
});

onBeforeUnmount(() => {
  document.removeEventListener("click", clickOutside);
  abort?.abort();
});

function formatPermanentEventTime(startDateStr, endDateStr) {
  if (!startDateStr) return '時間未定';

  const startDate = new Date(startDateStr);
  const startDayOfWeek = getDayOfWeek(startDate.getDay());
  const startY = startDate.getFullYear();
  const startM = String(startDate.getMonth() + 1).padStart(2, "0");
  const startD = String(startDate.getDate()).padStart(2, "0");
  const startTime = `${String(startDate.getHours()).padStart(2, "0")}:${String(startDate.getMinutes()).padStart(2, "0")}`;

  let formattedTime = `${startY}.${startM}.${startD} ${startDayOfWeek} ${startTime}`;
  if (endDateStr && endDateStr !== startDateStr) {
    const endDate = new Date(endDateStr);
    const endY = endDate.getFullYear();
    const endM = String(endDate.getMonth() + 1).padStart(2, "0");
    const endD = String(endDate.getDate()).padStart(2, "0");
    const endTime = `${String(endDate.getHours()).padStart(2, "0")}:${String(endDate.getMinutes()).padStart(2, "0")}`;
    formattedTime += ` ~ ${endM}.${endD} ${getDayOfWeek(endDate.getDay())} ${endTime}`;

  }

  return formattedTime;
}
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
        <div class="m-filter__search">
          <div class="m-filter__item">
            <input type="text" v-model="searchInput" @keyup.enter="onSearch" placeholder="關鍵字：親子、流星、望遠鏡..."
              class="m-filter__input" />
            <i class="fa-solid fa-magnifying-glass" style="color: #733db1"></i>
          </div>
        </div>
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
            <li v-if="query.keyword" @click="clearKeyword"> <i class="icon-close">✕</i>
              <p>關鍵字: {{ query.title }}</p>
            </li>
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

      <!-- 推薦區塊 -->
      <section v-if="!noResult && specialEvents.length > 0" class="s-specialEvents">
        <div class="m-titleBox">
          <div class="m-titleBox__txt">
            <h4 class="m-titleDeco"><span>推薦</span></h4>
            <h6>期間限定</h6>
          </div>
          <div class="m-titleBox__btn">
            <RouterLink to="/exhibitions/special" class="m-arrowRight">了解更多 <i class="fa-solid fa-meteor"
                style="color: #ff5449"></i></RouterLink>
          </div>
        </div>
        <div class="m-specialList">
          <div v-for="item in specialEvents" :key="item.no" class="m-specialList__post">
            <RouterLink :to="`/events/${item.no}`" class="m-specialList__pic"
              :style="{ backgroundImage: `url('/img/eventhomeheropic.jpg')` }">
            </RouterLink>
            <div class="m-specialList__infoBox">
              <RouterLink :to="`/events/${item.no}`" class="m-expoInfo">
                <div class="m-specialList__infoInner">
                  <div class="m-specialList__tag-preAnnounce">
                    <span>熱烈報名中</span>
                  </div>
                  <div class="m-specialList__txt">
                    <h3>{{ item.title }}</h3>
                    <p class="event-description">
                      戶外廣場變身浪漫觀星基地，共賞年度「雙子座流星雨」。<br>本館提供舒適專業配備、野餐墊及chill宇宙音樂，更有天文講師引導認識星座、尋找流星，並可透過高倍望遠鏡觀測行星。<br>一場在星空下共享科學與浪漫的冬夜饗宴。
                    </p>
                  </div>
                  <div class="m-specialList__info">
                    <div class="m-expoInfo__date">
                      <i class="fa-solid fa-clock" style="color: #958E98;"></i>
                      <span>{{ formatSpecialEventTime(item.startDate) }}</span>
                    </div>
                  </div>
                </div>
              </RouterLink>
            </div>
          </div>
        </div>
      </section>

      <!-- 當期活動區塊 -->
      <section v-if="!noResult && activities.length > 0" class="s-permanentEvents">
        <div class="m-titleBox">
          <div class="m-titleBox__txt">
            <h4 class="m-titleDeco"><span>當期</span></h4>
            <p>報名下一趟星際旅程</p>
          </div>
        </div>
        <div class="m-permanentList">
          <div v-for="item in activities" :key="item.no" class="m-permanentList__item">
            <RouterLink :to="`/events/${item.no}`">
              <div v-if="item.isFree" class="m-item__freeBadge"><i class="fa-solid fa-dollar-sign"
                  style="color: #ffffff;"></i>免費</div>
              <div class="m-permanentList__img">
                <img :src="item.image || '/img/eventcover.jpg'" :alt="item.title" />
              </div>
              <div class="m-permanentList__content">

                <h4>{{ item.title }}</h4>
                <div class="floorGuide"><i class="fa-solid fa-location-dot" style="color: #ff5449;"></i> {{
                  item.location || "展廳" }}</div>
                <div class="m-expoInfo__date">
                  <i class="fa-solid fa-clock" style="color: #958e98;"></i>
                  <span>{{ formatPermanentEventTime(item.startDate) }}</span>
                </div>
              </div>
            </RouterLink>
          </div>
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
                <h4>{{ item.title }}</h4>
                <div class="floorGuide"><i class="fa-solid fa-location-dot" style="color: #ff5449;"></i>{{ item.location
                  || "展廳" }}</div>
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
  /* border-radius: 8px; */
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
  /* border-radius: 8px; */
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
  /* border-radius: 4px; */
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
  /* border-radius: 8px; */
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
  /* border-radius: 6px; */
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
  /* border-radius: 8px; */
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
  /* border-radius: 20px; */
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
  /* border-radius: 20px; */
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
  color: whitesmoke;
}

.m-arrowRight {
  padding: 10px 24px;
  background: transparent;
  border: 2px solid #733db1;
  /* border-radius: 20px; */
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
.m-expoInfo {
  text-decoration: none;
  color: inherit;
}

.m-expoInfo:hover {
  text-decoration: none;
}

.s-specialEvents {
  margin-bottom: 56px;
  color: #948F94;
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

.m-specialList__tag-preAnnounce {
  display: flex;
  justify-content: flex-end;
}

.m-specialList__tag-preAnnounce>span {
  padding: 8px 34px 6px;
  color: #fff;
  background-color: #FF5449;
  transition: 0.6s cubic-bezier(0.45, 0, 0.55, 1);
  display: inline-block;
}

.m-specialList__infoBox:hover .m-specialList__tag-preAnnounce>span {
  background-color: #FF5449;
  color: #fff;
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
}

.m-specialList__txt>p {
  margin: 0;
  color: whitesmoke;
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

.m-specialList__infoBox:hover .m-expoInfo__date {
  color: #fff;
}

.m-specialList__infoBox:hover .m-expoInfo__date i {
  color: #fff !important;
  margin-right: 8px;
}

.m-expoInfo__date.hover {
  color: #fff;
}

.m-expoInfo__date i {
  margin-right: 8px;
  font-style: normal;
  color: #958E98;
}
/* -------------------------------------------------- */

/* IE 兼容性樣式 (保留) */
@media (-ms-high-contrast: none),
screen and (-ms-high-contrast: active) {
  .m-specialList__info {
    align-items: flex-start;
  }
}

/*響應式設計*/
@media (min-width: 768px) {
  .m-specialList__post {
    align-items: center;
    flex-direction: row;
  }

  .m-specialList__post:first-child~div {
    margin-top: 100px;
  }

  .m-specialList__post:nth-child(2n) {
    flex-direction: row-reverse;
  }

  .m-specialList__post:nth-child(2n) .m-specialList__infoBox {
    z-index: 1;
    margin-left: 0;
    margin-right: -16%;
  }

  .m-specialList__post:nth-child(2n) .m-specialList__tag {
    justify-content: flex-start;
  }

  .m-specialList__infoBox {
    width: 50%;
    flex-shrink: 0;
    margin-left: -16%;
  }

  .m-specialList__infoBox:hover {
    background-color: #733db1;
  }

  .m-specialList__infoBox:hover .m-specialList__tag>span {
    background-color: #fff;
    color: #733db1;
  }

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

.m-specialList__txt .event-description {
  font-size: 14px;
  color: inherit;
  line-height: 1.6;
  margin-bottom: 10px;
}

.m-specialList__infoBox:hover .event-description {
  color: #fff;
}

.m-specialList__txt>h3:hover {
  color: whitesmoke;
}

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
  /* border-radius: 8px; */
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s;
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
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 5;
  min-width: 60px;
  height: 30px;
  background-color: #FF5449;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 16px;
  text-align: center;
  line-height: 1;
  padding: 0 8px;
  transform: translate(0, 0);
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
}

.m-permanentList__item:hover .m-permanentList__content {
  color: #fff;
}

.m-permanentList__item:hover .m-permanentList__content h4 {
  color: #fff;
}

.m-permanentList__content p {
  margin: 0;
  font-size: 14px;
  color: #666;
  line-height: 1.6;
  transition: color 0.3s;
}

.m-permanentList__item:hover .m-permanentList__content p {
  color: #f0e6ff;
}

.m-permanentList__item:hover .floorGuide {
  color: #fff;
}

.m-permanentList__item:hover .m-expoInfo__priceFree {
  color: #fff;
}

.m-permanentList__item:hover .m-expoInfo__priceFree i {
  color: #fff !important;
}

.m-permanentList__item:hover .m-expoInfo__date i {
  color: #fff !important;
}

.m-permanentList__item:hover .m-expoInfo__date span {
  color: #fff;
}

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
  /* border-radius: 8px; */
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
  /* border-radius: 4px; */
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

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.m-filter__search {
  min-width: 250px;
}

.m-filter__search .m-filter__item {
  border-color: #733db1;
  box-shadow: 0 0 0 2px rgba(115, 61, 177, 0.2);
}

.m-filter__search .m-filter__item:hover {
  border-color: #5a2e8a;
}

.m-filter__input {
  border: none;
  outline: none;
  background: transparent;
  font-size: 15px;
  color: #333;
  flex-grow: 1;
  padding: 0;
  margin: 0;
}

.m-filter__input::placeholder {
  color: #aaa;
}

.m-filter {
  display: flex;
  gap: 16px;
  margin-bottom: 24px;
  flex-wrap: wrap;
  align-items: center;
}
</style>
