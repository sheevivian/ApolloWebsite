<template>
  <div id="app">
    <header class="cart-header">
      <h1>線上購物管理 Galactic Shopping Cart</h1>
    </header>

    <!-- 時間軸 -->
    <div class="progress-container">
      <div class="step-wrapper" v-for="(step, index) in steps" :key="index">
        <div class="progress-step" :class="{ active: index <= currentStep }">{{ index + 1 }}</div>
        <div class="progress-label">{{ step }}</div>
      </div>
    </div>


  <main class="main-layout">
  <!-- 左欄：Delivery Details -->
  <div class="left-section">
    <div class="summary-card">
      <h2 style="text-decoration: underline;"><strong>寄送資訊</strong></h2>
      <div class="mb-3">
        <label class="form-label">收件人</label>
        <input type="text" class="form-control" id="recipient-name" placeholder="李小龍">
      </div>
      <div class="mb-3">
        <label class="form-label">收件電話</label>
        <input type="text" class="form-control" id="recipient-tel" placeholder="09xx-xxx-xxx">
      </div>
      <div class="mb-3">
        <label class="form-label">收件地址</label>
        <input type="text" class="form-control" id="recipient-address" placeholder="桃園市中壢區...">
      </div>
      <div class="mb-3">
        <label class="form-label">備註</label>
        <textarea class="form-control" id="order-note" rows="2"></textarea>
      </div>
      <div class="d-grid">

      </div>
    </div>
       <!-- 小計與折扣放在右欄底部 -->
    <div class="summary">
      <h5 style="font-weight: bold;color: black;">總金額</h5>
      <p>數量：{{ groupedItems.reduce((sum, c) => sum + categoryTotalQty(c), 0) }}</p>
      <p>小計：{{ groupedItems.reduce((sum, c) => sum + categoryTotalPrice(c), 0).toLocaleString() }}</p>
      <p>折扣：-{{ checkoutStore.discount.toLocaleString() }}元</p>
      <p>運費：{{ groupedItems.reduce((sum, c) => sum + (c.shipping==='delivery'?60:0), 0) }}</p>
      <p><strong>應付 {{ totalAmount.toLocaleString() }} 元</strong></p>

      <hr style="border: 3px solid;">

     <CredictPaybox :totalAmount="totalAmount" :groupedItems="groupedItems" />

    </div>
  </div>

  <!-- 右欄：Ready to pay -->
  <div class="right-section">
    <div v-for="category in groupedItems" :key="category.category" class="product-list">
      <h2 style="text-decoration:underline;"><strong>購買明細</strong></h2>

      <!-- 商品區塊 -->
      <h3>商品</h3>
      <table class="table table-bordered">
        <thead >
          <tr class="column-header">
            <th>圖片</th>
            <th>名稱</th>
            <th>數量</th>
            <th>單價</th>
            <th>小計</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in category.items.filter(i => i.product)" :key="item.cartItemId">
            <td><img :src="item.product?.image" width="80"/></td>
            <td>{{ item.product?.name }}</td>
            <td>{{ item.quantity }}</td>
            <td>{{ item.product?.price }}</td>
            <td>{{ (item.quantity * item.product?.price).toLocaleString() }}</td>
          </tr>
        </tbody>
      </table>

      <!-- 票券區塊 -->
      <h3>票券</h3>
      <table class="table table-bordered">
        <thead>
          <tr class="column-header">
            <th>圖片</th>
            <th>名稱</th>
            <th>數量</th>
            <th>單價</th>
            <th>小計</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in category.items.filter(i => i.ticket)" :key="item.cartItemId">
            <td><img :src="item.ticket?.image" width="80"/></td>
            <td>{{ item.ticket?.name }}</td>
            <td>{{ item.quantity }}</td>
            <td>{{ item.ticket?.price }}</td>
            <td>{{ (item.quantity * item.ticket?.price).toLocaleString() }}</td>
          </tr>
        </tbody>
      </table>
    </div>


  </div>
</main>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { toRef } from 'vue';
import Swal from 'sweetalert2';
import { useCheckoutStore } from '@/store'
import { useRouter } from 'vue-router'
import axios from "axios";
import CredictPaybox from '@/components/CredictPaybox.vue';

const checkoutStore = useCheckoutStore()
const router = useRouter()


const steps = ['選擇商品', '準備結帳', '購買完成']
const currentStep = 1

const groupedItems = computed(() => {
  const map = {}
  checkoutStore.selectedItems.forEach(item => {
    const catName = item.product?.category || item.ticket?.category || '其他'
    if (!map[catName]) map[catName] = { category: catName, items: [], shipping: item.shipping || 'pickup' }
    map[catName].items.push(item)
  })
  return Object.values(map)
})

const categoryTotalQty = (category) =>
  category.items.reduce((sum,i)=>sum+(i.quantity||0),0)

const categoryTotalPrice = (category) =>
  category.items.reduce((sum,i)=>sum+(i.quantity*(i.product?.price || i.ticket?.price || 0)),0)

const categoryFinalTotal = (category) =>
  categoryTotalPrice(category) + (category.shipping==='delivery'?60:0)

const totalAmount = computed(() =>
  Math.max(0, groupedItems.value.reduce((sum, category) => sum + categoryFinalTotal(category), 0) - checkoutStore.discount)
)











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
  top: 0;
  z-index: 10;      /* 避免被其他元素蓋住 */
  margin-top: 2%;
  background: linear-gradient(135deg, black , #51208e );
  color: white;
  padding: 60px 10px;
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

/* === 時間軸 === */
.progress-container {
  display: flex;
  flex-direction: column;
  align-items: flex-start;  /* ⭐ 改成靠左 */
  width: 70%;
  margin: 20px 0 -550px 0;
  margin-left: 5%;          /* ⭐ 想往左多少就調這裡 */
  position: relative;
}

.progress-container::before {
  content: "";
  position: absolute;
  left: 28px;               /* ⭐線的位置，越小越靠左 */
  top: 80px;
  bottom: 20px;
  width: 3px;
  height: 450px;
  background-color: #7f26ae;   /* ✅線顏色回來 */
  z-index: 0;
}

.step-wrapper {
  display: flex;
  align-items: center;
  margin: 75px 0;
  position: relative;
  z-index: 1;               /* ⭐讓星星浮在線上面，不被吃掉 */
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
    50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%,
    50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%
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

/* ===== 表格樣式 ===== */
h2 {
  text-align: center;
  color: #4a2c7a;
  margin-bottom: 15px;
}
.product-container {
  display: flex;
  flex-direction:column;
  gap: 30px; /* 控制商品與票券之間距離 */
}



.product-list {
  margin-bottom: 0; /* 由 main gap 控制上下間距 */
  margin: 0 auto;
  width: 600px;
  flex: 3.5;

  background-color:#ececed;
  border-radius: 1px;
  border: #6f40ccf9  inset 5px;
  padding: 20px;
  box-shadow: 0 6px 20px rgba(0,0,0,0.1);
  color: #333;
}


.column-header th {
  background-color: #AE97C7 !important;
  border-radius: 2px;
  color: white !important;
  text-align: center;
}

.table td, .table th {
  text-align: center;
  vertical-align: middle;
}



.summary-card {
  background: #ececed;
  color: #4a2c7a;
  padding: 30px;
  font-size: 25px;
  margin-right: 30px;
  width: 580px;
  height: 600px;
  border-radius: 5px;
   border: #6363c1f9  solid 3px;
  box-shadow: 0 0 10px rgba(74, 44, 122, 0.3);
}


.summary-card h3 {
  text-align: center;
  color: #4a2c7a;
  margin-bottom: 15px;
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
  background-color: #5a1983;
}
.main-layout {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 30px;
  gap: 30px;
}

.main-layout {
 display: flex;            /* 啟用 Flex 讓左右排版 */
  align-items: stretch;
  gap: 1px;
  padding-left:20%;
  padding-right: 25%;
}

/* 左右欄比例 */
.left-section {
  flex: 5;
  /* height: 300px; ❌ 移除固定高度 */
  min-height: 300px; /* ✅ 改成最小高度，避免內容溢出 */
  display: flex;
  flex-direction: column;
}

.right-section {
  flex: 5;
  /* height: 300px; ❌ 移除固定高度 */
  min-height: 300px;
  display: flex;
  flex-direction: column;
  justify-content: space-between; /* 讓 summary 貼底 */
}
/* 小計區塊置底 */
.right-section .summary {
  margin-top: 20px;
  background-color: #d8d7d7;
  padding: 15px;
  border-radius: 8px;
  color: #4a2c7a;
}




.checkout-btn {
  width: 100%;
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

.form-control {
  border: 2px solid #ccc;
  border-radius: 5px;
  padding: 10px;
  font-size: 16px;
  width: 100%;
  box-sizing: border-box;
  transition: border-color 0.3s;
}


.column-header{
  background-color: #AE97C7 !important;
  border-radius: 2px;
  color: white !important;
  text-align: center;
}
.summary{
  margin-top: 15px;
  text-align: left;
  font-size: 16px;
  color: #4a2c7a;
  background-color:#d3d3d3;
   border-radius: 5px;
  padding: 12px 16px;
   margin-top: 15px;
    width: 580px;
    height: 100%;
}
.summary-card input, .summary-card textarea {
  margin-top: 5px;
  font-size: 16px;
 position: relative;       /* 保證 th 內的 label 在正確層級 */
  z-index: 2;
}




/* 文字 */
.text-wrap {
  display: flex;
  flex-direction: column;
  line-height: 1;
  text-align: left;
  margin-left: 2px;
}

.text-wrap .zh {
  font-size: 14px;
  letter-spacing: 0.4px;
}
.text-wrap .en {
  font-size: 11px;
  opacity: .92;
  font-weight: 600;
  margin-top: -2px;
}


</style>
