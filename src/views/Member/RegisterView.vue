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
import axios from 'axios'
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const name = ref('')
const account = ref('')
const email = ref('')
const password = ref('')
const router = useRouter()

const register = async () => {
  if (!name.value || !account.value || !email.value || !password.value) {
    alert('請完整輸入資料')
    return
  }

  try {
    console.log('準備送出的資料：', {
      Name: name.value,
      Account: account.value,
      Email: email.value,
      Password: password.value
    })

    const res = await axios.post('https://localhost:7231/api/Auth/Register', {
      Name: name.value,
      Account: account.value,
      Email: email.value,
      Password: password.value
    })

    console.log('回應：', res.data)

    if (res.data.success) {
      alert('註冊成功！請登入')
      router.push('/login')
    } else {
      alert('註冊失敗：' + res.data.message)
    }
  } catch (err) {
    console.error('完整錯誤：', err)
    console.error('錯誤回應：', err.response)

    if (err.response) {
      // 伺服器有回應但是錯誤
      console.error('錯誤狀態碼：', err.response.status)
      console.error('錯誤資料：', err.response.data)
      alert(`註冊失敗 (${err.response.status})：\n${err.response.data.message || err.response.data}`)
    } else if (err.request) {
      // 請求已發出但沒有收到回應
      alert('無法連接伺服器，請確認伺服器是否啟動')
    } else {
      // 其他錯誤
      alert('發生未知錯誤：' + err.message)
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
