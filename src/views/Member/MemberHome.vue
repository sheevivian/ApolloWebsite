<template>
  <div :class="['member-layout', { 'mobile-layout': isMobile }]">
    <div class="member-content flex-grow-1 p-4">
      <div class="container-fluid">
        <!-- 歡迎卡 -->
        <div v-if="user" class="welcome-card p-4 mb-4 rounded shadow-sm">
          <h4>
            <i class="fi fi-rr-hand-wave me-2"></i>
            歡迎回來，{{ user.Name || user.Account }}！
          </h4>
          <p class="text-light mb-0">
            這是您的會員中心，您可以在這裡管理個人資料、星象資訊與會員權益
          </p>
        </div>

        <!-- 主要內容 -->
        <div class="row g-4 align-items-stretch">
          <!-- 左欄 -->
          <div class="col-lg-5 col-md-6 d-flex flex-column gap-4">
            <MemberProfileCard :user="user" />
          <MemberLevelCard
            :loadingLevel="loadingLevel"
            :errorLevel="errorLevel"
            :memberLevelData="memberLevelData"
          />
         </div>

          <!-- 右欄 -->
          <div class="col-lg-7 col-md-6">
            <div class="info-card astronomy-wrapper p-4 rounded shadow-sm">
              <h5 class="mb-3">
                <i class="fi fi-rr-moon-stars me-2"></i>即時天文資訊
              </h5>
              <div class="astronomy-scroll-container">
                <AstronomyCards
                  :loadingSun="loadingSun"
                  :sunData="sunData"
                  :errorSun="errorSun"
                  :loadingISS="loadingISS"
                  :issData="issData"
                  :errorISS="errorISS"
                  :loadingAstronauts="loadingAstronauts"
                  :astronautData="astronautData"
                  :errorAstronauts="errorAstronauts"
                  :loadingMoon="loadingMoon"
                  :moonData="moonData"
                  :errorMoon="errorMoon"
                />
              </div>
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
import MemberProfileCard from '@/components/Member/MemberProfileCard.vue'
import MemberLevelCard from '@/components/Member/MemberLevelCard.vue'
import AstronomyCards from '@/components/Member/AstronomyCards.vue'

/* ============= 基礎變數 ============= */
const user = ref(null)
const router = useRouter()
const isMobile = ref(window.innerWidth <= 768)

/* ============= API Base ============= */
const API_BASE = 'https://localhost:7231/api'
const ASTRO_API_BASE = `${API_BASE}/Astronomy`

/* ============= 會員等級資料 ============= */
const memberLevelData = ref(null)
const loadingLevel = ref(true)
const errorLevel = ref('')

async function fetchMemberLevel() {
  try {
    const userData = localStorage.getItem('user')
    if (!userData) return router.push('/login')
    user.value = JSON.parse(userData)

    console.log('🔍 1. 發送請求給:', `${API_BASE}/MemberLevel/user-level/${user.value.No}`)

    const res = await fetch(`${API_BASE}/MemberLevel/user-level/${user.value.No}`)
    const result = await res.json()

    console.log('🔍 2. API 回傳:', result)
    console.log('🔍 3. result.success:', result.success)
    console.log('🔍 4. result.data:', result.data)

    if (!result.success) {
      errorLevel.value = result.message || '查詢失敗'
      console.log('❌ API 回傳失敗')
      return
    }

    memberLevelData.value = result.data
    console.log('🔍 5. memberLevelData 賦值後:', memberLevelData.value)

    const updatedUser = {
      ...user.value,
      MemberLevel: result.data.memberLevel,
      TotalSpending: result.data.totalSpending,
      ActivityCount: result.data.activityCount
    }

    console.log('🔍 6. updatedUser:', updatedUser)

    localStorage.setItem('user', JSON.stringify(updatedUser))
    user.value = updatedUser

  } catch (err) {
    console.error('❌ fetchMemberLevel 錯誤:', err)
    errorLevel.value = '伺服器連線異常'
  } finally {
    loadingLevel.value = false
    console.log('🔍 7. 最終 loadingLevel:', loadingLevel.value)
  }
}

/* ============= 天文資料區 ============= */
const sunData = ref(null)
const issData = ref(null)
const astronautData = ref(null)
const moonData = ref(null)
const loadingSun = ref(true)
const loadingISS = ref(true)
const loadingAstronauts = ref(true)
const loadingMoon = ref(true)
const errorSun = ref('')
const errorISS = ref('')
const errorAstronauts = ref('')
const errorMoon = ref('')

async function fetchData(endpoint, dataRef, errorRef, loadingRef) {
  loadingRef.value = true
  try {
    const res = await fetch(`${ASTRO_API_BASE}/${endpoint}`)
    if (!res.ok) throw new Error(`API 錯誤: ${endpoint}`)
    dataRef.value = await res.json()
  } catch (err) {
    errorRef.value = '無法取得資料'
    console.error(`${endpoint} 錯誤:`, err)
  } finally {
    loadingRef.value = false
  }
}

async function refreshAstronomy() {
  await Promise.all([
    fetchData('SunriseSunset', sunData, errorSun, loadingSun),
    fetchData('ISSLocation', issData, errorISS, loadingISS),
    fetchData('Astronauts', astronautData, errorAstronauts, loadingAstronauts),
    fetchData('MoonPhase', moonData, errorMoon, loadingMoon)
  ])
}

/* ============= 響應式控制 ============= */
const handleResize = () => (isMobile.value = window.innerWidth <= 768)

/* ============= 生命週期 ============= */
onMounted(async () => {
  // ✅ 不刪掉 user，只重新抓最新會員等級資料
  await fetchMemberLevel()
  await refreshAstronomy()

  window.addEventListener('resize', handleResize)
  document.querySelector('.topbar')?.classList.add('member-topbar')
})

onBeforeUnmount(() => {
  document.querySelector('.topbar')?.classList.remove('member-topbar')
})
onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
/* ===============================
   Layout
================================*/
.member-layout {
  display: flex;
  background: #f8f9fa;
  min-height: 100vh;
}
.member-layout.mobile-layout {
  display: block;
}
.member-content {
  min-height: 100vh;
  padding-top: 80px;
}

/* ===============================
   歡迎區塊
================================*/
.welcome-card {
  background: linear-gradient(135deg, #733db1, #9b59d0);
  color: white;
  border-radius: 16px;
}

/* ===============================
   通用卡片樣式
================================*/
.info-card {
  background: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 16px;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
}
.info-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 20px rgba(115, 61, 177, 0.1);
}

/* ===============================
   天文資訊樣式
================================*/
.astronomy-wrapper {
  max-height: 600px;
  display: flex;
  flex-direction: column;
}
.astronomy-scroll-container {
  flex: 1;
  overflow-y: auto;
  padding-right: 8px;
}

/* Scrollbar */
.astronomy-scroll-container::-webkit-scrollbar {
  width: 6px;
}
.astronomy-scroll-container::-webkit-scrollbar-thumb {
  background: #733db1;
  border-radius: 10px;
}
.astronomy-scroll-container::-webkit-scrollbar-thumb:hover {
  background: #9b59d0;
}

/* ===============================
   頂部樣式
================================*/
:deep(.topbar.member-topbar) {
  position: fixed !important;
  background: #733db1 !important;
  color: white !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* ===============================
   響應式
================================*/
@media (max-width: 992px) {
  .col-lg-5,
  .col-lg-7 {
    flex: 1 1 100%;
  }
}
</style>
