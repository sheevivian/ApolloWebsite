<template>
  <div class="space-reset-page">
    <div class="stars-bg"></div>
    <div class="planets-decoration"></div>

    <!-- 🌟 一鍵填入按鈕 -->
    <div class="quick-fill-buttons">
      <button class="quick-btn reset" @click="fillResetDemo" title="一鍵填入重設資料">
        🪄
      </button>
    </div>

    <div class="reset-card-container d-flex justify-content-center align-items-center">
      <div class="reset-card text-center">
        <h2 class="mb-4">重設密碼</h2>
        <p class="mb-3">請輸入您的新密碼</p>

        <form @submit.prevent="reset" class="reset-form">
          <!-- 🔹 新密碼 -->
          <div class="password-group">
            <div class="input-wrapper">
              <input
                :type="showPassword ? 'text' : 'password'"
                v-model="p1"
                placeholder="新密碼"
                required
                @input="checkPasswordStrength"
              />
              <i
                class="fas"
                :class="showPassword ? 'fa-eye-slash' : 'fa-eye'"
                @click="togglePasswordVisibility"
              ></i>
            </div>

            <div class="password-strength" v-if="p1">
              <div class="strength-bar" :class="strengthClass"></div>
              <small class="strength-message">{{ strengthMessage }}</small>
            </div>
          </div>

          <!-- 🔹 再次輸入 -->
          <div class="password-group">
            <div class="input-wrapper">
              <input
                :type="showConfirmPassword ? 'text' : 'password'"
                v-model="p2"
                placeholder="再次輸入新密碼"
                required
              />
              <i
                class="fas"
                :class="showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'"
                @click="toggleConfirmPasswordVisibility"
              ></i>
            </div>
          </div>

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

const fillResetDemo = () => {
  p1.value = 'Apollo@2022spoj'
  p2.value = 'Apollo@2022spoj'

  // ⚡ 先清空強度條，強制重新觸發動畫
  strengthClass.value = 'weak'
  strengthMessage.value = '分析中...'

  // 再呼叫一次檢查（讓條重繪）
  checkPasswordStrength()

  // 💫 延遲更新成強，確保動畫可見
  setTimeout(() => {
    strengthClass.value = 'strong'
    strengthMessage.value = '密碼強度：強 💪'
  }, 350)
}
// 👁 顯示/隱藏密碼控制
const showPassword = ref(false)
const showConfirmPassword = ref(false)
const togglePasswordVisibility = () => (showPassword.value = !showPassword.value)
const toggleConfirmPasswordVisibility = () => (showConfirmPassword.value = !showConfirmPassword.value)

// 💪 密碼強度檢查
const strengthMessage = ref('')
const strengthClass = ref('weak')
const checkPasswordStrength = () => {
  const pwd = p1.value
  const hasUpper = /[A-Z]/.test(pwd)
  const hasLower = /[a-z]/.test(pwd)
  const hasNumber = /\d/.test(pwd)
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(pwd)

  if (pwd.length < 8) {
    strengthMessage.value = '密碼長度需至少 8 碼'
    strengthClass.value = 'weak'
  } else if (hasUpper && hasLower && hasNumber && hasSpecial) {
    strengthMessage.value = '密碼強度：強 💪'
    strengthClass.value = 'strong'
  } else if ((hasUpper || hasLower) && hasNumber) {
    strengthMessage.value = '密碼強度：中 ⚡'
    strengthClass.value = 'medium'
  } else {
    strengthMessage.value = '密碼強度：弱 🪶'
    strengthClass.value = 'weak'
  }
}

// 🚀 初始化
onMounted(() => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  email.value = route.query.email || ''
  token.value = route.query.token || ''
})

// 🔐 提交重設
const reset = async () => {
  if (p1.value !== p2.value) {
    msg.value = '兩次密碼不一致'
    return
  }

  if (strengthClass.value === 'weak') {
    msg.value = '請設定更強的密碼（至少8碼，含大小寫、數字與符號）'
    return
  }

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
    msg.value = '密碼已重設成功，請重新登入'
    setTimeout(() => router.push('/login'), 1500)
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

/* 密碼強度條樣式 */
/* === 統一輸入框結構 === */
.password-group {
  display: flex;
  flex-direction: column;
  margin-bottom: 20px;
}

/* 包含 input + 眼睛 icon 的外層 */
.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
}

/* 確保輸入框與眼睛不打架 */
.input-wrapper input {
  width: 100%;
  padding-right: 40px; /* 預留給眼睛空間 */
  height: 44px;
  border-radius: 8px;
  border: 1px solid #ddd;
  font-size: 15px;
  outline: none;
  transition: border-color 0.3s;
}

.input-wrapper input:focus {
  border-color: #733DB1;
}

/* 眼睛 icon 統一樣式 */
.input-wrapper i {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-90%); /* 原本是 -50%，往上提一點 */
  color: #888;
  font-size: 17px;
  cursor: pointer;
  transition: color 0.3s, transform 0.2s;
}

.input-wrapper i:hover {
  color: #733DB1;
  transform: translateY(-55%) scale(1.1); /* 滑過時微放大 */
}


/* === 密碼強度條 === */
.password-strength {
  margin-top: 6px;
  text-align: left;
}

.strength-bar {
  height: 6px;
  border-radius: 4px;
  margin-bottom: 4px;
  transition: all 0.4s ease;
}

.strength-bar.weak {
  background-color: #ef4444;
  width: 33%;
}

.strength-bar.medium {
  background-color: #f59e0b;
  width: 66%;
}

.strength-bar.strong {
  background: linear-gradient(90deg, #667eea, #764ba2);
  width: 100%;
}

.strength-message {
  font-size: 13px;
  color: #555;
  font-weight: 500;
}
/* ========== 一鍵填入按鈕 ========== */
.quick-fill-buttons {
  position: fixed;
  bottom: 20px;
  right: 20px;
  display: flex;
  gap: 10px;
  z-index: 200;
}

.quick-btn {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.25);
  background: rgba(139, 92, 246, 0.3);
  backdrop-filter: blur(10px);
  color: white;
  font-size: 22px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.25);
  transition: all 0.3s ease;
  animation: pulse 3s infinite ease-in-out;
}

.quick-btn:hover {
  transform: scale(1.12);
  box-shadow: 0 0 20px rgba(139, 92, 246, 0.6);
}

@keyframes pulse {
  0%, 100% {
    box-shadow: 0 0 10px rgba(139, 92, 246, 0.4), 0 0 25px rgba(115, 61, 177, 0.3);
  }
  50% {
    box-shadow: 0 0 20px rgba(139, 92, 246, 0.7), 0 0 40px rgba(115, 61, 177, 0.5);
  }
}


</style>
