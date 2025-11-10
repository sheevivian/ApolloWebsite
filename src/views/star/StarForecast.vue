<template>
  <div>
    <section class="about-hero">
      <div class="overlayAbout">
        <p class="text-center m-0">天氣&天象預報</p>
      </div>
    </section>

    <div class="container text-white mt-2 mb-5 position-relative">
      <div class="position-absolute" style="right: -280px; top: 5px; display: flex;">
        <button
          type="button"
          class="fw-bold fs-6 d-flex justify-content-center align-items-center input-btn"
          style="width:40px; height:40px; border-radius:50%; border: 1px solid #D0CBCB;"
          @click="inputCity1">
          <i class="fa-solid fa-wand-sparkles"></i>
        </button>
        <button
          type="button"
          class="fw-bold fs-6 d-flex justify-content-center align-items-center input-btn"
          style="width:40px; height:40px; border-radius:50%; border: 1px solid #D0CBCB;"
          @click="inputCity2">
          <i class="fa-solid fa-wand-sparkles"></i>
        </button>
        <button
          type="button"
          class="fw-bold fs-6 d-flex justify-content-center align-items-center input-btn"
          style="width:40px; height:40px; border-radius:50%; border: 1px solid #D0CBCB;"
          @click="inputCity3">
          <i class="fa-solid fa-wand-sparkles"></i>
        </button>
      </div>
      <BreadCrumb />
      <!-- 搜尋地點 -->
      <div class="search-box mb-0">
        <input
          id="cityInput"
          type="text"
          placeholder=""
          v-model="query"
          @keyup.enter.prevent="searchLocation"
          required
        />
        <label for="cityInput">城市</label>
        <button class="btnSearch" @click="searchLocation">搜尋</button>
      </div>
      <div class="row align-items-end">
        <!-- 左側文字區（由左滑入） -->
        <div class="col-lg-4 col-md-12 mb-4 position-relative" data-aos="fade-right" data-aos-delay="500">
          <h4 style="margin-top: 25px;" class="mx-2"><strong class="mx-2 cityColor" style="font-size: 30px;">{{ cityName }}</strong> 目前天氣</h4>

          <div class="weatherCard" id="Weather" :style="{ backgroundImage: `url(${weatherBackground})` }">
            <!-- 顯示天氣 -->
            <div class="weather-wrap" v-if="weather.main">
              <div class="location-box">
                <!-- 中文城市名稱 -->
                <div class="location">{{ cityName }}</div>
                <div class="date m-0">{{ currentDate }}</div>
              </div>
              <div class="weather-box">
                <div class="temperature">{{ Math.round(weather.main.temp) }}°C</div>
                <div class="weather">{{ weather.weather[0].description }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- 右側地圖區（由右滑入） -->
        <div class="col-lg-8 col-md-12 mb-4" data-aos="fade-left" data-aos-delay="100">
          <h4 style="margin-top: 25px;" class="mx-2">未來4日天氣及天象預報</h4>

          <div class="forecast-container">
            <div class="forecast-card" v-for="(day, index) in weatherForecast" :key="index">
              <h3 class="date">
                {{ day.displayDate.month }}月{{ day.displayDate.day }}日
              </h3>

              <!-- 最高最低溫 -->
              <div class="temp-bar mb-2 mx-2">
                <span class="min-temp">{{ day.minTemperature.degrees }}°C</span>
                <div class="bar-container">
                  <div class="bar">
                  </div>
                </div>
                <span class="max-temp">{{ day.maxTemperature.degrees }}°C</span>
              </div>

              <!-- 白天預報 -->
              <div class="forecast-section">
                <h5>白天</h5>
                <img
                  class="weather-icon"
                  :src="`${day.daytimeForecast.weatherCondition.iconBaseUri}.png`"
                  :alt="weatherMap[day.daytimeForecast.weatherCondition.description.text] || day.daytimeForecast.weatherCondition.description.text"/>

                <p class="mb-2">{{ weatherMap[day.daytimeForecast.weatherCondition.description.text] || day.daytimeForecast.weatherCondition.description.text }}</p>
                <p class="mb-2">降雨機率：{{day.daytimeForecast.precipitation.probability.percent}}%</p>
                <p class="mb-1">雲量：{{ day.daytimeForecast.cloudCover }}%</p>
              </div>

              <!-- 夜間預報 -->
              <div class="forecast-section night">
                <h5>晚上</h5>
                <img class="weather-icon"
                 :src="`${day.nighttimeForecast.weatherCondition.iconBaseUri}.png`"
                 :alt="weatherMap[day.nighttimeForecast.weatherCondition.description.text] || day.nighttimeForecast.weatherCondition.description.text" />

                <p class="mb-2">{{ weatherMap[day.nighttimeForecast.weatherCondition.description.text] || day.nighttimeForecast.weatherCondition.description.text }}</p>
                <p class="mb-2">降水機率：{{ day.nighttimeForecast.precipitation.probability.percent }}%</p>
                <p class="mb-1">雲量：{{ day.nighttimeForecast.cloudCover }}%</p>
              </div>

              <!-- 太陽與月亮事件 -->
              <div class="astro-cards">
                <div class="astro-card">
                  <p class="m-0 fs-6">日出：{{ formatTime(day.sunEvents.sunriseTime) }}</p>
                  <p class="m-0 fs-6">日落：{{ formatTime(day.sunEvents.sunsetTime) }}</p>
                </div>

                <div class="astro-card position-relative">
                  <p class="m-0 fs-6">月出：{{ day.moonEvents?.moonriseTimes?.[0] ? formatTime(day.moonEvents.moonriseTimes[0]) : '-' }}</p>
                  <p class="m-0 fs-6">月落：{{ day.moonEvents?.moonsetTimes?.[0] ? formatTime(day.moonEvents.moonsetTimes[0]) : '-' }}</p>

                  <div class="moon-phase position-self">
                    <span class="emoji fs-2">{{ getMoonPhaseIcon(day.moonEvents.moonPhase) }}</span>
                    <p>{{ moonPhase[day.moonEvents.moonPhase] || day.moonEvents.moonPhase }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import BreadCrumb from "../../components/BreadCrumb.vue";
import { ref,onMounted, computed } from "vue";
import AOS from "aos"
import "aos/dist/aos.css"
import dayjs from 'dayjs'
import advancedFormat from 'dayjs/plugin/advancedFormat'
dayjs.extend(advancedFormat)

// ✅ 改用 Vite 環境變數
const apiKeyWeather = import.meta.env.VITE_WEATHER_KEY;
const apiKeyGoogle = import.meta.env.VITE_GOOGLE_KEY;
const baseWeatherUrl = "https://api.openweathermap.org/data/2.5/weather?";
const query = ref("")
const weather = ref({}) //目前天氣參數
const cityName = ref(""); // 中文城市名稱
const weatherForecast = ref({}) //每日天氣預報參數
// ✅ 用 computed() 取代原本的 computed 區塊
const currentDate = computed(() => dayjs().format('YYYY年MM月DD日'))

function fixCityName(name) {
  const cityFix = {
    "桃园市": "桃園市",
    // 如果有其他簡體地名，也可以加在這裡
  };
  return cityFix[name] || name; // 有對應就用繁體，沒對應就原樣
}

// ---------------------
// 初始取得使用者位置
// ---------------------
onMounted(() => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
  AOS.init({
    duration: 1000,
    once: true,
    offset: 0            // 不需要滾動就觸發
  })

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        fetchWeatherByLatLon(latitude, longitude);
        fetchWeatherforecast(latitude, longitude)
      },
      (err) => {
        console.warn("無法取得位置:", err);
      }
    );
  }
});

// ---------------------
// 取得目前天氣
// ---------------------
async function fetchWeatherByLatLon(lat, lon) {
  try {
    // 天氣 API
    const url = `${baseWeatherUrl}lat=${lat}&lon=${lon}&units=metric&lang=zh_tw&appid=${apiKeyWeather}`;
    const res = await fetch(url);
    const data = await res.json();
    if (data.cod !== 200) {
      alert("查無此地區天氣");
      weather.value = {};
      return;
    }
    weather.value = data;

    // 反向地理編碼取得中文城市名稱
    // 原本反向地理編碼
    const geoUrl = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lon}&key=${apiKeyGoogle}&language=zh-TW`;
    const geoRes = await fetch(geoUrl);
    const geoData = await geoRes.json();
    if (geoData.status === "OK" && geoData.results.length > 0) {
      cityName.value = getCity(geoData); // ✅ 只取城市+區
    } else {
      cityName.value = data.name;
    }
  } catch (error) {
    console.error("取得天氣或地名失敗：", error);
    weather.value = {};
    cityName.value = "";
  }
}

// ---------------------
// 使用者輸入地點搜尋
// ---------------------
async function searchLocation() {
  if (!query.value) return;
  try {
    // 正向地理編碼
    const geoUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
      query.value
    )}&key=${apiKeyGoogle}&language=zh-TW`;
    const res = await fetch(geoUrl);
    const data = await res.json();

    if (data.status !== "OK" || !data.results.length) {
      alert("查無此地點");
      return;
    }

    const location = data.results[0].geometry.location;
    cityName.value = getCity(data); // ✅ 只取城市+區
    await fetchWeatherByLatLon(location.lat, location.lng);
    await fetchWeatherforecast(location.lat, location.lng);

    // ✅ 重新初始化 AOS 讓新元素可以動畫
    AOS.refreshHard();
  } catch (error) {
    console.error("Google 地理編碼錯誤：", error);
  }
}

// 取得城市中文名稱（只取市／省）
function getCity(geoData) {
  if (!geoData || !geoData.results || geoData.results.length === 0) return "";

  const components = geoData.results[0].address_components;
  let city = "";

  components.forEach((c) => {
    if (c.types.includes("administrative_area_level_1")) {
      city = c.long_name; // 台北市、北京市...
    }
  });
  console.log(fixCityName(city))
  return fixCityName(city);
}

const weatherBackgrounds = {
  Clear: "/img/Weather/Clear.png",
  Clouds: "/img/Weather/Clouds.jpg",
  Rain: "/img/Weather/Rain.jpg",
  Snow: "/img/Weather/Snow.jpg",
  Thunderstorm: "/img/Weather/Thunderstorm.jpg",
  Mist: "/img/Weather/Mist.jpg",
  Drizzle: "/img/Weather/Rain.jpg",
  Fog: "/img/Weather/Mist.jpg"
};

// 計算目前天氣背景
const weatherBackground = computed(() => {
  if (!weather.value.weather) return "/img/Weather/Clean.png"; // 預設圖
  const main = weather.value.weather[0].main; // Clouds / Rain / Clear ...
  return weatherBackgrounds[main] || "/img/Weather/Clean.png";
});

// ---------------------
// 取得每日天氣預報
// ---------------------
async function fetchWeatherforecast(lat, lon) {
  try {
    // Google天氣 API
    const url = `https://weather.googleapis.com/v1/forecast/days:lookup?key=${apiKeyGoogle}&location.latitude=${lat}&location.longitude=${lon}&days=4`;
    const res = await fetch(url);
    const data = await res.json();
    console.log(data)
    // ✅ 改用 forecastDays 判斷
    if (!data.forecastDays || data.forecastDays.length === 0) {
      alert("此地區無法取得天氣預報");
      weatherForecast.value = {};
      return;
    }

    weatherForecast.value = data.forecastDays;

  } catch (error) {
    console.error("取得天氣或地名失敗：", error);
    weatherForecast.value = {};
    cityName.value = "";
  }
}

// 將 ISO 字串或 Date 轉成 HH:mm 格式
function formatTime(dateTimeStr) {
  if (!dateTimeStr) return "-"
  return dayjs(dateTimeStr).format("HH:mm")
}

const weatherMap = {
  "Clear": "晴朗無雲",
  "Sunny":"陽光普照",
  "Partly sunny": "部分晴朗",
  "Partly cloudy": "局部多雲",
  "Cloudy": "多雲",
  "Rain": "雨",
  "Light rain": "細雨",
  "Snow": "雪",
  "Thunderstorm": "雷陣雨",
  "Drizzle":"毛毛雨",
  "Haze": "霧霾",
  "Fog": "霧",
  "Overcast": "陰天",
  "Mostly cloudy": "多雲時晴",
  "Mostly sunny": "晴時多雲",
  "Rain showers": "陣雨",
  "Heavy rain":"豪大雨",
  "Clear with periodic clouds":"晴時多雲",
  "Rain and snow": "雨雪交加",
  "Snow showers":"短暫降雪",
};

const moonPhase = {
  "WAXING_CRESCENT": "眉月",
  "FIRST_QUARTER":"上弦月",
  "WAXING_GIBBOUS": "盈凸月",
  "NEW_MOON": "新月",
  "FULL_MOON": "滿月",
  "WANING_GIBBOUS": "虧凸月",
  "LAST_QUARTER": "下弦月",
  "THIRD_QUARTER": "下弦月",
  "WANING_CRESCENT": "殘月",
};

function getMoonPhaseIcon(phase) {
  const icons = {
    "NEW_MOON": "🌑",
    "WAXING_CRESCENT": "🌒",
    "FIRST_QUARTER": "🌓",
    "WAXING_GIBBOUS": "🌔",
    "FULL_MOON": "🌕",
    "WANING_GIBBOUS": "🌖",
    "LAST_QUARTER": "🌗",
    "THIRD_QUARTER": "🌗",
    "WANING_CRESCENT": "🌘",
  };
  return icons[phase] || "❓";
}

function inputCity1(){
  query.value = "紐約";
  searchLocation()
}

function inputCity2(){
  query.value = "哈默菲斯特";
  searchLocation()
}

function inputCity3(){
  query.value = "舊金山";
  searchLocation()
}
</script>

<style scoped>
/* =============== 頁首區（背景圖固定） =============== */
.about-hero {
  position: relative;
  width: 100%;
  height: 450px;
  background-image: url("https://images.pexels.com/photos/55787/pexels-photo-55787.jpeg");
  background-repeat: no-repeat;
  background-position: center bottom;
  background-size: cover;
  background-attachment: fixed;
}

/* 遮罩與文字 */
.overlayAbout {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(107, 107, 107, 0.082);
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  font-size: 60px;
  font-weight: 500;
  text-align: center;
  letter-spacing: 20px;
}

.weatherCard{
  height: 730px;
  width: auto;
  background-color: #dbdada4d;
  border-radius: 15px;
  text-align: center;
}

#Weather{
  background-size: cover;
  background-position: 50%;
  transition: 0.5s;
}

.weather-wrap{
  color: rgb(63, 62, 62);
  display: inline-block;
  padding: 10px 50px 0px 50px;
  background-color: #ece9e981;
  border-radius: 15px;
  box-shadow: 3px 5px rgba(0, 0, 0, 0.15);
  text-align: center;
  position: relative;
  top: 80px
}

.location-box .location {
  font-size: 25px;
  font-weight: 500;
}

.location-box .date {
  font-size: 16px;
  font-weight: 300;
}

.weather-box .temperature {
  font-size: 80px;
  font-weight: 900;
}

.weather-box .weather {
  font-size: 20px;
  position: relative;
  font-weight: 700;
  bottom: 20px;
}

.forecast-container {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 15px;
  color: #fff;
}

.forecast-card {
  background: rgba(255, 255, 255, 0.15);
  border-radius: 15px;
  padding: 10px;
  width: 200px;
  text-align: center;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(6px);
  transition: transform 0.3s ease;
}

.forecast-card:hover {
  transform: translateY(-6px);
}

.weather-icon {
  width: 70px;
  height: 70px;
  margin: 10px 0;
}

.forecast-section {
  background: rgba(255, 255, 255, 0.144);
  border-radius: 12px;
  margin-bottom: 10px;
  padding: 10px;
}

.forecast-section.night {
  background: rgba(0, 0, 50, 0.527);
}

.astro-info {
  font-size: 13px;
  margin-top: 8px;
  line-height: 1.6;
}

.date {
  font-weight: bold;
  font-size: 18px;
  margin-bottom: 10px;
}

.temp-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 5px 0;
  font-size: 14px;
}

.bar-container {
  flex: 1;
  height: 8px;
  position: relative;
}

.bar {
  width: 100%;
  height: 8px;
  border-radius: 4px;
  background: linear-gradient(90deg, #49aaff, #fd8888); /* 漸層效果 */
  position: relative;
}

.astro-cards {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 12px;
}

.astro-card {
  background-color: #79767634;
  flex: 1 1 50%;
  border-radius: 15px;
  padding: 10px 20px;
  text-align: left;
  font-size: 14px;
  height: 75px;

  /* 垂直置中核心 */
  display: flex;
  flex-direction: column;
  justify-content: center;  /* 垂直置中 */
  align-items: flex-start;  /* 左對齊文字 */
}

.astro-card h5 {
  margin-bottom: 6px;
}

.moon-phase {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.position-self{
  position: absolute;
  right: 10px !important;
  top: 0px !important;
}

.cityColor{
  color: #d1b4f0;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 10px;
  position: relative;
  margin-bottom: 20px;
}

.search-box{
  position: relative;
  flex: 1;
}

.search-box input {
  width: 100%;
  border: none;
  border-bottom: 2px solid #ccc;
  background: transparent;
  padding: 12px 0 6px;
  color: #fff;
  font-size: 18px;
  transition: all 0.3s ease;
}

.search-box input:focus {
  border-color: #b294ff;
  outline: none;
}

/* 標籤 */
.search-box label {
  position: absolute;
  left: 0;
  top: 12px;
  color: #aaa;
  font-size: 18px;
  pointer-events: none;
  transition: all 0.3s ease;
}

/* 聚焦或有值時，標籤上移縮小 */
.search-box input:focus + label,
.search-box input:not(:placeholder-shown) + label {
  top: -10px;
  font-size: 14px;
  color: #b294ff;
}

/* 搜尋按鈕 */
.btnSearch {
  width: 120px;
  background-color: #b294ff00;
  border:#b294ff solid 2px;
  color: #fff;
  font-size: 16px;
  padding: 8px;
  border-radius: 8px;
  cursor: pointer;
  transition: 0.3s;
}

.btnSearch:hover {
  background-color: rgba(157, 122, 255, 0.397);
}

.input-btn{
  background-color: transparent;
  color: #ffffff;
  border: 2px solid #d0a1ff !important;
  margin-left: 10px;
}

.input-btn:hover{
  background-color: #a95bf760;
}
</style>
