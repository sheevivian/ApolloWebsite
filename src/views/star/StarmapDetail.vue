<template>
  <div>
    <!-- 固定背景圖區 -->
    <section class="about-hero">
      <div class="overlayAbout">
        <p class="text-center m-0">觀星指南</p>
      </div>
    </section>

    <div class="container text-white mt-2 mb-5">
      <BreadCrumb :lastTitle="result.name" />

      <div class="row align-items-top justify-content-between mb-5">
        <!-- 左側文字區（由左滑入） -->
        <div class="col-lg-5 col-md-12 mb-4 text-line" data-aos="fade-right" data-aos-delay="200">
          <p class="title">{{ result.name }}</p>
          <div class="px-2">
            <p class="descText pe-4">{{ result.desc }}</p>
            <div class="align-items-bottom">
              <p class="m-0">詳細地址：{{ result.address }}</p>
              <p class="m-0">緯度：{{ result.mapLatitude }}</p>
              <p class="m-0">經度：{{ result.mapLongitude }}</p>
            </div>

          </div>

        </div>

        <!-- 右側圖片區（由右滑入） -->
        <div class="col-lg-7 col-md-12" data-aos="fade-left" data-aos-delay="300">
          <img :src="result.image" class="card-img-top" :alt="result.name">
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import BreadCrumb from "../../components/BreadCrumb.vue";
import { onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import AOS from "aos";
import "aos/dist/aos.css";

const result = ref({})
const route = useRoute();
const id = route.params.id;

const baseFaqsUrl = "https://localhost:7231/api/StarMap";


//呼叫API
async function fetchStarMapsById(id) {
  try {
    const res = await fetch(`${baseFaqsUrl}/${id}`);
    if (!res.ok) {
      alert("API取得失敗");
      result.value = [];
      return;
    }
    const data = await res.json();
    console.log(data)
    result.value = data;
  } catch (error) {
    console.error(error);
  }
}


onMounted (()=>{
  AOS.init({
    duration: 1000,
    once: false,
    mirror: true,
  });

  fetchStarMapsById(id);
});

</script>

<style scoped>
/* =============== 頁首區（背景圖固定） =============== */
.about-hero {
  position: relative;
  width: 100%;
  height: 450px;
  background-image: url("https://images.pexels.com/photos/1417651/pexels-photo-1417651.jpeg");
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

.title{
  font-size: 30px;
  font-weight: 900;
  color: #cfb0f1;
  letter-spacing: 1px;
}

.descText{
  font-size: 16px;
  text-indent: 2em;
  line-height: 1.8;
  text-align: justify;
}
</style>
