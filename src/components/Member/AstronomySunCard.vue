<template>
  <div class="mini-card">
    <div class="mini-card-icon">🌅</div>
    <div class="mini-card-title">日出日落</div>
    <div class="mini-card-content">
      <p v-if="loading">載入中...</p>
      <div v-else-if="data">
        <p><strong>日出:</strong> {{ formatTime(data.sunrise) }}</p>
        <p><strong>日落:</strong> {{ formatTime(data.sunset) }}</p>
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

function formatTime(isoString) {
  if (!isoString) return '未知'
  const date = new Date(isoString)
  return date.toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' })
}
</script>
