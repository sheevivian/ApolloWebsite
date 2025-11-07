<template>
  <div class="page">
    <section class="about-hero">
      <div class="overlayAbout">
        <p class="text-center m-0">活動篩選結果</p>
      </div>
    </section>
    <div class="container text-white mt-2 mb-5">
      <BreadCrumb />
      <div class="event-list-section mt-4">
        <div class="list-header-controls">
          <h3 data-aos="fade-right" data-aos-delay="200">與「{{ currentTag }}」相關的活動</h3>
          <div class="m-titleBox__btn">
            <RouterLink to="/show/event" class="m-arrowRight" data-aos="fade" data-aos-delay="200"><i
                class="fa-solid fa-rocket fa-rotate-270" style="color: #ff5449"></i> 返回活動總覽</RouterLink>
          </div>
        </div>

        <div v-if="loading" style="min-height: 300px; display: flex; align-items: center; justify-content: center;">
          <h4 style="color: #AE97C7;">正在載入活動...</h4>
        </div>

        <template v-else>
          <div v-if="events.length > 0">
            <p data-aos="fade-right" data-aos-delay="200">共 {{ events.length }} 筆精彩活動可供報名</p>
            <div class="m-permanentList">
              <div v-for="event in events" :key="event.id" class="m-permanentList__item" data-aos="flip-right"
                data-aos-delay="200">
                <RouterLink :to="{ name: 'event-detail', params: { no: event.id } }">
                  <div class="m-permanentList__img">
                    <img :src="event.image || '/img/eventcover.jpg'" :alt="event.title" loading="lazy" />
                  </div>
                  <div v-if="event.isFree" class="free-stamp-logo"></div>
                  <div class="m-permanentList__content">
                    <h4>{{ event.title }}</h4>
                    <div class="floorGuide"><i class="fa-solid fa-location-dot" style="color: #ff5449;"></i> {{
                      event.location || "待定" }}</div>
                    <div class="m-expoInfo__date"><i class="fa-solid fa-clock" style="color: #958e98;"></i><span>{{
                      event.startDate ? formatPermanentEventTime(event.startDate) : '時間待定' }}</span></div>
                  </div>
                </RouterLink>
              </div>
            </div>
          </div>
          <div v-else>
            <p>目前沒有符合「{{ currentTag }}」標籤的活動。</p>
          </div>
        </template>

        <div v-if="error" class="alert alert-danger mt-3">錯誤: {{ error }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import BreadCrumb from "../../components/BreadCrumb.vue";
import AOS from "aos";
import "aos/dist/aos.css";

const route = useRoute();
const router = useRouter();
const API = "https://localhost:7231/api";
const currentTag = ref('');
const events = ref([]);
const loading = ref(false);
const error = ref(null);


function toQuery(obj) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null || v === "") continue;
    p.append(k, v);
  }
  return p.toString();
}
async function getJSON(path) {
  const res = await fetch(`${API}${path}`, { method: "GET", headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
const fetchEventsByTag = async (tag) => {
  loading.value = true;
  error.value = null;
  const tagValue = tag ? tag.toString().trim() : '';
  currentTag.value = tagValue || '所有活動';
  events.value = [];
  const queryParams = toQuery({ Tags: tagValue, });
  try {
    const result = await getJSON(`/Events?${queryParams}`);
    events.value = (result?.items || []).map(item => ({
      id: item.no,
      title: item.title,
      image: item.image,
      location: item.location,
      startDate: item.startDate,
      isFree: item.fee == "0"
    }));
    console.log("載入的活動列表:", events.value);
    console.log("活動數量:", events.value.length);
  } catch (e) {
    error.value = e.message || "無法載入活動列表";
  } finally {
    loading.value = false;
  }
};
const initialTag = route.query.tag;
fetchEventsByTag(initialTag);
watch(() => route.query.tag, (newTag) => {
  fetchEventsByTag(newTag);
}, { immediate: false });

function getDayOfWeek(dayIndex) {
  const days = ['日', '一', '二', '三', '四', '五', '六'];
  return `(${days[dayIndex]})`;
}
function formatPermanentEventTime(startDateStr) {
  if (!startDateStr) return '時間待定';
  const startDate = new Date(startDateStr);
  if (isNaN(startDate.getTime())) return '時間格式錯誤';
  const startDayOfWeek = getDayOfWeek(startDate.getDay());
  const startY = startDate.getFullYear();
  const startM = String(startDate.getMonth() + 1).padStart(2, "0");
  const startD = String(startDate.getDate()).padStart(2, "0");
  const startTime = `${String(startDate.getHours()).padStart(2, "0")}:${String(startDate.getMinutes()).padStart(2, "0")}`;
  return `${startY}.${startM}.${startD} ${startDayOfWeek} ${startTime}`;
}

onMounted(() => {
  window.scrollTo({ top: 0, behavior: "smooth" });
  AOS.init({
    duration: 1000,
    once: false,
    mirror: true,
  });
});
</script>

<style scoped>
.page {
  color: #4d4d4d
}

.page__container {
  width: min(1200px, 92%);
  margin: 0 auto;
  padding: 24px 0 56px
}

.page__breadcrumb {
  margin: 12px 0 24px
}

.about-hero {
  position: relative;
  width: 100%;
  height: 450px;
  background: url("/img/eventcover.jpg")center bottom/cover no-repeat;
  background-repeat: no-repeat;
  background-position: center bottom;
  background-size: cover;
  background-attachment: fixed;
}

.overlayAbout {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(107, 105, 105, 0.24);
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  font-size: 60px;
  font-weight: 500;
  text-align: center;
  letter-spacing: 20px;
}

.list-header-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px
}

.m-arrowRight {
  padding: 10px 14px;
  background: transparent;
  border: 2px solid #733db1;
  color: #d4ebff;
  font-size: 14px;
  text-decoration: none;
  transition: all 0.2s;
  white-space: nowrap;
}

.m-arrowRight:hover {
  background: #733db1;
  color: #fff;
}

.s-permanentEvents {
  margin-bottom: 56px
}

.m-permanentList {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px
}

@media(max-width:1024px) {
  .m-permanentList {
    grid-template-columns: repeat(2, 1fr)
  }
}

@media(max-width:640px) {
  .m-permanentList {
    grid-template-columns: 1fr
  }
}

.m-permanentList__item {
  background: #fff;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s;
  position: relative;
  /* <-- 關鍵：允許內部元素使用絕對定位 */
}

.m-permanentList__item:hover {
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.12);
  transform: translateY(-4px);
  background: #733DB1
}

.m-permanentList__item a {
  text-decoration: none;
  color: inherit;
  display: block;
  position: relative
}

.m-permanentList__img {
  width: 100%;
  overflow: visible;
  /* <-- 調整為 visible 確保印章不被裁切 */
}

.m-permanentList__img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s
}

.m-permanentList__item:hover .m-permanentList__img img {
  transform: scale(1.05)
}

.m-permanentList__content {
  padding: 20px
}

.floorGuide {
  font-size: 14px;
  color: #AE97C7;
  margin-bottom: 8px;
  letter-spacing: 1px
}

.m-permanentList__content h4 {
  margin: 0 0 12px;
  font-size: 18px;
  font-weight: 600;
  color: #333;
  transition: color 0.3s
}

.m-permanentList__item:hover .m-permanentList__content {
  color: #fff
}

.m-permanentList__item:hover .m-permanentList__content h4 {
  color: #fff
}

.m-permanentList__item:hover .floorGuide {
  color: #fff
}

.m-expoInfo__date i {
  margin-right: 8px;
  font-style: normal;
  color: #958E98
}

.m-expoInfo__date.hover i {
  color: #fff !important
}

.m-expoInfo__date span {
  color: #666
}

.m-permanentList__item:hover .m-expoInfo__date span {
  color: #fff
}

.free-stamp-logo {
  position: absolute;
  bottom: 10px;
  right: 10px;
  width: 70px;
  height: 70px;
  z-index: 5;
  background: url("/img/freelogo.png") center center / contain no-repeat;
  transform: rotate(15deg);
  opacity: 0.95;
}
</style>
