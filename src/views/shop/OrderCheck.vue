<template>
  <div id="app">
    <!-- Header -->
    <header class="cart-header">
      <h1>線上購物管理 Galactic Shopping Cart</h1>
      <p style="font-size: 16px; text-align: center;">Welcome to Galactic Shopping Cart — where shopping goes beyond the stars.</p>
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

<div class="left-section">
          <!-- 訂單摘要 -->
          <section class="summary-card mb-4">

            <p><strong>訂單編號：</strong>{{ orderData.no }}</p>
            <p><strong>訂單日期：</strong>{{ formatDate(orderData.date) }}</p>
            <p><strong>付款狀態：</strong>{{ orderData.paymentStatus }}</p>
            <p><strong>處理狀態：</strong>{{ orderData.status }}</p>

            <hr />
            <p><strong>原價：</strong>{{ orderData.total?.toLocaleString() }} 元</p>
            <p><strong>運費：</strong> 60  元</p>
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
</div>


<div class="right-section">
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

<section class="chart-card mt-4" v-if="orderData.items.length > 0">
  <h3>消費比例分析</h3>
  <div ref="pieChartRef" class="chart"></div>
</section>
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
const orderData = ref({ items: [], delivery: [] });
const loading = ref(true);
const pieChartRef = ref(null);
let chartInstance = null;

// ✅ 掛到全域供 Console 偵錯
window.echarts = echarts;
window.orderData = orderData;
window.pieChartRef = pieChartRef;
window.renderChart = renderChart;
window.chartInstance = chartInstance;

// ()==== 登入狀態 =====
const currentUser = ref(null);
const isLoggedIn = ref(false);

// ✅ 日期格式化
function formatDate(dateStr) {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  return d.toLocaleString("zh-TW");
}

// ✅ 初始化環形圖
function renderChart() {
  console.log("🎯 renderChart() 執行中...");
  console.log("📊 DOM:", pieChartRef.value);
  console.log("📦 items:", orderData.value.items);

  if (!pieChartRef.value) {
    console.warn("⚠️ pieChartRef.value 為 null，DOM 尚未渲染完成");
    return;
  }

  if (chartInstance) chartInstance.dispose();
  chartInstance = echarts.init(pieChartRef.value);
  window.chartInstance = chartInstance;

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
    title: {
      text: "票券 vs 商品 消費比例",
      left: "center",
      top: 10,
      textStyle: { fontSize: 18, color: "#4A2C7A" },
    },
    tooltip: { trigger: "item", formatter: "{b}：{c} 元 ({d}%)" },
    legend: { bottom: 10, textStyle: { color: "#333" } },
    series: [
      {
        name: "消費比例",
        type: "pie",
        radius: ["45%", "70%"],
        avoidLabelOverlap: false,
        label: { show: true, formatter: "{b}\n{d}%", fontSize: 14 },
        data: [
          { value: ticketTotal, name: "票券" },
          { value: productTotal, name: "商品" },
        ],
        color: ["#8A2BE2", "#20B2AA"],
        itemStyle: { borderRadius: 10, borderColor: "#fff", borderWidth: 2 },
      },
    ],
  };

  chartInstance.setOption(option);
  window.addEventListener("resize", () => chartInstance.resize());
  console.log("✅ 環形圖初始化完成");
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

    // ✅ 等資料更新完再監聽 DOM
    await nextTick();
    watch(
      pieChartRef,
      (val) => {
        if (val) {
          console.log("✅ pieChartRef DOM 已生成，準備繪圖");
          setTimeout(renderChart, 200); // 再延遲 0.2 秒保險
        }
      },
      { immediate: true }
    );
  } catch (err) {
    console.error("❌ 查詢訂單失敗:", err);
    await Swal.fire("查詢失敗", "無法取得訂單資料，請稍後再試", "error");
  } finally {
    localStorage.removeItem("latestOrderNo");
    loading.value = false;
  }
});
</script>




<style scoped>
@import url("https://fonts.googleapis.com/css2?family=Poppins:wght@400;600&display=swap");


#app {
  min-height: 100vh;
  background-color: white;
  background-size: cover;
  background-position: center;
  background-attachment: fixed;
  color: #fff;
}
body {
  font-family: "Poppins", sans-serif;
  background-color: aliceblue !important;
}

.cart-header {
  position: sticky;
  top: 0;
  z-index: 10;      /* 避免被其他元素蓋住 */
  margin-top: 2%;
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
.main-layout {
  display: flex;
  justify-content: center;
  padding: 60px 20px;
}

/* 外層容器：改為左右兩欄 */
.order-check {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  width: 90%;
  background-color: #e5e4e5;
  border-radius: 12px;
  padding: 40px 30px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
  color: #333;
}

.left-right {
  display: flex;
  justify-content: space-between;
  align-items: stretch; /* 讓左右兩邊自動等高 */
  gap: 20px;
  width: 100%;
}

/* 左右欄各自占比（左大右小） */
.left-section {
  flex: 2.2;
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 800px;
}

.right-section {
  flex: 1.8;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 每張卡片都拉伸填滿剩餘空間時保持一致外觀 */
.summary-card,
.delivery-card,
.item-card,
.chart-card {
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  flex: 1;                /* 讓同一欄內的卡片平均分佈高度 */
  display: flex;
  flex-direction: column; /* 讓內容垂直排列 */
  justify-content: flex-start;
}

.chart-card {
  background: rgb(247, 245, 245);
  text-align: center;
}

/* 分隔線：增加視覺平衡 */
.left-right::before {
  content: "";
  width: 2px;
  background-color: #d6c8f0;
  align-self: stretch;
  border-radius: 2px;
}

/* 補強表格、文字排版 */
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

/* 左右兩邊卡片文字排版一致 */
.item-card h3,
.chart-card h3,
.summary-card h3,
.delivery-card h3 {
  text-align: center;
  margin-bottom: 15px;
  font-weight: bold;
  color: #4a2c7a;
}

/* 🔹響應式調整：小螢幕改直排 */
@media (max-width: 992px) {
  .left-right {
    flex-direction: column;
  }
  .left-right::before {
    display: none;
  }
}
.chart {
  width: 100%;
  height: 300px;
}
</style>
