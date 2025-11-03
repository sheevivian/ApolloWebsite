<template>
  <div class="callback-page text-center mt-5">
    <h2>正在登入中...</h2>
    <p>請稍候，正在驗證您的 Google 帳號</p>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

onMounted(async () => {
  try {
    console.log('🔹 Google OAuth callback 啟動')

    const urlParams = new URLSearchParams(window.location.search)
    const code = urlParams.get('code')

    if (!code) {
      alert('Google 登入失敗：沒有授權碼 (code)')
      router.replace('/login')
      return
    }

    console.log('🔹 收到 code:', code)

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
        Name: u.Name || u.name || '',
        Phone: u.Phone || u.phone || '',
        Provider: u.Provider || u.provider || 'Google',
        Address: u.Address || u.address || ''
      }

      // ✅ 寫入 localStorage
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(normalizedUser))

      console.log('✅ 儲存至 localStorage 的 user：', normalizedUser)
      alert('登入成功！')

      // ✅ 直接導向會員中心
      router.replace('/member')
    } else {
      alert('登入失敗：' + (data.message || '伺服器錯誤'))
      router.replace('/login')
    }
  } catch (err) {
    console.error('❌ Google 登入錯誤:', err)
    alert('伺服器連線失敗')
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
