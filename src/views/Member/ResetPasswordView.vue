<template>
  <div class="space-reset-page">
    <div class="stars-bg"></div>
    <div class="planets-decoration"></div>

    <div class="reset-card-container d-flex justify-content-center align-items-center">
      <div class="reset-card text-center">
        <h2 class="mb-4">重設密碼</h2>
        <p class="mb-3">請輸入您的新密碼</p>

        <form @submit.prevent="reset" class="reset-form">
          <input type="password" v-model="p1" placeholder="新密碼" required />
          <input type="password" v-model="p2" placeholder="再次輸入新密碼" required />
          <button type="submit" class="reset-btn">確認重設</button>
        </form>

        <p v-if="msg" class="message-status mt-3">{{ msg }}</p>
        <p class="mt-4">
          <RouterLink to="/login" class="login-link">返回登入頁面</RouterLink>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const email = ref('')
const token = ref('')
const p1 = ref('')
const p2 = ref('')
const msg = ref('')

onMounted(() => {
  // ✅ 清除舊的登入狀態，避免路由守衛誤判
  localStorage.removeItem('token')
  localStorage.removeItem('user')

  email.value = route.query.email || ''
  token.value = route.query.token || ''
})

// ✅ 只定義一次 reset 函數
const reset = async () => {
  if (p1.value !== p2.value) {
    msg.value = '兩次密碼不一致'
    return
  }

  // 呼叫 API
  const res = await fetch('https://localhost:7231/api/Auth/ResetPassword', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: email.value,
      token: token.value,
      newPassword: p1.value
    })
  })

  const data = await res.json()
  msg.value = data.message

  if (data.success) {
    // ✅ 清除登入資料（避免舊 token 還存在）
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    msg.value = '密碼已重設成功，請重新登入'
    setTimeout(() => router.push('/login'), 1500)
  } else {
    // ✅ 如果重設失敗（連結過期/無效），也清除舊 token
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }
}
</script>

<style scoped>
/* 🌌 新的太空重設密碼頁面樣式 */
.space-reset-page {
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

/* 確保重設卡片居中且在背景之上 */
.reset-card-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 2;
  display: flex;
  justify-content: center;
  align-items: center;
}

/* 重設卡片樣式調整 (與登入/註冊頁面風格統一) */
.reset-card {
  background: rgba(255, 255, 255, 1);
  color: black;
  padding: 40px;
  border-radius: 16px;
  width: 380px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.4);
}

.reset-card h2 {
  color: #2d1b69;
  font-weight: bold;
}

.reset-form input {
  display: block;
  width: 100%;
  margin-bottom: 15px;
  padding: 12px 14px;
  border: 1px solid #ddd;
  border-radius: 8px;
}

.reset-btn {
  background: #733DB1;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 12px 20px;
  width: 100%;
  cursor: pointer;
  transition: background 0.3s;
}

.reset-btn:hover {
  background: #5c2f8f;
}

.message-status {
  font-weight: 600;
  color: #ef4444; /* 錯誤訊息使用紅色 */
}

.reset-card-container .reset-card h2 {
    color: #733DB1;
}

.login-link {
  color: #733DB1;
  text-decoration: none;
  font-weight: 500;
  font-size: 14px;
}
.login-link:hover {
  text-decoration: underline;
}
</style>
