<template>
  <div id="app">
    <header class="cart-header">
      <h1>線上購物管理 Galactic Shopping Cart</h1>
      <p style="font-size: 16px; text-align: center;">Welcome to Galactic Shopping Cart — where shopping goes beyond the stars.</p>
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
        <div class="profile-card mx-auto position-relative">

          <!-- 按鈕放在右上角 -->
          <div class="position-absolute" style="right: 10px; top: 10px;">
            <button
              type="button"
              class="fw-bold fs-6 d-flex justify-content-center align-items-center input-btn"
              style="width:40px; height:40px; border-radius:50%; border: 1px solid #D0CBCB;"
              @click="inputText">
              <i class="fa-solid fa-wand-sparkles"></i>
            </button>
          </div>

          <div class="text-center mb-4">
            <i class="fi fi-rr-home-location" style="font-size:48px;color:#733DB1;"></i>
            <h2 class="mt-3">寄送資訊</h2>
            <p class="text-muted">請填寫收件人、電話與寄送地址</p>
          </div>

          <form @submit.prevent="submitShipping">
            <!-- 收件人 -->
            <div class="mb-3">
              <label class="form-label"><i class="fi fi-rr-user me-2"></i>收件人 *</label>
              <input type="text" class="form-control" v-model="recipientName" placeholder="李小龍" required />
            </div>

            <!-- 手機 -->
            <div class="mb-3">
              <label class="form-label"><i class="fi fi-rr-phone-call me-2"></i>收件電話 *</label>
              <input
                type="tel"
                class="form-control"
                v-model="recipientTel"
                maxlength="10"
                pattern="[0-9]{10}"
                placeholder="0912345678"
                required
              />
            </div>

            <!-- 地址 -->
            <div class="mb-3">
              <label class="form-label"><i class="fi fi-rr-marker me-2"></i>收件地址 *</label>
              <div class="row g-2">
                <div class="col-md-4">
                  <select class="form-select" v-model="city" required>
                    <option disabled value="">縣市</option>
                    <option v-for="c in cities" :key="c">{{ c }}</option>
                  </select>
                </div>

                <div class="col-md-4">
                  <select class="form-select" v-model="district" :disabled="!city" required>
                    <option disabled value="">鄉鎮市區</option>
                    <option v-for="item in districts" :key="item.district">{{ item.district }}</option>
                  </select>
                </div>

                <div class="col-md-4">
                  <input type="text" class="form-control" v-model="postalCode" placeholder="郵遞區號" readonly />
                </div>
              </div>

              <div class="mt-2">
                <input type="text" class="form-control" v-model="street" placeholder="街道、巷弄、門牌…" required />
              </div>
            </div>

            <!-- 備註 -->
            <div class="mb-4">
              <label class="form-label"><i class="fi fi-rr-comment-alt me-2"></i>備註</label>
              <textarea class="form-control" v-model="orderNote" rows="2"></textarea>
            </div>

            <!-- 按鈕 -->
            <button
              type="submit"
              class="checkout-btn w-100 mb-2"
              :disabled="loading"
              @click="goToPay"
            >
              {{ loading ? '處理中...' : '下一步' }}
            </button>
          </form>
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
         <CredictPaybox
  v-if="showPaybox"
  :totalAmount="totalAmount"
  :groupedItems="groupedItems"
/>

        </div>
      </div>

<!-- 右欄：Ready to pay -->
<!-- 右欄：Ready to pay -->
<div class="right-section">
  <div class="product-list">
  <div class="text-center mb-4">
    <i class="fa-solid fa-bag-shopping" style="font-size:48px;color:#733DB1;"></i>
    <h2 style="text-decoration:underline;"><strong>購買明細</strong></h2>
  </div>


    <!-- ✅ 用 template 包住 v-if / v-else -->
    <transition name="fade" mode="out-in">
      <template v-if="isEmpty">
        <div class="empty-state text-center py-5">
          <i class="fa-solid fa-circle-info floating-icon"></i>
          <p class="mt-3 mb-0 fs-5 text-muted" style="color:black;">尚未有結帳明細</p>
        </div>
      </template>

      <template v-else>
        <div>
          <div v-for="category in groupedItems" :key="category.category">
            <h3>商品</h3>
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
                <tr v-for="item in category.items.filter(i => i.product)" :key="item.cartItemId">
                  <td><img :src="item.product?.image" width="80" /></td>
                  <td>{{ item.product?.name }}</td>
                  <td>{{ item.quantity }}</td>
                  <td>{{ item.product?.price }}</td>
                  <td>{{ (item.quantity * item.product?.price).toLocaleString() }}</td>
                </tr>
              </tbody>
            </table>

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
                  <td><img :src="item.ticket?.image" width="80" /></td>
                  <td>{{ item.ticket?.name }}</td>
                  <td>{{ item.quantity }}</td>
                  <td>{{ item.ticket?.price }}</td>
                  <td>{{ (item.quantity * item.ticket?.price).toLocaleString() }}</td>
                </tr>
              </tbody>
             </table>
<div style="text-align: center;">
  <RouterLink
    to="/shop/cart"
    class="btn btn-primary"
    style="background-color: #7f26ae; border-style: none; width: 600px; margin-top: 10px;">
    回到購物車
  </RouterLink>
</div>

          </div>
        </div>
      </template>
    </transition>
  </div>
</div>







    </main>
  </div>
</template>

<script setup>
import { ref, watch, computed, onMounted, nextTick } from "vue";
import axios from "axios";
import Swal from "sweetalert2";
import { useCheckoutStore } from "@/store";
import { useRouter } from "vue-router";
import CredictPaybox from "@/components/CredictPaybox.vue";

const checkoutStore = useCheckoutStore();
const router = useRouter();

const steps = ["選擇商品", "準備結帳", "購買完成"];
const currentStep = 1;


const isEmpty = computed(() =>
  groupedItems.value.length === 0 ||
  groupedItems.value.every(c =>
    !c.items || c.items.length === 0 ||
    (c.items.filter(i => i.product).length === 0 &&
     c.items.filter(i => i.ticket).length === 0)
  )
);

// ()==== 登入狀態 =====
const currentUser = ref(null);
const isLoggedIn = ref(false);


const recipientName = ref("");
const recipientTel = ref("");
const orderNote = ref("");
const loading = ref(false);
const showPaybox = ref(false);

/* 快速輸入 */
async function inputText(){
  recipientName.value = currentUser.value.Name;
  recipientTel.value = currentUser.value.Phone;

  const parts = currentUser.value.Address.split('|')
  city.value = parts[0] || '';

  await nextTick();

  district.value = parts[1] || ''
  postalCode.value = parts[2] || ''
  street.value = parts[3] || ''

  orderNote.value = "明天出國，12/1回台灣，希望12月再出貨。";
}



const city = ref("");
const district = ref("");
const postalCode = ref("");
const street = ref("");

const cities = ref([
  "台北市","新北市","桃園市","台中市","台南市","高雄市","基隆市","新竹市","嘉義市",
  "新竹縣","苗栗縣","彰化縣","南投縣","雲林縣","嘉義縣","屏東縣","宜蘭縣","花蓮縣",
  "台東縣","澎湖縣","金門縣","連江縣"
]);

const areaData = {
  桃園市: [
    { district: "桃園區", zip: "330" },
    { district: "中壢區", zip: "320" },
    { district: "平鎮區", zip: "324" },
    { district: "八德區", zip: "334" },
    { district: "楊梅區", zip: "326" }
  ],
  台北市: [
    { district: "中正區", zip: "100" },
    { district: "大安區", zip: "106" },
    { district: "松山區", zip: "105" }
  ]
};

const districts = ref([]);

watch(city, newCity => {
  district.value = "";
  postalCode.value = "";
  districts.value = areaData[newCity] || [];
});

watch(district, newDistrict => {
  const d = districts.value.find(x => x.district === newDistrict);
  postalCode.value = d ? d.zip : "";
});

const recipientAddress = computed(() => {
  if (!city.value || !district.value || !postalCode.value || !street.value) return "";
  return `${postalCode.value} ${city.value}${district.value}${street.value}`;
});

const submitShipping = () => {
  loading.value = true;
  console.log({
    name: recipientName.value,
    tel: recipientTel.value,
    address: recipientAddress.value,
    note: orderNote.value
  });
  setTimeout(() => {
    loading.value = false;
    Swal.fire("成功", "寄送資訊已更新！", "success");
  }, 1000);
};

const groupedItems = computed(() => {
  const map = {};
  checkoutStore.selectedItems.forEach(item => {
    const catName = item.product?.category || item.ticket?.category || "其他";
    if (!map[catName]) map[catName] = { category: catName, items: [], shipping: item.shipping || "pickup" };
    map[catName].items.push(item);
  });
  return Object.values(map);
});

const categoryTotalQty = category => category.items.reduce((sum, i) => sum + (i.quantity || 0), 0);
const categoryTotalPrice = category =>
  category.items.reduce((sum, i) => sum + i.quantity * (i.product?.price || i.ticket?.price || 0), 0);
const categoryFinalTotal = category => categoryTotalPrice(category) + (category.shipping === "delivery" ? 60 : 0);

const totalAmount = computed(() =>
  Math.max(0, groupedItems.value.reduce((sum, c) => sum + categoryFinalTotal(c), 0) - checkoutStore.discount)
);

async function goToPay() {
  console.log("🧩 選中項目（raw）:", JSON.parse(JSON.stringify(checkoutStore.selectedItems)));

    // ()取得token
  const token = localStorage.getItem('token'); // 取得 Token
    if (!token) return alert('Token 遺失，請重新登入！');

  const headers = { "Content-Type": "application/json" };
    if (token) headers['Authorization'] = `Bearer ${token}`;

  checkoutStore.setRecipientInfo({
    userNo: currentUser.value.No, // ()取得成功後存入userNo
    name: recipientName.value,
    tel: recipientTel.value,
    address: recipientAddress.value,
    note: orderNote.value
  });

  const orderItemsForStore = checkoutStore.selectedItems.map(item => {
    const ProductNo = item.productId ?? item.ProductNo ?? item.product?.no ?? null;
    const TicketNo = item.ticketId ?? item.TicketNo ?? item.ticket?.no ?? null;
    const TicketDate = item.ticket?.ticketDate ?? null;
    return {
      ProductNo,
      TicketNo,
      TicketDate,
      Name: item.product?.name || item.ticket?.name || "",
      Category: item.product?.category || item.ticket?.category || "",
      UnitPrice: parseFloat((item.product?.price ?? item.ticket?.price ?? 0).toFixed(2)),
      Quantity: item.quantity || 0,
      Type: item.product ? "Product" : "Ticket"
    };
  });

  const cleaned = orderItemsForStore.filter(i => i.ProductNo !== null || i.TicketNo !== null);

  console.log("📦 準備送出的 OrderItems:", cleaned.map(i => `${i.Name} (ProductNo=${i.ProductNo}, TicketNo=${i.TicketNo})`));

  if (cleaned.length === 0) {
    await Swal.fire({ icon: "warning", title: "沒有可結帳的項目", text: "商品或票券編號皆為空。" });
    return;
  }
 showPaybox.value = true;
  const totalPrice = cleaned.reduce((sum, i) => sum + i.UnitPrice * i.Quantity, 0);
  const totalQuantity = cleaned.reduce((sum, i) => sum + i.Quantity, 0);
  const discount = checkoutStore.discount ?? 0;
  const shippingFee = checkoutStore.shippingFee ?? 0;
  const totalAmount = totalPrice - discount + shippingFee;

  checkoutStore.setOrderItems(cleaned);
  checkoutStore.setTotalAmount(totalAmount);

  const payload = {
    UserNo : currentUser.value.No,
    CouponCode: checkoutStore.couponName || "",
    DiscountAmount: parseFloat(discount.toFixed(2)),
    DeliveryFee: parseFloat(shippingFee.toFixed(2)),
    Items: cleaned.map(i => ({
      ProductNo: i.ProductNo,
      TicketNo: i.TicketNo,
      TicketDate: i.TicketDate,
      Name: i.Name,
      UnitPrice: i.UnitPrice,
      Quantity: i.Quantity,
      Type: i.Type
    })),
    Delivery: {
      UserNo: checkoutStore.recipientInfo.userNo,
      RecipientName: checkoutStore.recipientInfo.name || "",
      RecipientAddress: checkoutStore.recipientInfo.address || "",
      RecipientPhone: checkoutStore.recipientInfo.tel || "",
      Notes: checkoutStore.recipientInfo.note || ""
    }
  };

  console.log("📤 送出後端 Payload：", JSON.stringify(payload, null, 2));

  try {
    const res = await axios.post("https://localhost:7231/api/Order/Create", payload);
    console.log("✅ 後端回傳:", res.data);


// 假設後端回傳 { orderNo: 'ABC123', ... }
  const orderNo = res.data.orderNo;
  localStorage.setItem("latestOrderNo", orderNo);// ← 這行必須加
    await Swal.fire({
      icon: "success",
      title: "訂單建立成功",
      html: `共 ${totalQuantity} 件商品，總金額 ${totalAmount.toLocaleString()} 元`
    });

      // ✅ 改成帶 orderNo 跳轉

  } catch (err) {
    console.error("❌ 建立訂單失敗:", err);
    await Swal.fire({
      icon: "error",
      title: "訂單建立失敗",
      text: err.response?.data || "請稍後再試"
    });
  }
}

onMounted(async () => {
  // ()滾動回頂
  window.scrollTo({ top: 0, behavior: "smooth" });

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
});
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Elsie Swash Caps&display=swap');
body { font-family: 'Poppins', sans-serif; } /* ===== 背景與主架構 ===== */
#app { min-height: 100vh; background-color: white; background-size: cover; background-position: center; background-attachment: fixed; color: #fff; }
.cart-header {
  position: sticky;
  top: 0; z-index: 10; /* 避免被其他元素蓋住 */
  /* margin-top: 2%; 李潔註解margin */
  background: linear-gradient(135deg, black , #51208e );
  color: white; padding: 20px 10px;
  text-align: center;
  border-bottom: 5px solid #cfc2ff;
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.15);
}

  .cart-header h1 { font-size: 2rem; font-weight: bold; margin-bottom: 8px; } .cart-header p { font-size: 15px; opacity: 0.9; } /* === 時間軸 === */ .progress-container { display: flex; flex-direction: column; align-items: flex-start; /* ⭐ 改成靠左 */ width: 70%; margin: 20px 0 -550px 0; margin-left: 5%; /* ⭐ 想往左多少就調這裡 */ position: relative; } .progress-container::before { content: ""; position: absolute; left: 28px; /* ⭐線的位置，越小越靠左 */ top: 80px; bottom: 20px; width: 3px; height: 450px; background-color: #7f26ae; /* ✅線顏色回來 */ z-index: 0; } .step-wrapper { display: flex; align-items: center; margin: 75px 0; position: relative; z-index: 1; /* ⭐讓星星浮在線上面，不被吃掉 */ } .progress-step { z-index: 1; width: 60px; height: 60px; background: linear-gradient(to top, #e4d4ff, #c3a6ff); color: #fff; display: flex; justify-content: center; align-items: center; font-weight: bold; transition: 0.3s ease; clip-path: polygon( 50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35% ); box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15); padding: 10px; } .progress-step.active { background: linear-gradient(to top, #6f43b9, #b06dfc); } .progress-label { margin-top: 10px; font-size: 0.95rem; color: #4a2c7a; } /* ===== 表格樣式 ===== */ h2 { text-align: center; color: #4a2c7a; margin-bottom: 15px; } .product-container { display: flex; flex-direction:column; gap: 30px; /* 控制商品與票券之間距離 */ } .product-list { margin-bottom: 0; /* 由 main gap 控制上下間距 */ margin: 0 auto; width: 700px; flex: 3.5; margin-left: 8%; background-color:#ececed; border-radius: 1px; border: #250368f9 5px; padding: 20px; box-shadow: 0 6px 20px rgba(0,0,0,0.1); color: #333; } .column-header th { background-color: #AE97C7 !important; border-radius: 2px; color: white !important; text-align: center; } .table td, .table th { text-align: center; vertical-align: middle; } .profile-card { width: 100%; background: #fff; padding: 28px 32px; border-radius: 16px; box-shadow: 0 5px 20px rgba(0,0,0,0.08); } .profile-card input , .profile-card textarea { font-weight: 600; color: #4a2c7a; position: relative; /* 保證 th 內的 label 在正確層級 */ z-index: 2; } .profile-card h2 { font-weight: bold; color: #333; } .profile-card .form-label i { color: #733DB1; } .checkout-btn { background-color: #7f26ae; color: white; width: 100%; padding: 10px; border: none; border-radius: 8px; font-size: 16px; margin-top: 15px; transition: 0.3s; } .checkout-btn:hover { background-color: #c4b5cd; } .main-layout { display: flex; justify-content: space-between; align-items: flex-start; padding: 30px; gap: 30px; } .main-layout { display: flex; /* 啟用 Flex 讓左右排版 */ align-items: stretch; gap: 1px; padding-left:20%; padding-right: 25%; } /* 左右欄比例 */ .left-section { flex: 5; /* height: 300px; ❌ 移除固定高度 */ min-height: 300px; /* ✅ 改成最小高度，避免內容溢出 */ display: flex; flex-direction: column; }
.right-section { flex: 5; /* height: 300px; ❌ 移除固定高度 */ min-height: 300px; display: flex; flex-direction: column; justify-content: space-between; /* 讓 summary 貼底 */ } /* 小計區塊置底 */
.right-section .summary { margin-top: 20px; background-color: #d8d7d7; padding: 15px; border-radius: 8px; color: #4a2c7a; }
.checkout-btn { width: 100%; margin-top: 10px; padding: 10px; background-color: #7f26ae; color: white; border: none; border-radius: 8px; cursor: pointer; transition: 0.3s; } .checkout-btn:hover { background-color:#8e63a5; scale: 1.05; } .form-control { border: 2px solid #ccc; border-radius: 5px; padding: 10px; font-size: 16px; width: 100%; box-sizing: border-box; transition: border-color 0.3s; } .column-header{ background-color: #AE97C7 !important; border-radius: 2px; color: white !important; text-align: center; } .summary{ margin-top: 15px; text-align: left; font-size: 16px; color: #4a2c7a; background-color:#d3d3d3; border-radius: 5px; padding: 12px 16px; margin-top: 15px; width: 580px; height: 100%; } .summary-card input, .summary-card textarea { margin-top: 5px; font-size: 16px; position: relative; /* 保證 th 內的 label 在正確層級 */ z-index: 2; } .mb-3{ position: relative !important; /* 保證 th 內的 label 在正確層級 */ z-index: 2 !important; } /* 文字 */ .text-wrap { display: flex; flex-direction: column; line-height: 1; text-align: left; margin-left: 2px; } .text-wrap .zh { font-size: 14px; letter-spacing: 0.4px; } .text-wrap .en { font-size: 11px; opacity: .92; font-weight: 600; margin-top: -2px; }


/* 淡入動畫 */
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.6s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}

/* 空狀態容器 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 180px;
}

/* icon 緩慢上下飄動 */
.floating-icon {
  font-size: 42px;
  color: #888;
  animation: floatUpDown 2.8s ease-in-out infinite;
}

@keyframes floatUpDown {
  0%   { transform: translateY(0); }
  50%  { transform: translateY(-10px); }
  100% { transform: translateY(0); }
}






</style>
