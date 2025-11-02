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

  // 🔹 安全驗證：防止 CSRF 攻擊
  if (!state || state !== savedState) {
    alert('安全驗證失敗，請重新登入')
    router.replace('/login')
    return
  }

  // ✅ 驗證通過後就可以刪掉，避免污染 localStorage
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
  body: JSON.stringify({
    Code: code,
    State: state
  })
})

    const data = await res.json()
    console.log('📦 LINE 登入回傳資料：', data)

    if (res.ok && data.success) {
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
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
