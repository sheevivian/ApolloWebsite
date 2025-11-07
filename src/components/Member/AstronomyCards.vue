<template>
  <div class="astronomy-content">
    <AstronomySunCard :loading="loadingSun" :data="sunData" :error="errorSun" />
    <AstronomyIssCard :loading="loadingISS" :data="issData" :error="errorISS" />
    <AstronomyAstronautCard
      :loading="loadingAstronauts"
      :data="astronautData"
      :error="errorAstronauts"
    />
    <AstronomyMoonCard :loading="loadingMoon" :data="moonData" :error="errorMoon" />
  </div>
</template>

<script setup>
import AstronomySunCard from './AstronomySunCard.vue'
import AstronomyIssCard from './AstronomyIssCard.vue'
import AstronomyAstronautCard from './AstronomyAstronautCard.vue'
import AstronomyMoonCard from './AstronomyMoonCard.vue'

defineProps({
  loadingSun: Boolean,
  sunData: Object,
  errorSun: String,

  loadingISS: Boolean,
  issData: Object,
  errorISS: String,

  loadingAstronauts: Boolean,
  astronautData: Object,
  errorAstronauts: String,

  loadingMoon: Boolean,
  moonData: Object,
  errorMoon: String
})
</script>
<style scoped>
.astronomy-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 小卡片樣式 */
.mini-card {
  background: linear-gradient(135deg, #f8f9fa, #ffffff);
  border: 1px solid #e0e0e0;
  border-radius: 12px;
  padding: 16px;
  transition: all 0.3s ease;
}
.mini-card:hover {
  transform: translateX(4px);
  box-shadow: 0 4px 12px rgba(115, 61, 177, 0.15);
}

.mini-card-icon {
  font-size: 32px;
  text-align: center;
  margin-bottom: 8px;
}
.mini-card-title {
  font-size: 16px;
  font-weight: 600;
  color: #2B4C8C;
  text-align: center;
  margin-bottom: 12px;
}
.mini-card-content {
  font-size: 14px;
  color: #555;
  line-height: 1.6;
}
.mini-card-content p {
  margin: 6px 0;
}

/* 顏色細節 */
.highlight {
  font-weight: 600;
  color: #733DB1;
  text-align: center;
  margin-bottom: 8px;
}
.moon-phase-text {
  font-size: 18px;
  text-align: center;
  font-weight: 600;
  color: #733DB1;
  margin: 8px 0;
}

/* 太空人名單 */
.astronaut-list {
  margin-top: 8px;
}
.astronaut-item {
  padding: 4px 8px;
  background: #f8f9fa;
  border-radius: 6px;
  margin-bottom: 4px;
  font-size: 13px;
  color: #666;
}

.error-text {
  color: #e74c3c;
  font-size: 13px;
  text-align: center;
  margin: 8px 0;
}
</style>

