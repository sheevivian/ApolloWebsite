<template>
  <div>
    <!-- 固定背景圖區 -->
    <section class="about-hero">
      <div class="overlayAbout">
        <p class="text-center m-0">線上觀星</p>
      </div>
    </section>

    <div class="container text-white mt-2 mb-5">
      <BreadCrumb />
      <div class="intro text-center">
        <h2 class="fw-bold" style="color: #AE97C7;">探索星空的奧秘</h2>
        <p>
          線上觀星程式讓你隨時隨地探索夜空的奧秘
          <br>
          無論是天文新手還是星空愛好者，都能輕鬆掌握星空知識，感受宇宙的奇妙魅力
        </p>
      </div>

      <div style="text-align: center;">
        <iframe
          src="https://stellarium-web.org/"
          width="100%"
          height="800px"
          style="border:none;"
          allowfullscreen
          allow="fullscreen">
        </iframe>
      </div>

      <!-- 特色功能區塊 -->
      <div class="features container">
        <div class="feature">
          <h3>即時星空互動</h3>
          <p>點擊星座、行星和星系，即可查看詳細資訊，星空互動性十足，觀星更生動有趣。</p>
        </div>
        <div class="feature">
          <h3>日期與時間控制</h3>
          <p>模擬過去、現在與未來的星空，隨時調整觀測時間，體驗星空隨時間變化的魅力。</p>
        </div>
        <div class="feature">
          <h3>個人化觀測位置</h3>
          <p>設定你的觀測地點，即可看到該地點的真實夜空，無論身在何處，都能仰望專屬星空。</p>
        </div>
        <div class="feature">
          <h3>教育與探索</h3>
          <p>結合星座故事、行星知識與天文小百科，讓天文探索更有趣，適合學生與星空愛好者使用。</p>
        </div>
      </div>

      <section class="stella-note text-center">
        <p>
          本頁線上觀星程式由
          <a href="https://stellarium-web.org/" target="_blank" rel="noopener noreferrer">
            Stellarium Web
          </a>
          提供，僅供學習與觀賞使用。
        </p>
      </section>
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
  background-image: url("https://www.photoeyes.com.tw/wp-content/uploads/2015/09/night-sky-stars.jpg");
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
  background: rgba(107, 105, 105, 0.418); /* 半透明遮罩 */
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  font-size: 60px;
  font-weight: 500;
  text-align: center;
  letter-spacing: 20px;
}

.stella-page {
  font-family: 'Noto Sans TC', sans-serif;
  color: #fff;
  background-color: #0b0c1a;
  padding: 40px 20px;
}

.text-center {
  text-align: center;
}

.intro h2 {
  font-size: 36px;
  margin-bottom: 16px;
}

.intro p {
  font-size: 18px;
  line-height: 1.6;
  max-width: 800px;
  margin: 0 auto 24px auto;
}

.features {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 24px;
  margin: 50px 0 30px 0;
}

.feature {
  background-color: #1d1d1d;
  padding: 20px;
  border-radius: 10px;
  flex: 1 1 250px;
  max-width: 300px;
}

.feature h3 {
  font-size: 20px;
  margin-bottom: 12px;
  color: #D4EBFF;
}

.feature p {
  font-size: 14px;
  line-height: 1.5;

}

.stella-note {
  font-size: 14px;
  color: #ccc;
  margin-top: 20px;
}
.stella-note a {
  color: #ffb400;
  text-decoration: none !important;
}
.stella-note a:hover {
  color: #ffa500;
}
</style>
