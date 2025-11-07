<template>
  <div
    class="info-card p-4 rounded shadow-sm flex-fill level-summary-card"
    @click="goToLevelPage"
  >
    <!-- 標題 -->
    <div class="d-flex align-items-center justify-content-between mb-2">
      <h5 class="m-0 d-flex align-items-center">
        <i class="fi fi-rr-diamond me-2"></i>{{ currentLevel.name }}
      </h5>
      <i class="fi fi-rr-angle-small-right text-muted"></i>
    </div>
    <hr class="my-2" />

    <!-- 載入中 -->
    <div v-if="loadingLevel" class="loading-level">⏳ 載入會員資料中...</div>

    <!-- 錯誤訊息 -->
    <div v-else-if="errorLevel" class="error-level">{{ errorLevel }}</div>

    <!-- 顯示等級資訊 -->
    <div v-else class="level-summary text-center mt-3">

      <p class="mb-2">
        累積消費：<strong>{{ totalSpending }} 元</strong>
      </p>

      <!-- 等級達標文字 -->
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
      <div class="progress-section mt-3">
        <p class="progress-label">💰 消費進度</p>
        <div class="progress-bar-outer">
          <div
            class="progress-bar-inner"
            :style="{ width: progress + '%' }"
          ></div>
        </div>
        <p class="progress-text mt-1">
          {{ Math.min(Math.floor(progress), 100) }}%
        </p>
      </div>

      <!-- 活動參與進度條 -->
      <div class="progress-section mt-4">
        <p class="progress-label">🎟️ 活動參與</p>
        <div class="progress-bar-outer">
          <div
            class="progress-bar-inner secondary"
            :style="{ width: activityProgress + '%' }"
          ></div>
        </div>
        <p class="progress-text mt-1">
          <template v-if="nextActivityLevel && nextActivityLevel.remaining > 0">
            已參加 {{ activityCount }} 場活動，
            還差 {{ nextActivityLevel.remaining }} 場可升為
            <strong>{{ nextActivityLevel.name }}</strong>
          </template>
          <template v-else>
           100%
          </template>
        </p>
      </div>

      <!-- 底部提示 -->
      <p class="text-muted small mt-4 mb-0">🪐 點擊查看詳情</p>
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

// 🔹 等級門檻
const LEVELS = [
  { name: '星塵會員', min: 0, max: 4999 },
  { name: '銀河會員', min: 5000, max: 9999 },
  { name: '星耀會員', min: 10000, max: Infinity }
]

// 🔹 當前等級
const currentLevel = computed(() => {
  const data = props.memberLevelData
  if (!data) return { name: '星塵會員' }
  return {
    name: data.memberLevel || data.MemberLevel || '星塵會員'
  }
})

// 🔹 累積消費
const totalSpending = computed(() =>
  props.memberLevelData?.totalSpending ||
  props.memberLevelData?.TotalSpending ||
  0
)

// 🔹 下一個等級
const nextLevel = computed(() => {
  const spend = totalSpending.value
  const currentIdx = LEVELS.findIndex(
    (l) => spend >= l.min && spend <= l.max
  )
  if (currentIdx === -1 || currentIdx === LEVELS.length - 1) return null

  const next = LEVELS[currentIdx + 1]
  return { name: next.name, remaining: Math.max(0, next.min - spend) }
})

// 🔹 消費進度條（平滑版）
const progress = computed(() => {
  const spend = totalSpending.value
  if (spend >= 10000) return 100
  return Math.min((spend / 10000) * 100, 100)
})

// 🔹 活動門檻
const ACTIVITY_GOALS = [
  { name: '星塵會員', min: 0, max: 2 },
  { name: '銀河會員', min: 3, max: 4 },
  { name: '星耀會員', min: 5, max: Infinity }
]

// 🔹 目前活動數
const activityCount = computed(() =>
  props.memberLevelData?.activityCount ||
  props.memberLevelData?.ActivityCount ||
  0
)

// 🔹 活動進度條（修正版）
const activityProgress = computed(() => {
  const act = activityCount.value
  if (act >= 5) return 100
  return Math.min((act / 5) * 100, 100)
})

// 🔹 下一活動等級
const nextActivityLevel = computed(() => {
  const act = activityCount.value
  const currentIdx = ACTIVITY_GOALS.findIndex(
    (l) => act >= l.min && act <= l.max
  )
  if (currentIdx === -1 || currentIdx === ACTIVITY_GOALS.length - 1) return null

  const next = ACTIVITY_GOALS[currentIdx + 1]
  return { name: next.name, remaining: Math.max(0, next.min - act) }
})

// 🔹 點擊詳情
function goToLevelPage() {
  router.push('/member/level')
}
</script>

<style scoped>
.level-summary-card {
  cursor: pointer;
  background: linear-gradient(135deg, #faf9ff, #ffffff);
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

/* ================= Progress Bar ================= */
.progress-section {
  text-align: center;
}
.progress-label {
  font-size: 14px;
  color: #6c757d;
  margin-bottom: 4px;
}
.progress-bar-outer {
  background: #eee6f8;
  border-radius: 50px;
  height: 10px;
  overflow: hidden;
  box-shadow: inset 0 1px 4px rgba(0, 0, 0, 0.1);
}
.progress-bar-inner {
  height: 100%;
  background: linear-gradient(90deg, #733db1, #ae97c7, #d4ebff);
  border-radius: 50px;
  transition: width 0.8s ease;
  box-shadow: 0 0 8px rgba(115, 61, 177, 0.4);
}
.progress-bar-inner.secondary {
  background: linear-gradient(90deg, #AE97C7, #D4EBFF);
  box-shadow: 0 0 8px rgba(174, 151, 199, 0.4);
}
.progress-text {
  font-size: 13px;
  color: #555;
  margin-top: 3px;
}

/* ================= Loading & Error ================= */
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
