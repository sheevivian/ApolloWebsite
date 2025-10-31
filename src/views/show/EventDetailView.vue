<template>
  <div>
    <section class="event-hero">
      <div class="event-hero-overlay">
        <p class="m-0">活動詳情</p>
      </div>
    </section>

    <div class="event-detail-wrapper">
      <div class="container text-white mt-2 mb-5 event-content-area">
        <BreadCrumb />

        <div class="chimei-style-header">
          <h1 class="event-title">奇美音樂節【相會音樂法蘭西】</h1>

          <div class="event-meta-info">
            <div class="meta-item">
              <span class="meta-label">活動期間:</span>
              <span class="meta-value">2024/10/01 - 2024/12/31</span>
            </div>
            <div class="meta-item">
              <span class="meta-label">活動地點:</span>
              <span class="meta-value">奇美博物館 戶外廣場</span>
            </div>
          </div>

          <p class="event-summary">
            奇美博物館擁有全台最美的西洋古典建築外觀，最豐富的西洋繪畫雕塑...
          </p>

          <hr class="chimei-divider">
        </div>

        <div class="event-body-content">
          <h2>活動介紹</h2>
          <p>這裡放置詳細的活動說明文字，使用乾淨的排版和適當的行高。</p>

          <div class="row align-items-start mt-4">
            <div class="col-md-5">
              <img src="/img/event_detail_img.jpg" alt="活動細節圖" class="img-fluid event-detail-img">
            </div>
            <div class="col-md-7 mt-3 mt-md-0">
              <h3>表演內容詳述</h3>
              <p>這是關於音樂會的詳細內容，模擬奇美網站中內容的層次感和可讀性。我們使用較高的行高（line-height）來提升閱讀體驗。</p>
            </div>
          </div>

          <h2 class="mt-5">報名方式</h2>
          <p>請點擊下方的連結或按鈕進行報名。</p>
          <button class="btn btn-primary chimei-button">立即報名</button>

        </div>

      </div>
    </div>
  </div>
</template>

<script setup>
import BreadCrumb from "../../components/BreadCrumb.vue";
// 假設您有使用 Bootstrap 或類似的 Grid 系統 (如 col-md-x, img-fluid)
</script>

<style scoped>
/* =============== 基礎框架 (參考您的原始碼) =============== */
.event-hero {
  position: relative;
  width: 100%;
  height: 450px;
  /* 建議替換成活動專屬的主視覺圖 */
  background: url("/img/eventcover.jpg") center bottom/cover no-repeat;
  background-attachment: fixed;
}

.event-hero-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  /* 略微調整遮罩透明度，讓頂部標題更清晰 */
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  font-size: 40px;
  /* 標題較活動詳情頁內文小 */
  font-weight: 500;
  letter-spacing: 15px;
}

/* =============== 模擬奇美內容區的樣式設計 =============== */

/* 內容主體容器：限制寬度，並使用白色背景模擬內容區塊的突出感 */
.event-content-area {
  /* 奇美頁面內容區的模擬寬度，例如 max-width: 1000px; */
  max-width: 960px;
  padding-top: 40px !important;
  /* 增加與頂部 Hero 區的分離 */
}

/* 1. 奇美風格標題區 */
.chimei-style-header {
  padding: 40px 0;
  /* 奇美網站的風格常在主標題區有較多的留白 */
}

.event-title {
  font-size: 3.5rem;
  /* 模仿奇美頁面頂部大標題的尺寸 */
  font-weight: 800;
  /* 特粗體 */
  margin-bottom: 20px;
  line-height: 1.1;
}

.event-meta-info {
  display: flex;
  gap: 30px;
  /* 使用 Flexbox 分隔不同資訊項 */
  margin-bottom: 25px;
  font-size: 1rem;
}

.meta-label {
  color: #aaa;
  /* 使用淺灰色標籤 */
  margin-right: 5px;
}

.meta-value {
  color: white;
  /* 數值保持白色 */
}

.event-summary {
  font-size: 1.1rem;
  color: #e0e0e0;
  /* 略微柔和的白色/淺灰 */
  line-height: 1.6;
}

.chimei-divider {
  border: none;
  border-top: 1px solid #333;
  /* 在深色背景上使用深灰色分隔線 */
  margin-top: 30px;
}

/* 2. 活動內文區 */
.event-body-content h2 {
  font-size: 2rem;
  font-weight: 700;
  margin-top: 40px;
  margin-bottom: 20px;
  /* 模仿奇美頁面中，內文標題可能帶有顏色點綴，這裡保持簡潔 */
  color: #fff;
}

.event-body-content p {
  font-size: 1.05rem;
  line-height: 1.8;
  /* 增加行高以提高可讀性 */
  color: #ccc;
}

.event-detail-img {
  border-radius: 5px;
  /* 輕微圓角 */
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  /* 輕微陰影 */
}

/* 報名按鈕樣式 (模仿奇美網站的按鈕風格，例如：有邊框的按鈕) */
.chimei-button {
  /* 假設您有自定義的按鈕樣式，這裡只是參考 */
  background-color: transparent;
  color: white;
  border: 1px solid white;
  padding: 10px 30px;
  margin-top: 15px;
  border-radius: 5px;
  transition: all 0.3s ease;
}

.chimei-button:hover {
  background-color: white;
  color: #000;
  /* 懸停時變黑底白字 */
}

/* 響應式調整 (若有使用 Bootstrap 等框架，此處需配合調整) */
@media (max-width: 767px) {
  .event-title {
    font-size: 2.5rem;
  }

  .event-meta-info {
    flex-direction: column;
    gap: 10px;
  }
}
</style>
