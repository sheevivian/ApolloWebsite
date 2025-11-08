<template>
  <div class="member-layout">
    <MemberSidebar />
    <div class="member-content flex-grow-1">
      <div class="container-fluid p-4">
        <!-- 歡迎卡 -->
        <div class="welcome-card p-4 mb-4 rounded shadow-sm">
          <h4>
            <i class="fi fi-rr-ticket me-2"></i>
            銀河通行證
          </h4>
          <p class="text-light mb-0">
            探索宇宙的旅程，從第一張票開始
          </p>
        </div>

        <!-- 主要內容 -->
        <div>
          <!-- 我的票匣 -->
          <div v-if="myTickets && myTickets.length > 0">
            <div>
              <h5 class="mb-2" style="margin-bottom: 0.4rem;">
                我的票匣
              </h5>
              <hr style="margin-top: 0.4rem; margin-bottom: 1rem;">
              <div class="d-flex flex-wrap">
                <div
                  v-for="exihibi in myTickets"
                  :key="exihibi.exihibiNo"
                  class="pass-box d-flex text-decoration-none text-black mb-5 me-4 cursor-pointer"
                  @click="openExhibiModal(exihibi)">
                  <div class="pass-circle-left"></div>
                  <div class="pass-circle-right"></div>
                  <div class="pass-box-img">
                    <img :src="exihibi.exihibiImgUrl" :alt="exihibi.Name">
                  </div>
                  <div class="pass-box-info p-3" style="z-index: 3;">
                    <div v-if="exihibi.exihibiCateName" class="rounded-pill fw-bold ticket-cateTag"
                      :class="{
                        'bg-primary text-white': exihibi.exihibiCateNo === 'TICPER',
                        'bg-warning text-white': exihibi.exihibiCateNo === 'TICPLA',
                        'bg-danger text-white': exihibi.exihibiCateNo === 'TICSPE',
                        'bg-success text-white': exihibi.exihibiCateNo === 'TICCOA',
                        'bg-info text-white': exihibi.exihibiCateNo === 'TICTHE',
                      }">
                      {{ exihibi.exihibiCateName }}
                    </div>
                    <div class="text-limit-2 mt-2" style="font-size: 20px; font-weight: bold;">
                      {{ exihibi.exihibiName }}
                    </div>
                    <div class="p-0 mt-2" style="font-size: 16px;">
                      <i class="fa-solid fa-clock" style="font-size: 14px; margin-right:3px; width: 18px; height: 18px"></i>
                      {{ formatDateYDMW(exihibi.ticketDate) }}
                    </div>
                    <div class="p-0" style="font-size: 16px;">
                      <i class="fa-solid fa-location-dot" style="margin-right:3px; width: 18px; height: 18px"></i>
                      {{ exihibi.exihibiLocation }}
                    </div>
                    <!-- <div class="d-flex" style="font-size: 20px;">
                      <div  v-for="ticket in exihibi.ticketsDto"
                            :key="ticket.ticketNo"
                            class="ms-auto ticQuan">
                        {{ ticket.ticketType }}{{ ticket.quantity }}張
                      </div>
                    </div> -->
                  </div>
                  <div  v-for="ticket in exihibi.ticketsDto"
                        :key="ticket.ticketNo"
                        class="d-flex justify-content-center align-items-center"
                        style="position: absolute; right: 0px; bottom: 0px;">
                    <div  class="d-flex justify-content-center align-items-center daysUntil">
                      <div style="margin-right: 2px; font-size: 16px;">倒數</div>
                      <div style="font-size: 22px;">{{ daysUntil(exihibi.ticketDate) }}</div>
                      <div style="margin-left: 2px; font-size: 16px;">天</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div v-if="showExhibiModal" class="modal-overlay" @click.self="closeExihibiModal">
      <div class="modal-content-ticket p-4 rounded shadow-lg bg-white">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h4 class="mb-0">{{ selectedExhibi.exihibiName}}</h4>
          <button type="button" class="btn-close" @click="closeExihibiModal"></button>
        </div>

        <div class="ticket-display-area p-3 border rounded overflow-auto">
          <div class="d-flex" >
            <div>
              <div><i class="fa-solid fa-clock" style="font-size:16px; width: 18px; height: 18px; margin-right: 3px;"></i>
                參觀日期：{{ formatDateYDMW(selectedExhibi.ticketDate)}}
              </div>
              <div><i class="fa-solid fa-location-dot" style="font-size:18px; width: 18px; height: 18px;margin-right: 3px"></i>
                場館地點：{{ selectedExhibi.exihibiLocation}}
              </div>
            </div>
            <!-- <div style="width: 300px; height: 300px; display: flex; justify-content: center; align-items: center;">
              <img :src="selectedExhibi.exihibiImgUrl" :alt="selectedExhibi.Name" style="width: 100%; height: 100%; object-fit: cover;">
            </div> -->
          </div>
          <hr />
          <div class="d-flex justify-content-between">
            <div>
              <div>訂單編號：<span>{{ selectedExhibi.orderNo }}</span></div>
              <hr />
              <div>訂單內容：</div>
              <ul>
                <li  v-for="ticket in selectedExhibi.ticketsDto"
                      :key="ticket.ticketNo">
                    {{ ticket.ticketType }}{{ ticket.quantity }}張
                </li>
              </ul>
            </div>
            <div class="d-flex justify-content-center align-items-center p-1"
                        style="width: 220px; height: 220px; background-color: #cccacc;">
              <canvas ref="qrcodeCanvas"></canvas>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick} from 'vue'
import QRCode from 'qrcode';

// ================= 登入狀態 =================
const currentUser = ref(null);
const isLoggedIn = ref(false);
const baseAddress = 'https://localhost:7231';
const myTickets = ref([]);


// ================= Modal 狀態與 QR Code =================
const showExhibiModal = ref(false);
const selectedExhibi = ref(null);
const qrcodeCanvas = ref(null);


// 取得我的票券資料API
const fetchMyTickets = async () => {
  try {
    const token = localStorage.getItem('token'); // 取得 Token
      if (!token) return alert('Token 遺失，請重新登入！');

    const headers = { "Content-Type": "application/json" };
      if (token) headers['Authorization'] = `Bearer ${token}`;

    const userNo = currentUser.value.No;
    console.log(userNo);

    const response = await fetch(`${ baseAddress }/api/Order/GetTicOrdersByUserNo/${ userNo }`);
    if (!response.ok) throw new Error(`Ticket API 取得失敗: ${response.status}`);
    const data = await response.json();
    myTickets.value = data; // 將資料存入 ref
  } catch (error) {
    console.error(error);
  }
};

// 開啟展覽票匣modal
const openExhibiModal = async  (exihibi) => {
  selectedExhibi.value = exihibi;
  showExhibiModal.value = true;

  // 等 Vue 渲染 modal 完畢後再生成 QR Code
  await nextTick();

  if (qrcodeCanvas.value && selectedExhibi.value.orderNo) {
    await QRCode.toCanvas(qrcodeCanvas.value, selectedExhibi.value.orderNo, { width: 200 });
  }
}

const closeExihibiModal = () => {
    if (qrcodeCanvas.value) {
    const ctx = qrcodeCanvas.value.getContext('2d');
    ctx.clearRect(0, 0, qrcodeCanvas.value.width, qrcodeCanvas.value.height);
  }

  selectedExhibi.value = null;
  showExhibiModal.value = false;
}



// 日期格式化(不含時間)
function formatDateYDMW(DateStr) {
  // 保持不變
  if (!DateStr) return '';
  const d = new Date(DateStr);
  const days = ['日','一','二','三','四','五','六'];
  return `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')} (${days[d.getDay()]})`;
}

// 倒數幾天
function daysUntil(targetDate) {
  if (!targetDate) return null; // 沒日期就回傳 null

  const today = new Date();
  const target = new Date(targetDate);

  // 計算毫秒差距，轉成天數
  const diffTime = target.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return diffDays;
}

onMounted(() => {
  // 滾動回頂
  window.scrollTo({ top: 0, behavior: "smooth" });

  // 讀登入資訊
  const token = localStorage.getItem('token');
  const userData = localStorage.getItem('user');

  if (token && userData) {
    currentUser.value = JSON.parse(userData);
    isLoggedIn.value = true;
  } else {
    currentUser.value = null;
    isLoggedIn.value = false;
  }

  const topbar = document.querySelector('.topbar');
  if (topbar) topbar.classList.add('member-topbar');

  fetchMyTickets();
})

onBeforeUnmount(() => {
  const topbar = document.querySelector('.topbar')
  if (topbar) topbar.classList.remove('member-topbar')
})
</script>

<style scoped>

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

.ticket-display-area {
  background-color: #ffffff;
  border: 1px dashed #ddd;
  max-height: calc(90vh - 100px);
  overflow-y: auto;
}


/* ===============================
   整體版面
=============================== */
.member-layout {
  display: flex;
  background: #f8f9fa;
  min-height: 100vh;
}

.member-content {
  flex: 1;
  padding: 2rem;
  padding-top: 1px;
}

/* ===============================
   主內容區
=============================== */
/* 表頭 */
.welcome-card {
  background: linear-gradient(135deg, #733db1, #9b59d0);
  color: white;
  border-radius: 16px;
}

/* ===============================
   通行證樣式
=============================== */
.pass-box {
  position: relative;
  width: 480px;
  height: 200px;
  margin-right: 30px;
  background-color: #F4EBF6;
  border-radius: 30px;
  overflow: hidden;
  z-index: 1;
  transition: transform 0.3s ease;
}

/* 通行證動畫 */
.pass-box:hover{
  transform:scale(1.02);
  outline: none;
  border: none;
}

/* 通行證洞洞 */
.pass-circle-left {
  position: absolute;
  top: 75px;
  left: -25px;
  width: 50px;
  height: 50px;
  background-color: #f8f9fa;
  border-radius: 50%;
  z-index: 5;
}
.pass-circle-right {
  position: absolute;
  top: 75px;
  right: -25px;
  width: 50px;
  height: 50px;
  background-color: #f8f9fa;
  border-radius: 50%;
  z-index: 5;
}

/* 通行證圖片區 */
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
/* 圖片遮罩層-上暈 */
.pass-box .pass-box-img::after {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100px; /* 暈框高度 */
  background: linear-gradient(to bottom, rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0));
  pointer-events: none; /* 不影響滑鼠 */
  z-index: 1;
}

/* 圖片遮罩層-下暈 */
.pass-box .pass-box-img::before {
  content: "";
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 100px; /* 暈框高度 */
  background: linear-gradient(to bottom, rgba(0, 0, 0, 0), rgba(0, 0, 0, 0.3));
  pointer-events: none; /* 不影響滑鼠 */
  z-index: 1;
  transition: transform 0.3 ease;
}

/* 通行證資訊 */
.pass-box-info {
  width: 255px;
}

/* 展覽內容物 */
.ticket-cateTag {
  width: fit-content;
  font-size: 14px;
  height: fit-content;
  padding: 3px 8px;
  z-index: 2;
}
/* 展覽內容物 */
.text-limit-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;   /* 顯示 2 行 */
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: calc(1.2em * 2); /* 固定高度為 2 行（依字體行高調整） */
  line-height: 1.2em;
}

.ticQuan {
  background-color: #FF5449;
  padding-top: 2px;
  padding-left: 6px;
  padding-right: 6px;
  margin-left: 3px;
  color: #FFFFFF;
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


/* ===============================
   頂部樣式
================================*/
:deep(.topbar.member-topbar) {
  position: fixed !important;
  background: #733db1 !important;
  color: white !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}
</style>
