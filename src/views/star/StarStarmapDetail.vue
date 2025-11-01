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

    <div class="container text-white mt-5 mb-4">
      <div class="col-lg-12 col-md-12" data-aos="fade-right" data-aos-delay="300">
        <!-- 🏷️ 加在這裡 -->
        <h2 class="map-title mb-2 text-center">地圖位置</h2>
        <p class="text-center map-desc">{{ result.name }}</p>

        <div ref="mapRef" class="rounded border map"></div>
      </div>
    </div>

    <div class="container text-white mt-5 mb-4">
      <div class="col-lg-12 col-md-12" data-aos="fade-right" data-aos-delay="300">
        <!-- 🏷️ 加在這裡 -->
        <h2 class="map-title mb-2 text-center">推薦更多</h2>
        <div class="row row-cols-1 row-cols-md-3 row-cols-lg-4 g-4 my-3">
        <div
          v-for="(item, index) in randomResult"
          :key = "index.no"
          class="col rounded-lg"
          data-aos="fade-up"
          :data-aos-delay="index * 100"
          >

          <div class="card h-100 position-relative cardDetail rounded-4">
            <!-- 固定圖片大小 -->
            <div class="card-img-container">
                <img :src="item.image" class="card-img-top" alt="景點照片">
            </div>

            <!-- flex-column 讓內容上下排列 -->
            <div class="card-body d-flex flex-column">
                <p class="card-title fw-bold text-truncate-1 ">{{item.name}}</p>
                <!-- 限制描述文字只顯示兩行 -->
                <span class="card-text text-truncate-2 mb-2 ">
                    {{ item.desc }}
                </span>

                <!-- 地址固定在最下面 -->
                <span class="card-text text-light fs12px mt-2 text-truncate-1">
                    {{ item.address }}
                </span>

                <button type="button" class="btn btn-color btn-sm rounded-pill mt-2 btn-detail text-light" @click="goDetail(item.no)">
                    詳細內容
                </button>
            </div>
        </div>

        </div>
      </div>
      </div>
      <div class="d-flex justify-content-center">
        <button class="btn-back" @click="goBack"><i class="fa-solid fa-arrow-left me-2"></i> 回到 觀星指南</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import BreadCrumb from "../../components/BreadCrumb.vue";
import { onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import AOS from "aos";
import "aos/dist/aos.css";

const result = ref({})
const randomResult = ref({})
const route = useRoute()
const router = useRouter()
const id = route.params.id;
const baseFaqsUrl = "https://localhost:7231/api/StarMap";
const mapRef = ref(null)
const apiKey = import.meta.env.VITE_GOOGLE_KEY
const goBack = () => {
  router.push('/star/starmap')
}

function initMap(lat, lng, name) {
  if (!window.google || !mapRef.value) return
  const map = new window.google.maps.Map(mapRef.value, {
    center: { lat, lng },
    zoom: 12,
  })
  new window.google.maps.Marker({
    position: { lat, lng },
    map,
    title: name,
  })
}

//呼叫單個景點API
async function fetchStarMapsById(id) {
  try {
    const res = await fetch(`${baseFaqsUrl}/${id}`);
    if (!res.ok) {
      alert("API取得失敗");
      result.value = [];
      return;
    }
    const data = await res.json();
    result.value = data;
  } catch (error) {
    console.error(error);
  }
}

//隨機4個推薦景點API
async function fetchRandomStarMaps(excludeId) {
  try {
    const res = await fetch(`${baseFaqsUrl}/Random/${excludeId}`);
    if (!res.ok) {
      alert("隨機4個推薦景點API取得失敗");
      randomResult.value = [];
      return;
    }
    const data = await res.json();
    console.log(data)
    randomResult.value = data;
  } catch (error) {
    console.error(error);
  }
}

//換StarDetail
function goDetail(id) {
  router.push({ name: "StarDetail", params: { id } });
}

onMounted (async ()=>{
  window.scrollTo({ top: 0, behavior: 'smooth' });

  AOS.init({
    duration: 1000,
    once: false,
    mirror: true,
  });

  await fetchStarMapsById(id);
  await fetchRandomStarMaps(id);

  // ✅ 只動態載入一次
  if (!window.google) {
    const script = document.createElement("script")
    script.src =
      `https://maps.googleapis.com/maps/api/js?key=${apiKey}`
    script.async = true
    script.defer = true
    script.onload = () => {
      // 確保 result 有值才建立地圖
      if (result.value.mapLatitude && result.value.mapLongitude) {
        initMap(result.value.mapLatitude, result.value.mapLongitude, result.value.name);
      }
    };
    document.head.appendChild(script)
  } else {
    if (result.value.mapLatitude && result.value.mapLongitude) {
      initMap(result.value.mapLatitude, result.value.mapLongitude, result.value.name);
    }
  }
});

watch(
  () => route.params.id,
  async (newId, oldId) => {
    if (newId !== oldId) {
      await fetchStarMapsById(newId);
      await fetchRandomStarMaps(newId);

      // 🔁 重新初始化地圖
      if (result.value.mapLatitude && result.value.mapLongitude) {
        initMap(result.value.mapLatitude, result.value.mapLongitude, result.value.name);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
);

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
  height: 950px;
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

.map-title{
  color: #cfb0f1;
  font-weight: bold;
}

.map-desc{
  font-size: 20px;
  max-width: 800px;
  margin: 0 auto 15px auto;
  color: #FFFFFF;
}

.btn-back {
  display: inline-block;
  margin-top: 30px;
  padding: 10px 30px;
  color: #fff;
  background: transparent; /* 背景透明 */
  border: 2px solid #ffa500; /* 淡紫色邊框 */
  border-radius: 25px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-back:hover {
  background-color: #ffa500; /* hover 時變主色 */
  color: #1a1a1a; /* 反轉字色 */
  transform: translateY(-2px);
}

/* ===== 觀星地圖卡片 ===== */
.row.row-cols-1.row-cols-md-3.row-cols-lg-4.g-4.my-3 {
    margin-top: 20px;
}

/* 卡片主體 */
.cardDetail {
    border: none;
    border-radius: 1rem;
    background: #6b6b6b52; /* 深色卡片 */
    box-shadow: 0 4px 12px rgba(0,0,0,0.6); /* 卡片陰影 */
    transition: transform 0.3s ease, box-shadow 0.3s ease;
    display: flex;
    flex-direction: column;
    height: 100%;
}

/* 滑鼠移入效果 */
.cardDetail:hover {
    transform: translateY(-5px);
    box-shadow: 0 10px 20px rgba(0,0,0,0.7);
}

/* 圖片區 */
.card-img-container {
    width: 100%;
    height: 200px;
    overflow: hidden;
    border-top-left-radius: 1rem;
    border-top-right-radius: 1rem;
    position: relative;
}

.card-img-container img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.3s ease;
}

.cardDetail:hover img {
    transform: scale(1.1);
    filter: brightness(1.1); /* 略亮 */
}

/* 卡片內容 */
.card-body {
    flex: 1;
    padding: 15px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
}

/* 標題 */
.card-title {
    font-size: 20px;
    font-weight: 600;
    color: #ffffff;
    margin-bottom: 6px;
}

/* 描述文字 */
.card-text {
    color: #F9EDFF;
    font-size: 14px;
}

/* 地址 */
.card-text.fs12px {
    color: #c9c3c3;
    margin-top: auto;
}

/* 按鈕 */
.btn-detail {
    background-color: #6a48b92d;
    color: #1e1e1e;
    font-weight: 500;
    font-size: 14px;
    padding: 5px 12px;
    border-radius: 20px;
    border: none;
    transition: 0.3s;
    margin-top: 10px;
    border: #733DB1 solid 1px;
}

.btn-detail:hover {
    background-color: #733DB1;
    color: #fff;
}

/* 限制文字顯示兩行，多的用 ... */
.text-truncate-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2; /* 顯示 2 行 */
    -webkit-box-orient: vertical;
    overflow: hidden;
}

.text-truncate-1{
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.fs12px{
    font-size:12px;
}
</style>
