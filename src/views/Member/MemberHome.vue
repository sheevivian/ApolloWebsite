<template>
  <div :class="['member-layout', { 'mobile-layout': isMobile }]">
    <div class="member-content flex-grow-1 p-4">
      <div class="container-fluid">

        <!-- 歡迎區塊 -->
        <div class="welcome-card p-4 mb-4 rounded shadow-sm" v-if="user">
          <h4>
            <i class="fi fi-rr-hand-wave me-2"></i>
            歡迎回來，{{ user.Name || user.Account }}！
          </h4>
          <p class="text-light mb-0">
            這是您的會員中心，您可以在這裡管理個人資料、星象資訊與會員權益
          </p>
        </div>

        <!-- 主區塊 -->
        <div class="row g-4 align-items-stretch">
          <!-- 左欄 -->
          <div class="col-md-6 d-flex flex-column gap-4">
            <!-- 個人資料 -->
            <div class="info-card p-4 rounded shadow-sm flex-fill">
              <h5 class="mb-3">
                <i class="fi fi-rr-user me-2"></i>個人資料
              </h5>
              <p class="text-muted mb-3">資料僅供個人管理，不會公開顯示。</p>
              <div class="info-line"><strong>Email：</strong>{{ user?.Email || '未設定' }}</div>
              <div class="info-line"><strong>姓名：</strong>{{ user?.Name || '未設定' }}</div>
              <div class="info-line mb-3"><strong>手機：</strong>{{ user?.Phone || '未設定' }}</div>

              <RouterLink
                to="/member/profile"
                class="btn btn-outline-primary btn-sm mt-auto align-self-start"
              >
                <i class="fi fi-rr-edit me-2"></i>編輯資料
              </RouterLink>
            </div>

            <!-- 會員等級 -->
            <div class="info-card p-4 rounded shadow-sm flex-fill">
              <h5 class="mb-3">
                <i class="fi fi-rr-diamond me-2"></i>會員等級
              </h5>
              <div class="level-content text-center">
                <p class="fs-5 fw-semibold mb-2">功能即將開放 ✨</p>
                <p class="text-muted mb-0">敬請期待會員升級與專屬優惠制度</p>
              </div>
            </div>
          </div>

          <!-- 右欄 - 天文資訊 -->
          <div class="col-md-6">
            <div class="info-card astronomy-wrapper p-4 rounded shadow-sm">
              <h5 class="mb-3">
                <i class="fi fi-rr-moon-stars me-2"></i>即時天文資訊
              </h5>

              <!-- 可滾動的內容區域 -->
              <div class="astronomy-scroll-container">
                <div class="astronomy-content">
                  <!-- 日出日落卡片 -->
                  <div class="mini-card">
                    <div class="mini-card-icon">🌅</div>
                    <div class="mini-card-title">日出日落</div>
                    <div class="mini-card-content">
                      <p v-if="loadingSun">載入中...</p>
                      <div v-else-if="sunData">
                        <p><strong>日出:</strong> {{ formatTime(sunData.sunrise) }}</p>
                        <p><strong>日落:</strong> {{ formatTime(sunData.sunset) }}</p>
                      </div>
                      <p v-else class="error-text">{{ errorSun }}</p>
                    </div>
                  </div>

                  <!-- ISS 位置卡片 -->
                  <div class="mini-card">
                    <div class="mini-card-icon">🛸</div>
                    <div class="mini-card-title">國際太空站</div>
                    <div class="mini-card-content">
                      <p v-if="loadingISS">載入中...</p>
                      <div v-else-if="issData">
                        <p><strong>緯度:</strong> {{ issData.latitude.toFixed(2) }}°</p>
                        <p><strong>經度:</strong> {{ issData.longitude.toFixed(2) }}°</p>
                      </div>
                      <p v-else class="error-text">{{ errorISS }}</p>
                    </div>
                  </div>

                  <!-- 太空人卡片 -->
                  <div class="mini-card">
                    <div class="mini-card-icon">👨‍🚀</div>
                    <div class="mini-card-title">太空人</div>
                    <div class="mini-card-content">
                      <p v-if="loadingAstronauts">載入中...</p>
                      <div v-else-if="astronautData">
                        <p class="highlight">目前有 {{ astronautData.number }} 人在太空</p>
                        <div class="astronaut-list">
                          <div v-for="(person, idx) in astronautData.astronauts.slice(0, 3)" :key="idx" class="astronaut-item">
                            {{ person.name }}
                          </div>
                        </div>
                      </div>
                      <p v-else class="error-text">{{ errorAstronauts }}</p>
                    </div>
                  </div>

                  <!-- 月相卡片 -->
                  <div class="mini-card">
                    <div class="mini-card-icon">🌙</div>
                    <div class="mini-card-title">今日月相</div>
                    <div class="mini-card-content">
                      <p v-if="loadingMoon">載入中...</p>
                      <div v-else-if="moonData">
                        <p class="moon-phase-text">{{ moonData.phaseName }}</p>
                        <p><strong>進度:</strong> {{ moonData.phasePercentage }}</p>
                      </div>
                      <p v-else class="error-text">{{ errorMoon }}</p>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 刷新按鈕 -->
              <button @click="refreshAstronomy" :disabled="refreshing" class="refresh-btn mt-3">
                <span v-if="refreshing">🔄 更新中...</span>
                <span v-else>🔄 刷新資料</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'

const user = ref(null)
const router = useRouter()
const isMobile = ref(window.innerWidth <= 768)

// 天文資料狀態
const loadingSun = ref(true)
const loadingISS = ref(true)
const loadingAstronauts = ref(true)
const loadingMoon = ref(true)
const refreshing = ref(false)

const sunData = ref(null)
const issData = ref(null)
const astronautData = ref(null)
const moonData = ref(null)

const errorSun = ref('')
const errorISS = ref('')
const errorAstronauts = ref('')
const errorMoon = ref('')

const API_BASE = 'https://localhost:7231/api/Astronomy'

// 取得日出日落
async function fetchSunriseSunset() {
  loadingSun.value = true
  try {
    const res = await fetch(`${API_BASE}/SunriseSunset`)
    if (!res.ok) throw new Error('API 錯誤')
    sunData.value = await res.json()
  } catch (err) {
    errorSun.value = '無法取得資訊'
    console.error('日出日落錯誤:', err)
  } finally {
    loadingSun.value = false
  }
}

// 取得 ISS 位置
async function fetchISSLocation() {
  loadingISS.value = true
  try {
    const res = await fetch(`${API_BASE}/ISSLocation`)
    if (!res.ok) throw new Error('API 錯誤')
    issData.value = await res.json()
  } catch (err) {
    errorISS.value = '無法取得資訊'
    console.error('ISS 錯誤:', err)
  } finally {
    loadingISS.value = false
  }
}

// 取得太空人資訊
async function fetchAstronauts() {
  loadingAstronauts.value = true
  try {
    const res = await fetch(`${API_BASE}/Astronauts`)
    if (!res.ok) throw new Error('API 錯誤')
    astronautData.value = await res.json()
  } catch (err) {
    errorAstronauts.value = '無法取得資訊'
    console.error('太空人錯誤:', err)
  } finally {
    loadingAstronauts.value = false
  }
}

// 取得月相
async function fetchMoonPhase() {
  loadingMoon.value = true
  try {
    const res = await fetch(`${API_BASE}/MoonPhase`)
    if (!res.ok) throw new Error('API 錯誤')
    moonData.value = await res.json()
  } catch (err) {
    errorMoon.value = '無法取得資訊'
    console.error('月相錯誤:', err)
  } finally {
    loadingMoon.value = false
  }
}

// 刷新所有天文資料
async function refreshAstronomy() {
  refreshing.value = true
  await Promise.all([
    fetchSunriseSunset(),
    fetchISSLocation(),
    fetchAstronauts(),
    fetchMoonPhase()
  ])
  refreshing.value = false
}

// 格式化時間
function formatTime(isoString) {
  if (!isoString) return '未知'
  const date = new Date(isoString)
  return date.toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' })
}

const handleResize = () => {
  isMobile.value = window.innerWidth <= 768
}

onMounted(() => {
  window.addEventListener('resize', handleResize)
  const topbar = document.querySelector('.topbar')
  if (topbar) topbar.classList.add('member-topbar')

  const userData = localStorage.getItem('user')
  if (userData) {
    user.value = JSON.parse(userData)
  } else {
    router.push('/login')
  }

  // 載入天文資料
  refreshAstronomy()
})

onBeforeUnmount(() => {
  const topbar = document.querySelector('.topbar')
  if (topbar) topbar.classList.remove('member-topbar')
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
/* ================================
   版面配置
================================ */
.member-layout {
  display: flex;
  background: #f8f9fa;
  min-height: 100vh;
  overflow: hidden;
}
.member-layout.mobile-layout {
  display: block;
}
.member-content {
  background: #f8f9fa;
  min-height: 100vh;
  padding-top: 80px;
  overflow-y: auto; /* 允許整體頁面滾動 */
  overflow-x: hidden;
}

/* ================================
   歡迎區塊
================================ */
.welcome-card {
  background: linear-gradient(135deg, #733DB1, #9b59d0);
  color: white;
}

/* ================================
   通用卡片樣式
================================ */
.info-card {
  background: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 16px;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
}
.info-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 20px rgba(115, 61, 177, 0.1);
}
.info-card h5 {
  font-weight: 600;
  color: #2B4C8C;
}
.info-card i {
  color: #733DB1;
}
.info-line {
  font-size: 15px;
  margin-bottom: 6px;
  color: #333;
}
strong {
  color: #733DB1;
}

/* ================================
   天文資訊卡片 (右欄) - 關鍵改動
================================ */
.astronomy-wrapper {
  max-height: 600px; /* 固定最大高度 */
  display: flex;
  flex-direction: column;
}

.astronomy-scroll-container {
  flex: 1;
  overflow-y: auto; /* 允許垂直滾動 */
  overflow-x: hidden;
  padding-right: 8px; /* 給滾動條留空間 */
  margin-bottom: 12px;
}

/* 自訂滾動條樣式 */
.astronomy-scroll-container::-webkit-scrollbar {
  width: 6px;
}
.astronomy-scroll-container::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 10px;
}
.astronomy-scroll-container::-webkit-scrollbar-thumb {
  background: #733DB1;
  border-radius: 10px;
}
.astronomy-scroll-container::-webkit-scrollbar-thumb:hover {
  background: #9b59d0;
}

.astronomy-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* ================================
   小型資訊卡片
================================ */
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

/* ================================
   刷新按鈕
================================ */
.refresh-btn {
  width: 100%;
  background: linear-gradient(90deg, #733DB1, #9b59d0);
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  font-size: 14px;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(115, 61, 177, 0.3);
  margin-top: auto; /* 固定在底部 */
}

.refresh-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(115, 61, 177, 0.4);
}

.refresh-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

/* ================================
   按鈕樣式
================================ */
.btn-outline-primary {
  border-color: #733DB1;
  color: #733DB1;
  font-weight: 500;
}
.btn-outline-primary:hover {
  background: #733DB1;
  color: white;
}

/* ================================
   頂部樣式
================================ */
:deep(.topbar.member-topbar) {
  position: fixed !important;
  background: #733DB1 !important;
  color: white !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* ================================
   響應式設計
================================ */
@media (max-width: 768px) {
  .astronomy-wrapper {
    max-height: none;
  }

  .astronomy-scroll-container {
    max-height: 400px;
  }
}
</style>
