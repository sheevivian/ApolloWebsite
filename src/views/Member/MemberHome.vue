<template>
  <div class="member-layout">
    <!-- ⭐ 和收藏艙一致：p-4 放在 member-content 層 -->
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
            <div class="info-card p-4 rounded shadow-sm">
              <h5 class="mb-3">
                <i class="fi fi-rr-moon-stars me-2"></i>今日星象
              </h5>
              <AstronomyCards :data="astroData" :loading="loadingAstro" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import Swal from 'sweetalert2'
import MemberProfileCard from '@/components/Member/MemberProfileCard.vue'
import MemberLevelCard from '@/components/Member/MemberLevelCard.vue'
import AstronomyCards from '@/components/Member/AstronomyCards.vue'

/* ============= 基礎變數 ============= */
const user = ref(null)
const router = useRouter()
const route = useRoute()

/* ============= API Base ============= */
const API_BASE = 'https://localhost:7231/api'

/* ============= 今日星象資料 ============= */
const astroData = ref(null)
const loadingAstro = ref(true)

async function fetchAstronomyDashboard() {
  loadingAstro.value = true
  try {
    const res = await fetch(`${API_BASE}/Astronomy/Dashboard`)
    astroData.value = await res.json()
  } finally {
    loadingAstro.value = false
  }
}

/* ============= 會員等級資料 ============= */
const memberLevelData = ref(null)
const loadingLevel = ref(true)
const errorLevel = ref('')

async function fetchMemberLevel() {
  try {
    const userData = localStorage.getItem('user')
    if (!userData) return router.push('/login')
    user.value = JSON.parse(userData)

    const res = await fetch(`${API_BASE}/MemberLevel/user-level/${user.value.No}`)
    const result = await res.json()

    if (!result.success) {
      errorLevel.value = result.message || '查詢失敗'
      return
    }

    memberLevelData.value = result.data

    // 舊資料比較
    const oldLevel = user.value.MemberLevel || '星塵會員'
    const oldSpending = user.value.TotalSpending || 0
    const oldActivity = user.value.ActivityCount || 0

    const updatedUser = {
      ...user.value,
      MemberLevel: result.data.memberLevel,
      TotalSpending: result.data.totalSpending,
      ActivityCount: result.data.activityCount
    }

    localStorage.setItem('user', JSON.stringify(updatedUser))
    user.value = updatedUser

    // 付款後提示
    const fromPayment = route.query.fromPayment === 'true'
    if (fromPayment) {
      const hasLevelUp = oldLevel !== result.data.memberLevel
      const spendingChanged = oldSpending !== result.data.totalSpending
      const activityChanged = oldActivity !== result.data.activityCount

      if (hasLevelUp) {
        Swal.fire({
          title: '🎉 恭喜升級！',
          html: `
            <p>您已從 <strong>${oldLevel}</strong> 升級為 <strong>${result.data.memberLevel}</strong>！</p>
            <p>累積消費：${result.data.totalSpending} 元</p>
            <p>活動次數：${result.data.activityCount} 場</p>
          `,
          icon: 'success',
          confirmButtonText: '太棒了！',
          confirmButtonColor: '#733db1'
        })
      } else if (spendingChanged || activityChanged) {
        Swal.fire({
          title: '🌟 會員資料已更新！',
          html: `
            <p>目前等級：<strong>${result.data.memberLevel}</strong></p>
            <p>累積消費：${result.data.totalSpending} 元 ${spendingChanged ? '✨' : ''}</p>
            <p>活動次數：${result.data.activityCount} 場 ${activityChanged ? '✨' : ''}</p>
          `,
          icon: 'success',
          timer: 3000,
          showConfirmButton: false
        })
      }

      router.replace({ name: 'member' })
    }
  } catch (err) {
    console.error('❌ fetchMemberLevel 錯誤:', err)
    errorLevel.value = '伺服器連線異常'
  } finally {
    loadingLevel.value = false
  }
}

/* ============= 生命週期 ============= */
onMounted(async () => {
  await fetchMemberLevel()
  await fetchAstronomyDashboard()
  document.querySelector('.topbar')?.classList.add('member-topbar')
})

onBeforeUnmount(() => {
  document.querySelector('.topbar')?.classList.remove('member-topbar')
})
</script>

<style scoped>
/* ===============================
   Layout 基礎架構
================================*/
@media (min-width: 992px) {
  .member-layout {
    display: flex;
    background: #f8f9fa;
    min-height: 100vh;
  }
  .member-content {
    flex: 1;
  }
}

@media (max-width: 991px) {
  .member-layout {
    background: #f8f9fa;
    min-height: 100vh;
  }
  .member-content {
    width: 100%;
    padding-top: 75px;
  }
}

/* ===============================
   ⭐ 歡迎卡片對齊星際收藏艙
================================*/
.welcome-card {
  background: linear-gradient(10deg, #733db1, #D4EBFF);
  color: white;
  border-radius: 16px;
  height: 110px;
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
