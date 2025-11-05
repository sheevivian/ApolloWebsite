<template>
  <div class="space-register-page"> <div class="stars-bg"></div>
    <div class="planets-decoration"></div>

    <div class="register-card-container d-flex justify-content-center align-items-center">
      <div class="register-card text-center">
        <h2 class="mb-4">會員註冊</h2>

        <form class="register-form" @submit.prevent="register">
          <input type="text" placeholder="帳號" v-model="account" />
          <input type="email" placeholder="Email" v-model="email" />
          <input type="password" placeholder="密碼" v-model="password" />
          <button type="submit" class="register-btn">註冊</button>
        </form>
        <p class="mt-3">
          已經有帳號了？
          <RouterLink to="/login" class="login-link">立即登入</RouterLink>
        </p>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const account = ref('')
const email = ref('')
const password = ref('')
const router = useRouter()

const register = async () => {
  if (!account.value || !email.value || !password.value) {
    alert('請完整輸入資料')
    return
  }

  const requestData = {
    Account: account.value,
    Email: email.value,
    Password: password.value
  }

  console.log('準備送出的資料：', requestData)

  try {
    const res = await fetch('https://localhost:7231/api/Auth/Register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestData)
    })

    const data = await res.json()
    console.log('回應：', data)

    if (res.ok && data.success) {
      alert(data.message || '註冊成功！請登入')
      router.push('/login')
    } else {
      alert('註冊失敗：' + (data.message || '未知錯誤'))
    }
  } catch (err) {
    console.error('完整錯誤：', err)
    if (err.message.includes('Failed to fetch')) {
      alert('無法連接伺服器，請確認伺服器是否啟動')
    } else {
      alert('發生錯誤：' + err.message)
    }
  }
}
</script>


<style scoped>
/* 🌌 新的太空註冊頁面樣式 */
.space-register-page {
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

/* 確保註冊卡片居中且在背景之上 */
.register-card-container {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 2;
  display: flex; /* 確保 d-flex 相關類別生效 */
  justify-content: center;
  align-items: center;
}

/* 💡 移除原本的 .register-page 樣式，只保留新的 .space-register-page */
/*
.register-page {
  padding-top: 80px;
  height: 100vh;
  background: #2e0d4d;
  color: white;
  display: flex;
  justify-content: center;
  align-items: center;
}
*/

/* 註冊卡片樣式調整 (提升對比度) */
.register-card {
  background: rgba(255, 255, 255, 1); /* 調整為不透明的白卡，在深色背景下更顯眼 */
  color: black;
  padding: 40px; /* 略微加大 padding */
  border-radius: 16px; /* 略微圓角 */
  width: 380px; /* 調整與登入頁面一致的寬度 */
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.4); /* 增加陰影，更具立體感 */
}

.register-card h2 {
  color: #2d1b69; /* 保持深紫色主色調 */
  font-weight: bold;
}

.register-form input {
  display: block;
  width: 100%;
  margin-bottom: 15px;
  padding: 12px 14px; /* 略微加大輸入框 */
  border: 1px solid #ddd;
  border-radius: 8px;
}

.register-btn {
  background: #733DB1;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 12px 20px;
  width: 100%;
  cursor: pointer;
  transition: background 0.3s;
}

.register-btn:hover {
  background: #5c2f8f;
}

.login-link {
  color: #733DB1;
  text-decoration: none;
  font-weight: bold;
}
.login-link:hover {
  text-decoration: underline;
}
</style>
