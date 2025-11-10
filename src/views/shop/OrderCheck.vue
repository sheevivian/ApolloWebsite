<template>
  <div id="app">
    <!-- Header -->
    <header class="cart-header">
      <h1>線上購物管理 Galactic Shopping Cart</h1>
      <p style="font-size: 16px; text-align: center;">
        Welcome to Galactic Shopping Cart — where shopping goes beyond the stars.
      </p>
    </header>

    <main class="main-layout">
      <div class="order-check">
        <div v-if="loading" class="text-center py-5">載入中...</div>
        <div v-else-if="!orderData">
          <h3 class="text-center text-danger">查無訂單資料</h3>
        </div>
        <div v-else>
          <h3 style="text-align: center;font-weight: bold;padding-bottom: 30px;">訂單確認✅</h3>

          <div class="left-right">
            <!-- 左側 -->
            <div class="left-section">
              <section class="summary-card mb-4">
                <p><strong>訂單編號：</strong>{{ orderData.no }}</p>
                <p><strong>訂單日期：</strong>{{ formatDate(orderData.date) }}</p>
                <p><strong>付款狀態：</strong>{{ orderData.paymentStatus }}</p>
                <p><strong>處理狀態：</strong>{{ orderData.status }}</p>
                <hr />
                <p><strong>原價：</strong>{{ orderData.total?.toLocaleString() }} 元</p>
                <p><strong>運費：</strong>60 元</p>
                <p><strong>折扣：</strong>-{{ orderData.discountAmount?.toLocaleString() || 0 }} 元</p>
                <p style="font-size:1.2rem; font-weight:bold; color:#5a2ca0;">
                  折扣後應付金額：{{ orderData.allTotal?.toLocaleString() }} 元
                </p>

                <button @click="showDelivery = !showDelivery" type="button" class="btn btn-primary">
                  {{ showDelivery ? "隱藏寄送資訊" : "顯示寄送資訊" }}
                </button>

                <section
                  class="delivery-card mb-4"
                  v-if="showDelivery && orderData?.delivery?.length > 0"
                >
                  <h3>寄送資訊</h3>
                  <p><strong>收件人：</strong>{{ orderData.delivery[0]?.recipientName }}</p>
                  <p><strong>電話：</strong>{{ orderData.delivery[0]?.recipientPhone }}</p>
                  <p><strong>地址：</strong>{{ orderData.delivery[0]?.recipientAddress }}</p>
                  <p><strong>備註：</strong>{{ orderData.delivery[0]?.notes || "無" }}</p>
                </section>
              </section>
            </div>

            <!-- 右側 -->
            <div class="right-section">
              <section class="item-card">
                <h3>訂單明細</h3>
                <table class="table table-bordered">
                  <thead>
                    <tr class="column-header">
                      <th>圖片</th>
                      <th>名稱</th>
                      <th style="width:80px;">類型</th>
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
                  <button @click="toggleChart" type="button" class="btn btn-primary">
                  {{ showChart ? "隱藏消費比例分析" : "顯示消費比例分析" }}
                </button>
              </section>

              <div class="chart-toggle">


                <div class="chart-wrapper" :class="{ active: showChart }">
                  <div ref="pieChartRef" class="chart"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, nextTick } from "vue";
import { useRoute } from "vue-router";
import axios from "axios";
import Swal from "sweetalert2";
import * as echarts from "echarts";

const route = useRoute();
const showDelivery = ref(false);
const showChart = ref(false);
const orderData = ref({ items: [], delivery: [] });
const loading = ref(true);
const pieChartRef = ref(null);
let chartInstance = null;

// 全域掛載方便除錯
window.echarts = echarts;
window.orderData = orderData;
window.pieChartRef = pieChartRef;
window.chartInstance = chartInstance;

// 登入狀態
const currentUser = ref(null);
const isLoggedIn = ref(false);

function formatDate(dateStr) {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  return d.toLocaleString("zh-TW");
}

// 切換圖表顯示
function toggleChart() {
  showChart.value = !showChart.value;
  if (showChart.value) nextTick(renderChart);
}

// 初始化圖表
function renderChart() {
  if (!pieChartRef.value) return;
  if (chartInstance) chartInstance.dispose();
  chartInstance = echarts.init(pieChartRef.value);

  let ticketTotal = 0;
  let productTotal = 0;
  orderData.value.items.forEach((item) => {
    const subtotal = item.unitPrice * item.quantity;
    if (item.type?.includes("票") || item.type?.toLowerCase()?.includes("ticket")) {
      ticketTotal += subtotal;
    } else {
      productTotal += subtotal;
    }
  });

  const option = {
    tooltip: { trigger: "item", formatter: "{b}：{c} 元 ({d}%)" },
    legend: { bottom: 10, textStyle: { color: "#333" } },
    series: [
      {
        text: "消費比例",
        name: "消費比例",
        type: "pie",
        radius: ["45%", "70%"],
        label: { show: true, formatter: "{b}\n{d}%", fontSize: 14 },
        data: [
          { value: ticketTotal, name: "票券" },
          { value: productTotal, name: "商品" },
        ],
        color: ["#733DB1", "#ae97c7"],
        itemStyle: { borderRadius: 10, borderColor: "#fff", borderWidth: 2 },
      },
    ],
  };

  chartInstance.setOption(option);
  window.addEventListener("resize", () => chartInstance.resize());
}

onMounted(async () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
  const token = localStorage.getItem("token");
  const userData = localStorage.getItem("user");
  if (token && userData) {
    currentUser.value = JSON.parse(userData);
    isLoggedIn.value = true;
  }

  const orderNo = route.query.orderNo || localStorage.getItem("latestOrderNo");
  if (!orderNo) {
    await Swal.fire("錯誤", "結帳失敗，請重新嘗試", "error");
    console.log("缺少 orderNo 參數");
    loading.value = false;
    return;
  }

  try {
    const res = await axios.get(`https://localhost:7231/api/Order/${orderNo}`);
    orderData.value = {
      no: res.data.no,
      userNo: currentUser.value?.No,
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
    await nextTick();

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
    console.error(err);
    await Swal.fire("查詢失敗", "無法取得訂單資料，請稍後再試", "error");
  } finally {
    localStorage.removeItem("latestOrderNo");
    loading.value = false;
  }
});
</script>

<style scoped>
@import url("https://fonts.googleapis.com/css2?family=Poppins:wght@400;600&display=swap");

body {
  font-family: "Poppins", sans-serif;
  background-color: aliceblue !important;
}
#app {
  min-height: 100vh;
  background-color: white;
}
.cart-header {
  position: sticky;
  top: 0;
  z-index: 10;
  /* margin-top: 2%; 李潔註解margin */
  background: linear-gradient(135deg, black, #51208e);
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
.main-layout {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 60px 20px;
}
.order-check {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
  background-color: #e5e4e5;
  border-radius: 12px;
  padding: 40px 50px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
  color: #333;
}
.left-right {
  display: flex;
  justify-content: space-between;
  align-items: stretch;
  gap: 30px;
  width: 100%;
}
.btn.btn-primary {
  background-color: #733db1;
}
.left-section {
  flex: 3.2;
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 800px;
}
.right-section {
  flex: 2.8;
  display: flex;
  flex-direction: column;
  gap: 20px;
 width: 450px;
}
.summary-card,
.delivery-card,
.item-card {
  background: rgb(247, 245, 245);
  padding: 20px;
  border-radius: 12px;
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
.item-card table {
  width: 100%;
  border-collapse: collapse;
}
.item-card h3,
.summary-card h3,
.delivery-card h3 {
  text-align: center;
  margin-bottom: 15px;
  font-weight: bold;
  color: #4a2c7a;
}
.chart-toggle {
  margin-top: 20px;
  text-align: center;
  width: 100%;
}
.chart-wrapper {
  position: relative;
  width: 100%;
  height: 0;
  overflow: hidden;
  transition: none;

  background-color: #f9f9fb;    /* 淡灰背景 */
  border: 2px solid #d6c8f0;    /* 紫灰色邊框 */
  border-radius: 12px;          /* 圓角統一風格 */
}
.chart-wrapper.active {
  height: 300px;
  margin-top: 15px;
  overflow: visible;
}
.chart {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  bottom: 0;
  width: 100%;
  height: 100%;
}
@media (max-width: 992px) {
  .left-right {
    flex-direction: column;
  }
  .left-right::before {
    display: none;
  }
}
</style>
