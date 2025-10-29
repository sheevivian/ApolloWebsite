<template>
  <div>
    <!-- 固定背景圖區 -->
    <section class="about-hero">
      <div class="overlayAbout">
        <p class="text-center m-0">關於我們</p>
      </div>
    </section>

    <!-- 主要內容 -->
    <div class="container text-white mt-2 mb-5">
      <BreadCrumb />
      <p style="font-size: 24px;">這裡是關於我們的內容。</p>
      <p>往下滾動時，背景圖會保持不動。</p>
      <p>可以放介紹、團隊資訊、願景等。</p>
    </div>
  </div>
</template>

<script>
import BreadCrumb from "../components/BreadCrumb.vue";

export default {
  name: "AboutPage",
  components: {
    BreadCrumb
  },
};
</script>

<style scoped>
/* =============== 頁首區（背景圖固定） =============== */
.about-hero {
  position: relative;
  width: 100%;
  height: 450px;
  background: url("../../public/img/About.png") no-repeat center center;
  background-size: cover;
  background-attachment: fixed; /* ✅ 背景固定 */
  overflow: hidden;
}

/* 遮罩與文字 */
.overlayAbout {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(107, 105, 105, 0.151); /* 半透明遮罩 */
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
