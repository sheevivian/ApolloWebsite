<template>
  <div class="d-flex">
    <MemberSidebar />
    <div class="flex-grow-1 p-4 member-content">
      <div class="container-fluid">
        <h2 class="mb-4">
          <i class="fi fi-rr-home me-2"></i>會員中心
        </h2>

        <!-- 歡迎區塊 -->
        <div class="welcome-card p-4 mb-4 rounded shadow-sm" v-if="user">
          <h4>
            <i class="fi fi-rr-hand-wave me-2"></i>
            歡迎回來，{{ user.Name || user.Account }}！
          </h4>
          <p class="text-muted mb-0">這是您的會員中心，您可以在這裡管理個人資料和訂單</p>
        </div>

        <!-- 資訊卡片 -->
        <div class="row g-4">
          <!-- 個人資料完整度 -->
          <div class="col-md-6">
            <div class="info-card p-4 rounded shadow-sm">
              <h5 class="mb-3">
                <i class="fi fi-rr-user me-2"></i>個人資料
              </h5>
              <div class="mb-2">
                <strong>帳號：</strong>{{ user?.Account || '未設定' }}
              </div>
              <div class="mb-2">
                <strong>Email：</strong>{{ user?.Email || '未設定' }}
              </div>
              <div class="mb-2">
                <strong>姓名：</strong>{{ user?.Name || '未設定' }}
              </div>
              <div class="mb-3">
                <strong>手機：</strong>{{ user?.Phone || '未設定' }}
              </div>

              <!-- 資料完整度提示 -->
              <div v-if="!user?.Name || !user?.Phone" class="alert alert-warning mb-0">
                <i class="fi fi-rr-exclamation me-2"></i>
                您的資料尚未完整，
                <RouterLink to="/member/complete-profile" class="alert-link">點此完善</RouterLink>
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

          <!-- 快速功能 -->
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
import { ref, onMounted } from 'vue'
import MemberSidebar from '@/components/MemberSidebar.vue'

const user = ref(null)

onMounted(() => {
  // 從 localStorage 讀取使用者資料
  const userData = localStorage.getItem('user')
  if (userData) {
    user.value = JSON.parse(userData)
  }
})
</script>

<style scoped>
.member-content {
  background: #f8f9fa;
  min-height: 100vh;
  padding-top: 80px;
}

.welcome-card {
  background: linear-gradient(135deg, #733DB1, #9b59d0);
  color: white;
}

.info-card {
  background: white;
  border: 1px solid #e0e0e0;
  transition: transform 0.3s, box-shadow 0.3s;
}

.info-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1) !important;
}

.alert-warning {
  background: #fff3cd;
  border: 1px solid #ffecb5;
  border-radius: 8px;
  padding: 12px;
}

.btn-outline-primary {
  color: #733DB1;
  border-color: #733DB1;
}

.btn-outline-primary:hover {
  background: #733DB1;
  border-color: #733DB1;
  color: white;
}

.btn-outline-secondary:hover {
  background: #6c757d;
  color: white;
}
</style>
