<template>
  <div class="card h-100 event-card text-white bg-transparent border-0">
    <img v-if="item.image" :src="item.image" class="card-img-top rounded-3" :alt="item.title" />
    <div class="card-body px-0">
      <h5 class="card-title mb-1">{{ item.title }}</h5>
      <p class="card-text small mb-1">
        {{ fmtDate(item.startDate) }} <span v-if="item.endDate">– {{ fmtDate(item.endDate) }}</span>
      </p>
      <p class="card-text small mb-2" v-if="item.location">📍 {{ item.location }}</p>
      <div class="d-flex gap-2">
        <RouterLink :to="`/events/${item.no}`" class="btn btn-outline-light btn-sm">查看詳情</RouterLink>
        <RouterLink :to="`/registration/${item.no}`" class="btn btn-light btn-sm">立即報名</RouterLink>
      </div>
    </div>
  </div>
</template>

<script setup>
import dayjs from 'dayjs'
const props = defineProps({
  item: { type: Object, required: true }
})
const fmtDate = (d) => (d ? dayjs(d).format('YYYY/MM/DD') : '')
</script>

<style scoped>
.event-card img {
  object-fit: cover;
  height: 180px
}
</style>
