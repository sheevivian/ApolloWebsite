<template>
  <div>
    <!-- 固定背景圖區 -->
    <section class="about-hero">
      <div class="overlayAbout">
        <span class="text-center m-0">認識天文館</span>
      </div>
    </section>

    <!-- 主要內容 -->
    <div class="container text-white mt-2 mb-5">
      <BreadCrumb />
      <div class="row align-items-center mb-5">
        <!-- 左側文字區（由左滑入） -->
        <div class="col-lg-5 col-md-12 mb-4 text-center" data-aos="fade-right" data-aos-delay="200">
          <h1 class="fw-bold mb-3" style="font-size: 70px; color: #AE97C7;">
            阿波羅天文館
          </h1>
          <span style="font-size: 20px;">從這裡開始，讓宇宙的光點亮你的好奇心</span>
        </div>

        <!-- 右側圖片區（由右滑入） -->
        <div class="col-lg-7 col-md-12" data-aos="fade-left" data-aos-delay="300">
          <img
            src="../../../public/img/Astronomical_Museum.jpg"
            alt="天文館"
            class="img-fluid rounded-3 shadow"
          />
        </div>
      </div>

      <div class="row align-items-center py-5 justify-content-between mb-4">
        <!-- 左側文字區（由左滑入） -->
        <div class="col-lg-6 col-md-12" data-aos="fade-right" data-aos-delay="300">
          <img
            src="../../../public/img/Museum.jpg"
            alt="天文館"
            class="img-fluid rounded-3 shadow"
          />
        </div>

        <!-- 右側圖片區（由右滑入） -->
        <div class="col-lg-6 col-md-12" data-aos="fade-left" data-aos-delay="200" style="line-height: 1.8;">
          <hr>
          <p style="line-height: 2;">阿波羅天文館成立於2025年，是一座結合科普教育、科研推廣與觀星體驗的現代化天文館。我們相信，每個人都可以仰望星空、探索宇宙的奧秘，從孩子到成人，都能在這裡找到屬於自己的天文樂趣。館名「阿波羅」象徵太陽與光明，也承載著人類對探索未知宇宙的無限熱情。</p>
          <p style="line-height: 2;">我們致力於讓天文不只是專家的領域，而是每個人都能參與的探索旅程。無論是家庭帶著孩子來參觀，還是學生來進行科普學習，阿波羅天文館都提供適合各年齡層的教育資源與互動活動，讓天文知識貼近生活、深入人心。</p>
          <hr>
        </div>
      </div>

      <div class="row align-items-center pt-5 justify-content-between mb-4">
        <!-- 左側文字區（由左滑入） -->
        <div class="col-lg-6 col-md-12" data-aos="fade-right" data-aos-delay="300">
          <hr>
          <h4 style="color: #AE97C7;"><strong>我們的使命與理念：</strong></h4>
          <ol style="line-height: 1.5;">
            <li><strong>普及天文教育</strong><br><p>透過互動式展覽、數位模擬、專題講座與工作坊，讓天文知識深入每位訪客的日常生活。</p></li>
            <li><strong>啟發探索與創新思維</strong><br><p>鼓勵訪客以觀察、提問與實驗的方式探索宇宙，從星空到天文科技，培養科學素養與探索精神。</p></li>
            <li><strong>推動科研與國際交流</strong><br><p>與國內外大學、研究機構合作，進行天文觀測、天體模擬研究，並將研究成果以科普形式分享給大眾。</p></li>
            <li><strong>建立社群與共享資源</strong><br><p>提供天文愛好者與研究者交流平台，舉辦觀星活動、天文攝影比賽與專題講座，促進天文文化的傳播與延續。</p></li>
          </ol>
          <hr>
        </div>

        <!-- 右側圖片區（由右滑入） -->
        <div class="col-lg-6 col-md-12" data-aos="fade-left" data-aos-delay="200">
          <img
            src="../../../public/img/Museum_inside.jpg"
            alt="天文館"
            class="img-fluid rounded-3 shadow"
          />
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import AOS from "aos";
import "aos/dist/aos.css";
import BreadCrumb from "../../components/BreadCrumb.vue";

export default {
  name: "GuideAbout",
  components: {
    BreadCrumb
  },
  mounted() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    AOS.init({
      duration: 1000, // 動畫持續時間 (毫秒)
      once: false,
      mirror: true,
    });
  },
};
</script>

<style scoped>
/* =============== 頁首區（背景圖固定） =============== */
.about-hero {
  position: relative;
  width: 100%;
  height: 450px;
  background-image: url("https://10wallpaper.com/wallpaper/2560x1600/1311/beautiful_night_sky-Night_sky_HD_wallpaper_2560x1600.jpg");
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
  background: rgba(107, 105, 105, 0.24); /* 半透明遮罩 */
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  font-size: 60px;
  font-weight: 500;
  text-align: center;
  letter-spacing: 20px;
}

/* 段落間距 & 取消縮排 */
p {
  margin-bottom: 1em;
  text-indent: 2em;
  /* color: rgba(202, 204, 206, 0.959); */
}
</style>
