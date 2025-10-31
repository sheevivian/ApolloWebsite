<template>
  <div class="complete-profile-page">
    <div class="container py-5">
      <div class="profile-card mx-auto">
        <div class="text-center mb-4">
          <i class="fi fi-rr-user-add" style="font-size: 48px; color: #733DB1;"></i>
          <h2 class="mt-3">完善個人資料</h2>
          <p class="text-muted">
            為了提供更好的服務，請補充以下資訊
          </p>
        </div>

        <form @submit.prevent="submitProfile">
          <!-- 姓名 -->
          <div class="mb-3">
            <label class="form-label">
              <i class="fi fi-rr-user me-2"></i>姓名 <span class="text-danger">*</span>
            </label>
            <input
              type="text"
              class="form-control"
              v-model="name"
              placeholder="請輸入真實姓名"
              required
            />
          </div>

          <!-- 手機 -->
          <div class="mb-3">
            <label class="form-label">
              <i class="fi fi-rr-phone-call me-2"></i>手機號碼 <span class="text-danger">*</span>
            </label>
            <input
              type="tel"
              class="form-control"
              v-model="phone"
              placeholder="例：0912345678"
              pattern="[0-9]{10}"
              maxlength="10"
              required
            />
            <small class="text-muted">請輸入 10 位數字</small>
          </div>

          <!-- 地址改為下拉選單 -->
          <div class="mb-4">
            <label class="form-label">
              <i class="fi fi-rr-marker me-2"></i>居住城市
            </label>
            <select class="form-select" v-model="address">
              <option disabled value="">請選擇城市</option>
              <option v-for="city in cities" :key="city">{{ city }}</option>
            </select>
            <small class="text-muted">選擇主要居住縣市即可</small>
          </div>

          <!-- 按鈕 -->
          <button
            type="submit"
            class="btn btn-primary w-100 mb-2"
            :disabled="loading"
          >
            <i class="fi fi-rr-check me-2"></i>
            {{ loading ? '儲存中...' : '完成設定' }}
          </button>

          <button
            type="button"
            class="btn btn-outline-secondary w-100"
            @click="skipProfile"
          >
            <i class="fi fi-rr-time-forward me-2"></i>
            稍後再填
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const name = ref('')
const phone = ref('')
const address = ref('')
const loading = ref(false)
const router = useRouter()

// ✅ 台灣縣市清單
const cities = [
  '台北市', '新北市', '基隆市', '桃園市', '新竹市', '新竹縣', '苗栗縣',
  '台中市', '彰化縣', '南投縣', '雲林縣', '嘉義市', '嘉義縣', '台南市',
  '高雄市', '屏東縣', '宜蘭縣', '花蓮縣', '台東縣', '澎湖縣', '金門縣', '連江縣'
]

// ✅ 送出資料（fetch async）
const submitProfile = async () => {
  if (!name.value || !phone.value) {
    alert('請填寫姓名和手機號碼')
    return
  }

  if (!/^[0-9]{10}$/.test(phone.value)) {
    alert('請輸入正確的手機號碼格式（10 位數字）')
    return
  }

  const token = localStorage.getItem('token')
  if (!token) {
    alert('登入已過期，請重新登入')
    router.push('/login')
    return
  }

  loading.value = true

  try {
    const res = await fetch('https://localhost:7231/api/Auth/CompleteProfile', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        Name: name.value.trim(),
        Phone: phone.value.trim(),
        Address: address.value || null
      })
    })

    const data = await res.json().catch(() => null)
    console.log('🔹 回應資料：', data)

    if (res.status === 401) {
      alert('登入已過期，請重新登入')
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      router.push('/login')
      return
    }

    if (res.ok && data?.success) {
      alert(data.message || '資料已儲存！')
      router.push('/member')
    } else {
      alert('儲存失敗：' + (data?.message || '伺服器未回應'))
    }
  } catch (err) {
    console.error('❌ 發生錯誤：', err)
    alert('連線失敗或伺服器錯誤')
  } finally {
    loading.value = false
  }
}

// ✅ 略過填寫
const skipProfile = () => {
  if (confirm('確定要稍後再填嗎？您可以隨時在會員中心補充資料')) {
    router.push('/member')
  }
}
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
  max-width: 500px;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
}

.form-label {
  font-weight: 600;
  margin-bottom: 8px;
  color: #333;
}

.form-control {
  padding: 10px 14px;
  border: 1px solid #ddd;
  border-radius: 8px;
  transition: border-color 0.3s;
}

.form-control:focus {
  border-color: #733DB1;
  box-shadow: 0 0 0 0.2rem rgba(115, 61, 177, 0.25);
}

.btn-primary {
  background: #733DB1;
  border: none;
  padding: 12px;
  font-weight: 600;
  border-radius: 8px;
  transition: background 0.3s;
}

.btn-primary:hover:not(:disabled) {
  background: #5c2f8f;
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-outline-secondary {
  color: #666;
  border: 1px solid #ccc;
  border-radius: 8px;
  padding: 10px;
  transition: all 0.3s;
}

.profile-card {
  max-width: 480px;
  background: #fff;
  border-radius: 20px;
  padding: 2rem;
  box-shadow: 0 0 20px rgba(0,0,0,0.1);
  }

.btn-outline-secondary:hover {
  background: #f8f9fa;
  border-color: #999;
  color: #333;
}

.text-danger {
  color: #dc3545;
}
</style>
