<template>
  <div class="mini-card">
    <div class="mini-card-icon">🌙</div>
    <div class="mini-card-title">今日月相</div>
    <div class="mini-card-content">
      <p v-if="loading">載入中...</p>
      <div v-else-if="data">
        <p class="moon-phase-text">{{ data.phaseName }}</p>
        <p><strong>進度:</strong> {{ data.phasePercentage }}</p>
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
