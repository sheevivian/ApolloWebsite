<template>
  <p v-if="loading" style="opacity:.8">載入中…</p>
  <p v-else-if="error" style="color:#ff9">發生錯誤：{{ error }}</p>
  <p v-else-if="items.length === 0" style="opacity:.7">目前沒有符合條件的活動</p>

  <div class="page">
    <!-- 頁首橫幅 -->
    <section class="hero">
      <div class="hero__overlay">
        <p class="hero__title">最新活動總覽</p>
      </div>
    </section>

    <div class="page__container">
      <BreadCrumb class="page__breadcrumb" />

      <!-- 篩選列 -->
      <EventFilters class="filters" :keyword="query.keyword" :startDate="query.startDate" :endDate="query.endDate"
        @change="onFilterChange" />

      <!-- 清單 -->
      <div class="grid">
        <div v-for="it in items" :key="it.no" class="grid__col">
          <EventCard :item="it" />
        </div>
      </div>

      <!-- 分頁 -->
      <PaginationBar class="pagination" :page="page" :totalPages="totalPages" @update:page="onPageChange" />
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BreadCrumb from '@/components/BreadCrumb.vue'
import EventCard from '@/components/EventCard.vue'
import EventFilters from '@/components/EventFilters.vue'
import PaginationBar from '@/components/PaginationBar.vue'
import { listEvents } from '@/api/events'

const route = useRoute()
const router = useRouter()

const items = ref([])
const page = ref(Number(route.query.page ?? 1))
const totalPages = ref(1)
const loading = ref(false)
const error = ref(null)

const query = reactive({
  keyword: route.query.keyword ?? '',
  startDate: route.query.startDate ?? '',
  endDate: route.query.endDate ?? ''
})

const mapToCard = (it) => ({
  no: it?.no ?? it?.No ?? it?.eventNo ?? it?.Event_No,
  title: it?.title ?? it?.Title,
  startDate: it?.startDate ?? it?.StartDate,
  endDate: it?.endDate ?? it?.EndDate,
  location: it?.location ?? it?.Location,
  image: it?.image ?? it?.Image
})

async function load() {
  loading.value = true
  error.value = null
  console.log('[EventView] load()', { page: page.value, query: { ...query } })
  try {
  const { items: list, page: p, totalPages: tp } = await listEvents({
  page: page.value,
  pageSize: 12,
  keyword: (query.keyword ?? '').trim() || undefined,
  startDate: query.startDate || undefined, // 需 'YYYY-MM-DD'
  endDate: query.endDate || undefined,
  includePast: false,
  includeFuture: false,
})

    console.log('[EventView] api items(raw)[0]=', list?.[0])
    items.value = (list ?? []).map(mapToCard)
    page.value = p
    totalPages.value = tp
  } catch (e) {
    console.error('[EventView] load error', e)
    error.value = e?.response?.data?.message || e.message
    items.value = []
  } finally {
    loading.value = false
  }
}

function syncQueryToUrl() {
  router.replace({ query: { ...query, page: page.value } })
}

function onFilterChange(newQ) {
  Object.assign(query, newQ)
  page.value = 1
  syncQueryToUrl()
  load()
}

function onPageChange(p) {
  page.value = p
  syncQueryToUrl()
  load()
}

watch(() => route.query, () => {
  page.value = Number(route.query.page ?? 1)
}, { deep: true })

onMounted(() => {
  console.log('[EventView] mounted')
  load()
})
</script>


<style scoped>
/* 統一頁面色系 */
.page {
  color: #fff;
  background: transparent;
}

.page__container {
  width: min(1200px, 92%);
  margin: 16px auto 56px;
}

.page__breadcrumb {
  margin-bottom: 12px;
}

/* 頁首橫幅 */
.hero {
  position: relative;
  width: 100%;
  height: 450px;
  background: url('/img/eventcover.jpg') center bottom / cover no-repeat fixed;
}

.hero__overlay {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgba(107, 107, 107, .08);
}

.hero__title {
  margin: 0;
  font-size: 56px;
  font-weight: 600;
  letter-spacing: 18px;
  text-align: center;
}

/* 篩選和清單 */
.filters {
  margin: 16px 0 8px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 18px;
  margin-top: 8px;
}

.grid__col {
  grid-column: span 12;
}

@media (min-width: 768px) {
  .grid__col {
    grid-column: span 6;
  }
}

@media (min-width: 992px) {
  .grid__col {
    grid-column: span 4;
  }
}

/* 分頁區 */
.pagination {
  margin-top: 12px;
}
</style>
