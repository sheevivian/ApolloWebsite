<template>
  <div>
    <!-- 固定背景圖區 -->
    <section class="about-hero">
      <div class="overlayAbout">
        <p class="text-center m-0">參觀須知</p>
      </div>
    </section>

    <div class="container text-white mt-2 mb-5">
      <BreadCrumb />
      <div class="row align-items-center">
        <!-- 左側文字區（由左滑入） -->
        <div class="col-lg-12 col-md-12" data-aos="fade-right" data-aos-delay="200">
          <!-- 時間資訊卡片 -->
          <div class="time-card d-flex align-items-center mb-3 p-2 bg-card">
            <div class="card-icon mx-3">
              <i class="fi fi-tr-camera" style="width: 30px;height: 30px; display:flex; align-items: center;"></i>
            </div>
            <div class="card-text ms-2">
              <p>展示場開放攝影及使用閃光燈，除特別標示禁止及劇場影片播放中外，且不得作為商業及出版使用</p>
            </div>
          </div>
        </div>

        <!-- 左側文字區（由左滑入） -->
        <div class="col-lg-12 col-md-12" data-aos="fade-right" data-aos-delay="200">
          <!-- 時間資訊卡片 -->
          <div class="time-card d-flex align-items-center mb-3 p-2 bg-card">
            <div class="card-icon mx-3">
              <i class="fi fi-tr-drawer" style="width: 30px;height: 30px; display:flex; align-items: center;"></i>
            </div>
            <div class="card-text ms-2">
              <p>本館設有置物櫃，貴重物品請自行保管，館方不負保管及遺失責任</p>
            </div>
          </div>
        </div>

        <!-- 左側文字區（由左滑入） -->
        <div class="col-lg-12 col-md-12" data-aos="fade-right" data-aos-delay="200">
          <!-- 時間資訊卡片 -->
          <div class="time-card d-flex align-items-center mb-3 p-2 bg-card">
            <div class="card-icon mx-3">
              <i class="fi fi-tr-child-head" style="width: 30px;height: 30px; display:flex; align-items: center;"></i>
            </div>
            <div class="card-text ms-2">
              <p>請隨時注意兒童安全，6歲以下幼童須有成人陪同，6至12歲兒童建議成人陪同參觀</p>
            </div>
          </div>
        </div>

        <!-- 左側文字區（由左滑入） -->
        <div class="col-lg-12 col-md-12" data-aos="fade-right" data-aos-delay="200">
          <!-- 時間資訊卡片 -->
          <div class="time-card d-flex align-items-center mb-3 p-2 bg-card">
            <div class="card-icon mx-3">
              <i class="fi fi-tr-queue-alt" style="width: 30px;height: 30px; display:flex; align-items: center;"></i>
            </div>
            <div class="card-text ms-2">
              <p>為維持良好參觀品質，展場設有安全容留人數，請配合本館安排入場</p>
            </div>
          </div>
        </div>

        <!-- 左側文字區（由左滑入） -->
        <div class="col-lg-12 col-md-12" data-aos="fade-right" data-aos-delay="200">
          <!-- 時間資訊卡片 -->
          <div class="time-card d-flex align-items-center mb-3 p-2 bg-card">
            <div class="card-icon mx-3">
              <i class="fi fi-tr-lab-coat" style="width: 30px;height: 30px; display:flex; align-items: center;"></i>
            </div>
            <div class="card-text ms-2">
              <p>展廳空調溫度設定較低，請視需求自備保暖衣物</p>
            </div>
          </div>
        </div>

        <!-- 左側文字區（由左滑入） -->
        <div class="col-lg-12 col-md-12" data-aos="fade-right" data-aos-delay="200">
          <!-- 時間資訊卡片 -->
          <div class="time-card d-flex align-items-center mb-3 p-2 bg-card">
            <div class="card-icon mx-3 text-danger">
              <i class="fi fi-tr-smoking-ban" style="width: 30px;height: 30px; display:flex; align-items: center;"></i>
            </div>
            <div class="card-text ms-2">
              <p>本館室內外全面禁菸</p>
            </div>
          </div>
        </div>

        <!-- 左側文字區（由左滑入） -->
        <div class="col-lg-12 col-md-12" data-aos="fade-right" data-aos-delay="200">
          <!-- 時間資訊卡片 -->
          <div class="time-card d-flex align-items-center mb-3 p-2 bg-card">
            <div class="card-icon mx-3 text-danger">
              <i class="fi fi-tr-dog-leashed" style="width: 30px;height: 30px; display:flex; align-items: center;"></i>
            </div>
            <div class="card-text ms-2">
              <p>請勿帶寵物入館（執勤中的導盲犬除外）及危險物品入館</p>
            </div>
          </div>
        </div>

        <!-- 左側文字區（由左滑入） -->
        <div class="col-lg-12 col-md-12" data-aos="fade-right" data-aos-delay="200">
          <!-- 時間資訊卡片 -->
          <div class="time-card d-flex align-items-center mb-3 p-2 bg-card">
            <div class="card-icon mx-3 text-danger">
              <i class="fi fi-tr-utensils-slash" style="width: 30px;height: 30px; display:flex; align-items: center;"></i>
            </div>
            <div class="card-text ms-2">
              <p>展區及劇場內嚴禁飲食、嚼食口香糖、檳榔及攜帶已開封飲料入館。用餐請至本館餐廳或指定餐飲區</p>
            </div>
          </div>
        </div>

        <!-- 左側文字區（由左滑入） -->
        <div class="col-lg-12 col-md-12" data-aos="fade-right " data-aos-delay="200">
          <!-- 時間資訊卡片 -->
          <div class="time-card d-flex align-items-center mb-3 p-2 bg-card">
            <div class="card-icon mx-3 text-danger">
              <i class="fi fi-tr-head-side-cough-slash" style="width: 30px;height: 30px; display:flex; align-items: center;"></i>
            </div>
            <div class="card-text ms-2">
              <p>請勿高聲喧嘩、推擠、奔跑、倒臥座椅及拋棄紙屑、雜物</p>
            </div>
          </div>
        </div>

        <!-- 左側文字區（由左滑入） -->
        <div class="col-lg-12 col-md-12" data-aos="fade-right" data-aos-delay="200">
          <!-- 時間資訊卡片 -->
          <div class="time-card d-flex align-items-center mb-3 p-2 bg-card">
            <div class="card-icon mx-3 text-danger">
              <i class="fi fi-tr-biking" style="width: 30px;height: 30px; display:flex; align-items: center;"></i>
            </div>
            <div class="card-text ms-2">
              <p>請勿使用滑板、兒童學步車、腳踏車入館</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import AOS from "aos";
import "aos/dist/aos.css";
import BreadCrumb from "../../components/BreadCrumb.vue";

onMounted(() => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
  AOS.init({
    duration: 800,
    once: false,
    mirror: true,
  });
});
</script>

<style scoped>
/* =============== 頁首區（背景圖固定） =============== */
.about-hero {
  position: relative;
  width: 100%;
  height: 450px;
  background-image: url("https://images.pexels.com/photos/1025469/pexels-photo-1025469.jpeg?cs=srgb&dl=pexels-faikackmerd-1025469.jpg&fm=jpg");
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
  background: rgba(107, 107, 107, 0.082); /* 半透明遮罩 */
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
  font-size: 40px; /* icon 放大 */
  color: #ffcc00;
  flex-shrink: 0; /* 不縮小 */
}

.card-text p{
  color: #ffffff;
  font-weight: 400;
  font-size: 18px;
  margin: 0;
}

.bg-card{
  background-color: #4e4e4e59;
  border-radius: 20px;
}

.time-card{
  height: 80px;
}


</style>
