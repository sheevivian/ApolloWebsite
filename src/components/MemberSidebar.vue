<template>
  <div>
    <!-- 🔹 手機上方導覽列 -->
    <div
      class="member-mobile-header d-flex d-md-none justify-content-between align-items-center px-3 py-2 text-white"
    >
      <RouterLink to="/" class="member-logo text-white text-decoration-none">
        <h3 class="train m-0">APOLLO</h3>
      </RouterLink>

      <button class="hamburger-btn" @click="toggleMenu">
        <i class="fi fi-br-menu-burger"></i>
      </button>
    </div>

    <!-- 🔹 Sidebar（桌機固定、手機滑出） -->
    <nav
      class="member-sidebar d-flex flex-column p-3 text-white"
      :class="{ open: menuOpen }"
    >
      <div class="sidebar-header d-none d-md-block text-center mb-3">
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
      <ul class="nav nav-pills flex-column mb-auto">
        <li v-for="link in links" :key="link.path">
          <RouterLink
            :to="link.path"
            class="nav-link"
            :class="{ active: isActive(link.path) }"
            @click="handleLinkClick"
          >
            <i :class="['me-2', link.icon]"></i>{{ link.label }}
          </RouterLink>
        </li>
        <li>
          <a href="#" @click.prevent="logout" class="nav-link text-danger">
            <i class="fi fi-rr-sign-out-alt me-2"></i> 登出
          </a>
        </li>
      </ul>
    </nav>

    <!-- 🔹 背景遮罩 -->
    <div v-if="menuOpen" class="overlay" @click="closeMenu"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

// 狀態變數
const user = ref(null)
const userAvatar = ref(null)
const menuOpen = ref(false)

// 導覽選單
const links = [
  { label: '會員中心', path: '/member', icon: 'fi fi-rr-home' },
  { label: '編輯資料', path: '/member/profile', icon: 'fi fi-rr-user' },
  { label: '會員等級', path: '/member/level', icon: 'fi fi-rr-badge' },
  { label: '我的活動 / 票券', path: '/member/shows', icon: 'fi fi-rr-ticket' },
  { label: '收藏', path: '/member/favorite', icon: 'fi fi-rr-heart' },
  { label: '訂單紀錄', path: '/member/orders', icon: 'fi fi-rr-document' },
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
const toggleMenu = () => (menuOpen.value = !menuOpen.value)
const closeMenu = () => (menuOpen.value = false)
const handleLinkClick = () => {
  if (window.innerWidth <= 768) closeMenu()
}

// 登出功能
const logout = () => {
  if (confirm('確定要登出嗎？')) {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    alert('已登出')
    router.push('/')
    closeMenu()
    window.dispatchEvent(new Event('user-updated'))
  }
}

// 監聽事件與路由
onMounted(() => {
  loadUserAvatar()
  window.addEventListener('user-updated', loadUserAvatar)
})

onBeforeUnmount(() => {
  window.removeEventListener('user-updated', loadUserAvatar)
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
  background-color: #733DB1;
  width: 240px;
  min-height: 100vh;
  position: sticky;
  top: 0;
  left: 0;
  z-index: 1000;
  transition: transform 0.4s ease;
  overflow-y: auto;
}

/* 手機版滑出 */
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

.member-mobile-header {
  background-color: #733DB1;
  height: 55px;
  position: sticky;
  top: 0;
  z-index: 1200;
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

.overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1050;
}

.sidebar-avatar {
  width: 70px;
  height: 70px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid #fff;
  box-shadow: 0 0 8px rgba(255, 255, 255, 0.4);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}
.sidebar-avatar:hover {
  transform: scale(1.05);
  box-shadow: 0 0 12px rgba(255, 200, 0, 0.6);
}
</style>
