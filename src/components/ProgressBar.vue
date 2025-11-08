<template>
  <div class="progress-section mb-5">
    <div class="progress-labels">
      <span class="progress-label" :class="{ active: currentLevelName === '星塵會員' }">星塵</span>
      <span class="progress-label" :class="{ active: currentLevelName === '銀河會員' }">銀河</span>
      <span class="progress-label" :class="{ active: currentLevelName === '黑洞會員' }">黑洞</span>
    </div>
    <div class="progress-bar-container">
      <div class="progress-bar-bg"></div>
      <div class="progress-bar-fill" :style="{ width: progressWidth }"></div>
      <div class="progress-dots">
        <div class="progress-dot" :class="{ active: progressValue >= 1 }"></div>
        <div class="progress-dot" :class="{ active: progressValue >= 2 }"></div>
        <div class="progress-dot" :class="{ active: progressValue >= 3 }"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue"

// 進度條相關的狀態
const currentLevelName = ref("星塵會員")
const progressWidth = ref("0%")
const progressValue = computed(() => {
  if (currentLevelName.value === "星塵會員") return 1
  if (currentLevelName.value === "銀河會員") return 2
  if (currentLevelName.value === "黑洞會員") return 3
  return 1
})

function setProgressPosition(level) {
  if (level === "星塵會員") {
    progressWidth.value = "33%" // 寬度對應星塵會員
  } else if (level === "銀河會員") {
    progressWidth.value = "66%" // 寬度對應銀河會員
  } else if (level === "黑洞會員") {
    progressWidth.value = "100%" // 寬度對應黑洞會員
  }
}

setProgressPosition(currentLevelName.value)
</script>

<style scoped>
.progress-section {
  max-width: 100%;  /* 修改為 100%，確保進度條會充滿可用空間 */
  margin: 0 auto;
  position: relative;
}

.progress-labels {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
  padding: 0 5px;
}

.progress-label {
  font-size: 15px;
  font-weight: 600;
  color: #94a3b8;
  transition: all 0.3s ease;
}

.progress-label.active {
  color: #733DB1;
  font-size: 16px;
  transform: scale(1.1);
}

.progress-bar-container {
  position: relative;
  height: 12px;
  margin-top: 8px;
  background: #e2e8f0;
  border-radius: 10px;
  width: 100%;  /* 確保進度條寬度填滿容器 */
}

.progress-bar-bg {
  position: absolute;
  width: 100%;
  height: 8px;
  top: 2px;
  background: #e2e8f0;
  border-radius: 10px;
}

.progress-bar-fill {
  position: absolute;
  height: 8px;
  top: 2px;
  background: linear-gradient(90deg, #667eea, #764ba2);
  border-radius: 10px;
  transition: width 1.8s ease-in-out;
}

.progress-dots {
  position: absolute;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: space-between;
  top: 0;
}

.progress-dot {
  width: 16px;
  height: 16px;
  background: white;
  border: 3px solid #e2e8f0;
  border-radius: 50%;
  transition: all 0.5s ease;
}

.progress-dot.active {
  border-color: #733DB1;
  background: #733DB1;
  box-shadow: 0 0 12px rgba(115, 61, 177, 0.5);
}
</style>
