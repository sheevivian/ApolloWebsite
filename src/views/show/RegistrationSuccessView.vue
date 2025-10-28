<script setup>
import { useRoute } from 'vue-router'
const route = useRoute()
const no = route.params.no
const regNo = route.query.reg || '(待提供)'
</script>

<template>
  <div class="page page--center">
    <div class="success">
      <h2 class="success__title">報名成功！</h2>
      <p class="success__no">報名單號：<strong>{{ regNo }}</strong></p>
      <p class="success__hint">我們已寄出確認信（含 QR 憑證）。</p>
      <div class="success__actions">
        <RouterLink :to="`/events/${no}`" class="btn btn-outline-light">回到活動頁</RouterLink>
        <RouterLink to="/me/events" class="btn btn-light">查看我的活動</RouterLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page--center {
  color: #fff;
  display: grid;
  min-height: 60vh;
  place-items: center;
}

.success {
  text-align: center;
}

.success__title {
  margin-bottom: 8px;
  font-size: 32px;
  font-weight: 800;
}

.success__no {
  margin: 0 0 8px;
}

.success__hint {
  margin: 0 0 16px;
  opacity: .9;
}

.success__actions {
  display: flex;
  gap: 10px;
  justify-content: center;
}
</style>
