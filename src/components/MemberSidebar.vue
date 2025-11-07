<template>
  <div>
    <!-- 🔹 手機上方導覽列 (只在小螢幕顯示) -->
    <div class="member-mobile-header d-lg-none">
      <RouterLink to="/" class="member-logo text-white text-decoration-none">
        <h3 class="train m-0">APOLLO</h3>
      </RouterLink>

      <button class="hamburger-btn" @click="toggleMenu">
        <i class="fi fi-br-menu-burger"></i>
      </button>
    </div>

    <!-- 🔹 Sidebar -->
    <nav
      class="member-sidebar"
      :class="{ 'sidebar-open': menuOpen }"
    >
      <!-- Logo (只在桌機版顯示) -->
      <div class="sidebar-header d-none d-lg-block text-center mb-3">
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

    <!-- 🔹 背景遮罩 (只在手機版 + menu 開啟時顯示) -->
    <div
      v-if="menuOpen"
      class="sidebar-overlay d-lg-none"
      @click="closeMenu"
    ></div>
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
  if (window.innerWidth < 992) closeMenu()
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
/* ====================================
   🖥️ 桌機版 Sidebar (≥ 992px)
==================================== */
@media (min-width: 992px) {
  .member-sidebar {
    position: sticky;
    top: 0;
    left: 0;
    width: 240px;
    min-height: 100vh;
    background-color: #733DB1;
    color: white;
    padding: 1rem;
    z-index: 1000;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
  }

  .member-mobile-header {
    display: none;
  }

  .sidebar-overlay {
    display: none !important;
  }
}

/* ====================================
   📱 手機版 Sidebar (< 992px)
==================================== */
@media (max-width: 991px) {
  .member-sidebar {
    position: fixed;
    top: 0;
    left: 0;
    width: 75%;
    max-width: 280px;
    height: 100vh;
    background-color: #733DB1;
    color: white;
    padding: 1rem;
    z-index: 1300;
    overflow-y: auto;
    transform: translateX(-100%);
    transition: transform 0.3s ease;
    display: flex;
    flex-direction: column;
  }

  .member-sidebar.sidebar-open {
    transform: translateX(0);
    box-shadow: 4px 0 20px rgba(0, 0, 0, 0.5);
  }

  .member-mobile-header {
    position: sticky;
    top: 0;
    left: 0;
    width: 100%;
    height: 60px;
    background-color: #733DB1;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 1rem;
    z-index: 1200;
  }

  .sidebar-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background: rgba(0, 0, 0, 0.6);
    z-index: 1250;
    backdrop-filter: blur(3px);
  }
}

/* ====================================
   通用樣式
==================================== */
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
  transition: all 0.3s ease;
}

.member-logo:hover {
  transform: scale(1.05);
  color: #ffcc00;
}

.user-info {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
}

.sidebar-avatar {
  width: 70px;
  height: 70px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid #fff;
  box-shadow: 0 0 8px rgba(255, 255, 255, 0.4);
  transition: all 0.3s ease;
}

.sidebar-avatar:hover {
  transform: scale(1.05);
  box-shadow: 0 0 12px rgba(255, 200, 0, 0.6);
}

.nav-link {
  color: white;
  border-radius: 8px;
  padding: 10px 15px;
  margin-bottom: 5px;
  transition: all 0.3s;
  text-decoration: none;
  display: flex;
  align-items: center;
}

.nav-link:hover {
  background-color: rgba(255, 255, 255, 0.15);
  color: white;
}

.nav-link.active {
  background-color: white;
  color: #733DB1;
  font-weight: 600;
}

.nav-link.text-danger:hover {
  background-color: rgba(220, 53, 69, 0.2);
  color: #dc3545;
}
</style>
