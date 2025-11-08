<template>
  <div id="app">
    <!-- Header -->
    <header class="cart-header">
      <h1>線上購物管理 Galactic Shopping Cart</h1>
    </header>

    <main class="main-layout">
      <div class="order-check">
        <div v-if="loading" class="text-center py-5">載入中...</div>
        <div v-else-if="!orderData">
          <h3 class="text-center text-danger">查無訂單資料</h3>
        </div>
        <div v-else>
          <!-- 訂單摘要 -->
          <section class="summary-card mb-4">
            <h2>訂單確認</h2>
            <p><strong>訂單編號：</strong>{{ orderData.no }}</p>
            <p><strong>訂單日期：</strong>{{ formatDate(orderData.date) }}</p>
            <p><strong>付款狀態：</strong>{{ orderData.paymentStatus }}</p>
            <p><strong>處理狀態：</strong>{{ orderData.status }}</p>

            <hr />
            <p><strong>原價：</strong>{{ orderData.total?.toLocaleString() }} 元</p>
            <p><strong>運費：</strong>{{ orderData.deliveryFee?.toLocaleString() || 0 }} 元</p>
            <p><strong>折扣：</strong>-{{ orderData.discountAmount?.toLocaleString() || 0 }} 元</p>
            <p style="font-size:1.2rem; font-weight:bold; color:#5a2ca0;">
              折扣後應付金額：{{ orderData.allTotal?.toLocaleString() }} 元
            </p>
          </section>

          <!-- 寄送資訊 -->
          <section
            class="delivery-card mb-4"
            v-if="orderData?.delivery && orderData.delivery.length > 0"
          >
            <h3>寄送資訊</h3>
            <p><strong>收件人：</strong>{{ orderData.delivery[0]?.recipientName }}</p>
            <p><strong>電話：</strong>{{ orderData.delivery[0]?.recipientPhone }}</p>
            <p><strong>地址：</strong>{{ orderData.delivery[0]?.recipientAddress }}</p>
            <p><strong>備註：</strong>{{ orderData.delivery[0]?.notes || "無" }}</p>
          </section>

          <!-- 訂單明細 -->
          <section class="item-card">
            <h3>訂單明細</h3>
            <table class="table table-bordered">
              <thead>
                <tr class="column-header">
                  <th>圖片</th>
                  <th>名稱</th>
                  <th>類型</th>
                  <th>單價</th>
                  <th>數量</th>
                  <th>小計</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(item, index) in orderData.items" :key="index">
                  <td>
                    <img
                      v-if="item.imageUrl"
                      :src="item.imageUrl"
                      width="90"
                      height="90"
                      style="border-radius:8px; object-fit:cover;"
                      alt="商品圖片"
                    />
                    <span v-else>（無圖片）</span>
                  </td>
                  <td>{{ item.name }}</td>
                  <td>{{ item.type }}</td>
                  <td>{{ item.unitPrice.toLocaleString() }}</td>
                  <td>{{ item.quantity }}</td>
                  <td>{{ (item.unitPrice * item.quantity).toLocaleString() }}</td>
                </tr>
              </tbody>
            </table>
          </section>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import axios from "axios";
import Swal from "sweetalert2";

const route = useRoute();
const orderData = ref({ items: [], delivery: [] });
const loading = ref(true);

// ()==== 登入狀態 =====
const currentUser = ref(null);
const isLoggedIn = ref(false);

// ✅ 日期格式化
function formatDate(dateStr) {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  return d.toLocaleString("zh-TW");
}

// ✅ 撈訂單資料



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


  // ✅ 先從 query 抓，沒有就用 localStorage 備援
  let orderNo = route.query.orderNo || localStorage.getItem("latestOrderNo");

  if (!orderNo) {
    await Swal.fire("錯誤", "缺少 orderNo 參數", "error");
    loading.value = false;
    return;
  }

  try {
    const res = await axios.get(`https://localhost:7231/api/Order/${orderNo}`);
    console.log("✅ 訂單資料：", res.data);

    // ()取得token
    const token = localStorage.getItem('token'); // 取得 Token
      if (!token) return alert('Token 遺失，請重新登入！');

    const headers = { "Content-Type": "application/json" };
      if (token) headers['Authorization'] = `Bearer ${token}`;

    orderData.value = {
      no: res.data.no,
      userNo: currentUser.value.No, // ()取得成功後存入userNo
      date: res.data.date,
      total: res.data.total,
      allTotal: res.data.allTotal,
      status: res.data.status,
      paymentStatus: res.data.paymentStatus,
      discountAmount: res.data.discountAmount || 0,
      deliveryFee: res.data.deliveryFee || 0,
      items: res.data.items || [],
      delivery: res.data.delivery || [],
    };

     if (currentUser.value?.No) {
      const levelRes = await axios.get(
        `https://localhost:7231/api/MemberLevel/user-level/${currentUser.value.No}`
      );
      console.log("✅ 最新會員等級資料：", levelRes.data);

      // 你可以視情況做處理，例如：
      // - 顯示一個提示
      // - 更新 localStorage
      // - 或傳給會員中心頁面使用

      // 例：更新 localStorage 內的 user
      const updatedUser = {
        ...currentUser.value,
        MemberLevel: levelRes.data.data.memberLevel,
        TotalSpending: levelRes.data.data.totalSpending,
        ActivityCount: levelRes.data.data.activityCount,
      };
      localStorage.setItem("user", JSON.stringify(updatedUser));

      // 也可以顯示提示通知
      Swal.fire({
        title: "🌟 會員等級已更新！",
        text: `目前等級：${updatedUser.MemberLevel}\n累積消費：${updatedUser.TotalSpending} 元`,
        icon: "success",
        timer: 2500,
      });
    }


  } catch (err) {
    console.error("❌ 查詢訂單失敗:", err);
    await Swal.fire("查詢失敗", "無法取得訂單資料，請稍後再試", "error");
  } finally {
    // ✅ 清除暫存的 orderNo
    localStorage.removeItem("latestOrderNo");
    loading.value = false;
  }
});
</script>


<style scoped>
@import url("https://fonts.googleapis.com/css2?family=Poppins:wght@400;600&display=swap");

body {
  font-family: "Poppins", sans-serif;
}

.cart-header {
  position: sticky;
  top: 0;
  z-index: 10;
  margin-top: 2%;
  background: linear-gradient(135deg, black, #51208e);
  color: white;
  padding: 60px 10px;
  text-align: center;
  border-bottom: 5px solid #cfc2ff;
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.15);
}

.main-layout {
  display: flex;
  justify-content: center;
  padding: 80px 20px;
}

.order-check {
  width: 70%;
  background-color: #f8f7fa;
  border-radius: 12px;
  padding: 30px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
  color: #333;
}

.summary-card,
.delivery-card,
.item-card {
  background: white;
  padding: 20px;
  border-radius: 12px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.column-header th {
  background-color: #ae97c7;
  color: white;
  text-align: center;
}
.table td,
.table th {
  text-align: center;
  vertical-align: middle;
}
</style>
