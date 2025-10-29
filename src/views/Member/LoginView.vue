<template>
  <div class="login-page d-flex justify-content-center align-items-center">
    <div class="login-card text-center">
      <h2 class="mb-4">會員登入</h2>

      <form class="login-form" @submit.prevent="login">
        <input type="text" placeholder="帳號或 Email" v-model="account" />
        <input type="password" placeholder="密碼" v-model="password" />

        <button type="submit" class="login-btn">
          登入
        </button>
      </form>
      <p class="mt-3">
  還沒有帳號嗎？
  <RouterLink to="/register" class="register-link">立即註冊</RouterLink>
</p>
    </div>
  </div>
</template>

<script setup>
import axios from 'axios'
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const account = ref('')
const password = ref('')
const router = useRouter()

const login = async () => {
  if (!account.value || !password.value) {
    alert('請輸入帳號與密碼')
    return
  }

  try {
   const res = await axios.post('https://localhost:7231/api/Auth/Login'
, {
  Account: account.value,
  Password: password.value
})


    if (res.data.success) {
      localStorage.setItem('token', res.data.token)
      alert('登入成功！')
      router.push('/member') // 登入成功跳會員中心
    } else {
      alert('登入失敗：' + res.data.message)
    }
  } catch (err) {
    alert('登入錯誤：請確認伺服器是否啟動')
    console.error(err)
  }
}
</script>


<style scoped>
.login-page {
  min-height: 100vh;
  padding-top: 70px;
  background: linear-gradient(135deg, #311b5d, #733DB1);
  display: flex;
  justify-content: center;
  align-items: center;
}

.login-card {
  background: rgba(255, 255, 255, 0.9);
  border-radius: 16px;
  padding: 40px;
  width: 380px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
}

.login-card h2 {
  color: #733DB1;
  font-weight: bold;
}

.login-form input {
  width: 100%;
  padding: 10px 14px;
  margin-bottom: 15px;
  border: 1px solid #ccc;
  border-radius: 8px;
}

.login-btn {
  width: 100%;
  padding: 10px;
  border: none;
  background: #733DB1;
  color: white;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.3s;
}

.login-btn:hover {
  background: #5c2f8f;
}

.register-link {
  color: #733DB1;
  text-decoration: none;
  font-weight: bold;
}

.register-link:hover {
  text-decoration: underline;
}

.divider {
  margin: 20px 0;
  color: #666;
  font-size: 14px;
}

.social-login {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}

.google-btn,
.facebook-btn {
  flex: 1;
  border: none;
  border-radius: 8px;
  padding: 10px;
  color: white;
  cursor: pointer;
  transition: opacity 0.3s;
}

.google-btn {
  background: #db4437;
}

.facebook-btn {
  background: #4267b2;
}

.google-btn:hover,
.facebook-btn:hover {
  opacity: 0.8;
}
</style>
