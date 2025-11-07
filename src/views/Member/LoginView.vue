<template>
  <div class="space-login-page"> <div class="stars-bg"></div>
    <div class="planets-decoration"></div>

    <div class="login-card-container d-flex justify-content-center align-items-center">
      <div class="login-card text-center">
        <h2 class="mb-4">會員登入</h2>

        <form class="login-form" @submit.prevent="login">
          <input type="text" placeholder="帳號或 Email" v-model="account" />
          <input type="password" placeholder="密碼" v-model="password" />

          <button type="submit" class="login-btn" :disabled="loading">
            {{ loading ? '登入中...' : '登入' }}
          </button>
        </form>

        <p class="mt-3">
          還沒有帳號嗎？
          <RouterLink to="/register" class="register-link">立即註冊</RouterLink>
        </p>
        <p class="mt-3">
          <RouterLink to="/forgot-password" class="forgot-link">忘記密碼？</RouterLink>
        </p>

        <div class="divider">或使用社群帳號登入</div>

        <div class="social-login">
          <button class="google-btn" @click="loginWithGoogle">
            <i class="fab fa-google"></i> Google
          </button>
          <button class="line-btn" @click="loginWithLine">
            <i class="fab fa-line"></i> LINE
          </button>
        </div>

        <div class="privacy-hint mt-4">
          <small>
            登入即表示您同意本服務的
            <a href="https://apollo.tw/privacy" target="_blank">隱私權政策</a>，
            並授權我們從 LINE 取得您的基本資料（包含名稱與 Email）。
          </small>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const account = ref('')
const password = ref('')
const loading = ref(false)
const router = useRouter()

// 🔹 一般登入
const login = async () => {
  if (!account.value || !password.value) {
    alert('請輸入帳號與密碼')
    return
  }

  loading.value = true

  try {
    const res = await fetch('https://localhost:7231/api/Auth/Login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        Account: account.value,
        Password: password.value
      })
    })

    const data = await res.json()
   if (res.ok && data.success) {
  // ✅ 統一 key 名稱（無論大小寫）
  const u = data.user
  const normalizedUser = {
    No: u.No || u.no,
    Account: u.Account || u.account,
    Email: u.Email || u.email,
    Name: u.Name || u.name,
    Phone: u.Phone || u.phone,
    Provider: u.Provider || u.provider,
    Address: u.Address || u.address
  }

  localStorage.setItem('token', data.token)
  localStorage.setItem('user', JSON.stringify(normalizedUser))
  alert('登入成功！')
  router.push('/member') // 👈 不論是否需要補資料，都直接進會員中心

    } else {
      alert('登入失敗：' + (data.message || '帳號或密碼錯誤'))
    }
  } catch (err) {
    console.error(err)
    alert('伺服器連線失敗')
  } finally {
    loading.value = false
  }
}

// 🔹 Google 登入（新版 Authorization Code Flow）
const loginWithGoogle = () => {
  const clientId = '537815570379-53462outm1tgh6hqprbsq9ppceqntgq9.apps.googleusercontent.com'
  const redirectUri = 'http://localhost:5173/auth/google-callback'
  const scope = 'openid email profile'
  const responseType = 'code'
  const accessType = 'offline'

  const googleAuthUrl =
    `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}` +
    `&redirect_uri=${encodeURIComponent(redirectUri)}` +
    `&response_type=${responseType}` +
    `&scope=${encodeURIComponent(scope)}` +
    `&access_type=${accessType}`

  window.location.href = googleAuthUrl
}

// 🔹 LINE 登入
const loginWithLine = () => {
  const clientId = '2008400744'
  const redirectUri = 'http://localhost:5173/auth/line-callback'
  const scope = 'profile openid email'
  const responseType = 'code'

  // 🔹 產生安全隨機 state
  const state = crypto.randomUUID()
  localStorage.setItem('line_oauth_state', state)

  const lineAuthUrl =
    `https://access.line.me/oauth2/v2.1/authorize?response_type=${responseType}` +
    `&client_id=${clientId}` +
    `&redirect_uri=${encodeURIComponent(redirectUri)}` +
    `&scope=${encodeURIComponent(scope)}` +
    `&state=${state}`

  window.location.href = lineAuthUrl
}

onMounted(() => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});
</script>

<style scoped>
/* 🌌 新的太空登入頁面樣式 (來自第二個元件) */
.space-login-page {
  min-height: 100vh;
  height: 100vh;
  /* --- 星空背景樣式 --- */
  background: linear-gradient(135deg, #0c0c2e 0%, #1a1a3a 30%, #2d1b69 60%, #000 100%);
  position: relative;
  overflow: hidden;
}

/* ✨ 星空背景動畫 */
.stars-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image:
    radial-gradient(2px 2px at 20px 30px, #eee, rgba(0,0,0,0)),
    radial-gradient(2px 2px at 60px 70px, #fff, rgba(0,0,0,0)),
    radial-gradient(1px 1px at 50px 50px, #fff, rgba(0,0,0,0)),
    radial-gradient(1px 1px at 130px 80px, #fff, rgba(0,0,0,0)),
    radial-gradient(2px 2px at 90px 10px, #fff, rgba(0,0,0,0));
  background-repeat: repeat;
  background-size: 200px 200px;
  animation: twinkle 5s infinite;
  opacity: 0.8;
  z-index: 1;
}

@keyframes twinkle {
  0%, 100% { opacity: 0.7; }
  50% { opacity: 1; }
}

/* 🪐 裝飾行星 */
.planets-decoration {
  position: absolute;
  top: 10%;
  right: 10%;
  width: 150px;
  height: 150px;
  background: radial-gradient(circle at 30% 30%, #8b5cf6, #6366f1);
  border-radius: 50%;
  opacity: 0.15;
  filter: blur(40px);
  animation: float 8s ease-in-out infinite;
  z-index: 1;
}

@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-30px); }
}

/* 重新定義卡片容器定位，確保登入卡片居中且在背景之上 */
.login-card-container {
  position: absolute; /* 相對於 .space-login-page 定位 */
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 2; /* 確保在星空背景之上 */
}

/* 移除原本的 .login-page 樣式 */
/*
.login-page {
  min-height: 100vh;
  padding-top: 70px;
  background: linear-gradient(135deg, #311b5d, #733DB1);
  display: flex;
  justify-content: center;
  align-items: center;
}
*/

/* 登入卡片樣式調整 (提升對比度) */
.login-card {
  background: rgba(255, 255, 255, 1); /* 調整為不透明的白卡，在深色背景下更顯眼 */
  border-radius: 16px;
  padding: 40px;
  width: 380px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.4); /* 增加陰影，更具立體感 */
}

.login-card h2 {
  color: #2d1b69; /* 保持深紫色主色調 */
  font-weight: bold;
}

.login-form input {
  width: 100%;
  padding: 12px 14px; /* 略微加大輸入框 */
  margin-bottom: 15px;
  border: 1px solid #ddd;
  border-radius: 8px;
}

.login-btn {
  width: 100%;
  padding: 12px; /* 略微加大按鈕 */
  border: none;
  background: #733DB1;
  color: white;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.3s;
}

.login-btn:hover:not(:disabled) {
  background: #5c2f8f;
}

.login-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.register-link, .forgot-link {
  color: #733DB1;
  text-decoration: none;
  font-weight: bold;
}

.register-link:hover {
  text-decoration: underline;
}

.forgot-link {
  font-size: 14px;
}


.divider {
  margin: 20px 0;
  color: #666;
  font-size: 14px;
}

.social-login {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}

.google-btn,
.line-btn {
  flex: 1;
  border: none;
  border-radius: 8px;
  padding: 10px;
  color: white;
  cursor: pointer;
  transition: opacity 0.3s;
  font-size: 14px;
}

.google-btn {
  background: #db4437;
}

.line-btn {
  background: #06C755;
}

.google-btn:hover,
.line-btn:hover {
  opacity: 0.8;
}

.privacy-hint {
  margin-top: 20px;
  font-size: 12px;
  color: #666;
}
.privacy-hint a {
  color: #733DB1;
  text-decoration: underline;
}
</style>
