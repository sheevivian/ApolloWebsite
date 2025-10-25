<template>
  <div class="member-sidebar d-flex flex-column p-3 text-white" style="width: 240px; height: 100vh;">
    <h4 class="mb-4 text-center">會員中心</h4>
    <ul class="nav nav-pills flex-column mb-auto">
      <li class="nav-item">
        <RouterLink to="/member" class="nav-link" :class="{ active: isActive('/member') }">
          <i class="fi fi-rr-home me-2"></i> 首頁
        </RouterLink>
      </li>
      <li>
        <RouterLink to="/member/profile" class="nav-link" :class="{ active: isActive('/member/profile') }">
          <i class="fi fi-rr-user me-2"></i> 個人資料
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
    </ul>
  </div>
</template>

<script setup>
import { useRoute } from 'vue-router'
const route = useRoute()

const isActive = (path) => route.path === path
</script>

<style scoped>
.member-sidebar {
  background-color: #733DB1;
}

.nav-link {
  color: white;
  border-radius: 8px;
  padding: 10px 15px;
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
</style>
