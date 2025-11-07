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
        </div>

      </div>
    </div>
  </div>
</template>

<script setup>
import { sortEventSegs } from '@fullcalendar/core/internal';
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const currentUser = ref(null);

async function fetchPersonalFavorite(userNo) {
  try{
    const res = await fetch(`https://localhost:7231/api/Posts/${userNo}/favorite`,{
      method: 'GET',
    })

    if (!res.ok) {
      const errorText = await res.text();
      console.error('後端錯誤詳細:', errorText);
      throw new Error('切換收藏失敗，請檢查後端日誌。');
    }

    const data = await res.json();
    console.log(data)


  } catch (error){
    console.log(error)
  }
}

onMounted(() => {

  const token = localStorage.getItem('token');
  const userData = localStorage.getItem('user');

  if (token && userData) {
    currentUser.value = JSON.parse(userData);
  } else {
    currentUser.value = null;
  }

  console.log(currentUser.value)

  fetchPersonalFavorite(currentUser.value.No)
})

</script>

<style scoped>
</style>
