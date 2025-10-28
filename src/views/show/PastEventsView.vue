<script setup>
import { ref, onMounted } from 'vue'
import BreadCrumb from '../../components/BreadCrumb.vue'
import EventCard from '../../components/events/EventCard.vue'
import EventFilters from '../../components/events/EventFilters.vue'
import PaginationBar from '../../components/common/PaginationBar.vue'
import { listPastEvents } from '../../api/events'

const items = ref([])
const page = ref(1)
const totalPages = ref(1)
const filter = ref({})

async function load() {
  const { items: list, page: p, totalPages: tp } = await listPastEvents({
    page: page.value, pageSize: 12, ...filter.value
  })
  items.value = list; page.value = p; totalPages.value = tp
}
function onFilterChange(f) { filter.value = f; page.value = 1; load() }
function onPageChange(p) { page.value = p; load() }

onMounted(load)
</script>

<template>
  <div class="page">
    <div class="page__container">
      <BreadCrumb class="page__breadcrumb" />
      <h2 class="title">已結束活動</h2>

      <EventFilters class="filters" @change="onFilterChange" />

      <div class="grid">
        <div v-for="it in items" :key="it.no" class="grid__col">
          <EventCard :item="it" />
        </div>
      </div>

      <PaginationBar class="pagination" :page="page" :totalPages="totalPages" @update:page="onPageChange" />
    </div>
  </div>
</template>

<style scoped>
.page {
  color: #fff;
}

.page__container {
  width: min(1200px, 92%);
  margin: 24px auto 56px;
}

.page__breadcrumb {
  margin-bottom: 12px;
}

.title {
  margin: 0 0 10px;
  font-size: 28px;
  font-weight: 700;
}

.filters {
  margin: 12px 0 8px;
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

.pagination {
  margin-top: 12px;
}
</style>
