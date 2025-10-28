<template>
  <div>
    <!-- 固定背景圖區 -->
    <section class="about-hero">
      <div class="overlayAbout">
        <p class="text-center m-0">常見問題</p>
      </div>
    </section>

    <div class="container text-white mt-2 mb-5">
      <BreadCrumb />

    </div>
  </div>
</template>

<script setup>
import BreadCrumb from "../../components/BreadCrumb.vue";
import { onMounted, ref } from "vue";

const baseFaqsUrl = "https://localhost:7231"
const getFaqs = ref([])

onMounted(()=>{
  GetFaqsList()
});

async function GetFaqsList() {
  try{
    const url = `${baseFaqsUrl}/api/Faqs`;
    const res = await fetch(url);
    if(!res.ok) {
      alert("API取得失敗");
      getFaqs.value = []
      return;
    }
    const data = await res.json();
    getFaqs.value = data;
    console.log(getFaqs);
  }
  catch (error){
    console.error(error);
  }
}

</script>

<style scoped>
/* =============== 頁首區（背景圖固定） =============== */
.about-hero {
  position: relative;
  width: 100%;
  height: 450px;
  background-image: url("https://images.pexels.com/photos/25945248/pexels-photo-25945248.jpeg");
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
</style>
