<template>
  <div class="login-card-container d-flex justify-content-center align-items-center">
    <div class="login-card text-center">
      <h2 class="mb-4">登入</h2>

      <!-- 登入表單 -->
      <form class="login-form" @submit.prevent="login">
        <input type="text" placeholder="帳號或 Email" v-model="account" />
        <input type="password" placeholder="密碼" v-model="password" />

        <button type="submit" class="login-btn" :disabled="loading">
          {{ loading ? '登入中...' : '登入' }}
        </button>
      </form>

      <!-- 註冊 / 忘記密碼 -->
      <p class="mt-3">
        還沒有帳號嗎？
        <RouterLink to="/register" class="register-link">立即註冊</RouterLink>
      </p>
      <p class="mt-3">
        <RouterLink to="/forgot-password" class="forgot-link">忘記密碼？</RouterLink>
      </p>

      <div class="divider">或使用社群帳號登入</div>

      <!-- 社群登入 -->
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
</template>

<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import Swal from 'sweetalert2';

// ✅ 父頁可傳入 redirectPath，例如 "/forum"
const props = defineProps({
  redirectPath: {
    type: String,
    default: '/member',
  },
})

const account = ref('')
const password = ref('')
const loading = ref(false)

const router = useRouter()
const route = useRoute()
const emit = defineEmits(['login-success'])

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
        Password: password.value,
      }),
    })

    const data = await res.json()

    if (res.ok && data.success) {
      const u = data.user
      const normalizedUser = {
        No: u.No || u.no,
        Account: u.Account || u.account,
        Email: u.Email || u.email,
        Name: u.Name || u.name,
        Phone: u.Phone || u.phone,
        Provider: u.Provider || u.provider,
        Address: u.Address || u.address,
      }

      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(normalizedUser))
      // ✅ 登入成功提示
      await Swal.fire({
        icon: "success",
        title: "登入成功",
        showConfirmButton: false,
        timer: 1200,
      });

      // ✅ 優先使用父元件傳入的 redirectPath，其次 route.query.redirect
      const redirect =
        route.query.redirect?.startsWith('/')
          ? route.query.redirect
          : props.redirectPath

      router.push(redirect)
      emit('login-success')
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
  const redirectUri = 'http://localhost:5173/auth/google-callback'
  const scope = 'openid email profile'
  const responseType = 'code'
  const accessType = 'offline'

  // ✅ 帶入 redirectPath 給 callback
  const redirect = `&state=${encodeURIComponent(props.redirectPath)}`

  const googleAuthUrl =
    `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}` +
    `&redirect_uri=${encodeURIComponent(redirectUri)}` +
    `&response_type=${responseType}` +
    `&scope=${encodeURIComponent(scope)}` +
    `&access_type=${accessType}` +
    redirect

  window.location.href = googleAuthUrl
}

// 🔹 LINE 登入
const loginWithLine = () => {
  const clientId = '2008400744'
  const redirectUri = 'http://localhost:5173/auth/line-callback'
  const scope = 'profile openid email'
  const responseType = 'code'
  const state = crypto.randomUUID()
  localStorage.setItem('line_oauth_state', state)

  // ✅ 儲存要導回的頁面
  localStorage.setItem('line_redirect', props.redirectPath)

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
/* ✨ 樣式與原版完全一致 ✨ */
.login-card-container {
  width: 100%;
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
}

.login-card {
  background: #fff;
  border-radius: 16px;
  padding: 40px;
  width: 380px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  text-align: center;
}

.login-card h2 {
  color: #2d1b69;
  font-weight: bold;
}

.login-form input {
  width: 100%;
  padding: 12px 14px;
  margin-bottom: 15px;
  border: 1px solid #ddd;
  border-radius: 8px;
}

.login-btn {
  width: 100%;
  padding: 12px;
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
