<template>
  <div id="payBg">
    <header class="cart-header">
      <h1> 線上購物管理 Galactic Shopping Cart</h1>
      <p style="font-size: 16px; text-align: center;">Welcome to Galactic Shopping Cart — where shopping goes beyond the stars.</p>
    </header>

    <!-- 時間軸 -->
    <div class="progress-container">
      <div class="step-wrapper" v-for="(step, index) in steps" :key="index">
        <div class="progress-step" :class="{ active: index <= currentStep }">{{ index + 1 }}</div>
        <div class="progress-label">{{ step }}</div>
      </div>
    </div>

    <!-- 主要內容：左商品 + 右結帳摘要 -->
    
          <!-- 結帳區域 -->
    <div class="paybox">
      <h4 style="font-weight: bold; color: #733DB1;"> <i class="fa-solid fa-circle-check"></i> 感謝您的購買</h4>
      <div class="payway"> 
  
     </div>
     
      <hr style=" border: 3px dotted black ;">
    
  
      <br>

<RouterLink to="/paydone"><button class="checkout-btn" >查看訂單</button></RouterLink>

    </div>
      </div>

 
      
   
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import axios from "axios";
import Swal from 'sweetalert2';

const steps = ['選擇訂單', '確認訂單', '訂單完成'];
const currentStep = 2;
const carts = ref([]);


</script>


<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Elsie Swash Caps&display=swap');

body {
  font-family: 'Poppins', sans-serif;
}
/* ===== 背景與主架構 ===== */
#payBg {
  min-height: 200vh;
  background-image: url("https://cdn.pixabay.com/photo/2017/08/10/00/40/stars-2616537_1280.jpg");
  background-size: cover;
  background-position: center;
  background-attachment: fixed;
  color: #fff;
  
}

.cart-header {
  background: linear-gradient(
    to bottom,
    rgba(255, 255, 255, 0.15) 0%,
    rgba(0, 0, 0, 0.819) 100%
  ),
  radial-gradient(
    at top center,
    rgba(255, 255, 255, 0.40) 0%,
    rgba(0, 0, 0, 0.40) 120%
  ) #989898 !important;
  background-blend-mode: multiply, multiply !important;
  color: #cdb3ea;
  padding-top: 3%;

  margin-top: 20px;
  display: flex;
  flex-direction:column;
  justify-content: center;
  align-items: center;
   font-family: 'Elsie Swash Caps', 'Microsoft JhengHei', '微軟正黑體', sans-serif;
}

h1 {
  font-size: 1.8rem;
  font-weight: bold;
  margin: 0;
}





/* ===== 總計區塊 ===== */
.precount {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
  font-size: 16px;
  color: white;
}

.precount button {
  background-color: #6c5ce7;
  border: none;
  color: white;
  padding: 16px 16px;
  border-radius: 8px;
  cursor: pointer;
}

.precount button:hover {
  background-color: #e40404;
}

/* ===== 勾選框樣式 ===== */
.form-check {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin: 4px 0;
}

.form-check-input {
  margin: 0 !important;
}

.main-layout {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin: 10px;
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
  background-color: #5a1983;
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

.right-summary {
  flex: 1;
  position: sticky;
  top: 100px;
}


.delivery-card{ background:#a083b4 ;
  padding: 20px;
  margin-right: 80%;
  width: 500px;
  border-radius: 5px;
   border: #8e8e91f9  inset 15px;
  box-shadow: 0 0 10px rgba(74, 44, 122, 0.3);}


  .delivery-card h3 {
  text-align: center;
  color: #e7e5eb;
  margin-bottom: 15px;
}
.checkout-btn {
  width: 30%;
  margin-top: 10px;
  padding: 10px;
  background-color: #7f26ae;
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

/* 時間軸容器 */
.progress-container {
  display: flex;
  justify-content: space-between; /* 三個星星左右平均分布 */
  align-items: center;
  position: relative;
  margin: 40px auto;
  width: 90%;       /* 容器寬度佔 90% */
  max-width: 1200px; /* 可視情況調整最大寬度 */
  padding: 0 40px;  /* 左右留白 */
}

/* 底線 */
.progress-container::before {
  content: '';
  background: #8d919491;
  position: absolute;
  top: 50%;
  left: 5%;
  width: 90%;      /* 拉滿容器 */
  height: 4px;
  transform: translateY(-50%);
  z-index: 0;
  border-radius: 2px;
}

/* 每個步驟星星 */
.progress-step {
  position: relative;
  z-index: 1;
  background-image: linear-gradient(to top, #cd9cf2 0%, #f6f3ff 100%);;
  color: #f2f2f8;
  width: 60px;
  height: 60px;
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
}

.progress-step.active {
  background-image: linear-gradient(to top, #5f72bd 0%, #9b23ea 100%);
  color: #f2f1fc;
}

/* 標籤 */
.progress-label {
  position: absolute;
  top: 70px;      /* 調整文字與星星距離 */
  left: 50%;
  transform: translateX(-50%);
  font-size: 0.9rem;
  color: #f0f0f4;
  opacity: 0.9;
}

/* 步驟包裹器 */
.step-wrapper {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.paybox{
  background-color: #dedddd ;
  color: #7f26ae;
 text-align: center;
 margin: 0 auto;
width: 850px;
 margin-top: 120px;
 padding: 50px;
  border-radius: 10px;

}
.payway{
  display: flex;
  justify-content: center;
  gap: 40px;
 
}
</style>

