<script setup>
import { ref, reactive, watch, onMounted, onBeforeUnmount } from "vue";
import { useRoute, useRouter } from "vue-router";
import BreadCrumb from "@/components/BreadCrumb.vue";
import AOS from "aos";
import "aos/dist/aos.css";

const API = "https://localhost:7231/api";
const route = useRoute();
const router = useRouter();
const specialEvents = ref([]);
const activities = ref([]);
const permanentEvents = ref([]);
const loading = ref(false);
const error = ref(null);

const query = reactive({ tag: (route.query.tag ?? "").toString() });
const tags = ref([]);
const noResult = ref(false);


onMounted(() => {
  window.scrollTo({ top: 0, behavior: "auto" });
  load();
  loadTags();
  AOS.init({
    duration: 1000,
    once: false,
    mirror: true,
  });
});

onBeforeUnmount(() => {
  abort?.abort();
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

function getDayOfWeek(dayIndex) {
  const days = ['日', '一', '二', '三', '四', '五', '六'];
  return `(${days[dayIndex]})`;
}

function formatSpecialEventTime(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) { console.warn(`[formatSpecialEventTime] 無效的日期字串: ${dateString}`); return dateString; }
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
  isFull: it?.status === "已額滿" || it?.Status === "已額滿",
});

let abort;
async function load() {
  loading.value = true; error.value = null; noResult.value = false;
  abort?.abort();
  abort = new AbortController();
  const common = { Tag: query.tag || undefined, IncludePast: false, IncludeFutureRegardlessStatus: true, Sort: "TimeAsc" };

  const SPECIFIC_EVENT_NO = 157;

  try {
    await loadFeatured();


    const [permanentResult, activityResult, specificActivityResult] = await Promise.all([

      getJSON(`/Events?${toQuery({ ...common, Page: 1, PageSize: 4, Status: "已結束" })}`, { signal: abort.signal }),

      getJSON(`/Events?${toQuery({ ...common, Page: 1, PageSize: 20, Status: "報名中" })}`, { signal: abort.signal }),

      getJSON(`/Events?${toQuery({ No: SPECIFIC_EVENT_NO, Page: 1, PageSize: 1 })}`, { signal: abort.signal }),
    ]);


    permanentEvents.value = (permanentResult?.items || []).map(mapToCard).reverse();


    let specificEventItem = (specificActivityResult?.items || [])[0];


    if (specificEventItem) {
      specificEventItem.Status = "已額滿";
      specificEventItem.status = "已額滿";
    }

    let allActivities = (activityResult?.items || []);

    if (specificEventItem && !allActivities.some(a => (a.no || a.No) === SPECIFIC_EVENT_NO)) {
      allActivities.push(specificEventItem);
    }

    allActivities.sort((a, b) => {
      const dateA = new Date(a.startDate || a.StartDate).getTime();
      const dateB = new Date(b.startDate || b.StartDate).getTime();
      return dateA - dateB;
    });

    activities.value = allActivities.map(mapToCard);

    noResult.value = specialEvents.value.length === 0 && permanentEvents.value.length === 0 && activities.value.length === 0;

  } catch (e) {
    if (e.name === "AbortError") return;
    console.error("[EventView] load error", e);
    error.value = e?.message || "發生未知錯誤";
    specialEvents.value = []; permanentEvents.value = []; activities.value = [];
  } finally {
    loading.value = false;
    AOS.refreshHard();
  }
}

async function loadFeatured() {
  try {
    const result = await getJSON("/Events/home-blocks", { signal: abort.signal });
    if (result?.featured) { specialEvents.value = [mapToCard(result.featured)]; }
    else { specialEvents.value = []; }
  } catch (e) { console.error("[EventView] load featured error", e); }
}

async function loadTags() {
  try {
    const result = await getJSON("/Tags", { signal: abort.signal });
    const data = Array.isArray(result) ? result : [];

    tags.value = data.map((t) => ({
      no: t.No || t.no,
      name: t.Name || t.name
    }));

    console.log("[Tags Loaded] Count:", tags.value.length, tags.value);

  } catch (e) {
    console.error("[EventView] load tags error", e);
    tags.value = [];
  }
}

function syncQueryToUrl() {
  router.push({ query: { tag: query.tag || undefined, }, });
}

function onSelectTag(t) {
  query.tag = t?.name || t;
  router.push({ path: "/show/event/event-filter", query: { tag: query.tag || undefined, }, });
}

function clearTag() {
  query.tag = "";
  router.push({ path: "/show/event-filter", query: { tag: undefined, }, });
}

function removeAllFilters() {
  query.tag = "";
  syncQueryToUrl();
}

watch(() => route.query, (q) => {
  query.tag = (q.tag ?? "").toString();
  if (route.path === '/show/EventFilterView.vue' || route.path === '/show/event-filter') {
    load();
    loadTags();
  }
}, { deep: true });

function formatPermanentEventTime(startDateStr) {
  if (!startDateStr) return '時間未定';
  const startDate = new Date(startDateStr);
  const startDayOfWeek = getDayOfWeek(startDate.getDay());
  const startY = startDate.getFullYear();
  const startM = String(startDate.getMonth() + 1).padStart(2, "0");
  const startD = String(startDate.getDate()).padStart(2, "0");
  const startTime = `${String(startDate.getHours()).padStart(2, "0")}:${String(startDate.getMinutes()).padStart(2, "0")}`;
  let formattedTime = `${startY}.${startM}.${startD} ${startDayOfWeek} ${startTime}`;
  return formattedTime;
}
</script>

<template>
  <div class="page">
    <section class="about-hero">
      <div class="overlayAbout">
        <span class="text-center m-0">活動總覽</span>
      </div>
    </section>
    <div class="container text-white mt-2 mb-5">
      <BreadCrumb />
      <section class="m-filter-tags-direct" data-aos="fade-up" data-aos-duration="1000">
        <RouterLink v-for="tag in tags" :key="tag.no || tag.name"
          :to="{ path: '/show/event-filter', query: { tag: tag.name } }"
          :class="['m-arrowRight-tags', { 'm-arrowRight-tags--active': query.tag === tag.name }]"
          @click.prevent="onSelectTag(tag)">
          {{ tag.name }}
        </RouterLink>
      </section>

      <section v-if="route.path === '/show/event-filter' && (route.query.tag)" class="m-searchPanel">
        <div class="searchPanel">
          <p class="searchPanel__title">篩選條件:</p>
          <ul class="searchPanel__list">
            <li v-if="query.tag"><i class="icon-close">✕</i>
              <p>{{ query.tag }}</p><span @click="clearTag" style="cursor: pointer;">(清除)</span>
            </li>
          </ul>
          <div class="searchPanel__btn"><button class="m-button-clear" @click="removeAllFilters">清除所有篩選</button></div>
        </div>
      </section>

      <div v-if="loading" class="s-loading-placeholder">
        <div class="container text-white text-center"
          style="min-height: 500px; padding: 56px 0; display: flex; align-items: center; justify-content: center;">
          <h4 style="color: #AE97C7;">活動內容載入中...</h4>
        </div>
      </div>

      <template v-else>

        <section v-if="specialEvents.length > 0" class="s-specialEvents">
          <div class="m-titleBox">
            <div class="m-titleBox__txt" data-aos="fade-right">
              <h4 class="m-titleDeco"><span>推薦</span></h4>
              <h6>期間限定</h6>
            </div>
          </div>
          <div class="m-specialList">
            <div v-for="item in specialEvents" :key="item.no" class="m-specialList__post">
              <RouterLink :to="{ name: 'event-detail', params: { no: item.no } }" class="m-specialList__pic"
                :style="{ backgroundImage: `url('/img/eventhomeheropic.jpg')` }" data-aos="fade-right"
                data-aos-delay="200"></RouterLink>
              <div class="m-specialList__infoBox" data-aos="fade-left" data-aos-delay="100">
                <RouterLink :to="{ name: 'event-detail', params: { no: item.no } }" class="m-expoInfo">
                  <div class="m-specialList__infoInner">
                    <div class="m-specialList__tag-preAnnounce"><span>熱烈報名中</span></div>
                    <div class="m-specialList__txt">
                      <h3>{{ item.title }}</h3>
                      <p class="event-description">
                        戶外廣場變身浪漫觀星基地，共賞年度「雙子座流星雨」。<br>本館提供舒適專業配備、野餐墊及chill宇宙音樂，更有天文講師引導認識星座、尋找流星，並可透過高倍望遠鏡觀測行星。<br>一場在星空下共享科學與浪漫的冬夜饗宴。
                      </p>
                    </div>
                    <div class="m-specialList__info">
                      <div class="m-expoInfo__date"><i class="fa-solid fa-clock" style="color: #958E98;"></i><span>{{
                        formatSpecialEventTime(item.startDate) }}</span></div>
                    </div>
                  </div>
                </RouterLink>
              </div>
            </div>
          </div>
        </section>

        <section v-if="activities.length > 0" class="s-permanentEvents">
          <div class="m-titleBox">
          <div class="m-titleBox__txt" data-aos="fade-right" data-aos-delay="200">
            <h4 class="m-titleDeco"><span>當期</span></h4>
            <p>報名下一趟星際旅程</p>
          </div>
        </div>
          <div class="m-permanentList">
            <div v-for="item in activities" :key="item.no" class="m-permanentList__item" data-aos="flip-right"
              data-aos-delay="200">
              <RouterLink :to="{ name: 'event-detail', params: { no: item.no } }">
                <div class="m-permanentList__img">
                  <img :src="item.image || '/img/eventcover.jpg'" :alt="item.title" loading="lazy" />
                </div>

                <div v-if="item.isFree" class="free-stamp-logo"></div>

                <div v-if="item.isFull" class="full-stamp-logo"></div>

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
        </section>

        <section v-if="permanentEvents.length > 0" class="s-permanentEvents">
          <div class="m-titleBox">
            <div class="m-titleBox__txt" data-aos="fade-right" data-aos-delay="200">
              <h4 class="m-titleDeco"><span>回顧</span></h4>
              <p>重溫星空下的美好</p>
            </div>
            <div class="m-titleBox__btn">
              <RouterLink :to="{ name: 'event-past' }" class="m-arrowRight" data-aos="fade-left" data-aos-delay="200">
                了解更多
                <i class="fa-solid fa-satellite" style="color: #ff5449"></i>
              </RouterLink>
            </div>
          </div>
          <div class="m-permanentList">
            <div v-for="item in permanentEvents" :key="item.no" class="m-permanentList__item" data-aos="flip-right"
              data-aos-delay="200">
              <RouterLink :to="{ name: 'event-detail', params: { no: item.no } }">
                <div class="m-permanentList__img"><img :src="item.image || '/img/eventcover.jpg'" :alt="item.title"
                    loading="lazy" />
                </div>
                <div class="m-permanentList__content">
                  <h4>{{ item.title }}</h4>
                  <div class="floorGuide"><i class="fa-solid fa-location-dot" style="color: #ff5449;"></i>{{
                    item.location
                    || "展廳" }}</div>
                </div>
              </RouterLink>
            </div>
          </div>
        </section>

        <section v-if="noResult" class="s-empty">
          <div class="emptyBox">
            <div class="emptyBox__item"><span>0</span>
              <p>Result</p>
            </div>
            <p>無符合條件的項目，請重新設定篩選條件</p>
          </div>
        </section>
      </template>
    </div>
  </div>
</template>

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

.m-filter-tags-direct {
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
  flex-wrap: wrap;
  align-items: center;
}

.m-filter__tag-item {
  padding: 10px 16px;
  background: url("/img/NicePng_ticket-png_364966.png") center center / contain no-repeat;
  border: none;
  color: #333;
  font-size: 14px;
  display: inline-block;
  justify-content: center;
  align-items: center;
  height: auto !important;
  min-height: 0;
  line-height: normal;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
  text-decoration: none;
  white-space: nowrap;
}

.m-filter-tags-direct .m-filter__tag-item {
  padding: 10px 16px;
  border: none;
  cursor: pointer;
  transition: all 0.2s;
  text-decoration: none;
  color: #333 !important;
  font-size: 14px;
  border-radius: 0;
  white-space: nowrap;
  display: block;
  text-align: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  height: auto !important;
  min-height: 42px;
  line-height: 1.5;
}

.m-filter__tag-item:hover {
  border-color: #733db1;
  color: #733db1;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.m-filter__tag-item--active {
  border-color: #733db1 !important;
  background: #733db1 !important;
  color: #fff !important;
  box-shadow: 0 4px 8px rgba(115, 61, 177, 0.3);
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

.s-specialEvents {
  margin-bottom: 56px;
  color: #948F94;
}

.m-specialList {
  margin-top: 25px;
}

.m-specialList__post {
  display: flex;
  align-items: center;
  flex-direction: column;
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

@media(-ms-high-contrast:none), screen and(-ms-high-contrast:active) {
  .m-specialList__info {
    align-items: flex-start;
  }
}

@media(min-width:768px) {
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

@media(min-width:992px) {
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

.m-permanentList__item:hover .m-expoInfo__priceFree i {
  color: #fff !important;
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

@media(max-width:768px) {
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

.m-arrowRight-tags {
  padding: 8px 8px;
  background: transparent;
  border: 2px solid #733db193;
  color: #AE97C7;
  font-size: 16px;
  text-decoration: none;
  transition: all 0.2s;
  white-space: nowrap;
}

.m-arrowRight-tags:hover {
  background: #733db1;
  color: #fff;
  border-color: #D4EBFF;
}

.m-arrowRight-tags--active {
  background: #733db1 !important;
  color: #fff !important;
  border-color: white;
  box-shadow: 0 2px 4px rgba(115, 61, 177, 0.5);
}

.full-stamp-logo {
  position: absolute;
  bottom: 10px;
  right: 10px;
  width: 70px;
  height: 70px;
  z-index: 5;
  background: url("/img/fullLogo.jpg") center center / contain no-repeat;
  transform: rotate(-15deg);
  opacity: 0.95;
  pointer-events: none;
}


@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.m-expoInfo__date {
  color: #958E98;
}
</style>
