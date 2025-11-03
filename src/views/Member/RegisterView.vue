<template>
  <div class="register-page d-flex justify-content-center align-items-center">
    <div class="register-card text-center">
      <h2 class="mb-4">會員註冊</h2>

      <form class="register-form" @submit.prevent="register">
        <input type="text" placeholder="帳號" v-model="account" />
        <input type="email" placeholder="Email" v-model="email" />
        <input type="password" placeholder="密碼" v-model="password" />
        <button type="submit" class="register-btn">註冊</button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const account = ref('')
const email = ref('')
const password = ref('')
const router = useRouter()

const register = async () => {
  if (!account.value || !email.value || !password.value) {
    alert('請完整輸入資料')
    return
  }

  const requestData = {
    Account: account.value,
    Email: email.value,
    Password: password.value
  }

  console.log('準備送出的資料：', requestData)

  try {
    const res = await fetch('https://localhost:7231/api/Auth/Register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestData)
    })

    const data = await res.json()
    console.log('回應：', data)

    if (res.ok && data.success) {
      alert(data.message || '註冊成功！請登入')
      router.push('/login')
    } else {
      alert('註冊失敗：' + (data.message || '未知錯誤'))
    }
  } catch (err) {
    console.error('完整錯誤：', err)
    if (err.message.includes('Failed to fetch')) {
      alert('無法連接伺服器，請確認伺服器是否啟動')
    } else {
      alert('發生錯誤：' + err.message)
    }
  }
}
</script>


<style scoped>
.register-page {
  padding-top: 80px;
  height: 100vh;
  background: #2e0d4d;
  color: white;
}

.register-card {
  background: white;
  color: black;
  padding: 30px;
  border-radius: 15px;
  width: 350px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
}

.register-form input {
  display: block;
  width: 100%;
  margin-bottom: 15px;
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 8px;
}

.register-btn {
  background: #733DB1;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 10px 20px;
  cursor: pointer;
  transition: background 0.3s;
}

.register-btn:hover {
  background: #582e88;
}
</style>
