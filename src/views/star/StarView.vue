<template>
  <div>
    <!-- 固定背景圖區 -->
    <section class="about-hero">
      <div class="overlayAbout">
        <p class="text-center m-0">星空探索</p>
      </div>
    </section>

    <div class="container text-white mt-2 mb-5">
      <BreadCrumb />
      <div class="row align-items-center justify-content-between mb-5">
        <!-- 左側文字區（由左滑入） -->
        <div class="col-lg-5 col-md-12 mb-4 text-line" data-aos="fade-right" data-aos-delay="200">
          <ul>
            <li><RouterLink to="/star/knowledge">宇宙新知</RouterLink></li>
            <hr>
            <li><RouterLink to="/star/forecast">天象預報</RouterLink></li>
            <hr>
            <li><RouterLink to="/star/staronline">線上觀星</RouterLink></li>
            <hr>
            <li><RouterLink to="/star/starmap">觀星指南</RouterLink></li>
            <hr>
          </ul>
        </div>

        <!-- 右側圖片區（由右滑入） -->
        <div class="col-lg-6 col-md-12" data-aos="fade-left" data-aos-delay="300">
          <img
            src="https://img.freepik.com/premium-photo/representation-solar-system-motion-ai-generated-illustration_866663-12162.jpg"
            alt="天文館"
            class="img-fluid rounded-3 shadow"
          />
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import BreadCrumb from "../../components/BreadCrumb.vue";
import AOS from "aos";
import "aos/dist/aos.css";

onMounted(() => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
  AOS.init({
    duration: 1000,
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
  background-image: url("https://images.pexels.com/photos/66997/pexels-photo-66997.jpeg");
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

.text-line ul {
  list-style: disc;
  list-style-position: inside;
  padding-left: 0;
}

.text-line ul li {
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding-left: 30px ;
}

.text-line>ul>li>a {
  text-decoration: none;
  font-size: 20px;
  color: #ffffff;
  letter-spacing: 5px;
}

 /* hover 顏色變化 */
.text-line>ul>li>a:hover,
.text-line>ul>li>a:focus {
  color: #b19fbb;
  text-decoration: none;
}

.text-line ul li::marker {
  color: #ffffff;
  font-size: 20px;
}
</style>
