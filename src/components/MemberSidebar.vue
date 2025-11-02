<template>
  <div class="member-sidebar d-flex flex-column p-3 text-white">
    <h4 class="mb-4 text-center">會員中心</h4>

    <!-- 使用者資訊 -->
    <div class="user-info mb-4 p-3 rounded" v-if="user">
      <div class="text-center">
        <i class="fi fi-rr-circle-user" style="font-size: 48px;"></i>
        <p class="mb-0 mt-2 fw-bold">{{ user.Name || user.Account }}</p>
        <small class="text-white-50">{{ user.Email }}</small>
      </div>
    </div>

    <ul class="nav nav-pills flex-column mb-auto">
      <li class="nav-item">
        <RouterLink to="/member" class="nav-link" :class="{ active: isActive('/member') }">
          <i class="fi fi-rr-home me-2"></i> 首頁
        </RouterLink>
      </li>
      <li>
        <RouterLink to="/member/profile" class="nav-link" :class="{ active: isActive('/member/profile') }">
          <i class="fi fi-rr-user me-2"></i> 完善資料
        </RouterLink>
      </li>
      <li>
        <RouterLink to="/member/level" class="nav-link" :class="{ active: isActive('/member/level') }">
          <i class="fi fi-rr-badge me-2"></i> 會員等級
        </RouterLink>
      </li>
      <li>
        <RouterLink to="/member/tickets" class="nav-link" :class="{ active: isActive('/member/tickets') }">
          <i class="fi fi-rr-ticket me-2"></i> 我的活動/票券
        </RouterLink>
      </li>
      <li>
        <RouterLink to="/member/favorite" class="nav-link" :class="{ active: isActive('/member/favorite') }">
          <i class="fi fi-rr-heart me-2"></i> 收藏
        </RouterLink>
      </li>
      <li>
        <RouterLink to="/member/orders" class="nav-link" :class="{ active: isActive('/member/orders') }">
          <i class="fi fi-rr-document me-2"></i> 訂單紀錄
        </RouterLink>
      </li>
      <li>
        <RouterLink to="/member/settings" class="nav-link" :class="{ active: isActive('/member/settings') }">
          <i class="fi fi-rr-settings me-2"></i> 設定
        </RouterLink>
      </li>
      <li>
        <a href="#" @click.prevent="logout" class="nav-link text-danger">
          <i class="fi fi-rr-sign-out-alt me-2"></i> 登出
        </a>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const user = ref(null)

const isActive = (path) => route.path === path

onMounted(() => {
  const userData = localStorage.getItem('user')
  if (userData) {
    user.value = JSON.parse(userData)
  }
})

const logout = () => {
  if (confirm('確定要登出嗎？')) {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    alert('已登出')
    router.push('/login')
  }
}
</script>

<style scoped>
.member-sidebar {
  background-color: #733DB1;
  width: 240px;
  min-height: calc(100vh - 55px); /* 扣掉 TopBar 的高度 */
  margin-top: 55px; /* 👈 避免被 TopBar 壓住 */
  position: sticky; /* 👈 可跟隨滾動但不重疊 TopBar */
  top: 55px;
  left: 0;
  z-index: 1;
}

.user-info {
  background: rgba(255, 255, 255, 0.1);
}

.nav-link {
  color: white;
  border-radius: 8px;
  padding: 10px 15px;
  margin-bottom: 5px;
  transition: 0.3s;
}

.nav-link:hover {
  background-color: rgba(255, 255, 255, 0.15);
}

.nav-link.active {
  background-color: white;
  color: #733DB1;
  font-weight: 600;
}

.nav-link.text-danger:hover {
  background-color: rgba(220, 53, 69, 0.2);
}
</style>
