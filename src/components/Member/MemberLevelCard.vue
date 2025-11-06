<template>
  <div
    class="info-card p-4 rounded shadow-sm flex-fill level-summary-card"
    @click="goToLevelPage"
  >
    <h5 class="mb-3 d-flex align-items-center">
      <i class="fi fi-rr-diamond me-2"></i>會員等級
    </h5>

    <!-- 載入中 -->
    <div v-if="loadingLevel" class="loading-level">⏳ 載入會員資料中...</div>

    <!-- 錯誤訊息 -->
    <div v-else-if="errorLevel" class="error-level">{{ errorLevel }}</div>

    <!-- 顯示等級資訊 -->
    <div v-else class="level-summary text-center">
      <h4 class="fw-bold mb-2 text-gradient">
        🌟 {{ currentLevel.name }}
      </h4>

      <p class="mb-2">
        累積消費：
        <strong>{{ totalSpending }} 元</strong>
      </p>

      <!-- ✅ 自動判斷達標或顯示剩餘金額 -->
      <p v-if="nextLevel">
        <template v-if="nextLevel.remaining > 0">
          距離 <strong>{{ nextLevel.name }}</strong> 還差
          <span class="text-highlight">{{ nextLevel.remaining }}</span> 元
        </template>
        <template v-else>
          🎉 消費已達標！
        </template>
      </p>
      <p v-else class="text-success fw-semibold mb-2">
        🎉 您已是最高等級會員！
      </p>

      <!-- 消費進度條 -->
      <div class="progress-container mt-3">
        <p class="text-muted small mb-1">💰 消費進度</p>
        <div class="progress-bar-outer">
          <div
            class="progress-bar-inner"
            :style="{ width: progress + '%' }"
          ></div>
        </div>
        <div class="progress-text mt-1">
          <span v-if="progress < 100">目前：{{ Math.floor(progress) }}%</span>
          <span v-else>已達標 🎇</span>
        </div>
      </div>

      <!-- 活動參與進度條 -->
      <div class="progress-container mt-4">
        <p class="text-muted small mb-1">🎟️ 活動參與</p>
        <div class="progress-bar-outer">
          <div
            class="progress-bar-inner secondary"
            :style="{ width: activityProgress + '%' }"
          ></div>
        </div>
        <div class="progress-text mt-1">
          <template v-if="nextActivityLevel">
            <template v-if="nextActivityLevel.remaining > 0">
              已參加 {{ activityCount }} 場活動，
              還差 {{ nextActivityLevel.remaining }} 場可升為
              <strong>{{ nextActivityLevel.name }}</strong>
            </template>
            <template v-else>
              🎉 活動參與已達標！
            </template>
          </template>
          <template v-else>
            🎉 活動參與已達標！
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const props = defineProps({
  loadingLevel: Boolean,
  errorLevel: String,
  memberLevelData: Object
})

// 🔹 等級門檻設定
const LEVELS = [
  { name: '星塵會員', min: 0, max: 4999 },
  { name: '銀河會員', min: 5000, max: 9999 },
  { name: '星耀會員', min: 10000, max: Infinity }
]

// 🔹 當前等級
const currentLevel = computed(() => {
  if (!props.memberLevelData) return { name: '星塵會員' }

  const levelName =
    props.memberLevelData.memberLevel ||
    props.memberLevelData.MemberLevel ||
    '星塵會員'

  return { name: levelName }
})

// 🔹 累積消費
const totalSpending = computed(() =>
  props.memberLevelData?.totalSpending ||
  props.memberLevelData?.TotalSpending ||
  0
)

// 🔹 計算下一個等級
const nextLevel = computed(() => {
  if (!props.memberLevelData) return null

  const spend = totalSpending.value
  const levelName = currentLevel.value.name
  const currentIdx = LEVELS.findIndex(l => l.name === levelName)

  if (currentIdx === -1 || currentIdx === LEVELS.length - 1) return null

  const next = LEVELS[currentIdx + 1]
  const remaining = Math.max(0, next.min - spend)
  return { name: next.name, remaining }
})

// 🔹 消費進度條
const progress = computed(() => {
  if (!props.memberLevelData) return 0

  const spend = totalSpending.value
  const levelName = currentLevel.value.name

  if (levelName === '星耀會員') return 100
  if (levelName === '銀河會員') {
    return ((spend - 5000) / 5000) * 50 + 50
  }
  return (spend / 5000) * 50
})

// 🔹 活動參與門檻
const ACTIVITY_GOALS = [
  { name: '星塵會員', min: 0, max: 2 },
  { name: '銀河會員', min: 3, max: 4 },
  { name: '星耀會員', min: 5, max: Infinity }
]

// 🔹 目前參加活動數
const activityCount = computed(() =>
  props.memberLevelData?.activityCount ||
  props.memberLevelData?.ActivityCount ||
  0
)

// 🔹 活動進度條
const activityProgress = computed(() => {
  const act = activityCount.value
  if (act >= 5) return 100
  if (act >= 3) return ((act - 3) / 2) * 50 + 50
  return (act / 3) * 50
})

// 🔹 下一活動等級
const nextActivityLevel = computed(() => {
  const act = activityCount.value
  const currentIdx = ACTIVITY_GOALS.findIndex(
    (l) => act >= l.min && act <= l.max
  )
  if (currentIdx === -1 || currentIdx === ACTIVITY_GOALS.length - 1) return null

  const next = ACTIVITY_GOALS[currentIdx + 1]
  const remaining = Math.max(0, next.min - act)
  return { name: next.name, remaining }
})

// 🔹 前往等級頁
function goToLevelPage() {
  router.push('/member/level')
}
</script>


<style scoped>
.level-summary-card {
  cursor: pointer;
  background: linear-gradient(135deg, #f9f8ff, #ffffff);
  border: 1px solid #e3e0ee;
  transition: all 0.3s ease;
}
.level-summary-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 20px rgba(115, 61, 177, 0.15);
}

.text-gradient {
  background: linear-gradient(90deg, #733DB1, #AE97C7);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
.text-highlight {
  color: #733DB1;
  font-weight: 600;
}

/* 進度條 */
.progress-container {
  width: 100%;
  max-width: 260px;
  margin: 0 auto;
}
.progress-bar-outer {
  background: #e6dff3;
  border-radius: 50px;
  height: 10px;
  overflow: hidden;
  box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.1);
}
.progress-bar-inner {
  height: 100%;
  background: linear-gradient(90deg, #733db1, #ae97c7, #d4ebff, #733db1);
  background-size: 300% 100%;
  border-radius: 50px;
  transition: width 0.8s ease;
  box-shadow: 0 0 10px rgba(115, 61, 177, 0.6);
  animation: galaxyFlow 4s linear infinite;
}
.progress-bar-inner:hover {
  filter: brightness(1.2);
  box-shadow: 0 0 14px rgba(174, 151, 199, 0.8);
}
.progress-bar-inner.secondary {
  background: linear-gradient(90deg, #AE97C7, #D4EBFF);
  animation: galaxyFlow 4s linear infinite;
  box-shadow: 0 0 10px rgba(174, 151, 199, 0.5);
}
.progress-bar-inner.secondary:hover {
  box-shadow: 0 0 14px rgba(212, 235, 255, 0.7);
}
.progress-text {
  font-size: 13px;
  color: #555;
}

@keyframes galaxyFlow {
  0% {
    background-position: 0% 50%;
  }
  100% {
    background-position: 300% 50%;
  }
}

/* 載入與錯誤提示 */
.loading-level,
.error-level {
  text-align: center;
  padding: 1rem;
  font-size: 15px;
}
.loading-level {
  color: #733db1;
  font-weight: 500;
}
.error-level {
  color: #e74c3c;
  font-weight: 500;
}
</style>
