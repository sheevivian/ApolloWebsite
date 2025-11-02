<template>
  <div>
    <!-- 固定背景圖區 -->
    <section class="about-hero">
      <div class="overlayAbout">
        <p class="text-center m-0">開館時間</p>
      </div>
    </section>

    <div class="container text-white mt-2 mb-5">
      <BreadCrumb />
      <div class="row align-items-center">
        <!-- 左側文字區（由左滑入） -->
        <div class="col-lg-6 col-md-12 mb-4 " data-aos="fade-right" data-aos-delay="200">
          <!-- 時間資訊卡片 -->
          <div class="time-card d-flex align-items-start mb-3 p-3">
            <div class="card-content">
              <div class="card-icon mx-3">
                <i class="fi fi-tr-open"></i>
              </div>
              <div class="card-text">
                <h5>館區開放時間</h5>
                <p class="mb-0">週二至週日 09:30 - 17:30<small>（最後入場時間：16:30）</small></p>
              </div>
            </div>
          </div>

          <!-- 休館日資訊卡片 -->
          <div class="time-card d-flex align-items-start mb-3 p-3">
            <div class="card-content">
              <div class="card-icon mx-3 text-danger">
                <i class="fi fi-tr-closed"></i>
              </div>
              <div class="card-text">
                <h5>休館時間</h5>
                <p class="mb-0">每逢週一、除夕及大年初一休館</p>
                <p>依行政院人事行政總處辦公日曆表星期一為國定或補假日則照常開放</p>
              </div>
            </div>
          </div>

          <!-- 參觀建議卡片 -->
           <div class="time-card d-flex align-items-start mb-3 p-3">
            <div class="card-content">
              <div class="card-icon mx-3 text-white">
                <i class="fi fi-tr-suggestion"></i>
              </div>
              <div class="card-text">
                <h5>參觀建議</h5>
                <ul class="mb-0">
                <li>建議預留 2～3 小時完整參觀館內展覽</li>
                <li>可搭配觀星活動，體驗天文科學樂趣</li>
              </ul>
              </div>
            </div>
          </div>
        </div>

        <!-- 右側行事曆（由右滑入） -->
        <div class="col-lg-6 col-md-12" data-aos="fade-left" data-aos-delay="300">
          <CalendarWeek :events="closedDays" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import CalendarWeek from '../../components/CalendarWeek.vue';
import { ref, onMounted } from 'vue'
import AOS from "aos";
import "aos/dist/aos.css";
import BreadCrumb from "../../components/BreadCrumb.vue";

// 休館日資料
const closedDays = ref([]);
const baseFaqsUrl = "https://localhost:7231/api";

// 從 API 取得休館時間
async function fetchClosedDays() {
  try {
    const res = await fetch(`${baseFaqsUrl}/ClosedDays`);
    if (!res.ok) throw new Error('API 取得失敗');
    const data = await res.json();
    console.log('取得休館資料：', data);
    closedDays.value = data.map(item => ({
      title: item.title || '休館',
      start: item.start.split('T')[0], // 只取日期 YYYY-MM-DD
      end: item.end.split('T')[0],     // 只取日期
      backgroundColor: '#FF5449', // 背景橘色
      borderColor: '#FF5449',     // 邊框同色
      textColor: '#ffffff',       // 文字白色
    }));
    console.log(closedDays);

  } catch (error) {
    console.error('取得休館資料錯誤：', error);
    closedDays.value = [];
  }
}

onMounted(() => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
  AOS.init({
    duration: 1000,
    once: false,
    mirror: true,
  });
  fetchClosedDays()
});
</script>

<style scoped>
/* =============== 頁首區（背景圖固定） =============== */
.about-hero {
  position: relative;
  width: 100%;
  height: 450px;
  background-image: url("https://c.53326.com/d/file/lan2018070209/1rpspuiawe1.jpg");
  background-repeat: no-repeat;
  background-position: center bottom; /* 水平置中，底部對齊 */
  background-size: cover;             /* 填滿容器 */
  background-attachment: fixed;       /* 背景固定 */
}

/* 遮罩與文字 */
.overlayAbout {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(151, 150, 150, 0.281); /* 半透明遮罩 */
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  font-size: 60px;
  font-weight: 500;
  text-align: center;
  letter-spacing: 20px;
}

.card-content {
  display: flex;
  align-items: center; /* 垂直置中 */
  gap: 16px; /* icon 和文字間距 */
}

.card-icon {
  font-size: 48px; /* icon 放大 */
  color: #ffcc00;
  flex-shrink: 0; /* 不縮小 */
}

.card-text h5{
  color: #AE97C7;
  font-weight: 500;
  font-size: 25px;
}

.card-text p {
  margin: 0;
  font-size: 16px;
}
</style>
