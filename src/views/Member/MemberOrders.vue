
<template>
    <!-- http://localhost:5173/member/orders -->

  <div class="member-layout">
    <MemberSidebar />

    <div class="member-content flex-grow-1 p-4">
      <div class="container-fluid">
        <div class="welcome-card p-4 mb-4 rounded shadow-sm">
          <h4>
            <i class="fi fi-sr-planet-ringed"></i>
            訂單記錄
          </h4>
          <p class="text-light mb-0">
            此處保存所有商品、票券的訂購紀錄
          </p>
        </div>


<!-- 訂單清單區 -->
<div v-if="loading" class="text-center py-4 text-secondary">載入中...</div>
<div v-else-if="error" class="alert alert-danger text-center">{{ error }}</div>

<div v-else>
  <div v-if="myOrders.length === 0" class="text-center text-muted py-4">
    尚無訂單紀錄
  </div>
<div
  v-for="(order, index) in myOrders"
  :key="order.no"
  class="order-card p-3 mb-4 bg-white shadow-sm rounded"
>
  <div class="d-flex justify-content-between align-items-center">
    <h5 class="mb-0" >訂單編號：{{ order.no }}</h5>
    <span class="badge bg-primary">{{ order.status }}</span>
  </div>

  <p class="mb-1 text-muted">建立時間：{{ formatDateYMDHMS(order.date) }}</p>
  <p class="mb-1 text-muted">
    金額：NT${{ order.allTotal }}元 <br />
    <small class="text-success">{{ order.paymentStatus }}</small>
  </p>

  <!-- 折疊按鈕 -->
  <button
    class="btn btn-outline-secondary btn-sm mt-2 d-flex align-items-center gap-1"
    type="button"
    style="background-color:#7f26ae;border-style: none; color: white;"
    data-bs-toggle="collapse"
    :data-bs-target="'#orderDetails' + index"
    aria-expanded="false"
    :aria-controls="'orderDetails' + index"
  >
    <i class="fi fi-rr-angle-small-down collapsed-icon"></i>
    <span class="collapsed">查看明細</span>
    <span class="expanded">收起明細</span>
  </button>

  <!-- 摺疊內容 -->
<!-- 摺疊內容 -->
<div class="collapse mt-3 order-collapse" :id="'orderDetails' + index">
  <transition name="slide-fade">
    <div>
      <!-- 商品明細 -->
      <div v-if="order.items && order.items.length">
        <h6 class="fw-bold border-bottom pb-1">商品明細</h6>
        <div
          v-for="item in order.items"
          :key="item.name"
          class="d-flex align-items-center mb-2 mt-2"
        >
          <img
            :src="getFullImageUrl(item.imageUrl)"
            class="rounded me-3"
            style="width: 80px; height: 80px; object-fit: cover;"
          />
          <div>
            <div class="fw-bold">{{ item.name }}</div>
            <div class="text-muted fs-14">
              類型：{{ item.type }}　
              數量：{{ item.quantity }}　
              單價：NT${{ item.unitPrice }}
            </div>
          </div>
        </div>
      </div>

      <!-- 寄送資訊 -->
      <div
        v-if="order.delivery && order.delivery.length"
        class="mt-3 border-top pt-2"
      >
        <h6 class="fw-bold">收件資訊</h6>
        <div
          v-for="d in order.delivery"
          :key="d.recipientAddress"
          class="fs-14 mb-1"
        >
          <div>姓名：{{ d.recipientName }}</div>
          <div>電話：{{ d.recipientPhone }}</div>
          <div>地址：{{ d.recipientAddress }}</div>
          <div class="text-secondary">{{ d.notes }}</div>
        </div>
      </div>
    </div>
  </transition>
</div>

</div>

</div>





      </div>
    </div>




  </div>


</template>


<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'

import QRCode from 'qrcode'

// ================= 登入狀態與基礎配置 =================
const currentUser = ref(null)
const isLoggedIn = ref(false)
const baseAddress = 'https://localhost:7231'

// ================= 資料狀態 =================
const myOrders = ref([])         // 所有訂單（商品＋票券）
const loading = ref(true)
const error = ref(null)

// ================= Modal 狀態（可擴充 QR Code 或訂單明細） =================
const showOrderModal = ref(false)
const selectedOrder = ref(null)
const qrcodeCanvas = ref(null)

// ================= 通用工具 =================
const getFullImageUrl = (url) => {
  if (!url) return '/img/noimage.png'
  if (url.startsWith('http')) return url
  const base = baseAddress.endsWith('/') ? baseAddress.slice(0, -1) : baseAddress
  const path = url.startsWith('/') ? url.slice(1) : url
  return `${base}/${path}`
}

function formatDateYMDHMS(dateStr) {
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

// ================= 主要 API =================
const fetchMyOrders = async () => {
  try {
    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('user')

    if (!token || !userData) {
      error.value = '尚未登入，請先登入會員'
      loading.value = false
      return
    }

    currentUser.value = JSON.parse(userData)
    const userNo = currentUser.value.No || currentUser.value.userNo
    if (!userNo) {
      error.value = '找不到使用者編號'
      loading.value = false
      return
    }

    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    }

    const response = await fetch(`${baseAddress}/api/Order/GetOrdersByUserNo/${userNo}`, { headers })
    if (!response.ok) throw new Error(`API 取得失敗 (${response.status})`)

    const data = await response.json()
    myOrders.value = data
  } catch (err) {
    console.error('❌ 取得訂單失敗:', err)
    error.value = err.message || '取得訂單時發生錯誤'
  } finally {
    loading.value = false
  }
}

// ================= Modal 操作（若要顯示 QR Code 或詳細資料） =================
const openOrderModal = async (order) => {
  selectedOrder.value = order
  showOrderModal.value = true

  await nextTick()
  if (qrcodeCanvas.value && order.No) {
    await QRCode.toCanvas(qrcodeCanvas.value, order.No, { width: 200 })
  }
}

const closeOrderModal = () => {
  showOrderModal.value = false
  selectedOrder.value = null
  if (qrcodeCanvas.value) {
    const ctx = qrcodeCanvas.value.getContext('2d')
    ctx.clearRect(0, 0, qrcodeCanvas.value.width, qrcodeCanvas.value.height)
  }
}

// ================= 生命週期 =================
onMounted(() => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
  const token = localStorage.getItem('token')
  const userData = localStorage.getItem('user')

  if (token && userData) {
    currentUser.value = JSON.parse(userData)
    isLoggedIn.value = true
    fetchMyOrders()
  } else {
    isLoggedIn.value = false
    loading.value = false
  }

  const topbar = document.querySelector('.topbar')
  if (topbar) topbar.classList.add('member-topbar')
})

onBeforeUnmount(() => {
  const topbar = document.querySelector('.topbar')
  if (topbar) topbar.classList.remove('member-topbar')
})
</script>




<style scoped>
/* 語意化/工具類對應原本的行內樣式 */
.section-title {
  margin-bottom: .4rem;
}

.divider-slim {
  margin-top: .4rem;
  margin-bottom: 1rem;
}

/* 文字尺寸 */
.title-20 {
  font-size: 20px;
  font-weight: bold;
}

.info-16 {
  font-size: 16px;

}

.fs-14 {
  font-size: 14px;
}

/* 圖示尺寸/間距（font-icon 需要 display 以落實寬高） */
.icon-18 {
  width: 18px;
  height: 18px;
  display: inline-block;
  line-height: 18px;
  text-align: center;
}

.me-3px {
  margin-right: 3px;
}

/* ====== 原有樣式====== */
.cursor-pointer {
  cursor: pointer;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, .6);
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding-top: 5vh;
  z-index: 1050;
}

.modal-content-ticket {
  width: 100%;
  max-width: 750px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
}





.member-layout {
  display: flex;
  background: #f8f9fa;
  min-height: 100vh;
}

.member-content {
  flex: 1;
}

.welcome-card {
  background: linear-gradient(10deg, #733db1, #D4EBFF);
  color: white;
  border-radius: 16px;
  height: 110px;
}

.pass-box {
  position: relative;
  width: 480px;
  height: 200px;
  margin-right: 30px;
  background-color: #F4EBF6;
  border-radius: 30px;
  overflow: hidden;
  z-index: 1;
  transition: transform .3s ease;
}

.pass-box:hover {
  transform: translateY(-3px);
}

.pass-circle-left,
.pass-circle-right {
  position: absolute;
  top: 75px;
  width: 50px;
  height: 50px;
  background-color: #f8f9fa;
  border-radius: 50%;
  z-index: 1000;
}

.pass-circle-left {
  left: -25px;
}

.pass-circle-right {
  right: -25px;
}

.pass-box-img {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 200px;
  height: 200px;
  overflow: hidden;
}

.pass-box-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.pass-box .pass-box-img::after {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100px;
  background: linear-gradient(to bottom, rgba(0, 0, 0, .3), rgba(0, 0, 0, 0));
  pointer-events: none;
  z-index: 1;
}

.pass-box .pass-box-img::before {
  content: "";
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 100px;
  background: linear-gradient(to bottom, rgba(0, 0, 0, 0), rgba(0, 0, 0, .3));
  pointer-events: none;
  z-index: 1;
  transition: transform .3s ease;
}

.pass-box-info {
  width: 255px;
  z-index: 3;
}



.daysUntil {
  padding: 0px 15px;
  padding-right: 15px;
  color: #FFFFFF;
  font-weight: bold;
  background-color: #FF5449;
  border-top-left-radius: 30px;
  border-top-right-radius: 0px;
  border-bottom-left-radius: 0px;
  border-bottom-right-radius: 30px;
}

:deep(.topbar.member-topbar) {
  position: fixed !important;
  background: #733db1 !important;
  color: white !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, .1);
}

/* --- 折疊滑入動畫 --- */
.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: all 0.35s ease;
}
.slide-fade-enter-from,
.slide-fade-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

/* --- 按鈕文字切換 --- */
button .expanded {
  display: none;
}
button[aria-expanded="true"] .expanded {
  display: inline;
}
button[aria-expanded="true"] .collapsed {
  display: none;
}

/* --- icon 旋轉動畫 --- */
.collapsed-icon {
  transition: transform 0.3s ease;
}
button[aria-expanded="true"] .collapsed-icon {
  transform: rotate(180deg);
}

</style>
