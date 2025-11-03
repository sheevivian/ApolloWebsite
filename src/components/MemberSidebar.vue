<template>
  <div>
    <!-- 🔹 手機上方導覽列（含 APOLLO logo + 漢堡按鈕） -->
    <div class="member-mobile-header d-flex d-md-none justify-content-between align-items-center px-3 py-2 text-white">
      <RouterLink to="/" class="member-logo text-white text-decoration-none">
        <h3 class="train m-0">APOLLO</h3>
      </RouterLink>

      <button class="hamburger-btn" @click="toggleMenu">
        <i class="fi fi-br-menu-burger"></i>
      </button>
    </div>

    <!-- 🔹 Sidebar（桌機固定、手機可滑出） -->
    <div class="member-sidebar d-flex flex-column p-3 text-white"
         :class="{ 'open': menuOpen }">
      <div class="sidebar-header d-none d-md-block text-center mb-3">
        <!-- 桌機時顯示 Logo -->
        <RouterLink to="/" class="member-logo text-white text-decoration-none">
          <h3 class="train m-0">APOLLO</h3>
        </RouterLink>
      </div>

      <!-- 使用者資訊 -->
      <div class="user-info mb-4 p-3 rounded" v-if="user">
        <div class="text-center">
          <i class="fi fi-rr-circle-user" style="font-size: 48px;"></i>
          <p class="mb-0 mt-2 fw-bold">{{ user.Name || user.Account }}</p>
          <small class="text-white-50">{{ user.Email }}</small>
        </div>
      </div>

      <!-- 導覽選單 -->
      <ul class="nav nav-pills flex-column mb-auto">
        <li class="nav-item">
          <RouterLink to="/member" class="nav-link" :class="{ active: isActive('/member') }" @click="closeMenu">
            <i class="fi fi-rr-home me-2"></i> 首頁
          </RouterLink>
        </li>
        <li>
          <RouterLink to="/member/profile" class="nav-link" :class="{ active: isActive('/member/profile') }" @click="closeMenu">
            <i class="fi fi-rr-user me-2"></i> 完善資料
          </RouterLink>
        </li>
        <li>
          <RouterLink to="/member/level" class="nav-link" :class="{ active: isActive('/member/level') }" @click="closeMenu">
            <i class="fi fi-rr-badge me-2"></i> 會員等級
          </RouterLink>
        </li>
        <li>
          <RouterLink to="/member/tickets" class="nav-link" :class="{ active: isActive('/member/tickets') }" @click="closeMenu">
            <i class="fi fi-rr-ticket me-2"></i> 我的活動/票券
          </RouterLink>
        </li>
        <li>
          <RouterLink to="/member/favorite" class="nav-link" :class="{ active: isActive('/member/favorite') }" @click="closeMenu">
            <i class="fi fi-rr-heart me-2"></i> 收藏
          </RouterLink>
        </li>
        <li>
          <RouterLink to="/member/orders" class="nav-link" :class="{ active: isActive('/member/orders') }" @click="closeMenu">
            <i class="fi fi-rr-document me-2"></i> 訂單紀錄
          </RouterLink>
        </li>
        <li>
          <RouterLink to="/member/settings" class="nav-link" :class="{ active: isActive('/member/settings') }" @click="closeMenu">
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

    <!-- 🔹 背景遮罩（手機時顯示） -->
    <div v-if="menuOpen" class="overlay" @click="closeMenu"></div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const user = ref(null)
const menuOpen = ref(false)

const isActive = (path) => route.path === path

onMounted(() => {
  const userData = localStorage.getItem('user')
  if (userData) {
    user.value = JSON.parse(userData)
  }
})

// ✅ 切換手機側邊選單開關
const toggleMenu = () => {
  menuOpen.value = !menuOpen.value
}

const closeMenu = () => {
  menuOpen.value = false
}

const logout = () => {
  if (confirm('確定要登出嗎？')) {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    alert('已登出')
    router.push('/login')
    menuOpen.value = false
  }
}
</script>

<style scoped>
/* ===============================
   基本 Sidebar
=============================== */
.member-sidebar {
  background-color: #733DB1;
  width: 240px;
  min-height: 100vh;
  position: sticky;
  top: 0;
  left: 0;
  z-index: 1000;
  transition: transform 0.4s ease;
}

/* 桌機固定，手機預設隱藏（從左邊滑出） */
@media (max-width: 768px) {
  .member-sidebar {
    position: fixed;
    top: 0;
    left: 0;
    transform: translateX(-100%);
    width: 70%;
    height: 100vh;
    z-index: 1100;
  }

  .member-sidebar.open {
    transform: translateX(0);
  }
}

/* ===============================
   手機上方導覽列
=============================== */
.member-mobile-header {
  background-color: #733DB1;
  height: 55px;
  z-index: 1200;
  position: sticky;
  top: 0;
}

.hamburger-btn {
  background: transparent;
  border: none;
  color: white;
  font-size: 28px;
  cursor: pointer;
  transition: transform 0.2s;
}

.hamburger-btn:hover {
  transform: scale(1.1);
}

/* ===============================
   Logo & Sidebar 樣式
=============================== */
.member-logo {
  font-family: "Train One", sans-serif;
  font-size: 28px;
  color: white;
  transition: transform 0.3s ease, color 0.3s ease;
}

.member-logo:hover {
  transform: scale(1.05);
  color: #ffcc00;
}

/* 使用者資訊 */
.user-info {
  background: rgba(255, 255, 255, 0.1);
}

/* 導覽連結 */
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

/* 登出 */
.nav-link.text-danger:hover {
  background-color: rgba(220, 53, 69, 0.2);
}

/* ===============================
   背景遮罩
=============================== */
.overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1050;
}
</style>
