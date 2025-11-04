<template>
  <div class="reset-page">
    <h2>重設密碼</h2>
    <input type="password" v-model="p1" placeholder="新密碼" />
    <input type="password" v-model="p2" placeholder="再次輸入新密碼" />
    <button @click="reset">確認重設</button>
    <p v-if="msg">{{ msg }}</p>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const email = ref('')
const token = ref('')
const p1 = ref('')
const p2 = ref('')
const msg = ref('')

onMounted(() => {
  email.value = route.query.email || ''
  token.value = route.query.token || ''
})

const reset = async () => {
  if (p1.value !== p2.value) {
    msg.value = '兩次密碼不一致'
    return
  }

  const res = await fetch('https://localhost:7231/api/Auth/ResetPassword', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: email.value,
      token: token.value,
      newPassword: p1.value
    })
  })
  const data = await res.json()
  msg.value = data.message
  if (data.success) setTimeout(() => router.push('/login'), 1500)
}
</script>
