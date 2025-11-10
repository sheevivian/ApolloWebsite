<template>
  <div class="cosmic-callback-page">
    <div class="stars-layer layer-1"></div>
    <div class="stars-layer layer-2"></div>
    <div class="stars-layer layer-3"></div>

    <transition name="fade">
      <div v-if="!loginSuccess && !hasError" class="login-animation-overlay">
        <div class="rocket-container">
          <div class="rocket google-color-rocket">🛰️</div>
          <div class="rocket-trail google-color-trail"></div>
        </div>
        <h2 class="login-text">正在前往宇宙...</h2>
        <p class="sub-text">正在驗證您的 Google 帳號</p>
        <div class="loading-dots google-color-dots">
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    </transition>

    <transition name="fade">
      <div v-if="loginSuccess" class="success-overlay">
        <div class="success-content">
          <div class="success-icon">✨</div>
          <h2 class="success-text">歡迎回到宇宙！</h2>
          <p class="success-subtitle">登入成功，正在進入會員中心...</p>
        </div>
      </div>
    </transition>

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
const isFadingOut = ref(false) // ⭐️ 新增狀態：用於控制成功後的漸變淡出

const goToLogin = () => {
  // 導回您的登入頁面
  router.replace('/login')
}

/**
 * @description 顯示登入成功的火箭飛行動畫
 */
const showLoginAnimation = async () => {
  // 顯示火箭動畫 (1.5 秒)
  await new Promise(resolve => setTimeout(resolve, 1500))

  // 轉為成功狀態
  loginSuccess.value = true

  // 顯示成功動畫 (1.5 秒)
  await new Promise(resolve => setTimeout(resolve, 1500))

  // 4. ⭐️ 新增：準備導航，讓頁面開始漸變消失
    isFadingOut.value = true;

    // 5. ⭐️ 讓頁面淡出動畫完成 (例如 500ms) 後再導航
    await new Promise(resolve => setTimeout(resolve, 500))
}

onMounted(async () => {
  console.log('🔹 Google OAuth callback 啟動')

  // 初始化狀態
  loginSuccess.value = false
  hasError.value = false

  const urlParams = new URLSearchParams(window.location.search)
  const code = urlParams.get('code')

  if (!code) {
    hasError.value = true
    errorMessage.value = 'Google 登入失敗：沒有授權碼'
    setTimeout(goToLogin, 3000) // 3 秒後自動跳轉
    return
  }

  try {
    // 🔹 將 code 傳給後端換 token 並登入
    const backendRes = await fetch('https://localhost:7231/api/Auth/GoogleLogin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ Code: code })
    })

    const data = await backendRes.json()
    console.log('🔹 後端回傳:', data)

    if (backendRes.ok && data.success) {
      // ✅ 統一 user 欄位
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
Status: u.Status ?? u.status ?? 0
       }

      // ✅ 寫入 localStorage
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(normalizedUser))

      console.log('✅ 儲存至 localStorage 的 user：', normalizedUser)

      if (normalizedUser.Status === 0) {
    router.replace('/member/profile')
    return
  }
      // 執行動畫並導向
      await showLoginAnimation()
      router.replace('/member')
    } else {
      // 登入失敗處理
      hasError.value = true
      errorMessage.value = data.message || '伺服器錯誤'
      setTimeout(goToLogin, 3000) // 3 秒後自動跳轉
    }
  } catch (err) {
    console.error('❌ Google 登入錯誤:', err)
    // 連線錯誤處理
    hasError.value = true
    errorMessage.value = '伺服器無法連線'
    setTimeout(goToLogin, 3000) // 3 秒後自動跳轉
  }
})
</script>

<style scoped>
/* ========== 宇宙背景 (沿用 LINE 的樣式) ========== */
.cosmic-callback-page {
  min-height: 100vh;
  position: relative;
  background: radial-gradient(ellipse at bottom, #1B2735 0%, #090A0F 100%);
  overflow: hidden;
}

/* ⭐️ 新增：整個頁面的淡出動畫 */
.page-fade-out {
    opacity: 0;
    transition: opacity 0.5s ease; /* 確保與 showLoginAnimation 中的 setTimeout(500) 對應 */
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

/* ========== 登入中動畫 (LINE 樣式) ========== */
.login-animation-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  /* 將背景光暈色改為偏 Google 的藍/黃色系，例如使用深藍色 */
  background: radial-gradient(ellipse at center, rgba(66, 133, 244, 0.3) 0%, rgba(9, 10, 15, 0.95) 70%);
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
  border-radius: 50%;
  animation: trailPulse 1s ease-in-out infinite;
  transform-origin: left center;
  transform: rotate(135deg);
}

/* Google 相關動畫顏色調整 */
.google-color-rocket {
    /* 保持 emoji 顏色，或可以改為 Google 的藍色 */
    color: #4285F4;
}

.google-color-trail {
  /* 使用 Google 藍色 */
  background: linear-gradient(90deg,
    rgba(66, 133, 244, 0.8) 0%,
    rgba(152, 194, 255, 0.6) 50%,
    transparent 100%);
}

.google-color-dots span {
  /* 使用 Google 藍色 */
  background: #4285F4;
  box-shadow: 0 0 20px rgba(66, 133, 244, 0.6);
}

.login-text {
  color: white;
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 10px;
  /* 文本陰影使用 Google 藍色 */
  text-shadow: 0 0 30px rgba(66, 133, 244, 0.8);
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
  border-radius: 50%;
  animation: dotBounce 1.4s ease-in-out infinite;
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

/* ========== 登入成功動畫 (沿用 LINE 樣式) ========== */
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

/* ========== 錯誤訊息 (沿用 LINE 樣式) ========== */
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

/* 過渡動畫 */
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.5s ease;
}

.fade-enter-from, .fade-leave-to {
  opacity: 0;
}
</style>
