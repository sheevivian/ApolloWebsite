<template>
  <div>
    <section class="about-hero">
      <div class="overlayAbout">
        <p class="text-center m-0">關於我們</p>
      </div>
    </section>

    <div class="container text-white mt-2 mb-5">
      <BreadCrumb />

      <h2 class="astro-section-title text-center mt-5 mb-5">
        探索宇宙的引領者
      </h2>

      <div class="team-list-astro-grid">
        <div
          v-for="(member, index) in teamMembers"
          :key="index"
          class="astro-member-card"
        >
          <div class="astro-member-photo-wrapper">
            <img :src="member.photo" :alt="member.name" />
          </div>
          <div class="astro-member-info">
            <h3 style="font-weight: bold;">{{ member.name }}</h3>
            <span class="astro-role-tag">{{ member.role }}</span>
            <p>{{ member.description }}</p>
            <button
              @click="openDetailImage(member.detailImage)"
              class="btn-sm rounded-pill mt-2 btn-detail text-light"
              v-if="member.detailImage"
            >
              詳細內容
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 圖片彈窗覆蓋層 -->
    <div v-if="currentDetailImage" class="image-overlay" @click="closeDetailImage">
      <div class="image-container" @click.stop>
        <img :src="currentDetailImage" alt="Detail" />
        <button class="close-overlay" @click="closeDetailImage">×</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import BreadCrumb from "../components/BreadCrumb.vue";

// 彈窗狀態
const currentDetailImage = ref('');

// 開啟彈窗
const openDetailImage = (imageUrl) => {
  currentDetailImage.value = imageUrl;
};

// 關閉彈窗
const closeDetailImage = () => {
  currentDetailImage.value = '';
};

const teamMembers = [
  {
    name: "徐采薇",
    photo: "https://img.gogoshop.cloud/972b1b66/kl7AMvknsrZ.jpg",
    role: "前端工程師",
    description: "Alice 是我們的前端工程師，專注於 Vue 3 與 UI/UX 設計，熱愛打造流暢的使用者體驗。",
    detailImage: "https://img.cooljapan-videos.com/files/articles/epe0y86g/thumbnail/89df613616394ce26ec06ced91cad8dae465aba2.jpg.webp"
  },
  {
    name: "李澐",
    photo: "https://img.gogoshop.cloud/972b1b66/kl7AMvknsrZ.jpg",
    role: "後端高手",
    description: "Bob 是後端高手，熟悉 Node.js 與 .NET，負責 API 與資料庫設計，確保系統穩定運作。",
    detailImage: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSlLRd466n5SY8P8rNg4MGIjm6JhBU096tl-Q&s"
  },
  {
    name: "洪懿萱",
    photo: "https://img.gogoshop.cloud/972b1b66/kl7AMvknsrZ.jpg",
    role: "全端開發",
    description: "Carol 擅長全端開發與雲端部署，能快速解決各種技術問題，並提升專案效率。",
    detailImage: "https://img.cooljapan-videos.com/files/articles/epe0y86g/thumbnail/89df613616394ce26ec06ced91cad8dae465aba2.jpg.webp"
  },
  {
    name: "李潔",
    photo: "https://img.gogoshop.cloud/972b1b66/kl7AMvknsrZ.jpg",
    role: "後端高手",
    description: "David 負責資料庫架構與伺服器優化，是穩定系統的幕後功臣。",
    detailImage: "https://img.cooljapan-videos.com/files/articles/epe0y86g/thumbnail/89df613616394ce26ec06ced91cad8dae465aba2.jpg.webp"
  },
  {
    name: "蔡愷芳",
    photo: "https://img.gogoshop.cloud/972b1b66/kl7AMvknsrZ.jpg",
    role: "專案經理",
    description: "Eve 擅長跨部門溝通與專案管理，確保每個環節順利進行。",
    detailImage: "https://img.cooljapan-videos.com/files/articles/epe0y86g/thumbnail/89df613616394ce26ec06ced91cad8dae465aba2.jpg.webp"
  }
];
</script>

<style scoped>
/* =============== 頁首區（背景圖固定） =============== */
.about-hero {
  position: relative;
  width: 100%;
  height: 450px;
  background: url("../../public/img/About.png") no-repeat center center;
  background-size: cover;
  background-attachment: fixed;
  overflow: hidden;
}

.overlayAbout {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(107, 105, 105, 0.151);
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  font-size: 60px;
  font-weight: 500;
  text-align: center;
  letter-spacing: 20px;
}

/* 標題 */
.astro-section-title {
  color: #b294ff;
  font-size: 32px;
  font-weight: 500;
  letter-spacing: 4px;
  padding-bottom: 10px;
  border-bottom: 1px solid rgba(178, 148, 255, 0.3);
  width: fit-content;
  margin-left: auto;
  margin-right: auto;
}

/* 團隊列表 */
.team-list-astro-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 30px;
  padding: 10px 0;
}

.astro-member-card {
  width: 410px;
  background: #111111;
  border-radius: 15px;
  padding: 30px;
  text-align: center;
  border: 1px solid #333;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.5);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.astro-member-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 15px 35px rgba(178, 148, 255, 0.3), 0 0 5px rgba(178, 148, 255, 0.5);
  background: #1a1a1a;
}

.astro-member-photo-wrapper {
  width: 200px;
  height: 200px;
  margin: 0 auto 20px auto;
  position: relative;
}

.astro-member-photo-wrapper img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
  border: 2px solid #b294ff;
  transition: border-color 0.3s ease;
}

.astro-role-tag {
  width: 150px;
  display: inline-block;
  background-color: #3f2c6e;
  color: #ffffff;
  padding: 5px 12px;
  border-radius: 20px;
  font-size: 16px;
  margin-top: 5px;
  margin-bottom: 15px;
  letter-spacing: 1px;
}

.astro-member-info {
  flex-grow: 1;
}

.astro-member-info h3 {
  font-size: 24px;
  margin-bottom: 5px;
  color: #fff;
  font-weight: 400;
}

.astro-member-info p {
  font-size: 16px;
  line-height: 1.7;
  color: #cccccc;
  min-height: 80px;
}

.btn-detail {
  width: 100%;
  background-color: transparent;
  color: #1e1e1e;
  font-weight: 500;
  font-size: 16px;
  padding: 8px 12px;
  border-radius: 20px;
  border: #733DB1 solid 2px;
  transition: 0.3s;
  margin-top: 10px;
}

.btn-detail:hover {
  background-color: #733db14d;
  color: #fff;
}

/* 彈窗覆蓋層 */
.image-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.9);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
  overflow: hidden; /* 避免滾動條 */
}

.image-container {
  position: relative;
  width: 100vw;       /* 固定寬度，統一大小 */
  max-width: 1400px;  /* 最大寬度 */
  height: auto;
  max-height: 90vh;  /* 高度不超過視窗 */
  display: flex;
  justify-content: center;
  align-items: center;
}

.image-container img {
  width: 100%;
  height: auto;
  object-fit: contain; /* 保持比例，不拉伸 */
  border-radius: 10px;
  box-shadow: 0 0 30px rgba(178, 148, 255, 0.5);
}

/* 關閉按鈕 */
.close-overlay {
  position: absolute;
  top: -10px;
  right: -10px;
  width: 40px;
  height: 40px;
  font-size: 24px;
  color: #fff;
  background: #b294ff;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  justify-content: center;
  align-items: center;
  transition: 0.2s;
}

.close-overlay:hover {
  background: #fff;
  color: #b294ff;
  transform: scale(1.1);
}

/* 手機優化 */
@media (max-width: 768px) {
  .astro-member-card {
    width: 90%;
  }
  .astro-section-title {
    font-size: 28px;
    letter-spacing: 2px;
  }
  .overlayAbout p {
    font-size: 40px;
    letter-spacing: 10px;
  }
}
</style>
