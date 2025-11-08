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

    <!-- 載入 / 錯誤 -->
    <div v-if="loadingLevel" class="loading-level">⏳ 載入會員資料中...</div>
    <div v-else-if="errorLevel" class="error-level">{{ errorLevel }}</div>


    <!-- 顯示內容 -->
    <div v-else class="level-summary text-center mt-3">

      <p class="upgrade-rule text-muted small mb-2">
  ✨ 升級條件：需同時達成「消費金額」與「活動次數」兩項目標
</p>
      <!-- 消費進度條 -->
      <div class="progress-section mt-3">
        <p class="progress-label">💰 消費進度</p>
        <div class="progress-bar-outer">
          <div class="progress-bar-inner" :style="{ width: animatedProgress + '%' }">
            <div v-if="shineActive" class="shine"></div>
          </div>
        </div>

        <p class="progress-text mt-2">
          已累積消費 <strong>{{ totalSpending }}</strong> 元，
          <template v-if="nextLevel && nextLevel.remainingSpend > 0">
            還差 <span class="text-highlight">{{ nextLevel.remainingSpend }}</span> 元可升為
            <strong>{{ nextLevel.name }}</strong>！
          </template>
          <template v-else>
            🎉 消費達標！
          </template>
        </p>
      </div>

      <!-- 活動進度條 -->
      <div class="progress-section mt-4">
        <p class="progress-label">🎟️ 活動參與</p>
        <div class="progress-bar-outer">
          <div
            class="progress-bar-inner secondary"
            :style="{ width: animatedActivity + '%' }"
          >
            <div v-if="shineActive" class="shine"></div>
          </div>
        </div>

        <p class="progress-text mt-2">
          已參加 {{ activityCount }} 場活動，
          <template v-if="nextLevel && nextLevel.remainingActivity > 0">
            還差 {{ nextLevel.remainingActivity }} 場可升為
            <strong>{{ nextLevel.name }}</strong>！
          </template>
          <template v-else>
            🎉 活動達標！
          </template>
        </p>
      </div>
      <div class="requirement-summary mt-3">
</div>


<p class="text-muted small mt-3">
  🗓️ 等級結算日：每年 <strong>12 月 31 日</strong><br />
  🚀 升級生效日：<strong>1 月 1 日</strong>
</p>
<p v-if="nextLevel && (nextLevel.remainingSpend === 0 || nextLevel.remainingActivity === 0)" class="text-warning small mt-2">
  ⚠️ 尚須完成另一項條件才能升級！
</p>



      <!-- 底部提示 -->
      <p class="text-muted small mt-4 mb-0">🪐 點擊查看詳情</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const props = defineProps({
  loadingLevel: Boolean,
  errorLevel: String,
  memberLevelData: Object
})

// ======================
// 🔸 新會員制度邏輯
// ======================
const LEVELS = [
  { name: '星塵會員', minSpend: 0, minActivity: 0 },
  { name: '銀河會員', minSpend: 200, minActivity: 1 },
  { name: '黑洞會員', minSpend: 5000, minActivity: 5 }
]

// ======================
// 計算目前狀態
// ======================
const totalSpending = computed(() =>
  props.memberLevelData?.totalSpending || props.memberLevelData?.TotalSpending || 0
)
const activityCount = computed(() =>
  props.memberLevelData?.activityCount || props.memberLevelData?.ActivityCount || 0
)

// ✅ 根據「兩個條件」決定目前等級
const currentLevel = computed(() => {
  const spend = totalSpending.value
  const act = activityCount.value
  let matched = LEVELS[0]

  for (const lvl of LEVELS) {
    if (spend >= lvl.minSpend && act >= lvl.minActivity) {
      matched = lvl
    }
  }
  return matched
})

// ✅ 下一等級（同時考量消費與活動門檻）
const nextLevel = computed(() => {
  const idx = LEVELS.findIndex(l => l.name === currentLevel.value.name)
  if (idx === -1 || idx === LEVELS.length - 1) return null
  const next = LEVELS[idx + 1]

  return {
    name: next.name,
    minSpend: next.minSpend,
    minActivity: next.minActivity,
    remainingSpend: Math.max(0, next.minSpend - totalSpending.value),
    remainingActivity: Math.max(0, next.minActivity - activityCount.value)
  }
})

// ======================
// 進度條動畫控制
// ======================
const animatedProgress = ref(0)
const animatedActivity = ref(0)
const shineActive = ref(false)

// 🪐 動態計算進度百分比
const progress = computed(() => {
  if (!nextLevel.value) return 100 // 已是最高等級
  if (nextLevel.value.minSpend === 0) return 0
  return Math.min((totalSpending.value / nextLevel.value.minSpend) * 100, 100)
})

const activityProgress = computed(() => {
  if (!nextLevel.value) return 100
  if (nextLevel.value.minActivity === 0) return 0
  return Math.min((activityCount.value / nextLevel.value.minActivity) * 100, 100)
})

// 🌀 平滑動畫
function animateValue(target, end, duration = 1500) {
  const start = target.value
  const change = end - start
  const startTime = performance.now()

  function step(now) {
    const t = Math.min((now - startTime) / duration, 1)
    target.value = start + change * t
    if (t < 1) requestAnimationFrame(step)
    else shineActive.value = false
  }
  requestAnimationFrame(step)
}

// 🔁 監聽資料變化觸發動畫
watch(
  () => [totalSpending.value, activityCount.value],
  () => {
    shineActive.value = true
    animateValue(animatedProgress, progress.value)
    animateValue(animatedActivity, activityProgress.value)
  },
  { immediate: true }
)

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

.text-highlight {
  color: #733DB1;
  font-weight: 600;
}

/* 進度條樣式 */
.progress-section {
  text-align: center;
}
.progress-bar-outer {
  position: relative;
  background: #eee6f8;
  border-radius: 50px;
  height: 10px;
  overflow: hidden;
}
.progress-bar-inner {
  position: relative;
  height: 100%;
  background: linear-gradient(90deg, #733db1, #ae97c7, #d4ebff);
  border-radius: 50px;
  box-shadow: 0 0 8px rgba(115, 61, 177, 0.4);
  transition: width 0.8s ease-out;
}
.progress-bar-inner.secondary {
  background: linear-gradient(90deg, #ae97c7, #d4ebff);
}
.progress-text {
  font-size: 14px;
  color: #555;
  line-height: 1.6;
}
.progress-text strong {
  color: #733DB1;
}

/* ✨ 星光掃描特效 */
.shine {
  position: absolute;
  top: 0;
  left: -50%;
  width: 50%;
  height: 100%;
  background: linear-gradient(
    120deg,
    rgba(255, 255, 255, 0) 0%,
    rgba(255, 255, 255, 0.6) 50%,
    rgba(255, 255, 255, 0) 100%
  );
  animation: shineOnce 1.5s forwards ease-in-out;
}
@keyframes shineOnce {
  0% {
    left: -50%;
  }
  100% {
    left: 100%;
  }
}
</style>
