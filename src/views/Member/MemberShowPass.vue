<template>
  <div :class="['member-layout', { 'mobile-layout': isMobile }]">
    <!-- 左側 Sidebar -->
    <MemberSidebar />

    <!-- 右側主內容 -->
    <div class="member-content flex-grow-1 p-4">
      <div class="container-fluid">
        <!-- 標題 -->
        <h2 class="mb-4 d-flex  align-items-center">
          <i class="fi fi-rr-ticket me-2" style="width: 32px; height: 32px;"></i>銀河通行證
        </h2>

        <!-- 資訊卡區塊 -->
        <div class="row g-4">
          <!-- 個人資料卡 -->
          <div class="col-md-6">
            <div class="info-card rounded shadow-sm" style="overflow: hidden;">
              <div class="welcome-card p-3 fs-4">
                <!-- <i class="fi fi-rr-user me-2"></i> -->我的票匣
              </div>
              <div class="p-4">
                <RouterLink to="/ticket/2" class="pass-box d-flex text-decoration-none text-black">
                  <div class="pass-circle-left"></div>
                  <div class="pass-circle-right"></div>
                  <div class="pass-box-img">
                    <img src="https://i.ibb.co/B5W36fSb/ticket-island.jpg">
                  </div>
                  <div class="p-5" style="z-index: 3;">
                    <div class="rounded-pill bg-danger text-white py-1 px-2" style="width: fit-content;">特別展覽</div>
                    <div class="fs-3">星銀島大冒險</div>
                    <div class="fs-4 p-0">2025/11/14(五)</div>
                    <div class="fs-4 p-0">1F 特展區</div>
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
import { useRouter } from 'vue-router'
import MemberSidebar from '@/components/MemberSidebar.vue'

const user = ref(null)
const router = useRouter()
const isMobile = ref(window.innerWidth <= 768)

// 🔹 判斷是否為手機裝置
const handleResize = () => {
  isMobile.value = window.innerWidth <= 768
}

onMounted(() => {
  window.addEventListener('resize', handleResize)

  const topbar = document.querySelector('.topbar');
  if (topbar) topbar.classList.add('member-topbar');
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
  transition: transform 0.3s, box-shadow 0.3s;
}
.info-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1) !important;
}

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
  width: 50%;
  height: 300px;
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
}

/* 遮罩層 */
/* 上暈 */
.pass-box:hover .pass-box-img::after {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 150px; /* 暈框高度 */
  background: linear-gradient(to bottom, rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0));
  pointer-events: none; /* 不影響滑鼠 */
  z-index: 1;
}

/* 下暈 */
.pass-box:hover .pass-box-img::before {
  content: "";
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 150px; /* 暈框高度 */
  background: linear-gradient(to bottom, rgba(0, 0, 0, 0), rgba(0, 0, 0, 0.3));
  pointer-events: none; /* 不影響滑鼠 */
  z-index: 1;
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
