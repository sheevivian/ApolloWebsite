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
  const res = await fetch('https://localhost:7231/api/Auth/ForgotPassword', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: email.value })
  })
  const data = await res.json()
  msg.value = data.message
}
</script>
