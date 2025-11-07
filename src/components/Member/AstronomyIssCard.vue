<template>
  <div class="mini-card">
    <div class="mini-card-icon">🛸</div>
    <div class="mini-card-title">國際太空站</div>
    <div class="mini-card-content">
      <p v-if="loading">載入中...</p>
      <div v-else-if="data">
        <p><strong>緯度:</strong> {{ data.latitude.toFixed(2) }}°</p>
        <p><strong>經度:</strong> {{ data.longitude.toFixed(2) }}°</p>
      </div>
      <p v-else class="error-text">{{ error }}</p>
    </div>
  </div>
</template>

<script setup>
defineProps({
  loading: Boolean,
  data: Object,
  error: String
})
</script>
