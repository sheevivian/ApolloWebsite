<template>
  <div class="callback-page text-center mt-5">
    <h2>正在登入中...</h2>
    <p>請稍候，正在驗證您的 LINE 帳號</p>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

onMounted(async () => {
  const urlParams = new URLSearchParams(window.location.search)
  const code = urlParams.get('code')
  const state = urlParams.get('state')
  const savedState = localStorage.getItem('line_oauth_state')

  // 🔹 安全驗證
  if (!state || state !== savedState) {
    alert('安全驗證失敗，請重新登入')
    router.replace('/login')
    return
  }
  localStorage.removeItem('line_oauth_state')

  if (!code) {
    alert('LINE 登入失敗：沒有授權碼')
    router.replace('/login')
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
      // ✅ 統一 key 名稱（大小寫無論哪種都能處理）
      const u = data.user
      const normalizedUser = {
        No: u.No || u.no,
        Account: u.Account || u.account,
        Email: u.Email || u.email,
        Name: u.Name || u.name,
        Phone: u.Phone || u.phone || '', // 📱 即使資料庫有也要帶進來
        Provider: u.Provider || u.provider,
        Address: u.Address || u.address || ''
      }

      // ✅ 寫入 localStorage
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(normalizedUser))

      console.log('✅ 儲存至 localStorage 的 user：', normalizedUser)
      alert('登入成功！')
      router.replace('/member')
    } else {
      alert('登入失敗：' + (data.message || '伺服器錯誤'))
      router.replace('/login')
    }
  } catch (err) {
    console.error('❌ LINE OAuth 錯誤：', err)
    alert('伺服器無法連線')
    router.replace('/login')
  }
})
</script>

<style scoped>
.callback-page {
  color: white;
  min-height: 70vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}
</style>
