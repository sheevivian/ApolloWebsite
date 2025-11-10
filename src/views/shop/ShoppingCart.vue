<template>
  <div id="card-bg" class="position-relative">
    <div class="cart-header">
      <h1> 線上購物管理 Galactic Shopping Cart</h1>
      <p style="font-size: 16px; text-align: center;">Welcome to Galactic Shopping Cart — where shopping goes beyond the stars.</p>
    </div>

    <!-- 時間軸 -->
    <div class="progress-container">
      <div class="step-wrapper" v-for="(step, index) in steps" :key="index">
        <div class="progress-step" :class="{ active: index <= currentStep }">{{ index + 1 }}</div>
        <div class="progress-label">{{ step }}</div>
      </div>
    </div>

    <!-- 主要內容：左商品 + 右結帳摘要 -->
    <div class="main-layout">
      <div class="left-section">
        <div v-for="category in carts" :key="category.no" class="product-list">
          <h2 style="color:#4a2c7a; font-weight:bold; text-align:center;">{{ category.category }}</h2>

          <table class="table table-bordered">
            <thead class="column-header">
              <tr>
                <th>
                  <label style="cursor: pointer; display: flex; justify-content: center; align-items: center;">
                    <input
                      type="checkbox"
                      :checked="isAllSelected(category)"
                      @change="toggleSelectAll(category, $event)"
                      style="margin-right: 6px; width: 20px; height: 20px;"
                    />
                    全選
                  </label>
                </th>
                <th>圖片</th>
                <th>名稱</th>
                <th>數量</th>
                <th>單價</th>
                <th>小計</th>
                <th>操作</th>
              </tr>
            </thead>

         <tbody>
  <!-- ✅ 若該分類完全沒有商品或票券，顯示提示圖示 -->
  <tr v-if="!category.cartItems || category.cartItems.length === 0">
    <td colspan="7" style="text-align: center; padding: 40px; color: #7f26ae;">
      <i class="fa-solid fa-cart-arrow-down" style="font-size: 48px; color: #b89fff; margin-bottom: 12px;"></i>
      <p style="font-size: 18px; margin-top: 8px;">購物車是空的，請新增商品 🛍️</p>
    </td>
  </tr>

  <!-- ✅ 否則列出該分類商品 -->
  <tr v-else v-for="item in category.cartItems" :key="item.cartItemId">
    <td><input type="checkbox" v-model="item.selected" /></td>
    <td class="d-flex justify-content-center">
      <div class="d-flex justify-content-center align-items-center" style="width: 100px; height: 100px;">
        <img :src="item.product?.image || item.ticket?.image" alt="" style="width: 100%; height: 100%; object-fit: cover;" />
      </div>
    </td>
    <td>
      {{ item.product?.name || item.ticket?.name }}
      <div v-if="item.ticket?.type" style="font-size: 13px; color: #7f26ae;">票種：{{ item.ticket.type }}</div>
      <div v-if="item.ticket?.type" style="font-size: 13px; color: #7f26ae;">使用日期：{{ formatDate(item.ticket.ticketDate) }}</div>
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
      <button
        style="background-color: white;color: #7f26ae;border:none; outline:none;"
        @click="removeItem(category, item)"
      >
        <i class="fa-solid fa-trash"></i>
      </button>
    </td>
  </tr>

  <!-- ✅ 只有有商品時才顯示分類小計與運送選項 -->
  <tr v-if="category.cartItems && category.cartItems.length > 0">
    <td colspan="7" style="background-color: #AE97C7; text-align: center; padding: 15px;">
      <button class="add-to-cart" @click="removeSelected(category)">刪除勾選商品</button>
      <br>

      <!-- 票券分類：只顯示自取 -->
      <div v-if="category.cartItems.every(item => item.ticket)" style="text-align:center; color:white; margin-top:8px;">
        <div class="form-check" style="display:inline-block;">
          <input
            class="form-check-input"
            type="radio"
            :name="`shipping-${category.no}`"
            value="pickup"
            v-model="category.shipping"
          />
          <label class="form-check-label">現場取貨（僅票券可用）</label>
        </div>
      </div>

      <!-- 商品分類：可自取或宅配 -->
      <div v-else class="delivery-options" style="margin: 0 auto;">
        <div class="form-check" style="color: white; display:inline-block; margin-right:12px;">
          <input
            class="form-check-input"
            type="radio"
            :name="`shipping-${category.no}`"
            value="pickup"
            v-model="category.shipping"
          />
          <label class="form-check-label">現場取貨</label>
        </div>
        <div
          class="form-check"
          style="color: white; display: inline-block; margin-right: 12px;"
        >
          <input
            class="form-check-input"
            type="radio"
            :name="`shipping-${category.no}`"
            value="delivery"
            v-model="category.shipping"
            @change="openDeliveryModal"
          />
          <label class="form-check-label">
            寄送到家
            <span style="color: #0e3881; font-size: 12px;">（運費 60 元）</span>
          </label>
        </div>
      </div>

      <!-- 顯示該分類小計資訊（只算勾選） -->
      <div style="margin-top:12px; color:white;">
        <p style="margin:4px 0;">分類數量（已勾選）：{{ categorySelectedQty(category) }}</p>
        <p style="margin:4px 0;">分類小計（已勾選）：{{ categorySelectedPrice(category).toLocaleString() }}</p>
        <p style="margin:4px 0;">分類運費：{{ categorySelectedQty(category) > 0 && category.shipping === 'delivery' ? 60 : 0 }}</p>
        <p style="margin:4px 0;">
          <strong>分類應付（已勾選）：{{ (categorySelectedPrice(category) + (categorySelectedQty(category) > 0 && category.shipping === 'delivery' ? 60 : 0)).toLocaleString() }}</strong>
        </p>
      </div>
    </td>
  </tr>
</tbody>

          </table>
        </div>
      </div>

      <!-- <aside class="right-summary">
        <div class="summary-card">
          <h3>結帳摘要</h3>
          <p>總數量：{{ totalSelectedQuantity }}</p>
          <p>總金額：{{ totalSelectedPrice.toLocaleString() }}</p>

          <button class="add-to-cart" style="width: 120px; font-size: 13px; margin-right:8px;" @click="chooseCoupon">
            選擇優惠
          </button>

          <div v-if="selectedCoupon" style="margin-top: 10px;">
            <p style="color: red;">已選擇優惠券：{{ selectedCoupon.promotionName }}</p>
          </div>

          <p>運費總計（已勾選）：{{ totalSelectedShipping }}</p>
          <hr />
          <p><strong>應付金額（已勾選）：{{ (totalSelectedPrice + totalSelectedShipping - discountAmount).toLocaleString() }}</strong></p>
          <button class="checkout-btn" @click="goCheckout">準備結帳</button>
        </div>
      </aside> -->
    </div>

<aside class="right-summary">
        <div class="summary-card">
          <h3>結帳摘要</h3>
          <p>總數量：{{ totalSelectedQuantity }}</p>
          <p>總金額：{{ totalSelectedPrice.toLocaleString() }}</p>

          <button class="add-to-cart" style="width: 120px; font-size: 13px; margin-right:8px;" @click="chooseCoupon">
            選擇優惠
          </button>

          <div v-if="selectedCoupon" style="margin-top: 10px;">
            <p style="color: red;">已選擇優惠券：{{ selectedCoupon.promotionName }}</p>
          </div>

          <p>運費總計（已勾選）：{{ totalSelectedShipping }}</p>
          <hr />
          <p><strong>應付金額（已勾選）：{{ (totalSelectedPrice + totalSelectedShipping - discountAmount).toLocaleString() }}</strong></p>
          <button class="checkout-btn" @click="goCheckout">準備結帳</button>
        </div>
      </aside>

  </div>
</template>


<script setup>
import { ref, onMounted, computed, defineEmits } from "vue";
import axios from "axios";
import Swal from 'sweetalert2';
import { useCheckoutStore } from '@/store';
import { useRouter } from 'vue-router';

const baseAddress = "https://localhost:7231";

// ===== 步驟星星 =====
const steps = ['選擇商品', '準備結帳', '購買完成'];
const currentStep = 0;

// ()==== 登入狀態 =====
const currentUser = ref(null);
const isLoggedIn = ref(false);

// ()===== 購物車資料 =====
const carts = ref([]);
// const userNo = "11";
// 更新購物車數量
const emit = defineEmits(['refresh-cart']);

// ===== 優惠券相關 =====
const promotions = ref([]);
const selectedCoupon = ref(null);
const discountAmount = ref(0);

// Pinia store
const checkoutStore = useCheckoutStore();
const router = useRouter();

// ===== 取得購物車與優惠券 =====
onMounted(async () => {
  // ()滾動回頂
  window.scrollTo({ top: 0, behavior: "smooth" });


  // $(window).on('scroll.shopmenu', function () {
  //     if ($(window).scrollTop() > 800) {
  //       $('.right-summary').removeClass('right-summary');
  //       $('.right-summary').addClass('right-summary-absolute');
  //     } else {
  //       $('.right-summary').addClass('right-summary');
  //        $('.right-summary').removeClass('right-summary-absolute');
  //     }
  //   });
  // ()讀登入資訊
  const token = localStorage.getItem('token');
  const userData = localStorage.getItem('user');

  if (token && userData) {
    currentUser.value = JSON.parse(userData);
    isLoggedIn.value = true;
  } else {
    currentUser.value = null;
    isLoggedIn.value = false;
  }

  try {
    // ()取得token
    const token = localStorage.getItem('token'); // 取得 Token
      if (!token) return alert('Token 遺失，請重新登入！');

    const headers = { "Content-Type": "application/json" };
      if (token) headers['Authorization'] = `Bearer ${token}`;
    // ()取得成功後存入userNo
    const userNo = currentUser.value.No;

    const res = await axios.get(`${ baseAddress }/api/Cart/user/${ userNo }/withCategories`);
    carts.value = res.data.map(c => ({
      ...c,
      shipping: "pickup",
      cartItems: c.cartItems.map(item => ({
        ...item,
        // ✅ 自動補上 productId / ticketId，避免 null
        productId: item.productId ?? item.product?.no ?? item.product?.id ?? null,
        ticketId: item.ticketId ?? item.ticket?.no ?? item.ticket?.id ?? null,
        selected: false
      }))
    }));
    console.log(carts.value);
  } catch (err) {
    console.error("❌ 取得購物車資料失敗:", err);
  }

  try {
    const res = await axios.get(`${ baseAddress }/api/Promotion/active`);
    promotions.value = res.data;
  } catch (err) {
    console.error("❌ 載入優惠券失敗:", err);
  }
});

// ===== 數量增減 =====
const increaseQty = async (item) => {
  if (item.quantity >= 5) {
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

async function removeSelected(category) {
  const selectedItems = category.cartItems.filter(item => item.selected);

  if (!selectedItems.length) {
    Swal.fire({ icon: 'info', title: '請先勾選商品' });
    return;
  }

  const result = await Swal.fire({
    title: `確定刪除 ${selectedItems.length} 件商品嗎？`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: '刪除',
    cancelButtonText: '取消',
  });

  if (!result.isConfirmed) return;

  try {
    const res = await axios.delete(`${baseAddress}/api/cart/items`, {
      headers: { "Content-Type": "application/json" },
      data: selectedItems.map(i => i.cartItemId)
    });

    console.log('後端回傳:', res.data);

    if (!res.data || res.data.deletedItemsCount === 0) {
      Swal.fire({ icon: 'warning', title: '⚠️ 沒有刪除任何資料' });
      return;
    }

    category.cartItems = category.cartItems.filter(item => !item.selected);
    Swal.fire({ icon: 'success', title: `✅ 已刪除 ${res.data.deletedItemsCount} 項`, showConfirmButton: false, timer: 1200 });
    emit('refresh-cart');
  } catch (err) {
    console.error('❌ 批次刪除失敗:', err);
    Swal.fire({ icon: 'error', title: '刪除失敗', text: '請稍後再試' });
  }
}

async function removeItem(category, item) {
  const result = await Swal.fire({
    title: '🚀 確定刪除此商品嗎？',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: '刪除',
    cancelButtonText: '取消',
    confirmButtonColor: '#ff4d6d',
  });
  if (!result.isConfirmed) return;

  try {
    const res = await axios.delete(`${baseAddress}/api/cart/items`, {
      headers: { "Content-Type": "application/json" },
      data: [item.cartItemId]
    });
    console.log('後端回傳:', res.data);

    if (!res.data || res.data.deletedItemsCount === 0) {
      Swal.fire({ icon: 'warning', title: '⚠️ 沒有刪除任何資料' });
      return;
    }

    category.cartItems = category.cartItems.filter(ci => ci.cartItemId !== item.cartItemId);
    Swal.fire({ icon: 'success', title: '✅ 刪除成功', showConfirmButton: false, timer: 1200 });
    emit('refresh-cart');
  } catch (err) {
    console.error('❌ 刪除失敗:', err);
    Swal.fire({ icon: 'error', title: '刪除失敗', text: '請稍後再試' });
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

// ===== 更新 API =====
const updateCart = async (item) => {
  try {
    await axios.put(`${ baseAddress }/api/CartItem/${item.cartItemId}`, { quantity: item.quantity });
  } catch (err) {
    console.error("❌ 更新購物車失敗:", err);
  }
};

// ===== 計算勾選數量與金額 =====
const categorySelectedQty = (category) =>
  category.cartItems.filter(i => i.selected).reduce((sum, i) => sum + (i.quantity || 0), 0);

const categorySelectedPrice = (category) =>
  category.cartItems.filter(i => i.selected).reduce((sum, i) => sum + (i.quantity * (i.product?.price || i.ticket?.price || 0)), 0);

const totalSelectedQuantity = computed(() =>
  carts.value.reduce((sum, cat) => sum + categorySelectedQty(cat), 0)
);

const totalSelectedPrice = computed(() =>
  carts.value.reduce((sum, cat) => sum + categorySelectedPrice(cat), 0)
);

const totalSelectedShipping = computed(() =>
  carts.value.reduce((sum, cat) =>
    categorySelectedQty(cat) > 0 && cat.shipping === "delivery" ? sum + 60 : sum, 0)
);

const finalSelectedTotal = computed(() =>
  totalSelectedPrice.value + totalSelectedShipping.value - discountAmount.value
);

// ===== 選擇優惠券 =====
const chooseCoupon = async () => {
  const result = await Swal.fire({
    title: "選擇優惠券",
    html: `
      <div id="coupon-container" style="display:flex;flex-direction:column;gap:12px;max-height:300px;overflow-y:auto;">
        ${promotions.value
          .sort((a,b) => new Date(a.endDate) - new Date(b.endDate))
          .map(p => `
            <div class="coupon-card" data-id="${p.promotionNo}"
              style="margin:0 auto;width:80%;padding:20px;border-left:3px dashed white;
                     background-image:linear-gradient(to right,#28004D,#8600FF);color:white;cursor:pointer;">
              <h3 style="margin:0;color:white;">${p.promotionName}</h3>
              <p style="margin:4px 0;font-size:14px;color:#ddd;">${p.rules.map(r => r.description).join("<br>")}</p>
              ${p.endDate ? `<p style="color:#00f0ff;font-weight:bold;">到期日：${new Date(p.endDate).toLocaleDateString()}</p>` : ''}
            </div>
          `).join('')}
      </div>`,
    showCancelButton: true,
    showConfirmButton: false,
    didOpen: () => {
      const container = Swal.getHtmlContainer().querySelector("#coupon-container");
      container.addEventListener("click", (e) => {
        const card = e.target.closest(".coupon-card");
        if (!card) return;

        const id = parseInt(card.getAttribute("data-id"));
        Swal.close();

        const coupon = promotions.value.find(p => p.promotionNo === id);
        const selected = carts.value.flatMap(cat => cat.cartItems.filter(i => i.selected));
        const totalPrice = selected.reduce((sum, item) => sum + (item.quantity * (item.product?.price ?? item.ticket?.price ?? 0)), 0);

        if (!selected.length) {
          Swal.fire({ icon: 'info', title: '請先勾選商品' });
          return;
        }

        let discount = 0;
        let canUseCoupon = true;

        const fixedRules = coupon.rules.filter(r => r.discountValue && r.ruleType === 'FixedAmount');
        if (fixedRules.length) {
          const maxCondition = fixedRules.reduce((max, r) => Math.max(max, r.conditionAmount || 0), 0);
          if (totalPrice >= maxCondition)
            discount += fixedRules.reduce((sum, r) => sum + r.discountValue, 0);
          else {
            canUseCoupon = false;
            Swal.fire({ icon:'warning', title:'未達使用本券標準', text:`本券需消費滿 ${maxCondition.toLocaleString()} 元` });
            selectedCoupon.value = null;
            discountAmount.value = 0;
            checkoutStore.setDiscount(0);
            checkoutStore.setAmountPayable(totalPrice);
            checkoutStore.clearCoupon?.();
            return;
          }
        }

        const percentageRule = coupon.rules.find(r => r.ruleType === 'Percentage');
        if (percentageRule && canUseCoupon)
          discount += totalPrice * (1 - (percentageRule.discountValue ?? 1));

        const amountPayable = totalPrice - discount;
        if (canUseCoupon) {
          selectedCoupon.value = coupon;
          discountAmount.value = discount;
          checkoutStore.setDiscount(discount);
          checkoutStore.setAmountPayable(amountPayable);

          const selectedData = selected.map(i => ({ ...i, shipping: i.shipping || 'pickup' }));
          checkoutStore.setSelectedItems(selectedData);

          Swal.fire({
            icon: "success",
            title: "已選擇優惠券",
            html: `<b>名稱：</b>${coupon.promotionName}<br>折扣金額：${discount.toLocaleString()} 元<br>應付：${amountPayable.toLocaleString()} 元`
          });
        }
      });
    }
  });
};

// ===== 結帳處理 =====
async function goCheckout() {
  const selected = carts.value.flatMap(cat =>
    cat.cartItems
      .filter(i => i.selected)
      .map(i => ({
        cartItemId: i.cartItemId,
        productId: i.productId ?? i.product?.no ?? i.product?.id ?? null,
        ticketId: i.ticketId ?? i.ticket?.no ?? i.ticket?.id ?? null,
        quantity: i.quantity,
        product: i.product ? { ...i.product } : null,
        ticket: i.ticket ? { ...i.ticket } : null,
        shipping: cat.shipping || "pickup"
      }))
  );

  if (!selected.length) {
    await Swal.fire({ icon: "info", title: "請先勾選商品" });
    return;
  }

  const totalQuantity = selected.reduce((s, it) => s + (it.quantity || 0), 0);
  const totalPrice = selected.reduce((s, it) => s + it.quantity * (it.product?.price ?? it.ticket?.price ?? 0), 0);

  let discount = 0;
  let canUseCoupon = true;

  if (selectedCoupon.value) {
    const coupon = selectedCoupon.value;
    const fixedRules = coupon.rules.filter(r => r.discountValue && r.ruleType === "FixedAmount");
    if (fixedRules.length) {
      const maxCondition = fixedRules.reduce((m, r) => Math.max(m, r.conditionAmount || 0), 0);
      if (totalPrice >= maxCondition)
        discount += fixedRules.reduce((sum, r) => sum + r.discountValue, 0);
      else {
        canUseCoupon = false;
        await Swal.fire({ icon: "warning", title: "未達使用本券標準", text: `本券需消費滿 ${maxCondition.toLocaleString()} 元` });
        selectedCoupon.value = null;
        discountAmount.value = 0;
        checkoutStore.setDiscount(0);
        checkoutStore.setAmountPayable(totalPrice);
        checkoutStore.clearCoupon?.();
      }
    }

    const percentageRule = coupon.rules.find(r => r.ruleType === "Percentage");
    if (percentageRule && canUseCoupon)
      discount += totalPrice * (1 - (percentageRule.discountValue ?? 1));
  }

  if (!canUseCoupon) discount = 0;

  const amountPayable = totalPrice - discount;
  const shippingFee = carts.value.reduce(
    (sum, cat) => cat.cartItems.some((i) => i.selected) && cat.shipping === "delivery" ? sum + 60 : sum,
    0
  );

  checkoutStore.setDiscount(discount);
  checkoutStore.setAmountPayable(amountPayable);
 checkoutStore.setSelectedItems(
  selected.map(i => ({
    ...i,
      ProductNo: i.productId ?? i.product?.no ?? i.product?.id ?? null,
    TicketNo: i.ticketId ?? i.ticket?.no ?? i.ticket?.id ?? null,
    shipping: i.shipping || 'pickup'
    // ✅ 再次保險補上 productId / ticketId，確保非 null

  }))
);
  checkoutStore.setShippingFee(shippingFee);
  checkoutStore.setCouponName(selectedCoupon.value?.promotionName ?? null);

  const result = await Swal.fire({
    icon: "success",
    title: "即將結帳",
    html: `
      你選擇了 <b>${totalQuantity}</b> 件商品<br>
      總金額：<b>${totalPrice.toLocaleString()}</b> 元<br>
      折扣：<b>${discount.toLocaleString()}</b> 元<br>
      運費：<b>${shippingFee.toLocaleString()}</b> 元<br>
      應付：<b>${(totalPrice - discount + shippingFee).toLocaleString()}</b> 元

    `,
    confirmButtonText: "確認前往結帳",
    allowOutsideClick: false,
    focusConfirm: true
  });

  if (result.isConfirmed) {
    // ✅ 確保在 Vue Router 已注入的情況下可執行
    router.push('/shop/checkout');
  }
}

// 日期格式化
function formatDate(DateStr) {
  // 保持不變
  if (!DateStr) return '';
  const d = new Date(DateStr);
  const days = ['日','一','二','三','四','五','六'];
  return `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')} (${days[d.getDay()]})`;
}

</script>





<style scoped>

#card-bg {
  min-height: 100vh;
  background: linear-gradient(180deg, #faf8ff 0%, #f1ecff 100%);
  background-attachment: fixed;
  color: #333;
  /* 統一字體 font-family: 'Noto Sans TC', 'Microsoft JhengHei', sans-serif; */
  padding-bottom: 40px;
}

/* === 頁首 === */
.cart-header {
  position: sticky;
  top: 0;
  z-index: 10;      /* 避免被其他元素蓋住 */
  /* margin-top: 2%; 李潔註解margin */
  background: linear-gradient(135deg, black , #51208e );
  color: white;
  padding: 15px 10px;
  text-align: center;
  border-bottom: 5px solid #cfc2ff;
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.15);
  margin-bottom: 20px;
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

/* === 主體區塊 === */
.main-layout {
  display: flex;
  /* justify-content: center; */
  align-items: flex-start;
  gap: 40px;
  /* width: 90%; */
  margin-left: 15%;
  margin-top: -30px;  /* ⭐往上拉多少自己改 */
}

/* === 左邊商品區 === */
.left-section {
  width: 950px;
  /* flex: 1.8; */
}

.product-list {
  margin-bottom: 40px;
 /* width: 80%; */
  background-color: #ffffff;
  border-radius: 10px;
  border: 2px solid #d9c3f5;
  padding: 20px;
  box-shadow: 0 6px 16px rgba(74, 44, 122, 0.15);
  color: #333;
}

.product-list h2 {
  color: #4a2c7a;
  font-weight: bold;
  text-align: center;
  margin-bottom: 20px;
}

.column-header th {

  position: relative;       /* 保證 th 內的 label 在正確層級 */
  z-index: 5;               /* 讓全選浮在最上層 */
  background-color: #7f26ae !important;
  color: white !important;
  text-align: center;
  padding: 10px;
}

.table td, .table th {
  position: relative;       /* 保證 th 內的 label 在正確層級 */
  z-index: 5;               /* 讓全選浮在最上層 */
  text-align: center;
  vertical-align: middle;
}

.table img {
  border-radius: 6px;
  box-shadow: 0 0 6px rgba(0,0,0,0.1);
}

/* === 數量控制 === */
.qty-control {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.qty-control button {
  width: 28px;
  height: 26px;
  background-color: #7f26ae;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  cursor: pointer;
  line-height: 1;
  transition: 0.2s;
}

.qty-control button:hover {
  background-color: #5e1b8e;
}

/* === 操作按鈕與小計區 === */
.add-to-cart {
  color: white !important;
  background-color: #7f26ae !important;
  border: none;
  border-radius: 6px;
  font-size: 13px !important;
  width: 110px !important;
  height: 36px !important;
  margin-bottom: 8px;
  transition: all 0.25s ease;
  z-index: 5;

}

.add-to-cart:hover {
  background: linear-gradient(135deg, #8265d1 0%, #b48aff 100%);
  transform: scale(1.05);
  z-index: 5;
}

.precount p {
  margin: 2px 0;
}

/* === 右側摘要卡片 === */
/* .right-summary {
  flex: 1.2;
  position: sticky;
  top: 100px;
  right: 10px;
} */

.right-summary {
  width: 580px;
  position: fixed;
  top: 220px;
  right: 50px;
}



.summary-card {
  background: #f8f7ff;
  color: #4a2c7a;
  padding: 25px;
  border-radius: 10px;
  border: 2px solid #c9b7ef;
  box-shadow: 0 4px 12px rgba(74, 44, 122, 0.25);
  width: 100%;
  margin-bottom: 25px;

}

.summary-card h3 {
  text-align: center;
  font-weight: bold;
  color: #4a2c7a;
  margin-bottom: 20px;
}

.summary-card p {
  font-size: 15px;
  margin: 6px 0;
}

.summary-card hr {
  margin: 12px 0;
  border-color: #c3aef3;
  opacity: 0.5;
}

/* === 結帳按鈕 === */
.checkout-btn {
  background-color: #7f26ae;
  color: white;
  width: 100%;
  padding: 12px;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  transition: 0.3s;
  z-index: 8;
}

.checkout-btn:hover {
  background-color: #5a1983;
  transform: translateY(-2px);
}


/* === 表單樣式 === */
.form-label {
  color: #4a2c7a;
  font-weight: bold;
}

.form-control {
  border: 1px solid #c6aaf0;
  border-radius: 6px;
}

.form-control:focus {
  border-color: #7f26ae;
  box-shadow: 0 0 5px rgba(127, 38, 174, 0.3);
}

/* === 小螢幕調整 === */
@media (max-width: 992px) {
  .main-layout {
    flex-direction: column;
    width: 95%;
    gap: 20px;
  }

  .progress-container {
    width: 80%;
  }

  .summary-card {
    margin: 0 auto;
  }

  .product-list {
    margin-left: auto;
    margin-right: auto;
  }
}
.coupon-card:hover {
  background-color: #6f43b9;
  transform: scale(1.02)!important;
  transition: all 0.2s ease;
}
</style>
