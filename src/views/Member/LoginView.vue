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

const login = async () => {
  if (!account.value || !password.value) {
    alert('請輸入帳號與密碼')
    return
  }

  loading.value = true

  const requestData = {
    Account: account.value,
    Password: password.value
  }

  console.log('🔹 登入送出的資料：', requestData)

  try {
    const res = await fetch('https://localhost:7231/api/Auth/Login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestData)
    })

    const data = await res.json()
    console.log('🔹 登入回應：', data)

    if (res.ok && data.success) {
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))

      alert('登入成功！')

      if (data.needsProfile) {
        router.push('/member/complete-profile')
      } else {
        router.push('/member')
      }
    } else {
      alert('登入失敗：' + (data.message || '帳號或密碼錯誤'))
    }
  } catch (err) {
    console.error('完整錯誤：', err)
    if (err.message.includes('Failed to fetch')) {
      alert('無法連接伺服器，請確認伺服器是否啟動')
    } else {
      alert('發生錯誤：' + err.message)
    }
  } finally {
    loading.value = false
  }
}

// 🔜 之後實作 Google 登入
const loginWithGoogle = async () => {
  try {
    // 🔹 呼叫 Google OAuth 視窗
    const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=你的GoogleClientID&redirect_uri=http://localhost:5173/auth/callback&response_type=token&scope=email%20profile`;
    window.location.href = googleAuthUrl;
  } catch (err) {
    console.error('Google 登入錯誤：', err);
  }
}


// 🔜 之後實作 Facebook 登入
const loginWithFacebook = () => {
  alert('Facebook 登入功能開發中...')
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
.facebook-btn {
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

.google-btn:hover,
.facebook-btn:hover {
  opacity: 0.8;
}
</style>
