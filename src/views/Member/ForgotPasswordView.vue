<template>
  <div class="forgot-page">
    <h2>忘記密碼</h2>
    <p>請輸入註冊時的 Email，我們會寄送重設連結給您。</p>
    <input v-model="email" placeholder="Email" type="email" />
    <button @click="submit">送出</button>
    <p v-if="msg">{{ msg }}</p>
  </div>
</template>

<script setup>
import { ref } from 'vue'
const email = ref('')
const msg = ref('')

const submit = async () => {
try {
  const res = await fetch('https://localhost:7231/api/Auth/ForgotPassword', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ email: email.value })  })

  const text = await res.text()   // 👈 改用 text()，避免 JSON 解析錯誤
  const data = JSON.parse(text || '{}')

  if (!res.ok) throw new Error(data.message || '伺服器錯誤')
  alert(data.message)
} catch (err) {
  alert(`寄信失敗：${err.message}`)
}
}
</script>
