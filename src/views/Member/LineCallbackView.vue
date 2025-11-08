<template>
  <div class="cosmic-callback-page">
    <!-- 星空背景 -->
    <div class="stars-layer layer-1"></div>
    <div class="stars-layer layer-2"></div>
    <div class="stars-layer layer-3"></div>

    <!-- 登入中動畫 -->
    <transition name="fade">
      <div v-if="!loginSuccess && !hasError" class="login-animation-overlay">
        <div class="rocket-container">
          <div class="rocket">🚀</div>
          <div class="rocket-trail"></div>
        </div>
        <h2 class="login-text">正在前往宇宙...</h2>
        <p class="sub-text">正在驗證您的 LINE 帳號</p>
        <div class="loading-dots">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    </transition>

    <!-- 登入成功動畫 -->
    <transition name="fade">
      <div v-if="loginSuccess" class="success-overlay">
        <div class="success-content">
          <div class="success-icon">✨</div>
          <h2 class="success-text">歡迎回到宇宙！</h2>
          <p class="success-subtitle">登入成功，正在進入會員中心...</p>
        </div>
      </div>
    </transition>

    <!-- 錯誤訊息 -->
    <transition name="fade">
      <div v-if="hasError" class="error-overlay">
        <div class="error-content">
          <div class="error-icon">⚠️</div>
          <h2 class="error-text">登入失敗</h2>
          <p class="error-message">{{ errorMessage }}</p>
          <button class="retry-btn" @click="goToLogin">返回登入頁</button>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const loginSuccess = ref(false)
const hasError = ref(false)
const errorMessage = ref('')

const goToLogin = () => {
  router.replace('/login')
}

const showLoginAnimation = async () => {
  await new Promise(resolve => setTimeout(resolve, 1500))
  loginSuccess.value = true
  await new Promise(resolve => setTimeout(resolve, 1500))
}

onMounted(async () => {
  const urlParams = new URLSearchParams(window.location.search)
  const code = urlParams.get('code')
  const state = urlParams.get('state')
  const savedState = localStorage.getItem('line_oauth_state')

  // 安全驗證
  console.log(state);
  if (!state || state !== savedState) {
    hasError.value = true
    errorMessage.value = '安全驗證失敗，請重新登入'
    setTimeout(goToLogin, 3000)
    return
  }
  localStorage.removeItem('line_oauth_state')

  if (!code) {
    hasError.value = true
    errorMessage.value = 'LINE 登入失敗：沒有授權碼'
    setTimeout(goToLogin, 3000)
    return
  }

  try {
    const res = await fetch('https://localhost:7231/api/Auth/LineLogin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ Code: code, State: state })
    })

    const data = await res.json()
    console.log('📦 LINE 登入回傳資料：', data)

if (res.ok && data.success) {
  const u = data.user
  const normalizedUser = {
    No: u.No || u.no,
    Account: u.Account || u.account,
    Email: u.Email || u.email,
    Name: u.Name || u.name,
    Phone: u.Phone || u.phone || '',
    Provider: u.Provider || u.provider,
    Address: u.Address || u.address || '',
    AvatarOption: u.AvatarOption || 1,
    Status: u.Status ?? 0 // ✅ 新增
  }

  localStorage.setItem('token', data.token)
  localStorage.setItem('user', JSON.stringify(normalizedUser))

  // ✅ 檢查是否半註冊
  if (normalizedUser.Status === 0) {
    router.replace('/member/profile')
    return
  }

  await showLoginAnimation()
  router.replace('/member')


} else {
      hasError.value = true
      errorMessage.value = data.message || '伺服器錯誤'
      setTimeout(goToLogin, 3000)
    }
  } catch (err) {
    console.error('❌ LINE OAuth 錯誤：', err)
    hasError.value = true
    errorMessage.value = '伺服器無法連線'
    setTimeout(goToLogin, 3000)
  }
})
</script>

<style scoped>
/* ========== 宇宙背景 ========== */
.cosmic-callback-page {
  min-height: 100vh;
  position: relative;
  background: radial-gradient(ellipse at bottom, #1B2735 0%, #090A0F 100%);
  overflow: hidden;
}

.stars-layer {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-repeat: repeat;
}

.layer-1 {
  background-image:
    radial-gradient(2px 2px at 20% 30%, white, transparent),
    radial-gradient(2px 2px at 60% 70%, white, transparent),
    radial-gradient(1px 1px at 50% 50%, white, transparent);
  background-size: 200px 200px;
  animation: twinkle 4s ease-in-out infinite;
  opacity: 0.5;
}

.layer-2 {
  background-image:
    radial-gradient(1px 1px at 30% 20%, #8ab4f8, transparent),
    radial-gradient(1px 1px at 70% 80%, #f28cb1, transparent);
  background-size: 300px 300px;
  animation: twinkle 6s ease-in-out infinite 1s;
  opacity: 0.3;
}

.layer-3 {
  background-image:
    radial-gradient(3px 3px at 40% 40%, rgba(138, 180, 248, 0.4), transparent);
  background-size: 400px 400px;
  animation: twinkle 8s ease-in-out infinite 2s;
  opacity: 0.2;
}

@keyframes twinkle {
  0%, 100% { opacity: 0.3; }
  50% { opacity: 0.8; }
}

/* ========== 登入中動畫 ========== */
.login-animation-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: radial-gradient(ellipse at center, rgba(6, 199, 85, 0.3) 0%, rgba(9, 10, 15, 0.95) 70%);
  backdrop-filter: blur(10px);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.rocket-container {
  position: relative;
  width: 200px;
  height: 200px;
  margin-bottom: 40px;
}

.rocket {
  font-size: 80px;
  animation: rocketFly 2s ease-in-out infinite;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) rotate(-45deg);
}

.rocket-trail {
  position: absolute;
  top: 60%;
  left: 60%;
  width: 100px;
  height: 4px;
  background: linear-gradient(90deg,
    rgba(6, 199, 85, 0.8) 0%,
    rgba(0, 255, 127, 0.6) 50%,
    transparent 100%);
  border-radius: 50%;
  animation: trailPulse 1s ease-in-out infinite;
  transform-origin: left center;
  transform: rotate(135deg);
}

@keyframes rocketFly {
  0%, 100% {
    transform: translate(-50%, -50%) rotate(-45deg) translateY(0);
  }
  50% {
    transform: translate(-50%, -50%) rotate(-45deg) translateY(-20px);
  }
}

@keyframes trailPulse {
  0%, 100% {
    opacity: 0.8;
    width: 100px;
  }
  50% {
    opacity: 0.4;
    width: 80px;
  }
}

.login-text {
  color: white;
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 10px;
  text-shadow: 0 0 30px rgba(6, 199, 85, 0.8);
}

.sub-text {
  color: rgba(255, 255, 255, 0.7);
  font-size: 18px;
  margin-bottom: 30px;
}

.loading-dots {
  display: flex;
  gap: 10px;
}

.loading-dots span {
  width: 12px;
  height: 12px;
  background: #06C755;
  border-radius: 50%;
  animation: dotBounce 1.4s ease-in-out infinite;
  box-shadow: 0 0 20px rgba(6, 199, 85, 0.6);
}

.loading-dots span:nth-child(2) {
  animation-delay: 0.2s;
}

.loading-dots span:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes dotBounce {
  0%, 80%, 100% {
    transform: scale(0.8);
    opacity: 0.5;
  }
  40% {
    transform: scale(1.2);
    opacity: 1;
  }
}

/* ========== 登入成功動畫 ========== */
.success-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: radial-gradient(ellipse at center, rgba(129, 201, 149, 0.3) 0%, rgba(9, 10, 15, 0.95) 70%);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.success-content {
  text-align: center;
}

.success-icon {
  font-size: 100px;
  animation: successPulse 1s ease-out;
  margin-bottom: 20px;
}

@keyframes successPulse {
  0% {
    transform: scale(0);
    opacity: 0;
  }
  50% {
    transform: scale(1.2);
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

.success-text {
  color: white;
  font-size: 36px;
  font-weight: 700;
  margin-bottom: 15px;
  text-shadow: 0 0 30px rgba(129, 201, 149, 0.8);
  animation: fadeInUp 0.6s ease-out 0.3s both;
}

.success-subtitle {
  color: rgba(255, 255, 255, 0.8);
  font-size: 18px;
  animation: fadeInUp 0.6s ease-out 0.5s both;
}

/* ========== 錯誤訊息 ========== */
.error-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: radial-gradient(ellipse at center, rgba(239, 68, 68, 0.3) 0%, rgba(9, 10, 15, 0.95) 70%);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.error-content {
  text-align: center;
  max-width: 500px;
  padding: 40px;
}

.error-icon {
  font-size: 80px;
  animation: shake 0.5s ease-in-out;
  margin-bottom: 20px;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-10px); }
  75% { transform: translateX(10px); }
}

.error-text {
  color: white;
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 15px;
  text-shadow: 0 0 30px rgba(239, 68, 68, 0.8);
}

.error-message {
  color: rgba(255, 255, 255, 0.8);
  font-size: 18px;
  margin-bottom: 30px;
  line-height: 1.6;
}

.retry-btn {
  padding: 14px 40px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 20px rgba(102, 126, 234, 0.4);
}

.retry-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 30px rgba(102, 126, 234, 0.6);
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.5s ease;
}

.fade-enter-from, .fade-leave-to {
  opacity: 0;
}
</style>
