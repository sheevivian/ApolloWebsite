<script setup>
import { ref, reactive, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BreadCrumb from '@/components/BreadCrumb.vue'
import EventCard from '@/components/EventCard.vue'

const API = 'https://localhost:7231/api'

const route = useRoute()
const router = useRouter()

// ── 資料 ─────────────────────────────
const specialEvents = ref([])   // 特展
const permanentEvents = ref([]) // 常設展
const activities = ref([])      // 活動與節目

// ── UI 狀態 ───────────────────────────────────────
const loading = ref(false)
const error = ref(null)

const openTime = ref(false)
const openTags = ref(false)
const timeBoxRef = ref(null)
const tagsBoxRef = ref(null)

// ── 搜尋／篩選 ─────────────────────────
const query = reactive({
  keyword: (route.query.keyword ?? '').toString(),
  startDate: (route.query.startDate ?? '').toString(),
  endDate: (route.query.endDate ?? '').toString(),
  tag: (route.query.tag ?? '').toString()
})

const tags = ref([])
const noResult = ref(false)

// ── 小工具：日期與 QueryString ─────────────────────
function fmtLocal(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function toQuery(obj) {
  const p = new URLSearchParams()
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null || v === '') continue
    if (Array.isArray(v)) p.append(k, v.join(','))
    else p.append(k, v)
  }
  return p.toString()
}

// ── 小工具：fetch 包裝（參考你組員，但加上錯誤解析/取消請求） ──
async function getJSON(path, { signal } = {}) {
  const res = await fetch(`${API}${path}`, {
    method: 'GET',
    headers: { 'Accept': 'application/json' },
    signal
  })
  if (!res.ok) {
    let msg = `HTTP ${res.status}`
    try {
      const problem = await res.json()
      msg = problem?.detail || problem?.title || msg
    } catch { /* ignore */ }
    throw new Error(msg)
  }
  return res.json()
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
  isFree: it?.fee === '免費' || it?.isFree
})

// ── 載入資料（直接打 EventsController：GET /api/Events） ─────────
let abort // 取消前一次請求，避免連點抖動
async function load() {
  loading.value = true
  error.value = null
  noResult.value = false
  abort?.abort()
  abort = new AbortController()

  // 你原本 listEvents 的參數對映：Page, PageSize, Category, Q, From, To, Tag, IncludePast, IncludeFutureRegardlessStatus
  const common = {
    Q: (query.keyword ?? '').trim() || undefined,
    From: query.startDate || undefined,
    To: query.endDate || undefined,
    Tag: query.tag || undefined,
    IncludePast: false,
    IncludeFutureRegardlessStatus: true, // 你原本 includeFuture: true
    Sort: 'TimeAsc'
  }

  try {
    const [specialResult, permanentResult, activityResult] = await Promise.all([
      getJSON(`/Events?${toQuery({ ...common, Page: 1, PageSize: 3, Category: '特展' })}`, { signal: abort.signal }),
      getJSON(`/Events?${toQuery({ ...common, Page: 1, PageSize: 4, Category: '常設展' })}`, { signal: abort.signal }),
      getJSON(`/Events?${toQuery({ ...common, Page: 1, PageSize: 20, Category: '活動' })}`, { signal: abort.signal })
    ])

    specialEvents.value   = (specialResult?.items ?? []).map(mapToCard)
    permanentEvents.value = (permanentResult?.items ?? []).map(mapToCard)
    activities.value      = (activityResult?.items ?? []).map(mapToCard)

    noResult.value = specialEvents.value.length === 0 &&
                     permanentEvents.value.length === 0 &&
                     activities.value.length === 0

  } catch (e) {
    if (e.name === 'AbortError') return
    console.error('[EventView] load error', e)
    error.value = e?.message || '發生未知錯誤'
    specialEvents.value = []
    permanentEvents.value = []
    activities.value = []
  } finally {
    loading.value = false
  }
}

// ── 標籤（如果你暫時沒有 Controller，就先給空陣列） ─────────────
async function loadTags() {
  try {
    // 若未來有 /api/EventTags 或 /api/Events/tags，可在這裡改成：
    // const data = await getJSON('/EventTags')
    const data = []
    tags.value = (data || []).map(t => ({ no: t.no ?? t.No, name: t.name ?? t.Name ?? t }))
  } catch {
    tags.value = []
  }
}

// ── 同步網址 ───────────────────────────────────────
function syncQueryToUrl() {
  router.replace({
    query: {
      keyword: query.keyword || undefined,
      startDate: query.startDate || undefined,
      endDate: query.endDate || undefined,
      tag: query.tag || undefined
    }
  })
}

// ── 互動邏輯 ──────────────────────
function onSearch() {
  syncQueryToUrl()
  load()
}

function setDay(dayOffset) {
  const base = new Date()
  base.setHours(0, 0, 0, 0)
  base.setDate(base.getDate() + dayOffset)
  const d = fmtLocal(base)
  query.startDate = d
  query.endDate = d
  openTime.value = false
  syncQueryToUrl()
  load()
}

function clearDate() {
  query.startDate = ''
  query.endDate = ''
  openTime.value = false
  syncQueryToUrl()
  load()
}

function onSelectTag(t) {
  query.tag = t?.name ?? t
  openTags.value = false
  syncQueryToUrl()
  load()
}

function clearTag() {
  query.tag = ''
  openTags.value = false
  syncQueryToUrl()
  load()
}

function removeAllFilters() {
  query.keyword = ''
  query.startDate = ''
  query.endDate = ''
  query.tag = ''
  syncQueryToUrl()
  load()
}

function toggleTime() { openTime.value = !openTime.value; openTags.value = false }
function toggleTags() { openTags.value = !openTags.value; openTime.value = false }

function clickOutside(e) {
  const t = e.target
  if (openTime.value && timeBoxRef.value && !timeBoxRef.value.contains(t)) openTime.value = false
  if (openTags.value && tagsBoxRef.value && !tagsBoxRef.value.contains(t)) openTags.value = false
}

// 路由參數改變時，同步本地查詢狀態
watch(() => route.query, (q) => {
  query.keyword = (q.keyword ?? '').toString()
  query.startDate = (q.startDate ?? '').toString()
  query.endDate = (q.endDate ?? '').toString()
  query.tag = (q.tag ?? '').toString()
})

onMounted(() => {
  document.addEventListener('click', clickOutside)
  load()
  loadTags()
})

onBeforeUnmount(() => {
  document.removeEventListener('click', clickOutside)
  abort?.abort()
})
</script>


<template>
  <div class="page">
    <!-- Hero -->
    <section class="hero">
      <div class="hero__overlay">
        <p class="hero__title">最新活動總覽</p>
      </div>
    </section>

    <div class="page__container">
      <BreadCrumb class="page__breadcrumb" />

      <!-- 篩選工具列 -->
      <section class="m-filter">
        <div class="m-filter__date" ref="timeBoxRef">
          <div class="m-filter__item" @click="toggleTime">
            <h6>選擇日期</h6>
            <i class="icon-calendar">📅</i>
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
            <i class="icon-arrow">▼</i>
          </div>
          <div v-if="openTags" class="m-filter__tagPanel">
            <ul class="tagPanel">
              <li v-for="tag in tags" :key="tag.no || tag.name"
                  class="tagPanel__item"
                  @click="onSelectTag(tag)">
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
            <h4 class="m-titleDeco"><span>特展</span></h4>
            <p>期間限定</p>
          </div>
          <div class="m-titleBox__btn">
            <RouterLink to="/exhibitions/special" class="m-arrowRight">了解更多</RouterLink>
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
                      <span>{{ item.startDate }}<span v-if="item.endDate"> - {{ item.endDate }}</span></span>
                    </div>
                  </div>
                </div>
              </RouterLink>
            </div>
          </div>
        </div>
      </section>

      <!-- 常設展區塊 -->
      <section v-if="!noResult && permanentEvents.length > 0" class="s-permanentEvents">
        <div class="m-titleBox">
          <div class="m-titleBox__txt">
            <h4 class="m-titleDeco"><span>常設展</span></h4>
            <p>常態展出 - 一票暢遊四大主題</p>
          </div>
          <div class="m-titleBox__btn">
            <RouterLink to="/exhibitions/permanent" class="m-arrowRight">了解更多</RouterLink>
          </div>
        </div>
        <div class="m-permanentList">
          <div v-for="item in permanentEvents" :key="item.no" class="m-permanentList__item">
            <RouterLink :to="`/events/${item.no}`">
              <div class="m-permanentList__img">
                <img :src="item.image || '/img/eventcover.jpg'" :alt="item.title">
              </div>
              <div class="m-permanentList__content">
                <div class="floorGuide">{{ item.location || '展廳' }}</div>
                <h4>{{ item.title }}</h4>
                <p>{{ item.category }}</p>
              </div>
            </RouterLink>
          </div>
        </div>
      </section>

      <!-- 活動與節目區塊 -->
      <section v-if="!noResult && activities.length > 0" class="s-expoEvents">
        <div class="m-titleBox">
          <div class="m-titleBox__txt">
            <h4 class="m-titleDeco"><span>活動與節目</span></h4>
          </div>
          <div class="m-titleBox__btn">
            <RouterLink to="/events/all" class="m-arrowRight">了解更多</RouterLink>
          </div>
        </div>
        <div class="m-eventlist">
          <RouterLink v-for="item in activities" :key="item.no"
                     :to="`/events/${item.no}`"
                     class="m-eventlist__list">
            <div class="m-eventlist__item">
              <div class="m-eventlist__img">
                <img :src="item.image || '/img/eventcover.jpg'" :alt="item.title">
              </div>
              <div class="m-eventlist__content">
                <span v-if="item.tag" class="m-eventlist__tag">{{ item.tag }}</span>
                <div class="m-eventlist__subtitle">
                  {{ item.type || '活動' }}<span>│</span>{{ item.location || '博物館' }}
                </div>
                <h5 class="m-eventlist__title">{{ item.title }}</h5>
                <div v-if="item.isFree" class="m-expoInfo__priceFree">
                  <i class="icon-ticket">🎫</i>
                  <span>免費入場</span>
                </div>
                <div class="m-expoInfo__date">
                  <i class="icon-clock">🕒</i>
                  <span>{{ item.startDate }}<span v-if="item.endDate"> - {{ item.endDate }}</span></span>
                </div>
              </div>
            </div>
          </RouterLink>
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
  background: #f2f2f2;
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
  background: url('/img/eventcover.jpg') center bottom / cover no-repeat;
}

.hero__overlay {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgba(0, 0, 0, .3);
}

.hero__title {
  margin: 0;
  font-size: 56px;
  font-weight: 600;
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
  transition: all .2s;
}

.m-filter__item:hover {
  border-color: #999;
  box-shadow: 0 2px 8px rgba(0,0,0,.08);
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
  box-shadow: 0 4px 16px rgba(0,0,0,.12);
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
  transition: background .2s;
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
  box-shadow: 0 4px 16px rgba(0,0,0,.12);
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
  transition: all .2s;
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
  transition: background .2s;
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
  transition: all .2s;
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
  border-bottom: 2px solid #ddd;
}

.m-titleBox__txt h4 {
  margin: 0 0 8px;
  font-size: 28px;
  font-weight: 600;
  color: #333;
  letter-spacing: 4px;
}

.m-titleDeco span {
  position: relative;
}

.m-titleBox__txt p {
  margin: 0;
  font-size: 14px;
  color: #666;
}

.m-arrowRight {
  padding: 10px 24px;
  background: transparent;
  border: 1px solid #999;
  border-radius: 20px;
  color: #333;
  font-size: 14px;
  text-decoration: none;
  transition: all .2s;
  white-space: nowrap;
}

.m-arrowRight:hover {
  background: #333;
  color: #fff;
  border-color: #333;
}

/* 特展列表 */
.s-specialEvents {
  margin-bottom: 56px;
}

.m-specialList {
  display: grid;
  gap: 32px;
}

.m-specialList__post {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0,0,0,.08);
  transition: all .3s;
}

.m-specialList__post:hover {
  box-shadow: 0 8px 24px rgba(0,0,0,.15);
  transform: translateY(-4px);
}

.m-specialList__pic {
  width: 100%;
  height: 100%;
  min-height: 320px;
  background-size: cover;
  background-position: center;
  text-decoration: none;
}

.m-specialList__infoBox {
  padding: 32px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.m-expoInfo {
  text-decoration: none;
  color: inherit;
}

.m-specialList__tag {
  display: inline-block;
  padding: 6px 16px;
  background: #4a90e2;
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  border-radius: 20px;
  margin-bottom: 16px;
  letter-spacing: 2px;
}

.m-specialList__txt h3 {
  margin: 0 0 12px;
  font-size: 26px;
  font-weight: 600;
  color: #333;
  line-height: 1.4;
}

.m-specialList__txt p {
  margin: 0 0 20px;
  font-size: 15px;
  color: #666;
  line-height: 1.6;
}

.m-specialList__info {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.m-expoInfo__priceFree,
.m-expoInfo__date {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #666;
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
  box-shadow: 0 2px 8px rgba(0,0,0,.06);
  transition: all .3s;
}

.m-permanentList__item:hover {
  box-shadow: 0 6px 20px rgba(0,0,0,.12);
  transform: translateY(-4px);
}

.m-permanentList__item a {
  text-decoration: none;
  color: inherit;
  display: block;
}

.m-permanentList__img {
  width: 100%;
  height: 200px;
  overflow: hidden;
}

.m-permanentList__img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform .3s;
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
  box-shadow: 0 2px 8px rgba(0,0,0,.06);
  transition: all .3s;
}

.m-eventlist__item:hover {
  box-shadow: 0 6px 20px rgba(0,0,0,.12);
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
  transition: transform .3s;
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

.emptyBox > p {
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
  background: rgba(255, 255, 255, .9);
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
  to { transform: rotate(360deg); }
}
</style>
