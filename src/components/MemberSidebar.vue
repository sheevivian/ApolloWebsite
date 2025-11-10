<template>
  <div>
    <div class="member-mobile-header d-lg-none">
      <RouterLink to="/" class="member-logo text-white text-decoration-none">
        <h3 class="train m-0">APOLLO</h3>
      </RouterLink>
    </div>

    <!-- 🔹 Sidebar -->
    <nav
      class="member-sidebar"
      :class="{ 'sidebar-open': menuOpen }"
    >
      <div class="sidebar-inner">
        <!-- Logo (只在桌機版顯示) -->
        <div
          class="sidebar-header d-none d-lg-block text-center mb-3"
        >
          <RouterLink to="/" class="member-logo text-white text-decoration-none">
            <h3 class="train m-0">APOLLO</h3>
          </RouterLink>
        </div>

        <!-- 使用者資訊 -->
        <div class="user-info mb-4 p-3 rounded text-center" v-if="user">
          <img
            v-if="userAvatar"
            :src="userAvatar"
            alt="會員頭貼"
            class="sidebar-avatar mb-2"
          />
          <i
            v-else
            class="fi fi-rr-circle-user mb-2"
            style="font-size: 48px;"
          ></i>
          <p class="mb-0 fw-bold">{{ user.Name || user.Account }}</p>
          <small class="text-white-50">{{ user.Email }}</small>
        </div>
        <!-- 導覽選單 -->
        <ul class="nav nav-pills flex-column mb-auto d-flex flex-column h-100">
          <!-- 主要連結 -->
          <li v-for="link in links" :key="link.path" class="nav-item">
            <RouterLink
              :to="link.path"
              class="nav-link"
              :class="{ active: isActive(link.path) }"
              @click="handleLinkClick"
            >
              <i :class="link.icon"></i>
              <span>{{ link.label }}</span>
            </RouterLink>
          </li>
          <!-- 回到官網 (有上方分隔線) -->
          <li class="nav-item nav-divider">
            <RouterLink to="/" class="nav-link nav-link-home">
              <i class="fi fi-rr-globe"></i>
              <span>官方網站</span>
            </RouterLink>
          </li>

          <li class="nav-item mt-auto">
            <a href="#" @click.prevent="logout" class="nav-link nav-link-logout">
              <i class="fi fi-rr-sign-out-alt"></i>
              <span>登出</span>
            </a>
          </li>
        </ul>
       </div>
    </nav>

    <!-- 🔹 背景遮罩 (只在手機版 + menu 開啟時顯示) -->
    <div
      v-if="menuOpen"
      class="sidebar-overlay d-lg-none"
      @click="closeMenu"
    ></div>
  </div>
</template>

<script setup>
/* global bootstrap */
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Swal from 'sweetalert2'

const route = useRoute()
const router = useRouter()
const tooltips = []

// 狀態變數
const user = ref(null)
const userAvatar = ref(null)
const menuOpen = ref(false)

// 導覽選單
const links = [
  { label: '會員中心', path: '/member', icon: 'fi fi-rr-home' },
  { label: '編輯資料', path: '/member/profile', icon: 'fi fi-rr-user' },
  { label: '會員等級', path: '/member/level', icon: 'fi fi-rr-badge' },
  { label: '銀河通行證', path: '/member/showPass', icon: 'fi fi-rr-ticket' },
  { label: '星際收藏艙', path: '/member/favorite', icon: 'fi fi-rr-heart' },
  // { label: '訂單紀錄', path: '/member/orders', icon: 'fi fi-rr-document' },
]

// 判斷目前路由是否啟用中
const isActive = (path) => route.path === path

// 載入會員資料與頭貼
const loadUserAvatar = () => {
  const userData = localStorage.getItem('user')
  if (userData) {
    try {
      const userInfo = JSON.parse(userData)
      user.value = userInfo
      if (userInfo.AvatarOption) {
        userAvatar.value = `/img/avatars/avatar${userInfo.AvatarOption}.png`
      } else {
        userAvatar.value = `/img/avatars/avatar1.png`
      }
    } catch (e) {
      console.error('解析會員資料失敗', e)
    }
  } else {
    user.value = null
    userAvatar.value = null
  }
}

// 切換手機側邊選單
const closeMenu = () => (menuOpen.value = false)
const handleLinkClick = () => {
  if (window.innerWidth < 992) closeMenu()
}

// 登出功能（使用 SweetAlert2）
const logout = async () => {
  const result = await Swal.fire({
    icon: 'question',
    title: '確定要登出嗎？',
    text: '登出後需要重新登入才能進入會員中心。',
    showCancelButton: true,
    confirmButtonText: '登出',
    cancelButtonText: '取消',
    confirmButtonColor: '#733DB1',
    cancelButtonColor: '#6c757d'
  })

  // ✅ 如果使用者按下「登出」
  if (result.isConfirmed) {
    // 清除登入資料
    localStorage.removeItem('token')
    localStorage.removeItem('user')

    await Swal.fire({
      icon: 'success',
      title: '已登出 🌙',
      text: '期待下次再見！',
      confirmButtonText: '確定',
      confirmButtonColor: '#733DB1'
    })

    // 導回首頁並關閉選單
    router.push('/')
    closeMenu()
    window.dispatchEvent(new Event('user-updated'))
  }
}

// 監聽事件與路由
onMounted(() => {
  loadUserAvatar()
  window.addEventListener('user-updated', loadUserAvatar)

  document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(el => {
    const tooltip = new bootstrap.Tooltip(el)
    tooltips.push(tooltip)
  })
})
onBeforeUnmount(() => {
  window.removeEventListener('user-updated', loadUserAvatar)
  tooltips.forEach(t => t.dispose()) // 銷毀所有 tooltip
  tooltips.length = 0
})

// 自動關閉 sidebar 當路由切換
watch(
  () => route.fullPath,
  () => {
    if (menuOpen.value) closeMenu()
  }
)
</script>

<style scoped>
.member-sidebar {
  position: sticky;
  top: 0;
  left: 0;
  width: 260px;
  min-height: 100vh;
  background-color: #733db1;
  color: white;
  z-index: 1000;
  overflow-y: auto;
}

.sidebar-inner {
  padding: 1.5rem;
  padding-top: 1rem;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  gap: 0.5rem;
}

.nav-pills {
  flex: 1;
  margin-top: 0rem !important;
}

.member-mobile-header {
  display: none; /* 🔸 永久隱藏手機頂部列 */
}

.sidebar-overlay {
  display: none !important; /* 🔸 移除遮罩 */
}

/* ================= 通用樣式 ================= */
.hamburger-btn {
  display: none; /* 🔸 永久隱藏漢堡按鈕 */
}

.member-logo {
  font-family: "Train One", sans-serif;
  font-size: 28px;
  color: white;
  transition: all 0.3s ease;
}

.member-logo:hover {
  transform: scale(1.05);
  color: #ffcc00;
}

/* ================= 使用者資訊 ================= */
.user-info {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  backdrop-filter: blur(10px);
  flex-shrink: 0;
  text-align: center;
  padding: 1rem;
}

.user-info p {
  font-size: 15px;
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-info small {
  font-size: 11px;
  opacity: 0.8;
  display: block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sidebar-avatar {
  width: 70px;
  height: 70px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid rgba(255, 255, 255, 0.8);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
}

.sidebar-avatar:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 16px rgba(255, 200, 0, 0.4);
  border-color: #ffcc00;
}

.sidebar-header {
  padding-bottom: 1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  flex-shrink: 0;
}

/* ================= 導覽選單 ================= */
.nav-pills {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 0;
  margin: 0;
  margin-top: 1rem;
  list-style: none;
}

.nav-item {
  list-style: none;
  margin: 0;
  padding: 0;
}
.nav-divider {
  border-top: 1px solid rgba(255, 255, 255, 0.2);
  margin-top: 10px;
  padding-top: 10px;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  color: white;
  text-decoration: none;
  border-radius: 10px;
  transition: all 0.3s ease;
  cursor: pointer;
  font-size: 15px;
  width: 100%;
  box-sizing: border-box;
}

.nav-link:hover {
  background-color: rgba(255, 255, 255, 0.15);
  color: white;
  transform: translateX(4px);
}

.nav-link.active {
  background-color: white;
  color: #733DB1;
  font-weight: 600;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.nav-link i {
  font-size: 18px;
  min-width: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.nav-link span {
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.nav-link-logout {
  color: #FF5449 !important;
  margin-top: 16px;
  padding-top: 16px !important;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.nav-link-logout:hover {
  background-color: rgba(220, 53, 69, 0.2);
  color: #ff6b6b !important;
}
</style>
