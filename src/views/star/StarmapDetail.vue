<template>
  <div>
    <!-- 固定背景圖區 -->
    <section class="about-hero" :style="{ backgroundImage: `url(${result.image})` }">
      <div class="overlayAbout">
        <p class="text-center m-0">觀星指南</p>
      </div>
    </section>

    <div class="container text-white mt-2 mb-5">
      <BreadCrumb :lastTitle="result.name" />

      <div class="row align-items-top justify-content-between mb-5">
        <!-- 左側文字區（由左滑入） -->
        <div
          class="col-lg-5 col-md-12 mb-4 d-flex flex-column justify-content-between"
          data-aos="fade-right"
          data-aos-delay="200"
          style="min-height: 100%;"
        >
          <!-- 上方：標題 + 描述 -->
          <div>
            <p class="title">{{ result.name }}</p>
            <hr>
            <div class="px-2" style="font-size: 18px;">
              <p class="descText">{{ result.desc }}</p>
            </div>
          </div>

          <!-- 下方：地址資訊 -->
          <div>
            <hr>
            <p class="m-0 addText">地址：{{ result.address }}</p>
            <p class="m-0 addText">緯度：{{ result.mapLatitude }}</p>
            <p class="m-0 addText">經度：{{ result.mapLongitude }}</p>
          </div>
        </div>

        <!-- 右側圖片區（由右滑入） -->
        <div class="col-lg-7 col-md-12" data-aos="fade-left" data-aos-delay="300">
          <img :src="result.image" class="card-img-top" :alt="result.name">
        </div>
      </div>
    </div>

    <section class="gapdiv" :style="{ backgroundImage: `url(${result.image})` }"></section>

    <div class="container text-white mt-2 mb-5">
      <div class="col-lg-12 col-md-12" data-aos="fade-right" data-aos-delay="300">
          <div ref="mapRef" class="rounded border map mt-5"></div>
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
const mapRef = ref(null)
const apiKey = import.meta.env.VITE_GOOGLE_KEY

function initMap() {
  if (!window.google || !mapRef.value) return
  const map = new window.google.maps.Map(mapRef.value, {
    center: { lat: 24.98518, lng: 121.22179 },
    zoom: 15,
  })
  new window.google.maps.Marker({
    position: { lat: 24.98518, lng: 121.22179 },
    map,
    title: "阿波羅天文館",
  })
}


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
  window.scrollTo({ top: 0, behavior: 'smooth' });

  AOS.init({
    duration: 1000,
    once: false,
    mirror: true,
  });

  fetchStarMapsById(id);

  // ✅ 只動態載入一次
  if (!window.google) {
    const script = document.createElement("script")
    script.src =
      `https://maps.googleapis.com/maps/api/js?key=${apiKey}`
    script.async = true
    script.defer = true
    script.onload = initMap
    document.head.appendChild(script)
  } else {
    initMap()
  }
});

</script>

<style scoped>
/* =============== 頁首區（背景圖固定） =============== */
.about-hero {
  position: relative;
  width: 100%;
  height: 450px;
  background-repeat: no-repeat;
  background-position: center bottom;
  background-size: cover;
}

.gapdiv{
  position: relative;
  width: 100%;
  height: 800px;
  background-repeat: no-repeat;
  background-position: center bottom;
  background-size: cover;
}

::v-deep(.about-hero) {
  background-attachment: fixed;
}

::v-deep(.gapdiv) {
  background-attachment: fixed;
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
  font-size: 18px;
  text-indent: 2em;
  line-height: 1.8;
  text-align: justify;
}

.addText{
  font-size: 16px;
  line-height: 1.8;
  color: rgb(203, 204, 204);
}

.map {
  width: 100%;
  height: 600px;
}
</style>
