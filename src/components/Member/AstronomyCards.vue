<script setup>
import { DotLottieVue } from '@lottiefiles/dotlottie-vue'

defineProps({
  data: { type: Object, required: true },
  loading: { type: Boolean, default: false }
})
</script>

<template>
  <div class="astro-grid">
    <!-- 🌠 切換動畫區 -->
    <transition name="fade" mode="out-in">
      <!-- 🪐 載入動畫 -->
      <div v-if="loading" key="loading" class="loading-container">
        <div class="star-bg"></div>
        <DotLottieVue
          style="height: 260px; width: 260px"
          autoplay
          loop
          src="https://lottie.host/460b4dfc-a29b-4ba1-86cf-eb302b843ba8/3Kc3pn2hln.lottie"
        />
        <p class="loading-text">正在從宇宙接收資料...</p>
      </div>

      <!-- 🌌 星象資料 -->
      <div v-else key="data" class="astro-grid-inner">
        <!-- 1️⃣ NASA 今日太空圖片 -->
        <div class="astro-card" v-if="data.apod">
          <h6><i class="fi fi-rr-photo me-2"></i>NASA 今日太空圖片</h6>
          <template v-if="data.apod.imageUrl">
            <img :src="data.apod.imageUrl" class="earth-img" alt="APOD" />
            <p class="mt-2"><strong>{{ data.apod.title }}</strong></p>
            <p class="text-muted small text-justify">{{ data.apod.explanation }}</p>
          </template>
          <p v-else class="text-muted">目前無法取得圖片</p>
        </div>

        <!-- 2️⃣ 國際太空站 -->
        <div class="astro-card" v-if="data.iss">
          <h6><i class="fi fi-rr-space-station me-2"></i>國際太空站</h6>
          <p>🌐 緯度：{{ data.iss.latitude }}</p>
          <p>🌐 經度：{{ data.iss.longitude }}</p>
        </div>

        <!-- 3️⃣ 太空人 -->
        <div class="astro-card" v-if="data.astronauts">
          <h6><i class="fi fi-rr-user-astronaut me-2"></i>太空人</h6>
          <p>目前有 {{ data.astronauts.number }} 人在太空：</p>
          <ul>
            <li v-for="a in data.astronauts.astronauts" :key="a.name">
              {{ a.name }}（{{ a.craft }}）
            </li>
          </ul>
        </div>

        <!-- 4️⃣ 小行星 -->
        <div class="astro-card" v-if="data.neows">
          <h6><i class="fi fi-rr-meteor me-2"></i>今日接近地球小行星</h6>
          <p>共有 {{ data.neows.count }} 顆</p>
          <ul>
            <li v-for="a in data.neows.asteroids" :key="a.name">
              {{ a.name }} — 直徑約 {{ a.diameter.toFixed(1) }}m
              <span :class="a.hazardous ? 'danger' : 'safe'">
                {{ a.hazardous ? '⚠️ 潛在危險' : '🟢 安全' }}
              </span>
            </li>
          </ul>
        </div>
      </div>
    </transition>
  </div>
</template>

<style scoped>
/* =========================
   🌌 基本格線布局
========================= */
.astro-grid {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
}
.astro-grid-inner {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  width: 100%;
}

/* =========================
   🪐 卡片樣式
========================= */
.astro-card {
  background: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 14px;
  padding: 16px;
  transition: all 0.3s ease;
}
.astro-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 16px rgba(115, 61, 177, 0.15);
}
.astro-card h6 {
  color: #733db1;
  font-weight: 600;
  margin-bottom: 8px;
}

/* =========================
   🌠 載入動畫
========================= */
.loading-container {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 280px;
  width: 100%;
  overflow: hidden;
}
.loading-text {
  color: #733db1;
  font-weight: 600;
  margin-top: 12px;
}

/* 星空背景閃爍 */
.star-bg {
  position: absolute;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle at center, #c5b4ff33, transparent 70%),
              repeating-radial-gradient(circle, #ffffff11 0, #ffffff11 1px, transparent 2px, transparent 6px);
  background-size: 200px 200px, 100px 100px;
  animation: twinkle 6s infinite alternate ease-in-out;
  z-index: 0;
}
@keyframes twinkle {
  from { opacity: 0.5; transform: scale(1); }
  to { opacity: 1; transform: scale(1.05); }
}

/* =========================
   安全／危險標記
========================= */
.safe {
  color: #2ecc71;
}
.danger {
  color: #e74c3c;
}
.earth-img {
  width: 100%;
  border-radius: 10px;
  margin-top: 6px;
}

/* =========================
   ✨ 淡入動畫效果
========================= */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
