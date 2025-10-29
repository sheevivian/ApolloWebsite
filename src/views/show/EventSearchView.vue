<script setup>
import { ref, reactive, watch, onMounted, onBeforeUnmount } from "vue";
import { useRoute } from "vue-router";
import BreadCrumb from "../../components/BreadCrumb.vue";

const API = "https://localhost:7231/api";
const route = useRoute();

// ── 資料 ─────────────────────────────
const specialEvents = ref([]);// 推薦活動
const activities = ref([]); // 當期活動
const permanentEvents = ref([]); // 回顧活動

// ── UI 狀態 ───────────────────────────
const loading = ref(false);
const error = ref(null);
const noResult = ref(false);

// ── 搜尋／篩選 ─────────────────────────
const query = reactive({
  title: (route.query.title ?? "").toString(),
  startDate: (route.query.startDate ?? "").toString(),
  endDate: (route.query.endDate ?? "").toString(),
  tag: (route.query.tag ?? "").toString(),
});

const searchInput = ref(query.title);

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
    const endM = String(endDate.getMonth() + 1).padStart(2, "0");
    const endD = String(endDate.getDate()).padStart(2, "0");
    const endTime = `${String(endDate.getHours()).padStart(2, "0")}:${String(endDate.getMinutes()).padStart(2, "0")}`;
    formattedTime += ` ~ ${endM}.${endD} ${getDayOfWeek(endDate.getDay())} ${endTime}`;

  }

  return formattedTime;
}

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
    } catch {/* ignore */ }
    throw new Error(msg);
  }
  return res.json();
}
const mapToCard = (it) => ({
  no: it?.no ?? it?.No ?? it?.eventNo ?? it?.Event_No,
  title: it?.title ?? it?.title,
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
    IncludePast: true,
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
    console.error("[EventSearchView] load error", e);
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
    console.error("[EventSearchView] load featured error", e);
  }
}
// =====================================================

// 路由參數改變時，自動觸發載入
watch(
 () => route.query,
 (q) => {
 query.title = (q.title ?? "").toString();
 searchInput.value = query.title;
 query.startDate = (q.startDate ?? "").toString();
 query.endDate = (q.endDate ?? "").toString();
query.tag = (q.tag ?? "").toString();
load();
 },
 { immediate: true }
);

onMounted(() => {
window.scrollTo({top: 0, behavior:"smooth"});
});

onBeforeUnmount(() => {
  abort?.abort();
});
</script>

<template>
  <div class="page">
    <section class="hero">
      <div class="hero__overlay">
        <p class="hero__title">活動搜尋結果</p>
        <h1 v-if="query.title" style="font-size: 36px; letter-spacing: 4px;">
          關鍵字: {{ query.title }}
        </h1>
      </div>
    </section>

    <div class="page__container">
      <BreadCrumb />

      <section v-if="query.startDate || query.tag || query.title" class="m-searchPanel">
        <div class="searchPanel">
          <p class="searchPanel__title">搜尋條件:</p>
          <ul class="searchPanel__list">
            <li v-if="query.title">
              <p>關鍵字: {{ query.title }}</p>
            </li>
            <li v-if="query.startDate">
              <p>{{ query.startDate }}</p>
            </li>
            <li v-if="query.tag">
              <p>{{ query.tag }}</p>
            </li>
          </ul>
        </div>
      </section>

      <div v-if="loading" class="m-loading">Loading...</div>
      <div v-if="error" class="error-message">{{ error }}</div>

      <section v-if="activities.length > 0" class="s-permanentEvents">
        <div class="m-titleBox">
          <div class="m-titleBox__txt">
            <h4 class="m-titleDeco"><span>當期活動</span></h4>
          </div>
        </div>
        <div class="m-permanentList">
          <div v-for="item in activities" :key="item.no" class="m-permanentList__item">
            <RouterLink :to="`/events/${item.no}`">
            </RouterLink>
          </div>
        </div>
      </section>

      <section v-if="permanentEvents.length > 0" class="s-permanentEvents">
        <div class="m-titleBox">
          <div class="m-titleBox__txt">
            <h4 class="m-titleDeco"><span>回顧活動</span></h4>
          </div>
        </div>
        <div class="m-permanentList">
          <div v-for="item in permanentEvents" :key="item.no" class="m-permanentList__item">
            <RouterLink :to="`/events/${item.no}`">
            </RouterLink>
          </div>
        </div>
      </section>

      <section v-if="noResult && !loading" class="s-empty">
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
/* =============== 頁首區（背景圖固定） =============== */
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
  transition: background 0.2s;
}

.searchPanel__list li p {
  margin: 0;
  font-size: 13px;
  color: #333;
}

.m-titleBox {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 24px;
  padding-bottom: 16px;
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

</style>
