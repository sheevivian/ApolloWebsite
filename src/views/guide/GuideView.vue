<template>
  <div>
    <!-- 固定背景圖區 -->
    <section class="about-hero">
      <div class="overlayAbout">
        <p class="text-center m-0">參觀指南</p>
      </div>
    </section>

    <div class="container text-white mt-2 mb-5">
      <BreadCrumb />
      <div class="row align-items-center mb-5">
        <!-- 左側文字區（由左滑入） -->
        <div class="col-lg-7 col-md-12 mb-4 text-line" data-aos="fade-right" data-aos-delay="200">
          <ul>
            <li><RouterLink to="/guide/about">認識天文館</RouterLink></li>
            <hr>
            <li><RouterLink to="/guide/time">開館時間</RouterLink></li>
            <hr>
            <li><RouterLink to="/guide/ticket">門票資訊</RouterLink></li>
            <hr>
            <li><RouterLink to="/guide/transport">來館交通</RouterLink></li>
            <hr>
            <li><RouterLink to="/guide/rules">參觀須知</RouterLink></li>
          </ul>
        </div>

        <!-- 右側圖片區（由右滑入） -->
        <div class="col-lg-5 col-md-12" data-aos="fade-left" data-aos-delay="300">
          <img
            src="https://img.freepik.com/premium-photo/science-museums-planetarium-with-live-astronomy-show-projection_1314467-57662.jpg"
            alt="天文館"
            class="img-fluid rounded-3 shadow"
          />
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import BreadCrumb from "../../components/BreadCrumb.vue";

</script>

<style scoped>
/* =============== 頁首區（背景圖固定） =============== */
.about-hero {
  position: relative;
  width: 100%;
  height: 450px;
  background-image: url("https://images.pexels.com/photos/433155/pexels-photo-433155.jpeg");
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
  background: rgba(107, 107, 107, 0.274); /* 半透明遮罩 */
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  font-size: 60px;
  font-weight: 500;
  text-align: center;
  letter-spacing: 20px;
}

.text-line>ul>li>a {
  text-decoration: none;
  font-size: 20px;
  color: #AE97C7;
}


 /* hover 顏色變化 */
.text-line>ul>li>a:hover,
.text-line>ul>li>a:focus {
  color: #FFFFFF;
  text-decoration: none;
}
</style>
