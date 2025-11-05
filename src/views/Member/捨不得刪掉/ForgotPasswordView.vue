<template>
  <div class="space-forgot-page">
    <div class="stars-bg"></div>
    <div class="planets-decoration"></div>

    <div class="forgot-card-container d-flex justify-content-center align-items-center">
      <div class="forgot-card text-center">
        <h2 class="mb-4">忘記密碼</h2>
        <p class="mb-4 instruction-text">
          請輸入註冊時的 Email，我們會寄送重設連結給您。
        </p>

        <form @submit.prevent="submit" class="forgot-form">
          <input v-model="email" placeholder="Email" type="email" required />
          <button type="submit" class="forgot-btn">送出重設連結</button>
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
import { ref } from 'vue'
// 💡 由於您在 template 中使用了 <RouterLink>，這裡假定您已正確引入 router
// import { useRouter } from 'vue-router'

const email = ref('')
const msg = ref('')

const submit = async () => {
  msg.value = '' // 清空前一次訊息
  if (!email.value) {
    msg.value = '請輸入 Email 地址'
    return
  }

  try {
    const res = await fetch('https://localhost:7231/api/Auth/ForgotPassword', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.value })
    })

    // 處理伺服器可能返回非 JSON 或空內容的情況
    let data = {}
    try {
      const text = await res.text()
      data = JSON.parse(text || '{}')
    } catch {
      // 如果解析失敗，則只依賴 res.ok 狀態碼
      data.message = res.ok ? '成功寄送' : '伺服器返回了無效內容'
    }

    if (!res.ok) {
      msg.value = data.message || '伺服器錯誤，無法送出信件。'
      throw new Error(msg.value)
    }

    // 成功提示
    msg.value = data.message || '重設密碼連結已送出，請檢查您的 Email！'
    alert(msg.value) // 依原程式碼邏輯保留 alert

  } catch (err) {
    console.error(err)
    msg.value = msg.value || `寄信失敗：${err.message}`
    alert(msg.value) // 依原程式碼邏輯保留 alert
  }
}
</script>

<style scoped>
/* 🌌 新的太空忘記密碼頁面樣式 */
.space-forgot-page {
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

/* 確保卡片居中且在背景之上 */
.forgot-card-container {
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

/* 卡片樣式調整 (與登入/註冊/重設密碼頁面風格統一) */
.forgot-card {
  background: rgba(255, 255, 255, 1);
  color: black;
  padding: 40px;
  border-radius: 16px;
  width: 380px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.4);
}

.forgot-card h2 {
  color: #2d1b69;
  font-weight: bold;
}

.instruction-text {
  color: #64748b;
  font-size: 15px;
}

.forgot-form input {
  display: block;
  width: 100%;
  margin-bottom: 20px;
  padding: 12px 14px;
  border: 1px solid #ddd;
  border-radius: 8px;
}

.forgot-btn {
  background: #733DB1;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 12px 20px;
  width: 100%;
  cursor: pointer;
  transition: background 0.3s;
  font-weight: 600;
}

.forgot-btn:hover {
  background: #5c2f8f;
}

.message-status {
  font-weight: 600;
  color: #ef4444;
}

.forgot-card-container .forgot-card h2 {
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
