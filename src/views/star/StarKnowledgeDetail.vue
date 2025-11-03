<template>
  <div>
    <!-- 固定背景圖區 -->
    <section class="about-hero" :style="{
    backgroundImage: result.images && result.images.length ? `url(${result.images[0]})` : 'url()'
  }">
    </section>

     <!-- 漸變遮罩 -->
    <div class="gradient-overlay text-white">
      <p class="newStyle">{{ result.title }}</p>
    </div>

    <div class="container text-white mt-2 mb-5 ">
      <div class="d-flex justify-content-between align-items-center mb-3">
        <BreadCrumb :lastTitle="result.category"/>
        <span class="publish-time">發布日期：{{ formatDate(result.publishDate) }}</span>
      </div>
      <hr>
      <div class="news-text text-white" v-html="sanitizeContent(result.content)"></div>
      <hr>

      <div class="container text-white mt-5 mb-4">
        <div class="col-lg-12 col-md-12" data-aos="fade-right" data-aos-delay="300">
          <!-- 延伸閱讀區 -->
          <div class="container text-white mt-5 mb-4">
            <h2 class="map-title mb-4 text-center">延伸閱讀｜最新宇宙新知</h2>

            <div class="d-flex justify-content-center w-100">
              <div class="d-flex flex-wrap gap-4 justify-content-center">
                <div
                  v-for="(item, index) in thirdNews"
                  :key="item.no"
                  style="width:378px"
                  data-aos="fade-up"
                  :data-aos-delay="index * 100"
                >
                  <div style="width:378px; height:250px;">
                    <div
                      class="card shadow-sm card-hover position-relative card-clickable rounded-4"
                      style="width:378px; height:250px; overflow:hidden;"
                      @click="goDetail(item.no)"
                    >
                      <!-- 只顯示第一張圖片 -->
                      <img
                        :src="item.images && item.images.length ? item.images[0] : '/img/nophoto.jpg'"
                        class="d-block w-100 h-100"
                        style="object-fit:cover;"
                      />

                      <!-- 左上角類型 -->
                      <div class="card-category-overlay fw-bold">
                        {{ item.category }}
                      </div>

                      <!-- 半透明標題 -->
                      <div class="card-title-overlay">
                        <span class="card-title-text text-start">{{ item.title }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="d-flex justify-content-center">
          <button class="btn-back" @click="goBack"><i class="fa-solid fa-arrow-left me-2"></i> 回到 宇宙新知</button>
        </div>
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

const baseFaqsUrl = "https://localhost:7231/api/News"
const result = ref({})
const thirdNews = ref({})
const route = useRoute()
const id = route.params.id;
const router = useRouter()
const goBack = () => {
  router.push('/star/knowledge')
}

//呼叫單個景點API
async function fetchStarKnowledgeById(id) {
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

//推薦API
async function fetchThirdNews(excludeId) {
  try {
    const res = await fetch(`${baseFaqsUrl}/Knowledge/news3/${excludeId}`);
    if (!res.ok) {
      alert("推薦API取得失敗");
      thirdNews.value = [];
      return;
    }
    const data = await res.json();
    console.log(data)
    thirdNews.value = data;
  } catch (error) {
    console.error(error);
  }
}

//換StarDetail
function goDetail(id) {
  router.push({ name: "starknowledgeDetail", params: { id } });
}

function sanitizeContent(html) {
  const div = document.createElement("div");
  div.innerHTML = html;
  const imgs = div.querySelectorAll("img");
  imgs.forEach(img => {
    img.removeAttribute("width");
    img.removeAttribute("height");
    img.style.width = "100%"; // 強制適應父元素
    img.style.height = "auto";
  });

  // 處理 <p> 樣式
  const ps = div.querySelectorAll("p");
  ps.forEach(p => {
    p.removeAttribute("style");  // 移除內聯樣式
  });
  return div.innerHTML;
}

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return `${d.getFullYear()}/${(d.getMonth()+1).toString().padStart(2,'0')}/${d.getDate().toString().padStart(2,'0')}`;
}

onMounted(async ()=>{
  window.scrollTo({ top: 0, behavior: 'smooth' });

  AOS.init({
    duration: 1000,
    once: false,
    mirror: true,
  });

  await fetchStarKnowledgeById(id)
  await fetchThirdNews(id)
})

watch(
  () => route.params.id,
  async (newId, oldId) => {
    if (newId !== oldId) {
      await fetchStarKnowledgeById(newId)
      await fetchThirdNews(newId)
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
  height: 950px;
  background-repeat: no-repeat;
  background-position: center bottom;
  background-size: cover;
  background-attachment: fixed;
}

/* 漸變遮罩 */
.gradient-overlay {
  position: absolute;
  top: 750px; /* 從背景區底部開始，可以調整 */
  left: 0;
  width: 100%;
  height: 200px; /* 漸變高度，可調整 */
  background: linear-gradient(to top, rgba(0, 0, 0, 1), rgba(0, 0, 0, 0));
  pointer-events: none; /* 不遮擋滑鼠事件 */
  z-index: 1;
}

.newStyle{
  margin: 40px 100px 0px 100px;
  font-size: 55px;
  font-weight: bolder;
}

.publish-time{
  font-size: 16px;
  color: #ffffffce; /* 可自定義顏色 */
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

.map-title{
  color: #cfb0f1;
  font-weight: bold;
}

.btn-back:hover {
  background-color: #ffa500; /* hover 時變主色 */
  color: #1a1a1a; /* 反轉字色 */
  transform: translateY(-2px);
}

.card{
  border: none !important;
}

.card-hover {
  position: relative;
  overflow: hidden;
  cursor: pointer;
}

.card-hover:hover {
  transform: translateY(-5px);
}

.card-hover .card-title-overlay {
  position: absolute;
  bottom: 0; /* 改成固定在底部，直接顯示標題 */
  left: 0;
  width: 100%;
  height: 80px; /* 高度剛好容納兩行文字 */
  background: linear-gradient(to top, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0) 80%);
  color: white;
  display: flex;
  align-items: center;
  padding: 0 10px;
  font-weight: bold;
}

.card-category-overlay {
  position: absolute;
  top: 20px;
  left: 0;
  background: #ffb84c;
  padding: 5px 12px;
  border-radius: 0 12px 12px 0;
  font-size: 0.9rem;
  font-weight: 500;
  transform: translateX(-100%);
  transition: transform 0.4s ease;
}

.card-title-text{
  margin:  5px 10px;
  font-size: 18px;
}

.card-hover:hover .card-category-overlay {
  transform: translateX(0);
}

.spanHeight {
  display: -webkit-box;
  -webkit-line-clamp: 2; /* 限制顯示 2 行 */
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  word-break: break-word;
}
</style>

<style>
.news-text img {
  max-width: 100% !important;   /* 不超過父元素寬度 */
  width: 80% !important;       /* 強制等比例縮放 */
  height: auto !important;      /* 保持比例 */
  border-radius: 18px;
  display: block;
  margin: 30px auto;
}

.news-text h3 {
  color: #AE97C7;
  padding: 0 10px;
}

.news-text h4 {
  color: #ffb400;
  padding: 0 30px;
}

.news-text p {
  font-size: 20px !important;
  line-height: 1.8 !important;
  margin-bottom: 0px !important;
  padding: 0 50px;
  text-indent: 2em; /* 第一行縮排兩個字 */
  text-align: justify;
}

.news-text ul {
  font-size: 16px !important;
  line-height: 1.8 !important;
  margin-bottom: 0px !important;
  padding: 0 70px;
}
</style>
