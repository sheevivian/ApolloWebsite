<template>
  <div class="callback-page text-center mt-5">
    <h2>正在登入中...</h2>
    <p v-if="loading">請稍候，正在驗證您的 Google 帳號</p>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const loading = ref(true)

onMounted(async () => {
  try {
    const hash = window.location.hash.substring(1)
    const params = new URLSearchParams(hash)
    const accessToken = params.get('access_token')

    if (!accessToken) {
      alert('Google 登入失敗')
      router.push('/login')
      return
    }

    const res = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` }
    })
    const profile = await res.json()

    // 呼叫後端 ExternalLogin
    const backendRes = await fetch('https://localhost:7231/api/Auth/ExternalLogin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        Provider: 'Google',
        ProviderKey: profile.id,
        Email: profile.email,
        Name: profile.name
      })
    })

    const data = await backendRes.json()

    if (backendRes.ok && data.success) {
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))

      alert('登入成功！')

      if (data.needsProfile) {
        router.push('/member/complete-profile')
      } else {
        router.push('/member')
      }
    } else {
      alert('登入失敗：' + (data.message || '伺服器錯誤'))
      router.push('/login')
    }
  } catch (err) {
    console.error(err)
    alert('發生錯誤：' + err.message)
    router.push('/login')
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.callback-page {color:white;min-height:70vh;display:flex;flex-direction:column;justify-content:center;align-items:center;}
</style>
