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
      <!-- 飛碟圖標 -->
      <div class="ufo" :style="{ left: ufoPosition }">
        <img src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Travel%20and%20places/Flying%20Saucer.png" alt="UFO" class="ufo-icon">
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, watch, ref } from "vue"

// 接收父組件傳來的 currentLevelName
const props = defineProps({
  currentLevelName: {
    type: String,
    default: "星塵會員"
  }
})

const progressWidth = ref("0%")
const ufoPosition = ref("0%")

const progressValue = computed(() => {
  if (props.currentLevelName === "星塵會員") return 1
  if (props.currentLevelName === "銀河會員") return 2
  if (props.currentLevelName === "黑洞會員") return 3
  return 1
})

function setProgressPosition(level) {
  if (level === "星塵會員") {
    progressWidth.value = "0%"
    ufoPosition.value = "0%"
  } else if (level === "銀河會員") {
    progressWidth.value = "50%"
    ufoPosition.value = "50%"
  } else if (level === "黑洞會員") {
    progressWidth.value = "100%"
    ufoPosition.value = "100%"
  }
}

// 監聽 props 變化
watch(() => props.currentLevelName, (newLevel) => {
  setProgressPosition(newLevel)
}, { immediate: true })
</script>

<style scoped>
.progress-section {
  max-width: 100%;
  margin: 0 auto;
  position: relative;
  padding: 0 30px;
}

.progress-labels {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
  padding: 0;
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
  background: transparent;
  border-radius: 10px;
  width: 100%;
  margin-bottom: 40px;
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

/* 飛碟圖標樣式 */
.ufo {
  position: absolute;
  top: -50px;
  left: 0;
  transform: translateX(-50%);
  transition: left 1.8s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 10;
}

.ufo-icon {
  width: 50px;
  height: 50px;
  filter: drop-shadow(0 4px 12px rgba(115, 61, 177, 0.4));
  animation: float 2.5s ease-in-out infinite;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-8px);
  }
}
</style>
