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
                v-for="n in 5"
                :key="n"
                :src="`/images/avatars/avatar${n}.png`"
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
    <transition name="fade">
      <div v-if="showToast" class="toast-success">
        <i class="fi fi-rr-check me-2"></i> 資料已成功更新！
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

      // ✅ 顯示成功提示
      showToast.value = true
      setTimeout(() => (showToast.value = false), 2500)
      hasUnsavedChanges.value = false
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

/* ✅ 成功提示框 */
.toast-success {
  position: fixed;
  bottom: 30px;
  right: 30px;
  background: #28a745;
  color: white;
  padding: 12px 20px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  display: flex;
  align-items: center;
  font-weight: 600;
  z-index: 2000;
}

/* ✅ 淡入淡出動畫 */
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.4s;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}
</style>
