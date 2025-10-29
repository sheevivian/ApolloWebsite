<template>
  <div>
    <!-- 固定背景圖區 -->
    <section class="about-hero">
      <div class="overlayAbout">
        <p class="text-center m-0">來館交通</p>
      </div>
    </section>

    <div class="container text-white mt-2 mb-5">
      <BreadCrumb />
      <div class="row align-items-center">
        <!-- 左側文字區（由左滑入） -->
        <div class="col-lg-6 col-md-12 mb-4 position-relative" data-aos="fade-right" data-aos-delay="200">

          <h3><i class="fa-solid fa-train"></i> 大眾運輸</h3>
          <hr>
          <h5>台鐵</h5>
          <ul>
            <li>中壢車站 → 步行約58分鐘抵達</li>
            <li>中壢車站 → 搭乘公車（170、5087）</li>
          </ul>

          <h5>高鐵</h5>
          <ul>
            <li>高鐵桃園站 → 步行約48分鐘抵達</li>
            <li>高鐵桃園站 → 搭乘公車（170、5087）</li>
          </ul>

          <h5>公車</h5>
          <ul>
            <li>幹支線公車－紅線：（紅1、紅2、紅5）</li>
            <li>市區公車：5號</li>
            <li>高鐵快捷公車：H01桃園市政府線</li>
            <p style="color:#FF5449; font-weight:500;">非高鐵旅客需刷電子票證或投現；高鐵旅客可免費搭乘，需提供高鐵票或配合查驗</p>
          </ul>

          <br>
          <br>

          <h3><i class="fa-solid fa-car-side"></i> 自行開車</h3>
          <hr>
          <h5>高速公路</h5>
          <ul>
            <li>國道1或國道3 > 桃園交流道下 > 接中山路/中園路 > 新生路二段 > 阿波羅天文館</li>
          </ul>
          <h5>省道</h5>
          <ul>
            <li>台1線342公里即可抵達館區</li>
          </ul>

          <!-- <h3>停車場</h3>
          <h5>平日收費</h5>
          <ul>
            <li>第1小時30元，未滿1小時以1小時計算</li>
            <li>第2小時起每30分鐘15元，未滿30分鐘以30分鐘計算</li>
            <li>當次收費最高180元</li>
          </ul>

          <h5>假日或特定公告日</h5>
          <ul>
            <li>第1小時40元，未滿1小時以1小時計算</li>
            <li>第2小時起每30分鐘20元，未滿30分鐘以30分鐘計算</li>
            <li>當次收費最高240元</li>
          </ul> -->

          <div class="text-center me-3 position-absolute top-0 end-0">
            <button @click="openGoogleMaps" class="btn btn-navigation">
              立即導航
            </button>
          </div>
        </div>

        <!-- 右側地圖區（由右滑入） -->
        <div class="col-lg-6 col-md-12" data-aos="fade-left" data-aos-delay="300">
          <div ref="mapRef" class="rounded border map"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue"
import AOS from "aos"
import "aos/dist/aos.css"
import BreadCrumb from "../../components/BreadCrumb.vue";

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

onMounted(() => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
  AOS.init({
    duration: 1000,
    once: false,
    mirror: true,
  })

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
})

function openGoogleMaps() {
  // 阿波羅天文館座標
  const destLat = 24.98528409942465
  const destLng = 121.22176734076074

  // 使用者位置
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const userLat = position.coords.latitude
        const userLng = position.coords.longitude

        // Google Maps 導航 URL
        const url = `https://www.google.com/maps/dir/?api=1&origin=${userLat},${userLng}&destination=${destLat},${destLng}&travelmode=driving`
        window.open(url, "_blank")
      },
      (err) => {
        console.error("定位錯誤：", err)
        alert("無法取得您的位置，將顯示固定起點")
        const url = `https://www.google.com/maps/dir/?api=1&origin=桃園市&destination=${destLat},${destLng}&travelmode=driving`
        window.open(url, "_blank")
      }
    )
  } else {
    alert("您的瀏覽器不支援定位")
    const url = `https://www.google.com/maps/dir/?api=1&destination=${destLat},${destLng}&travelmode=driving`
    window.open(url, "_blank")
  }
}
</script>

<style scoped>
/* =============== 頁首區（背景圖固定） =============== */
.about-hero {
  position: relative;
  width: 100%;
  height: 450px;
  background-image: url("https://static.gltjp.com/glt/data/article/22000/21051/20250617_144410_4de379a2_w1920.webp");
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

.map {
  width: 100%;
  height: 700px;
}

h3{
  color: #AE97C7;
  font-weight: 900;
}

.btn-navigation{
  background-color: #ffa500;
  width: 100px;
  font-weight: 500;
}
</style>
