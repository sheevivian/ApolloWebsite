<template>
  <div id="app">
    <header class="cart-header">
      <h1> 線上購物管理 Galactic Shopping Cart</h1>
      <p style="font-size: 16px; text-align: center;">Welcome to Galactic Shopping Cart — where shopping goes beyond the stars.</p>
    </header>

    <!-- 時間軸 -->
    <div class="progress-container">
      <div class="step-wrapper" v-for="(step, index) in steps" :key="index">
        <div class="progress-step" :class="{ active: index <= currentStep }">
          {{ index + 1 }}
        </div>
        <div class="progress-label">{{ step }}</div>
      </div>
    </div>

    <!-- 主要內容：左商品 + 右結帳摘要 -->
    <main class="main-layout">
      <!-- 結帳區域 -->
      <div class="paybox">
        <img src="/public/img/rocket.gif" alt="跳轉icon" style="width: 300px;">
        <p>付款成功！感謝您的購買。</p>
        <p style="color:black; font-size:15px;"> 將在 {{ counter }} 秒後跳轉至訂單頁面... </p>

        <!-- 小小 loading 圓圈 -->
        <div class="loader"></div>
      </div>
    </main>
  </div>
</template>

<script setup>
// ===== 步驟星星 =====
import { ref, onMounted } from "vue"
import { useRouter } from "vue-router"

const steps = ['選擇訂單', '確認訂單', '訂單完成'];
const currentStep = 2;

// 倒數秒數
const counter = ref(3)
const router = useRouter()

onMounted(() => {
  // 滾動回頂
  window.scrollTo({ top: 0, behavior: "smooth" });

  const timer = setInterval(() => {
    counter.value--
    if (counter.value === 0) {
      clearInterval(timer)
      router.push("/shop/ordercheck") // ✅ 換成你要去的頁面
    }
  }, 1000)
})
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Elsie Swash Caps&display=swap');

body {
  font-family: 'Poppins', sans-serif;
}

/* ===== 背景與主架構 ===== */
#app {
  min-height: 100vh;
  background-color: white;
  background-size: cover;
  background-position: center;
  background-attachment: fixed;
  color: #fff;
}

.cart-header {
  position: sticky;
  /* margin-top: 2%; 李潔註解margin */ 
  background: linear-gradient(135deg, black , #51208e );
  color: white;
  padding: 20px 20px;
  text-align: center;
  border-bottom: 5px solid #cfc2ff;
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.15);
}

.cart-header h1 {
  font-size: 2rem;
  font-weight: bold;
  margin-bottom: 8px;
}

.cart-header p {
  font-size: 15px;
  opacity: 0.9;
}

/* ===== 表格樣式 ===== */
.product-container {
  display: flex;
  flex-direction:column;
  gap: 30px;
  /* 控制商品與票券之間距離 */
}

.product-list {
  margin-bottom: 0;
  /* 由 main gap 控制上下間距 */
  margin: 0 auto;
  width: 850px;
  flex: 3.5;
  background-color: white;
  padding: 20px;
  box-shadow: 0 6px 20px rgba(0,0,0,0.1);
  color: #333;
}

.main-layout {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin: 10px;
}

.summary-card p {
  font-size: 16px;
  margin: 8px 0;
}

.checkout-btn {
  background-color: #7f26ae;
  color: white;
  width: 100%;
  padding: 10px;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  margin-top: 15px;
  transition: 0.3s;
}

.checkout-btn:hover {
  background-color: #bcaac8;
}

.main-layout {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 30px;
  gap: 30px;
}

.left-section {
  flex: 3;
}

.checkout-btn {
  width: 100%;
  margin-top: 10px;
  padding: 10px;
  background-color: #bfd9dd;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: 0.3s;
}

.checkout-btn:hover {
  background-color:#8e63a5;
  scale: 1.05;
}

/* === 時間軸 === */
.progress-container {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  /* ⭐ 改成靠左 */
  width: 70%;
  margin: 20px 0 -550px 0;
  margin-left: 5%;
  /* ⭐ 想往左多少就調這裡 */
  position: relative;
}

.progress-container::before {
  content: "";
  position: absolute;
  left: 28px;
  /* ⭐線的位置，越小越靠左 */
  top: 80px;
  bottom: 20px;
  width: 3px;
  height: 450px;
  background-color: #7f26ae;
  /* ✅線顏色回來 */
  z-index: 0;
}

.step-wrapper {
  display: flex;
  align-items: center;
  margin: 75px 0;
  position: relative;
  z-index: 1;
  /* ⭐讓星星浮在線上面，不被吃掉 */
}

.progress-step {
  z-index: 1;
  width: 60px;
  height: 60px;
  background: linear-gradient(to top, #e4d4ff, #c3a6ff);
  color: #fff;
  display: flex;
  justify-content: center;
  align-items: center;
  font-weight: bold;
  transition: 0.3s ease;
  clip-path: polygon(
    50% 0%,
    61% 35%,
    98% 35%,
    68% 57%,
    79% 91%,
    50% 70%,
    21% 91%,
    32% 57%,
    2% 35%,
    39% 35%
  );
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
  padding: 10px;
}

.progress-step.active {
  background: linear-gradient(to top, #6f43b9, #b06dfc);
}

.progress-label {
  margin-top: 10px;
  font-size: 0.95rem;
  color: #4a2c7a;
}

.paybox{
  background-color: white ;
  color: green;
  text-align: center;
  margin: 0 auto;
  width: 1000px;
  margin-top: -50px;
  padding: 20px;
  border-radius: 10px;
  transform: translateY(-50px);
  /* ✅ 比 margin-top 更有效 */
}

.loader {
  margin: 10px auto;
  border: 6px solid #c8c8c8;
  border-top: 6px solid green;
  border-radius: 50%;
  width: 35px;
  height: 35px;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
