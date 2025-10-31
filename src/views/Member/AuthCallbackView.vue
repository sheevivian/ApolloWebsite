<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

onMounted(async () => {
  const hash = window.location.hash.substring(1)
  const params = new URLSearchParams(hash)
  const accessToken = params.get('access_token')

  if (!accessToken) {
    alert('Google 登入失敗')
    router.push('/login')
    return
  }

  // 取得 Google 使用者資料
  const res = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
    headers: { Authorization: `Bearer ${accessToken}` }
  })
  const profile = await res.json()
  console.log('Google Profile:', profile)

  // 呼叫你的後端 ExternalLogin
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
  console.log('後端登入結果：', data)

  if (backendRes.ok && data.success) {
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))
    router.push('/member')
  } else {
    alert('第三方登入失敗：' + (data.message || '未知錯誤'))
    router.push('/login')
  }
})
</script>
