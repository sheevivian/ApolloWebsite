<template>
  <div class="login-page d-flex justify-content-center align-items-center">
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

      <div class="divider">或使用社群帳號登入</div>

      <div class="social-login">
        <button class="google-btn" @click="loginWithGoogle">
          <i class="fab fa-google"></i> Google
        </button>
        <button class="facebook-btn" @click="loginWithFacebook">
          <i class="fab fa-facebook-f"></i> Facebook
        </button>
        <button class="line-btn" @click="loginWithLine">
          <i class="fab fa-line"></i> LINE
        </button>
      </div>

      <!-- 🔹 審核用授權說明 -->
      <div class="privacy-hint mt-4">
        <small>
          登入即表示您同意本服務的
          <a href="https://apollo.tw/privacy" target="_blank">隱私權政策</a>，
          並授權我們從 LINE 取得您的基本資料（包含名稱與 Email）。
        </small>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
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
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
      alert('登入成功！')

      if (data.needsProfile) router.push('/member/complete-profile')
      else router.push('/member')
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

// 🔹 Google 登入
const loginWithGoogle = () => {
  const clientId = '537815570379-53462outm1tgh6hqprbsq9ppceqntgq9.apps.googleusercontent.com'
  const redirectUri = 'http://localhost:5173/auth/callback'
  const scope = 'openid email profile'
  const responseType = 'token'
  const googleAuthUrl =
    `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}` +
    `&redirect_uri=${redirectUri}` +
    `&response_type=${responseType}` +
    `&scope=${scope}`
  window.location.href = googleAuthUrl
}

// 🔹 Facebook 登入 (預留)
// const loginWithFacebook = () => {
//   const clientId = '👉 這裡放你的 Facebook App ID 👈'
//   const redirectUri = 'http://localhost:5173/auth/facebook-callback'
//   const scope = 'email,public_profile'

//   // 🔹 state 防偽驗證
//   const state = crypto.randomUUID()
//   localStorage.setItem('fb_oauth_state', state)

//   const fbAuthUrl =
//     `https://www.facebook.com/v19.0/dialog/oauth?client_id=${clientId}` +
//     `&redirect_uri=${encodeURIComponent(redirectUri)}` +
//     `&state=${state}` +
//     `&scope=${encodeURIComponent(scope)}`

//   window.location.href = fbAuthUrl
// }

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
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  padding-top: 70px;
  background: linear-gradient(135deg, #311b5d, #733DB1);
  display: flex;
  justify-content: center;
  align-items: center;
}

.login-card {
  background: rgba(255, 255, 255, 0.9);
  border-radius: 16px;
  padding: 40px;
  width: 380px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
}

.login-card h2 {
  color: #733DB1;
  font-weight: bold;
}

.login-form input {
  width: 100%;
  padding: 10px 14px;
  margin-bottom: 15px;
  border: 1px solid #ccc;
  border-radius: 8px;
}

.login-btn {
  width: 100%;
  padding: 10px;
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

.register-link {
  color: #733DB1;
  text-decoration: none;
  font-weight: bold;
}

.register-link:hover {
  text-decoration: underline;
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
.facebook-btn,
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

.facebook-btn {
  background: #4267b2;
}

.line-btn {
  background: #06C755;
}

.google-btn:hover,
.facebook-btn:hover,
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
