<template>
  <div class="mini-card">
    <div class="mini-card-icon">👨‍🚀</div>
    <div class="mini-card-title">太空人</div>
    <div class="mini-card-content">
      <p v-if="loading">載入中...</p>
      <div v-else-if="data">
        <p class="highlight">目前有 {{ data.number }} 人在太空</p>
        <div class="astronaut-list">
          <div
            v-for="(person, idx) in data.astronauts.slice(0, 3)"
            :key="idx"
            class="astronaut-item"
          >
            {{ person.name }}
          </div>
        </div>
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
