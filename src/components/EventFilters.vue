<template>
  <form class="row gy-2 gx-3 align-items-end">
    <div class="col-12 col-md-4">
      <label class="form-label text-white">關鍵字</label>
      <input v-model.trim="local.keyword" type="text" class="form-control" placeholder="標題/地點/標籤">
    </div>
    <div class="col-6 col-md-3">
      <label class="form-label text-white">起日</label>
      <input v-model="local.startDate" type="date" class="form-control">
    </div>
    <div class="col-6 col-md-3">
      <label class="form-label text-white">迄日</label>
      <input v-model="local.endDate" type="date" class="form-control">
    </div>
    <div class="col-12 col-md-2 d-grid">
      <button type="button" class="btn btn-outline-light" @click="apply">套用</button>
    </div>
  </form>
</template>

<script setup>
import { reactive } from 'vue'
const props = defineProps({
  keyword: String,
  startDate: String,
  endDate: String
})
const emit = defineEmits(['change'])
const local = reactive({
  keyword: props.keyword || '',
  startDate: props.startDate || '',
  endDate: props.endDate || ''
})
const apply = () => emit('change', { ...local })
</script>
