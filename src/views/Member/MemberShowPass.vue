<template>
  <div :class="['member-layout', { 'mobile-layout': isMobile }]">

    <!-- 右側主內容 -->
    <div class="member-content flex-grow-1 p-4">
      <div class="container-fluid">
        <!-- 標題 -->
        <h2 class="mb-4 d-flex  align-items-center">
          <i class="fi fi-rr-ticket me-2" style="width: 32px; height: 32px;"></i>銀河通行證
        </h2>

        <!-- 資訊卡區塊 -->
        <div class="row g-4">
          <!-- 我的票匣 -->
          <div v-if="myTickets && myTickets.length > 0" class="col-md-6">
            <div class="info-card rounded shadow-sm" style="overflow: hidden;">
              <div class="welcome-card p-3 fs-4">
                <!-- <i class="fi fi-rr-user me-2"></i> -->我的票匣
              </div>
              <div class="pt-5 px-5">
                <RouterLink v-for="(exihibi, ticketsDto) in myTickets"
                :key="exihibi.exihibiNo"
                :to="`/ticket/${ exihibi.exihibiNo }`"
                class="pass-box d-flex text-decoration-none text-black mb-5">
                  <div class="pass-circle-left"></div>
                  <div class="pass-circle-right"></div>
                  <div class="pass-box-img">
                    <img :src="exihibi.exihibiImgUrl">
                  </div>
                  <div class="pass-box-info p-5" style="z-index: 3;">
                    <!-- 分類標籤 -->
                    <div v-if="exihibi.exihibiCateName" class="rounded-pill fs-6 fw-bold ticket-cateTag"
                      :class="{
                        'bg-primary text-white': exihibi.exihibiCateNo === 'TICPER',
                        'bg-warning text-dark': exihibi.exihibiCateNo === 'TICPLA',
                        'bg-danger text-white': exihibi.exihibiCateNo === 'TICSPE',
                        'bg-success text-white': exihibi.exihibiCateNo === 'TICCOA',
                        'bg-info text-white': exihibi.exihibiCateNo === 'TICTHE',
                      }">
                      {{ exihibi.exihibiCateName }}
                    </div>
                    <div class="fs-3 text-limit-1">{{ exihibi.exihibiName }}</div>
                    <div class="fs-4 p-0">{{ formatDateYDMW(exihibi.ticketDate) }}</div>
                    <div class="fs-4 p-0">{{ exihibi.exihibiLocation }}</div>
                    <div v-for="ticket in ticketsDto" :key="ticket.ticketNo" class="fs-4 p-0">
                      {{ ticket.ticketType }}*{{ ticket.quantity }}張
                    </div>
                  </div>
                </RouterLink>
              </div>
            </div>
          </div>

          <!-- 今日星象卡 -->
          <div class="col-md-6">
            <div class="info-card rounded shadow-sm" style="overflow: hidden;">
              <div class="welcome-card p-3 fs-4">
                <!-- <i class="fi fi-rr-user me-2"></i> -->參加活動
              </div>
              <div class="p-4">

              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, onUnmounted } from 'vue'


const isMobile = ref(window.innerWidth <= 768)
// 🔹 判斷是否為手機裝置
const handleResize = () => {
  isMobile.value = window.innerWidth <= 768
}


// ================= 登入狀態 =================
const currentUser = ref(null);
const isLoggedIn = ref(false);

const baseAddress = 'https://localhost:7231';
const myTickets = ref([]);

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
    if (!response.ok) throw new Error('API 取得失敗');
    const data = await response.json();
    myTickets.value = data; // 將資料存入 ref
  } catch (error) {
    console.error(error);
  }
};

  // 日期格式化(不含時間)
  function formatDateYDMW(DateStr) {
    // 保持不變
    if (!DateStr) return '';
    const d = new Date(DateStr);
    const days = ['日','一','二','三','四','五','六'];
    return `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')} (${days[d.getDay()]})`;
  }


onMounted(() => {
  window.addEventListener('resize', handleResize);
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

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
/* ===============================
   整體版面
=============================== */
.member-layout {
  display: flex;
  background: #f8f9fa;
  min-height: 100vh;
}

/* 🔹 手機版：Sidebar 改為浮出、主內容單欄 */
.member-layout.mobile-layout {
  display: block;
}

/* ===============================
   主內容區
=============================== */
.member-content {
  background: #f8f9fa;
  min-height: 100vh;
  padding-top: 80px;
}

/* 歡迎卡 */
.welcome-card {
  background: linear-gradient(135deg, #733DB1, #9b59d0);
  color: white;
}

/* 資訊卡樣式 */
.info-card {
  background: #fff;
  border: 1px solid #e0e0e0;
  /* transition: transform 0.3s, box-shadow 0.3s; */
}
/* .info-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1) !important;
} */

.pass-box {
  position: relative;
  width: 100%;
  height: 300px;
  background-color: #F4EBF6;
  border-radius: 30px;
  overflow: hidden;
  z-index: 1;
  transform: translateZ(0);
  will-change: transform;
  transition: transform 0.3s ease;
}

.pass-box:hover{
  transform:scale(1.02);
}

.pass-circle-left {
  position: absolute;
  top: 120px;
  left: -30px;
  width: 60px;
  height: 60px;
  background-color: #FFFFFF;
  border-radius: 50%;
  z-index: 5;
}

.pass-circle-right {
  position: absolute;
  top: 120px;
  right: -30px;
  width: 60px;
  height: 60px;
  background-color: #FFFFFF;
  border-radius: 50%;
  z-index: 5;
}

.pass-box-img {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 300px;
  height: 300px;
  overflow: hidden;
}

.pass-box-info {
  width: 400px;
}

.pass-box-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 遮罩層 */
/* 上暈 */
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

/* 下暈 */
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

.pass-box:hover .pass-box-img img {
  transform: scale(1.02);
}

.ticket-cateTag {
  width: fit-content;
  height: 30px;
  padding: 3px 8px;
  z-index: 2;
}

  .text-limit-1 {
    display: -webkit-box;
    -webkit-line-clamp: 2;   /* 顯示 2 行 */
    -webkit-box-orient: vertical;
    overflow: hidden;
    min-height: calc(1.2em * 2); /* 固定高度為 2 行（依字體行高調整） */
    line-height: 1.2em;
  }

/* .pass-box-img .mask {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  border-radius: 16px;
  z-index: 5;
} */

/* 警告提示
.alert-warning {
  background: #fff3cd;
  border: 1px solid #ffecb5;
  border-radius: 8px;
  padding: 12px;
} */

/* 按鈕樣式
.btn-outline-primary {
  color: #733DB1;
  border-color: #733DB1;
}
.btn-outline-primary:hover {
  background: #733DB1;
  border-color: #733DB1;
  color: #fff;
} */

/* 覆蓋 TopBar */
:deep(.topbar.member-topbar) {
  position: fixed !important;
  background: #733DB1 !important;
  color: white !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}
</style>
