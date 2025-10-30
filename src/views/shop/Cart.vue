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
                <th><input type="checkbox" :checked="isAllSelected(category)" @change="toggleSelectAll(category, $event)" /></th>
                <th>圖片</th>
                <th>名稱</th>
                <th>數量</th>
                <th>單價</th>
                <th>小計</th>
                <th>操作</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="item in category.cartItems" :key="item.cartItemId">
                <td><input type="checkbox" v-model="item.selected" /></td>
                <td><img :src="item.product?.image || item.ticket?.image" alt="" width="80" /></td>
                <td>
                  {{ item.product?.name || item.ticket?.name }}
                  <div v-if="item.ticket?.type" style="font-size: 13px; color: #7f26ae;">票種：{{ item.ticket.type }}</div>
                </td>
                <td>
                  <div class="qty-control">
                    <button @click="decreaseQty(item)">－</button>
                    <span>{{ item.quantity }}</span>
                    <button @click="increaseQty(item)">＋</button>
                  </div>
                </td>
                <td>{{ item.product?.price || item.ticket?.price }}</td>
                <td>{{ (item.quantity * (item.product?.price || item.ticket?.price)).toLocaleString() }}</td>
                <td>
                  <button style="background-color: white;color: #7f26ae;border:none; outline:none;" @click="removeItem(category, item)">
                    <i class="fa-solid fa-trash"></i>
                  </button>
                </td>
              </tr>

              <!-- 寄送方式與分類小計（只算勾選） -->
              <tr>
                <td colspan="7" style="background-color: #AE97C7; text-align: center; padding: 15px;">
                  <div class="form-check" style="color: white; display:inline-block; margin-right:12px;">
                    <input class="form-check-input" type="radio" :name="`shipping-${category.no}`" value="pickup" v-model="category.shipping" />
                    <label class="form-check-label">現場取貨</label>
                  </div>
                  <div class="form-check" style="color: white; display:inline-block; margin-right:12px;">
                    <input class="form-check-input" type="radio" :name="`shipping-${category.no}`" value="delivery" v-model="category.shipping" />
                    <label class="form-check-label">寄送到家 <span style="color: #0e3881; font-size: 12px;">（運費 60 元）</span></label>
                  </div>

                  <div class="precount" style="margin-top:10px;">
                    <button class="add-to-cart" style="width: 120px;font-size: 13px; margin-right:8px;">選擇優惠</button>
                    <button class="btn btn-primary" style="width: 120px;font-size: 13px;" @click="removeSelected(category)">
                      刪除勾選商品
                    </button>
                  </div>

                  <!-- 顯示該分類小計資訊（只算勾選） -->
                  <div style="margin-top:12px; color:white;">
                    <p style="margin:4px 0;">分類數量（已勾選）：{{ categorySelectedQty(category) }}</p>
                    <p style="margin:4px 0;">分類小計（已勾選）：{{ categorySelectedPrice(category).toLocaleString() }}</p>
                    <p style="margin:4px 0;">分類運費：{{ categorySelectedQty(category) > 0 && category.shipping === 'delivery' ? 60 : 0 }}</p>
                    <p style="margin:4px 0;"><strong>分類應付（已勾選）：{{ (categorySelectedPrice(category) + (categorySelectedQty(category) > 0 && category.shipping === 'delivery' ? 60 : 0)).toLocaleString() }}</strong></p>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- 右側：結帳摘要（匯總勾選） -->
      <aside class="right-summary">
        <div v-if="anyDeliverySelected" class="summary-card">
    <h3>出貨資訊</h3>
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
      <button id="confirm-info" class="checkout-btn">確認出貨資訊</button>
    </div>
  </div>

        <div class="summary-card">
          <h3>結帳摘要</h3>
          <p>總數量（已勾選）：{{ totalSelectedQuantity }}</p>
          <p>總金額（已勾選商品小計）：{{ totalSelectedPrice.toLocaleString() }}</p>
          <p>運費總計（已勾選）：{{ totalSelectedShipping }}</p>
          <hr />
          <p><strong>應付金額（已勾選）：{{ finalSelectedTotal.toLocaleString() }}</strong></p>
          <RouterLink to="/checkout"><button class="checkout-btn" @click="goCheckout">準備結帳</button></RouterLink>
        </div>
      </aside>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import axios from "axios";
import Swal from 'sweetalert2';

// ===== 步驟星星 =====
const steps = ['選擇訂單', '確認訂單', '訂單完成'];
const currentStep = 0;

// ===== 購物車資料 =====
const carts = ref([]);

// 取得購物車資料
onMounted(async () => {
  try {
    const res = await axios.get("https://localhost:7231/api/Cart/user/11/withCategories");
    carts.value = res.data.map(c => ({
      ...c,
      shipping: "pickup",
      cartItems: c.cartItems.map(item => ({
        ...item,
        selected: false  // ✅ 勾選初始化
      }))
    }));
  } catch (err) {
    console.error("❌ 取得購物車資料失敗:", err);
  }
});

// ===== 數量增減 =====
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

// ===== 刪除 =====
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

// ===== 全選 / 勾選 =====
function isAllSelected(category) {
  return category.cartItems.length > 0 && category.cartItems.every(item => item.selected);
}

function toggleSelectAll(category, event) {
  const checked = event.target.checked;
  category.cartItems.forEach(item => item.selected = checked);
}

// ===== API 更新數量 =====
const updateCart = async (item) => {
  try {
    await axios.put(`https://localhost:7231/api/CartItem/${item.cartItemId}`, { quantity: item.quantity });
  } catch (err) {
    console.error("❌ 更新購物車失敗:", err);
  }
};

// ===== per-category 計算函式 =====
const categoryTotalQty = (category) =>
  category.cartItems.reduce((sum, item) => sum + (item.quantity || 0), 0);

const categoryTotalPrice = (category) =>
  category.cartItems.reduce((sum, item) => sum + (item.product?.price || item.ticket?.price || 0) * (item.quantity || 0), 0);

// ✅ 只算勾選
const categorySelectedQty = (category) =>
  category.cartItems.filter(i => i.selected).reduce((sum, i) => sum + (i.quantity || 0), 0);

const categorySelectedPrice = (category) =>
  category.cartItems.filter(i => i.selected).reduce((sum, i) => sum + (i.product?.price || i.ticket?.price || 0) * (i.quantity || 0), 0);

// ===== 右側匯總 =====
const totalSelectedQuantity = computed(() =>
  carts.value.reduce((sum, cat) => sum + categorySelectedQty(cat), 0)
);

const totalSelectedPrice = computed(() =>
  carts.value.reduce((sum, cat) => sum + categorySelectedPrice(cat), 0)
);

const totalSelectedShipping = computed(() =>
  carts.value.reduce((sum, cat) =>
    categorySelectedQty(cat) > 0 && cat.shipping === "delivery" ? sum + 60 : sum
  , 0)
);

const finalSelectedTotal = computed(() => totalSelectedPrice.value + totalSelectedShipping.value);

// ===== 結帳 =====
function goCheckout() {
  if (totalSelectedQuantity.value === 0) {
    Swal.fire({ icon: 'info', title: '請先勾選商品', confirmButtonColor: '#7f26ae' });
    return;
  }
  Swal.fire({
    icon: 'info',
    title: '準備結帳',
    html: `共 ${totalSelectedQuantity.value} 件商品<br>應付金額：${finalSelectedTotal.value.toLocaleString()} 元`,
    confirmButtonColor: '#7f26ae'
  });
}

//按下才顯示
// ✅ 只要有任一分類選擇 delivery 就顯示
const anyDeliverySelected = computed(() =>
  carts.value.some(cat => categorySelectedQty(cat) > 0 && cat.shipping === "delivery")
);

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
  margin-left: 20%;
 width: 620px;
  flex: 1;
  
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

/* ===== 數量控制 ===== */
.qty-control {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.qty-control button {
  width: 30px;
  height: 26px;
  background-color: #7f26ae;
  color: white;
  border: none;
  border-radius: 5px;
  font-size: 15px;
  cursor: pointer;
  line-height: 1;
  padding: 5px;
}

.qty-control button:hover {
  background-color: #8c7cb2;
  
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
.add-to-cart{
  background-color: #7f26ae !important;
  font-size: 12px;
  width: 110px;
}

.add-to-cart:hover{
  background-color: #eb2314 !important;
  font-size: 12px;
  width: 110px;
}

.main-layout {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin: 10px;
}

/* 左邊表格區 */
.left-section {
  width:200px;
  flex: 2.2;
}

/* 右邊摘要卡片 */
.right-summary {
  flex: 2.8;
  position: sticky;
  top: 100px;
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
  background-color: #5e1e84;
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
  margin-right: 42%;  /* 左右留白 */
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
</style>
