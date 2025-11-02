<template>
  <div class="d-flex">
    <!-- 左側 Sidebar -->
    <MemberSidebar />

    <!-- 右側主內容 -->
    <div class="flex-grow-1 p-4 member-content">
      <div class="container-fluid">
        <!-- 標題 -->
        <h2 class="mb-4">
          <i class="fi fi-rr-home me-2"></i>會員中心
        </h2>

        <!-- 歡迎區塊 -->
        <div class="welcome-card p-4 mb-4 rounded shadow-sm" v-if="user">
          <h4>
            <i class="fi fi-rr-hand-wave me-2"></i>
            歡迎回來，{{ user.Name || user.Account }}！
          </h4>
          <p class="text-light mb-0">
            這是您的會員中心，您可以在這裡管理個人資料和訂單
          </p>
        </div>

        <!-- 資訊卡區塊 -->
        <div class="row g-4">
          <!-- 個人資料卡 -->
          <div class="col-md-6">
            <div class="info-card p-4 rounded shadow-sm">
              <h5 class="mb-3">
                <i class="fi fi-rr-user me-2"></i>個人資料
              </h5>

              <div class="mb-2"><strong>帳號：</strong>{{ user?.Account || '未設定' }}</div>
              <div class="mb-2"><strong>Email：</strong>{{ user?.Email || '未設定' }}</div>
              <div class="mb-2"><strong>姓名：</strong>{{ user?.Name || '未設定' }}</div>
              <div class="mb-3"><strong>手機：</strong>{{ user?.Phone || '未設定' }}</div>

              <!-- 資料完整度提示 -->
              <div
                v-if="!user?.Name || !user?.Phone"
                class="alert alert-warning mb-0"
              >
                <i class="fi fi-rr-exclamation me-2"></i>
                您的資料尚未完整，
                <RouterLink to="/member/complete-profile" class="alert-link">
                  點此完善
                </RouterLink>
              </div>

              <RouterLink
                v-else
                to="/member/profile"
                class="btn btn-outline-primary btn-sm"
              >
                <i class="fi fi-rr-edit me-2"></i>編輯資料
              </RouterLink>
            </div>
          </div>

          <!-- 今日星象卡 -->
          <div class="col-md-6">
            <div class="info-card p-4 rounded shadow-sm">
              <h5 class="mb-3">
                <i class="fi fi-rr-moon-stars me-2"></i>今日星象
              </h5>
              <NasaApod />
            </div>
          </div>

          <!-- 快速功能卡 -->
          <div class="col-md-6">
            <div class="info-card p-4 rounded shadow-sm">
              <h5 class="mb-3">
                <i class="fi fi-rr-apps me-2"></i>快速功能
              </h5>
              <div class="d-grid gap-2">
                <RouterLink to="/member/orders" class="btn btn-outline-secondary text-start">
                  <i class="fi fi-rr-document me-2"></i>查看訂單
                </RouterLink>
                <RouterLink to="/member/profile" class="btn btn-outline-secondary text-start">
                  <i class="fi fi-rr-user me-2"></i>編輯個人資料
                </RouterLink>
                <RouterLink to="/member/settings" class="btn btn-outline-secondary text-start">
                  <i class="fi fi-rr-settings me-2"></i>帳號設定
                </RouterLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import MemberSidebar from '@/components/MemberSidebar.vue'
import NasaApod from '@/components/NasaApod.vue'

onBeforeUnmount(() => {
  const topbar = document.querySelector('.topbar')
  if (topbar) {
    topbar.classList.remove('member-topbar')
  }
})

const user = ref(null)
const router = useRouter()

onMounted(() => {
  const topbar = document.querySelector('.topbar')
  if (topbar) topbar.classList.add('member-topbar')

  const userData = localStorage.getItem('user')
  if (userData) {
    user.value = JSON.parse(userData)
    if (!user.value.Name || !user.value.Phone) {
      alert('請先完善個人資料')
      router.push('/member/complete-profile')
    }
  } else {
    router.push('/login')
  }
})
</script>


<style scoped>
.member-content {
  background: #f8f9fa;
  min-height: 100vh;
  padding-top: 80px;
}

/* 歡迎卡 */
.welcome-card {
  background: linear-gradient(135deg, #733DB1, #9b59d0);
  color: white;
}

/* 覆蓋 TopBar 在會員中心頁面的樣式 */
:deep(.topbar.member-topbar) {
  position: fixed !important;
  background: #733DB1 !important;  /* 改成紫色或白底都行 */
  color: white !important;
  opacity: 1 !important;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}


/* 資訊卡樣式 */
.info-card {
  background: #fff;
  border: 1px solid #e0e0e0;
  transition: transform 0.3s, box-shadow 0.3s;
}
.info-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1) !important;
}

/* 警告提示 */
.alert-warning {
  background: #fff3cd;
  border: 1px solid #ffecb5;
  border-radius: 8px;
  padding: 12px;
}



/* 按鈕樣式 */
.btn-outline-primary {
  color: #733DB1;
  border-color: #733DB1;
}
.btn-outline-primary:hover {
  background: #733DB1;
  border-color: #733DB1;
  color: #fff;
}
.btn-outline-secondary:hover {
  background: #6c757d;
  color: #fff;
}
</style>
