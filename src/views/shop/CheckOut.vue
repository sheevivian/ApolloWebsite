<template>
  <div id="app">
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
    <main class="main-layout">
      <div class="left-section">
        <div v-for="category in carts" :key="category.no" class="product-list">
          <h2 style="color:#4a2c7a; font-weight:bold; text-align:center;">{{ category.category }}</h2>

          <table class="table table-bordered">
            <thead class="column-header">
              <tr>
                
                <th>圖片</th>
                <th>名稱</th>
                <th>數量</th>
                <th>單價</th>
                <th>小計</th>
                
              </tr>
            </thead>

            <tbody>
              <tr v-for="item in category.cartItems" :key="item.cartItemId">
                
                <td><img :src="item.product?.image || item.ticket?.image" alt="" width="80" /></td>
                <td>
                  {{ item.product?.name || item.ticket?.name }}
                  <div v-if="item.ticket?.type" style="font-size: 13px; color: #7f26ae;">票種：{{ item.ticket.type }}</div>
                </td>
                <td>
                  <div class="qty-control">
                    
                    <span>{{ item.quantity }}</span>
                  
                  </div>
                </td>
                <td>{{ item.product?.price || item.ticket?.price }}</td>
                <td>{{ (item.quantity * (item.product?.price || item.ticket?.price)).toLocaleString() }}</td>
                
                 
              </tr>

              <!-- 寄送方式與分類小計（我保留原本的設計：shipping 選項 + 欄位） -->
              <tr>
                <td colspan="7" style="background-color: #AE97C7; text-align: center; padding: 15px;">
                 

               

                  <!-- 顯示該分類小計資訊（保留並使用你原本的計算函式） -->
                  <div style="margin-top:12px; color:white;">
                    <p style="margin:4px 0;">分類數量：{{ categoryTotalQty(category) }}</p>
                    <p style="margin:4px 0;">分類小計：{{ categoryTotalPrice(category).toLocaleString() }}</p>
                    <p style="margin:4px 0;">分類運費：{{ category.shipping === 'delivery' ? 60 : 0 }}</p>
                    <p style="margin:4px 0;"><strong>分類應付：{{ categoryFinalTotal(category).toLocaleString() }}</strong></p>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
          <!-- 結帳區域 -->
    <div class="paybox">
      <h4 style="font-weight: bold; color: #733DB1;">總金額</h4>
      <div class="payway"> 
        <p>原價:10000元</p>
      <p>優惠:-800元</p>
      <p>總計:92000元</p>
     </div>
     
      <hr style=" border: 3px dotted black ;">
      <h4 style="font-weight: bold; color: #733DB1;">付款方式</h4>
      <div class="payway">


        <div class="form-check">
  <input class="form-check-input" type="radio" name="flexRadioDefault" id="flexRadioDefault1">
  <label class="form-check-label" for="flexRadioDefault1">
    Paypal
  </label>
</div>
<div class="form-check">
  <input class="form-check-input" type="radio" name="flexRadioDefault" id="flexRadioDefault2" checked>
  <label class="form-check-label" for="flexRadioDefault2">
    Linepay
  </label>
      </div>
<div class="form-check">
  <input class="form-check-input" type="radio" name="flexRadioDefault" id="flexRadioDefault2" checked>
  <label class="form-check-label" for="flexRadioDefault2">
    ECpay
  </label>
      </div>
      
      
      
      </div>
      <br>

<RouterLink to="/paydone"><button class="checkout-btn" >確認付款</button></RouterLink>

    </div>
      </div>

 
      
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import axios from "axios";
import Swal from 'sweetalert2';

const steps = ['選擇訂單', '確認訂單', '訂單完成'];
const currentStep = 1;
const carts = ref([]);

// 取得購物車資料（示例 API）
onMounted(async () => {
  try {
    const res = await axios.get("https://localhost:7231/api/Cart/user/11/withCategories");
    // 保留每個分類的 shipping 狀態初始值
    carts.value = res.data.map(c => ({ ...c, shipping: "pickup" }));
    console.log("✅ 購物車資料：", carts.value);
  } catch (err) {
    console.error("❌ 取得購物車資料失敗:", err);
  }
});

// 數量增減
const increaseQty = async (item) => {
  if (item.quantity >= 10) {
    Swal.fire({ icon: 'info', title: '提醒', text: '如需更多請洽客服', confirmButtonColor: '#3085d6' });
    return;
  }
  item.quantity++;
  await updateCart(item);
};

const decreaseQty = async (item) => {
  if (item.quantity > 1) {
    item.quantity--;
    await updateCart(item);
  }
};

// 刪除（單筆）
async function removeItem(category, item) {
  const result = await Swal.fire({
    title: '🚀 確定刪除此商品嗎？',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: '刪除',
    cancelButtonText: '取消',
    confirmButtonColor: '#ff4d6d',
  });

  if (result.isConfirmed) {
    category.cartItems = category.cartItems.filter(ci => ci.cartItemId !== item.cartItemId);
    Swal.fire({ icon: 'success', title: '✅ 刪除成功', showConfirmButton: false, timer: 1200 });
  }
}

// 批量刪除
async function removeSelected(category) {
  const selectedItems = category.cartItems.filter(item => item.selected);
  if (selectedItems.length === 0) {
    Swal.fire({ title: '⚠️ 提示', text: '請先勾選要刪除的商品', icon: 'info' });
    return;
  }
  const result = await Swal.fire({
    title: `確定刪除 ${selectedItems.length} 件商品嗎？`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: '刪除',
  });
  if (result.isConfirmed) {
    category.cartItems = category.cartItems.filter(item => !item.selected);
    Swal.fire({ icon: 'success', title: '✅ 刪除成功', showConfirmButton: false, timer: 1200 });
  }
}

// 全選 / 取消全選
function isAllSelected(category) {
  return category.cartItems.length > 0 && category.cartItems.every(item => item.selected);
}
function toggleSelectAll(category, event) {
  const checked = event.target.checked;
  category.cartItems.forEach(item => item.selected = checked);
}

// 更新購物車（呼叫 API 更新單筆數量）
const updateCart = async (item) => {
  try {
    await axios.put(`https://localhost:7231/api/CartItem/${item.cartItemId}`, { quantity: item.quantity });
  } catch (err) {
    console.error("❌ 更新購物車失敗:", err);
  }
};

// ===== 保留並回復你原本的 per-category 計算函式 =====
const categoryTotalQty = (category) => {
  if (!category?.cartItems) return 0;
  return category.cartItems.reduce((sum, item) => sum + (item.quantity || 0), 0);
};

const categoryTotalPrice = (category) => {
  if (!category?.cartItems) return 0;
  return category.cartItems.reduce((sum, item) => {
    const price = item.product?.price || item.ticket?.price || 0;
    return sum + price * (item.quantity || 0);
  }, 0);
};

const categoryFinalTotal = (category) => {
  const base = categoryTotalPrice(category);
  const shipping = category.shipping === "delivery" ? 60 : 0;
  return base + shipping;
};
// ====================================================

// ===== 右側匯總（使用上面 per-category 函式） =====
const totalQuantity = computed(() =>
  carts.value.reduce((sum, cat) => sum + categoryTotalQty(cat), 0)
);

const totalPrice = computed(() =>
  carts.value.reduce((sum, cat) => sum + categoryTotalPrice(cat), 0)
);

const totalShipping = computed(() =>
  carts.value.reduce((sum, cat) => sum + (cat.shipping === "delivery" ? 60 : 0), 0)
);

const finalTotal = computed(() => totalPrice.value + totalShipping.value);
// ====================================================

function goCheckout() {
  Swal.fire({
    icon: 'info',
    title: '準備結帳',
    html: `共 ${totalQuantity.value} 件商品<br>應付金額：${finalTotal.value.toLocaleString()} 元`,
    confirmButtonColor: '#7f26ae'
  });
}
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

/* ===== 表格樣式 ===== */
.product-container {
  display: flex;
  flex-direction:column;
  gap: 30px; /* 控制商品與票券之間距離 */
}



.product-list {
  margin-bottom: 0; /* 由 main gap 控制上下間距 */
  margin: 0 auto;
  width: 850px;
  flex: 3.5;
  
  background-color: rgba(255, 255, 255, 0.88);
  border-radius: 1px;
  border: #8e8e91f9  inset 15px;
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



.summary-card {
  background: #ececed;
  color: #4a2c7a;
  padding: 20px;
  margin-right: 130px;
  width: 500px;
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

.left-section {
  flex: 3;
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

/* 時間軸容器 */
.progress-container {
  display: flex;
  justify-content: space-between; /* 三個星星左右平均分布 */
  align-items: center;
  position: relative;
  margin: 40px auto;
  width: 50%;       /* 容器寬度佔 90% */
  max-width: 1200px; /* 可視情況調整最大寬度 */
  padding: 0 40px;
  margin-right: 25%;  /* 左右留白 */
}

/* 底線 */
.progress-container::before {
  content: '';
  background: #260a3f66;
  position: absolute;
  top: 50%;
  left: 10%;
  width: 610px;      /* 拉滿容器 */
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
  color: #f9f9fa;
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
  color: #00000a;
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
 margin-top: 25px;
 padding: 20px;
  border-radius: 10px;

}
.payway{
  display: flex;
  justify-content: center;
  gap: 40px;
 
}
</style>
