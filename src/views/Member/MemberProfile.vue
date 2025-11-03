<template>
  <div class="complete-profile-page">
    <div class="container py-5">
      <div class="profile-card mx-auto">
        <div class="text-center mb-4">
          <i class="fi fi-rr-user-add" style="font-size:48px;color:#733DB1;"></i>
          <h2 class="mt-3">編輯個人資料</h2>
          <p class="text-muted">您可以在這裡更新姓名、電話與居住城市</p>
        </div>

        <form @submit.prevent="submitProfile">
          <!-- 姓名 -->
          <div class="mb-3">
            <label class="form-label"><i class="fi fi-rr-user me-2"></i>姓名 *</label>
            <input type="text" class="form-control" v-model="name" required />
          </div>

          <!-- 手機 -->
          <div class="mb-3">
            <label class="form-label"><i class="fi fi-rr-phone-call me-2"></i>手機號碼 *</label>
            <input type="tel" class="form-control" v-model="phone" maxlength="10" pattern="[0-9]{10}" required />
          </div>

          <!-- 城市 -->
          <div class="mb-4">
            <label class="form-label"><i class="fi fi-rr-marker me-2"></i>居住城市</label>
            <select class="form-select" v-model="address">
              <option disabled value="">請選擇城市(選填)</option>
              <option v-for="city in cities" :key="city">{{ city }}</option>
            </select>
          </div>

          <!-- 頭像選擇 -->
          <div class="mb-4 text-center">
            <label class="form-label d-block mb-2">
              <i class="fi fi-rr-portrait me-2"></i>選擇您的頭像
            </label>
            <div class="avatar-options d-flex justify-content-center flex-wrap gap-3">
              <img
                v-for="n in 9"
                :key="n"
                :src="`/img/avatars/avatar${n}.png`"
                :class="{ active: selectedAvatar === n }"
                @click="selectedAvatar = n"
                class="avatar-option"
              />
            </div>
          </div>

          <!-- 按鈕 -->
          <button type="submit" class="btn btn-primary w-100 mb-2" :disabled="loading">
            {{ loading ? '儲存中...' : '儲存變更' }}
          </button>
          <button type="button" class="btn btn-outline-secondary w-100" @click="confirmBack">
            返回會員中心
          </button>
        </form>
      </div>
    </div>

    <!-- ✅ 儲存成功提示 -->
<!-- ✅ 儲存成功提示（改良版） -->
<transition name="slide-up">
  <div v-if="showToast" class="custom-toast">
    <div class="toast-icon">
      <i class="fi fi-rr-check"></i>
    </div>
    <div class="toast-text">
      <strong>更新成功！</strong>
      <p>您的資料已儲存，正在返回會員中心...</p>
    </div>
  </div>
</transition>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const name = ref('')
const phone = ref('')
const address = ref('')
const selectedAvatar = ref(1)
const loading = ref(false)
const hasUnsavedChanges = ref(false)
const showToast = ref(false)

const cities = [
  '台北市','新北市','桃園市','台中市','台南市','高雄市','基隆市','新竹市','嘉義市',
  '宜蘭縣','花蓮縣','台東縣','苗栗縣','彰化縣','南投縣','雲林縣','嘉義縣','屏東縣',
  '澎湖縣','金門縣','連江縣'
]

// ✅ 頁面載入時抓會員資料
onMounted(() => {
  const userData = localStorage.getItem('user')
  if (!userData) {
    alert('請先登入')
    router.push('/login')
    return
  }
  const user = JSON.parse(userData)
  name.value = user.Name || ''
  phone.value = user.Phone || ''
  address.value = user.Address || ''
  selectedAvatar.value = user.AvatarOption || 1
})

// 🔹 欄位變更檢測
watch([name, phone, address, selectedAvatar], () => {
  hasUnsavedChanges.value = true
})

// ✅ 儲存修改（包含頭像）
const submitProfile = async () => {
  if (!name.value || !phone.value) {
    alert('請填寫姓名和手機號碼')
    return
  }

  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  if (!token || !user.No) {
    alert('登入資訊異常，請重新登入')
    router.push('/login')
    return
  }

  loading.value = true
  try {
    // ✅ 更新基本資料
    const res = await fetch('https://localhost:7231/api/Auth/CompleteProfile', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        Name: name.value,
        Phone: phone.value,
        Address: address.value
      })
    })

    const data = await res.json()
    if (res.ok && data.success) {
      // ✅ 更新頭像
      await fetch(`https://localhost:7231/api/Auth/UpdateAvatar/${user.No}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(selectedAvatar.value)
      })

      // ✅ 更新 localStorage
      user.Name = name.value
      user.Phone = phone.value
      user.Address = address.value
      user.AvatarOption = selectedAvatar.value
      localStorage.setItem('user', JSON.stringify(user))

      // ✅ 通知 TopBar 重新載入頭像
      window.dispatchEvent(new Event('user-updated'))

      // ✅ 顯示成功提示 + 自動跳轉
      showToast.value = true
      hasUnsavedChanges.value = false

      setTimeout(() => {
        showToast.value = false
        router.push('/member') // 自動回會員中心
      }, 2500)
    } else {
      alert('更新失敗：' + (data.message || '伺服器未回應'))
    }
  } catch (err) {
    console.error(err)
    alert('伺服器錯誤')
  } finally {
    loading.value = false
  }
}

// ✅ 點擊返回時確認
const confirmBack = () => {
  if (hasUnsavedChanges.value && !confirm('您尚未儲存變更，確定要離開嗎？')) return
  router.push('/member')
}

// ✅ 離開頁面警告
function handleBeforeUnload(e) {
  if (hasUnsavedChanges.value) {
    e.preventDefault()
    e.returnValue = ''
  }
}
onMounted(() => window.addEventListener('beforeunload', handleBeforeUnload))
onBeforeUnmount(() => window.removeEventListener('beforeunload', handleBeforeUnload))
</script>

<style scoped>
.complete-profile-page {
  min-height: 100vh;
  padding-top: 80px;
  background: linear-gradient(135deg, #311b5d, #733DB1);
  display: flex;
  align-items: center;
}

.profile-card {
  background: white;
  border-radius: 16px;
  padding: 40px;
  max-width: 480px;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
}

.btn-primary {
  background: #733DB1;
  border: none;
  padding: 12px;
  font-weight: 600;
  border-radius: 8px;
}
.btn-primary:hover {
  background: #5c2f8f;
}

.avatar-option {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid transparent;
  cursor: pointer;
  transition: 0.3s;
}
.avatar-option:hover {
  transform: scale(1.1);
}
.avatar-option.active {
  border: 3px solid #733DB1;
  box-shadow: 0 0 10px rgba(115, 61, 177, 0.6);
}

/* ✅ 精緻提示框樣式 */
/* ✅ 精緻頂部提示框樣式 */
.custom-toast {
  position: fixed;
  top: 80px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.25), rgba(255,255,255,0.15));
  backdrop-filter: blur(14px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 16px;
  padding: 18px 28px;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.25);
  color: #fff;
  font-weight: 500;
  z-index: 3000;
  animation: pulse 1.5s ease-in-out infinite alternate;
}

/* ✅ 上方滑入動畫 */
.slide-up-enter-active, .slide-up-leave-active {
  transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1);
}
.slide-up-enter-from, .slide-up-leave-to {
  transform: translateY(-40px);
  opacity: 0;
}

/* ✅ 圖示部分 */
.toast-icon {
  background: linear-gradient(135deg, #28a745, #5cd878);
  border-radius: 50%;
  width: 48px;
  height: 48px;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 24px;
  margin-right: 14px;
  box-shadow: 0 0 10px rgba(92, 216, 120, 0.5);
}

/* ✅ 文字部分 */
.toast-text strong {
  font-size: 18px;
  display: block;
}
.toast-text p {
  margin: 0;
  opacity: 0.9;
  font-size: 14px;
}

/* ✅ 呼吸光暈動畫 */
@keyframes pulse {
  0% { box-shadow: 0 0 12px rgba(137, 66, 160, 0.5); }
  100% { box-shadow: 0 0 20px rgba(162, 34, 226, 0.9); }
}
</style>
