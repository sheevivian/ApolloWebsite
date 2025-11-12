<template>
  <div class="cosmic-auth-page">
    <!-- 多層星空背景 -->
    <div class="stars-layer layer-1"></div>
    <div class="stars-layer layer-2"></div>
    <div class="stars-layer layer-3"></div>

    <!-- 登入中動畫 -->
    <transition name="fade">
      <div v-if="isLoggingIn" class="login-animation-overlay">
        <div class="rocket-container">
          <div class="rocket">🚀</div>
          <div class="rocket-trail"></div>
        </div>
        <h2 class="login-text">正在前往宇宙...</h2>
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

<!-- 一鍵填入按鈕區 -->
    <div class="quick-fill-buttons">
      <button class="quick-btn login" @click="fillChat5173Demo" title="一鍵登入聊天">
      <i class="fa-solid fa-3"></i>
      </button>
      <button class="quick-btn login" @click="fillChat5174Demo" title="一鍵登入聊天">
      <i class="fa-solid fa-4"></i>
      </button>
      <button class="quick-btn login" @click="fillLoginDemo" title="一鍵登入">
        <i class="fa-solid fa-wand-sparkles"></i>
      </button>
      <button class="quick-btn register" @click="fillRegisterDemo" title="一鍵註冊">
        <i class="fa-solid fa-registered"></i>
      </button>
      <button class="quick-btn forgot" @click="fillForgotDemo" title="一鍵忘記密碼">
        <i class="fa-solid fa-lock"></i>
      </button>
      <button class="quick-btn forgot" @click="fillForgotGoogleDemo" title="一鍵忘記密碼">
        <i class="fa-brands fa-google"></i>
      </button>
    </div>


    <!-- 登入卡片容器 -->
    <div class="auth-container">
      <div class="auth-card">
        <!-- 表單切換區域 -->
        <div class="form-area">
          <div class="form-slider" :style="{ transform: sliderTransform }">

            <!-- 註冊表單 (左邊) -->
            <div class="form-panel">
              <h2 class="form-title">
                <i class="fas fa-user-astronaut"></i>
                會員註冊
              </h2>

              <div class="form-content">
                <div class="input-group">
                  <input
                    type="text"
                    placeholder="帳號"
                    v-model="registerData.account"
                    class="cosmic-input"
                  />
                </div>

                <div class="input-group">
                  <input
                    type="email"
                    placeholder="Email"
                    v-model="registerData.email"
                    class="cosmic-input"
                  />
                </div>

<!-- 密碼 -->
                  <div class="input-group password-group">
                    <input
                      :type="showPassword ? 'text' : 'password'"
                      placeholder="密碼"
                      v-model="registerData.password"
                      class="cosmic-input"
                      style="border-radius: 12px;"
                      @input="checkPasswordStrength"
                    />
                    <i
                      class="fas"
                      :class="showPassword ? 'fa-eye-slash' : 'fa-eye'"
                      @click="togglePasswordVisibility"
                    ></i>
                  </div>
                  <div class="password-strength ms-2" style="margin-top: -15px; margin-bottom: 10px;" v-if="registerData.password" >
                      <div class="strength-bar" :class="strengthClass"></div>
                      <small class="text-white" style="">{{ strengthMessage }}</small>
                    </div>


                  <!-- 再次輸入密碼 -->
                  <div class="input-group password-group">
                    <input
                      :type="showConfirmPassword ? 'text' : 'password'"
                      placeholder="再次輸入密碼"
                      v-model="confirmPassword"
                      style="border-radius: 12px;"
                      class="cosmic-input"
                    />
                    <i
                      class="fas"
                      :class="showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'"
                      @click="toggleConfirmPasswordVisibility"
                    ></i>
                  </div>

                <button
                  class="cosmic-btn primary"
                  @click="register"
                  :disabled="loading"
                >
                  <span v-if="!loading">下一步：填寫個人資料</span>
                  <span v-else>處理中...</span>
                </button>

                <div class="form-links">
                  <p>
                    已經有帳號？
                    <a @click.prevent="switchTo('login')" class="link">立即登入</a>
                  </p>
                </div>
              </div>
            </div>

            <!-- 登入表單 (中間) -->
            <div class="form-panel">
              <h2 class="form-title">
                <i class="fas fa-rocket"></i>
                會員登入
              </h2>

              <div class="form-content">
                <div class="input-group">
                  <input
                    type="text"
                    placeholder="帳號或 Email"
                    v-model="loginData.account"
                    class="cosmic-input"
                  />
                </div>

              <div class="input-group password-group">
                  <input
                    :type="showLoginPassword ? 'text' : 'password'"
                    placeholder="密碼"
                    v-model="loginData.password"
                    class="cosmic-input"
                    style="border-radius: 12px;"
                  />
                  <i
                    class="fas"
                    :class="showLoginPassword ? 'fa-eye-slash' : 'fa-eye'"
                    @click="toggleLoginPasswordVisibility"
                  ></i>
                </div>

                <button
                  class="cosmic-btn primary"
                  @click="login"
                  :disabled="loading"
                >
                  <span v-if="!loading">啟動登入</span>
                  <span v-else>傳送中...</span>
                </button>

                <div class="form-links">
                  <p>
                    還沒有帳號？
                    <a @click.prevent="switchTo('register')" class="link">立即註冊</a>
                  </p>
                  <a @click.prevent="switchTo('forgot')" class="link forgot">忘記密碼？</a>
                </div>

                <div class="divider">
                  <span>或使用社群帳號登入</span>
                </div>

                <div class="social-btns">
                  <button class="social-btn google" @click="loginWithGoogle">
                    <i class="fab fa-google"></i>
                    Google
                  </button>
                  <button class="social-btn line" @click="loginWithLine">
                    <i class="fab fa-line"></i>
                    LINE
                  </button>
                </div>
              </div>
            </div>

            <!-- 忘記密碼表單 (右邊) -->
            <div class="form-panel">
              <h2 class="form-title">
                <i class="fas fa-satellite"></i>
                忘記密碼
              </h2>

              <div class="form-content">
                <p class="instruction">
                  請輸入註冊時的 Email，我們會寄送重設連結給您。
                </p>
                <!-- 顯示動畫 -->
                <div v-if="isSendingEmail" class="email-sending">
                  <DotLottieVue
                    style="height: 250px; width: 250px"
                    autoplay
                    loop
                    src="https://lottie.host/6bc748f1-2592-4468-a895-26ce31f56a20/V90B2sxD6b.lottie"
                  />
                  <p class="text-white mt-3">正在寄送重設信件中...</p>
                </div>

                <div v-else>
                <div class="input-group">
                  <input
                    type="email"
                    placeholder="Email"
                    v-model="forgotEmail"
                    class="cosmic-input"
                  />
                </div>
                </div>

                <button
                  class="cosmic-btn primary"
                  @click="submitForgotPassword"
                >
                  送出重設連結
                </button>

                <div class="form-links">
                  <p>
                    <a @click.prevent="switchTo('login')" class="link">返回登入</a>
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>

        <!-- 隱私提示 -->
        <div class="privacy-notice">
          <small>
            登入即表示您同意本服務的
            <a href="https://apollo.tw/privacy" target="_blank">隱私權政策</a>
          </small>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { DotLottieVue } from '@lottiefiles/dotlottie-vue'
import Swal from 'sweetalert2'

          const router = useRouter()
          const loading = ref(false)
          const isLoggingIn = ref(false)
          const loginSuccess = ref(false)
          const currentMode = ref('login')
          const forgotEmail = ref('')
          const confirmPassword = ref('')
          const strengthMessage = ref('')
          const strengthClass = ref('weak')
          const isSendingEmail = ref(false)


const fillChat5173Demo = () => {
  currentMode.value = 'login' // 論壇
  loginData.account = 'HuiyoNova'
  loginData.password = 'Huiyo_Stars22@@'
}
const fillChat5174Demo = () => {
  currentMode.value = 'login' // 論壇
  loginData.account = 'STARSATR'
  loginData.password = 'Starstar11@'
}
const fillLoginDemo = () => {
  currentMode.value = 'login' // 切換到登入表單
  loginData.account = 'apolloMomo'
  loginData.password = 'Galaxy123!'
}

const fillRegisterDemo = () => {
  currentMode.value = 'register' // 切換到註冊表單
  registerData.account = 'apolloMomo'
  registerData.email = 'momonga@gmail.com'
  registerData.password = 'Galaxy123!'
  confirmPassword.value = 'Galaxy123!'
  checkPasswordStrength() // 觸發密碼強度檢查
}

const fillForgotDemo = () => {
  currentMode.value = 'forgot' // 切換到忘記密碼表單
  forgotEmail.value = 'yfh1507tw@gmail.com'
}

const fillForgotGoogleDemo = () => {
  currentMode.value = 'login' // 切換到登入表單
  loginData.account = 'yfh1507tw@gmail.com'
  loginData.password = 'Aaaa123!'
}
          const loginData = reactive({
            account: '',
            password: ''
          })

          const registerData = reactive({
            account: '',
            email: '',
            password: ''
          })

          // 密碼強度檢查函數
          const checkPasswordStrength = () => {
            const pwd = registerData.password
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

          const showPassword = ref(false)
          const showConfirmPassword = ref(false)
          const showLoginPassword = ref(false)

          const togglePasswordVisibility = () => {
            showPassword.value = !showPassword.value
          }

          const toggleConfirmPasswordVisibility = () => {
            showConfirmPassword.value = !showConfirmPassword.value
          }
          const toggleLoginPasswordVisibility = () => {  // ← 這個函式是新增的
            showLoginPassword.value = !showLoginPassword.value
          }

          // 計算滑動位置
          const sliderTransform = computed(() => {
            const positions = {
              register: 0,
              login: -33.333,
              forgot: -66.666
            }
            return `translateX(${positions[currentMode.value]}%)`
          })

          // 切換表單
          const switchTo = (mode) => {
            currentMode.value = mode
          }

          // 登入成功後的過場動畫
          const showLoginAnimation = async () => {
            isLoggingIn.value = true
            await new Promise(resolve => setTimeout(resolve, 2000))
            isLoggingIn.value = false
            loginSuccess.value = true
            await new Promise(resolve => setTimeout(resolve, 1500))
            loginSuccess.value = false
          }

          // 登入
          const login = async () => {
            if (!loginData.account || !loginData.password) {
              Swal.fire({
                    title: '請輸入帳號與密碼',
                    icon: 'warning',
                    confirmButtonText: '確定'
                  })
                    return
            }

            loading.value = true
            try {
              const res = await fetch('https://localhost:7231/api/Auth/Login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  Account: loginData.account,
                  Password: loginData.password
                })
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
                  AvatarOption: u.AvatarOption || u.avatarOption || 1 // ✅ 加這行
                }
                localStorage.setItem('token', data.token)
                localStorage.setItem('user', JSON.stringify(normalizedUser))

                loading.value = false
                await showLoginAnimation()
                router.push('/member')
              } else {
               Swal.fire({
                icon: 'error',                // 錯誤圖示，可換成 'success', 'warning', 'info'
                title: '登入失敗',           // 主標題
                text: data.message || '帳號或密碼錯誤', // 顯示訊息
                confirmButtonText: '確定',    // 按鈕文字
                confirmButtonColor: '#733DB1'
              })
              loading.value = false
              }
             } catch (err) {
                Swal.fire({
                  icon: 'error',
                  title: '伺服器錯誤',
                  text: err.message || '請稍後再試',
                  confirmButtonText: '確定',
                  confirmButtonColor: '#733DB1'
                })
                loading.value = false
              }
          } // <--- `login` 函式的閉合大括號

          // 🔥 修改：註冊改為儲存臨時資料後導向編輯頁面
          const register = async () => {
            if (!registerData.account || !registerData.email || !registerData.password) {
              Swal.fire({
                icon: 'warning',
                title: '請完整輸入資料',
                text: '帳號、Email 與密碼都必填喔！',
                confirmButtonText: '確定',
                confirmButtonColor: '#733DB1'
              })
              return
              }


              if (registerData.password !== confirmPassword.value) {
                  Swal.fire({
                    icon: 'error',
                    title: '密碼不一致',
                    text: '兩次輸入的密碼不相同，請重新確認！',
                    confirmButtonText: '確定',
                    confirmButtonColor: '#733DB1'
                  })
                  return
                }
              if (strengthClass.value === 'weak') {
                  Swal.fire({
                    icon: 'warning',
                    title: '密碼強度不足',
                    text: '請設定更強的密碼（至少8碼，含大小寫、數字與符號）',
                    confirmButtonText: '確定',
                    confirmButtonColor: '#733DB1'
                  })
                  return
                }

loading.value = true
try {
  // 🔹 先驗證帳號和 Email 是否已存在
  const checkRes = await fetch('https://localhost:7231/api/Auth/CheckAvailability', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      Account: registerData.account,
      Email: registerData.email
    })
  })

  const checkData = await checkRes.json()

  if (!checkRes.ok || !checkData.success) {
    Swal.fire({
      icon: 'error',
      title: '註冊失敗',
      text: checkData.message || '帳號或 Email 已被使用',
      confirmButtonText: '確定',
      confirmButtonColor: '#733DB1'
    })
    loading.value = false
    return
  }

  // 🔹 驗證通過，儲存臨時註冊資料到 localStorage
  localStorage.setItem('tempRegister', JSON.stringify({
    account: registerData.account,
    email: registerData.email,
    password: registerData.password
  }))

  // ✅ SweetAlert 提示成功
  await Swal.fire({
    icon: 'success',
    title: '驗證成功',
    text: '基本資料已驗證，請繼續填寫個人資料！',
    confirmButtonText: '前往下一步',
    confirmButtonColor: '#733DB1'
  })

  // 🔹 導向資料編輯頁面
  router.push({ name: 'registerProfile' })

} catch (err) {
  console.error(err)
  Swal.fire({
    icon: 'error',
    title: '伺服器連線失敗',
    text: err.message || '請稍後再試',
    confirmButtonText: '確定',
    confirmButtonColor: '#733DB1'
  })
} finally {
  loading.value = false
}
}

// 忘記密碼
const submitForgotPassword = async () => {
  if (!forgotEmail.value) {
    Swal.fire({
      icon: 'warning',
      title: '請輸入 Email 地址',
      confirmButtonText: '確定',
      confirmButtonColor: '#733DB1'
    })
    return
  }

  isSendingEmail.value = true  // 👉 顯示動畫

  try {
    const res = await fetch('https://localhost:7231/api/Auth/ForgotPassword', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: forgotEmail.value })
    })

    const text = await res.text()
    let data = {}

    try {
      data = JSON.parse(text || '{}')
    } catch {
      data.message = res.ok ? '成功寄送' : '伺服器返回了無效內容'
    }

    if (!res.ok) {
      Swal.fire({
        icon: 'error',
        title: '寄送失敗',
        text: data.message || '伺服器錯誤，無法送出信件。',
        confirmButtonText: '確定',
        confirmButtonColor: '#733DB1'
      })
      return
    }

    await Swal.fire({
      icon: 'success',
      title: '寄信成功 ✨',
      text: data.message || '重設密碼連結已送出，請檢查您的 Email！',
      confirmButtonText: '好的',
      confirmButtonColor: '#733DB1'
    })

    // ✅ 成功後導回登入頁
    switchTo('login')
    forgotEmail.value = ''

  } catch (err) {
    console.error(err)
    Swal.fire({
      icon: 'error',
      title: '寄信失敗',
      text: err.message || '伺服器連線失敗，請稍後再試。',
      confirmButtonText: '確定',
      confirmButtonColor: '#733DB1'
    })
  } finally {
    isSendingEmail.value = false  // 👉 結束動畫
  }
}

          // Google 登入
          const loginWithGoogle = () => {
            const clientId = '537815570379-53462outm1tgh6hqprbsq9ppceqntgq9.apps.googleusercontent.com'
            const redirectUri = 'http://localhost:5173/auth/google-callback'
            const scope = 'openid email profile'

            const googleAuthUrl =
              `https://accounts.google.com/o/oauth2/v2/auth?` +
              `client_id=${clientId}&` +
              `redirect_uri=${encodeURIComponent(redirectUri)}&` +
              `response_type=code&` +
              `scope=${encodeURIComponent(scope)}&` +
              `access_type=offline`

            window.location.href = googleAuthUrl
          }

          // LINE 登入
          const loginWithLine = () => {
            const clientId = '2008400744'
            const redirectUri = 'http://localhost:5173/auth/line-callback'
            const scope = 'profile openid email'
            const state = crypto.randomUUID()

            localStorage.setItem('line_oauth_state', state)

            const lineAuthUrl =
              `https://access.line.me/oauth2/v2.1/authorize?` +
              `response_type=code&` +
              `client_id=${clientId}&` +
              `redirect_uri=${encodeURIComponent(redirectUri)}&` +
              `scope=${encodeURIComponent(scope)}&` +
              `state=${state}`

            window.location.href = lineAuthUrl
          }
     </script>

          <style scoped>
          @import url('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css');

            /* ========== 一鍵填入按鈕 ========== */
            .quick-fill-buttons {
              position: fixed;
              bottom: 20px;
              right: 20px;
              display: flex;
              gap: 10px;
              z-index: 100;
            }

            .quick-btn {
              width: 50px;
              height: 50px;
              border-radius: 50%;
              border: 2px solid rgba(255, 255, 255, 0.2);
              background: rgba(139, 92, 246, 0.3);
              backdrop-filter: blur(10px);
              color: white;
              font-size: 20px;
              cursor: pointer;
              display: flex;
              align-items: center;
              justify-content: center;
              box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
            }

            .quick-btn.login {
              border-color: white;
            }

            .quick-btn.register {
              border-color: white;
            }

            .quick-btn.forgot {
              border-color: white;
            }

          /* ========== 宇宙背景 ========== */
          .cosmic-auth-page {
            min-height: 100vh;
            position: relative;
            background: radial-gradient(ellipse at bottom, #1B2735 0%, #090A0F 100%);
            overflow: hidden;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          /* 多層星空 */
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
              radial-gradient(1px 1px at 50% 50%, white, transparent),
              radial-gradient(1px 1px at 80% 10%, white, transparent),
              radial-gradient(2px 2px at 90% 60%, white, transparent);
            background-size: 200px 200px;
            animation: twinkle 4s ease-in-out infinite;
            opacity: 0.5;
          }

          .layer-2 {
            background-image:
              radial-gradient(1px 1px at 30% 20%, #8ab4f8, transparent),
              radial-gradient(1px 1px at 70% 80%, #f28cb1, transparent),
              radial-gradient(1px 1px at 10% 90%, #81c995, transparent);
            background-size: 300px 300px;
            animation: twinkle 6s ease-in-out infinite 1s;
            opacity: 0.3;
          }

          .layer-3 {
            background-image:
              radial-gradient(3px 3px at 40% 40%, rgba(138, 180, 248, 0.4), transparent),
              radial-gradient(2px 2px at 85% 15%, rgba(242, 140, 177, 0.4), transparent);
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
            background: radial-gradient(ellipse at center, rgba(139, 92, 246, 0.3) 0%, rgba(9, 10, 15, 0.95) 70%);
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
              rgba(255, 107, 107, 0.8) 0%,
              rgba(255, 168, 0, 0.6) 50%,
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
            margin-bottom: 20px;
            text-shadow: 0 0 30px rgba(139, 92, 246, 0.8);
          }

          .loading-dots {
            display: flex;
            gap: 10px;
          }

          .loading-dots span {
            width: 12px;
            height: 12px;
            background: #8b5cf6;
            border-radius: 50%;
            animation: dotBounce 1.4s ease-in-out infinite;
            box-shadow: 0 0 20px rgba(139, 92, 246, 0.6);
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

          /* 過場動畫 */
          .fade-enter-active, .fade-leave-active {
            transition: opacity 0.5s ease;
          }

          .fade-enter-from, .fade-leave-to {
            opacity: 0;
          }

          /* ========== 登入卡片 ========== */
          .auth-container {
            position: relative;
            z-index: 10;
            width: 100%;
            max-width: 560px;
            padding: 20px;
          }

          .auth-card {
            background: rgba(255, 255, 255, 0.05);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 24px;
            padding: 40px;
            box-shadow:
              0 8px 32px rgba(0, 0, 0, 0.3),
              inset 0 1px 1px rgba(255, 255, 255, 0.1);
          }

          /* 表單區域 */
          .form-area {
            overflow: hidden;
            height: 600px;
            position: relative;
          }

          .form-slider {
            display: flex;
            width: 300%;
            height: 100%;
            transition: transform 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55);
          }

          .form-panel {
            width: 33.333%;
            flex-shrink: 0;
            height: 100%;
            display: flex;
            flex-direction: column;
            padding: 0;
            align-items: center;
            justify-content: flex-start;
          }

          /* 標題 */
          .form-title {
            color: #fff;
            font-size: 32px;
            font-weight: 700;
            margin-bottom: 35px;
            text-align: center;
            text-shadow: 0 0 20px rgba(139, 92, 246, 0.5);
            width: 100%;
          }

          .form-title i {
            margin-right: 12px;
            color: #8b5cf6;
          }

          /* 表單內容 */
          .form-content {
            flex: 1;
            display: flex;
            flex-direction: column;
            width: 100%;
            max-width: 420px;
          }

          .input-group {
            margin-bottom: 20px;
          }

          .cosmic-input {
            width: 100%;
            padding: 16px 20px;
            background: rgba(255, 255, 255, 0.08);
            border: 1px solid rgba(255, 255, 255, 0.15);
            border-radius: 12px;
            color: #fff;
            font-size: 16px;
            transition: all 0.3s ease;
            outline: none;
          }

          .cosmic-input::placeholder {
            color: rgba(255, 255, 255, 0.5);
            font-size: 16px;
          }

          .cosmic-input:focus {
            background: rgba(255, 255, 255, 0.12);
            border-color: #8b5cf6;
            box-shadow: 0 0 20px rgba(139, 92, 246, 0.3);
          }

          /* 按鈕 */
          .cosmic-btn {
            width: 100%;
            padding: 16px;
            border: none;
            border-radius: 12px;
            font-size: 18px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            margin-bottom: 20px;
            position: relative;
            overflow: visible;
          }

          .cosmic-btn.primary {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            box-shadow: 0 4px 20px rgba(102, 126, 234, 0.4);
          }

          .cosmic-btn.primary:hover:not(:disabled) {
            transform: translateY(-2px);
            box-shadow: 0 6px 30px rgba(102, 126, 234, 0.6);
          }

          .cosmic-btn:disabled {
            opacity: 0.6;
            cursor: not-allowed;
          }

          .password-group {
            position: relative;
          }

          .password-group i {
            position: absolute;
            right: 15px;
            top: 50%;
            transform: translateY(-50%);
            color: rgba(255, 255, 255, 0.6);
            cursor: pointer;
            transition: color 0.3s;
          }

          .password-group i:hover {
            color: #8b5cf6;
          }


          /* 連結 */
          .form-links {
            text-align: center;
            margin-bottom: 20px;
          }

          .form-links p {
            color: rgba(255, 255, 255, 0.7);
            font-size: 16px;
            margin-bottom: 10px;
          }

          .link {
            color: #8b5cf6;
            font-weight: 600;
            cursor: pointer;
            text-decoration: none;
            transition: all 0.3s ease;
          }

          .link:hover {
            color: #a78bfa;
            text-decoration: underline;
          }

          .link.forgot {
            display: block;
            font-size: 16px;
          }

          /* 說明文字 */
          .instruction {
            color: rgba(255, 255, 255, 0.8);
            font-size: 16px;
            line-height: 1.6;
            margin-bottom: 20px;
            text-align: center;
          }

          /* 分隔線 */
          .divider {
            position: relative;
            text-align: center;
            margin: 25px 0;
          }

          .divider::before,
          .divider::after {
            content: '';
            position: absolute;
            top: 50%;
            width: 40%;
            height: 1px;
            background: rgba(255, 255, 255, 0.2);
          }

          .divider::before {
            left: 0;
          }

          .divider::after {
            right: 0;
          }

          .divider span {
            color: rgba(255, 255, 255, 0.6);
            font-size: 15px;
            padding: 0 10px;
            background: transparent;
          }

          /* 社群登入按鈕 */
          .social-btns {
            display: flex;
            gap: 12px;
          }

          .social-btn {
            flex: 1;
            padding: 14px;
            border: none;
            border-radius: 10px;
            color: white;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
          }

          .social-btn.google {
            background: #db4437;
          }

          .social-btn.line {
            background: #06C755;
          }

          .social-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
          }

          /* 隱私提示 */
          .privacy-notice {
            margin-top: 25px;
            text-align: center;
            font-size: 14px;
            color: rgba(255, 255, 255, 0.5);
          }

          .privacy-notice a {
            color: #8b5cf6;
            text-decoration: none;
          }

          .privacy-notice a:hover {
            text-decoration: underline;
          }

          /* 響應式設計 */
          @media (max-width: 576px) {
            .auth-card {
              padding: 30px 20px;
            }

            .form-title {
              font-size: 26px;
            }

            .social-btns {
              flex-direction: column;
            }

            .login-text {
              font-size: 24px;
            }

            .success-text {
              font-size: 28px;
            }

            .password-strength {
            margin-top: 4px;
          }

          .strength-bar {
            height: 6px;
            border-radius: 4px;
            margin-bottom: 4px;
            transition: background-color 0.3s;
          }

          .strength-bar.weak {
            background-color: #ff4d4f;
            width: 33%;
          }
          .strength-bar.medium {
            background-color: #faad14;
            width: 66%;
          }
          .strength-bar.strong {
            background-color: #52c41a;
            width: 100%;
          }

          .email-sending {
            display: flex;
            flex-direction: column;
            align-items: center; /* 水平置中 */
            justify-content: center; /* 垂直置中 */
            text-align: center;
            width: 100%;
            height: 100%; /* 讓它佔滿 form-content 高度 */
            margin-top: 10px;
          }

          .email-sending p {
            color: rgba(255, 255, 255, 0.85);
            font-size: 16px;
            margin-top: 12px;
          }

        }
          </style>
