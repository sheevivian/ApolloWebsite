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
    <div v-if="currentDetailImages.length" class="image-overlay" @click="closeDetailImage">
      <div class="image-container" @click.stop>
        <img :src="currentDetailImages[currentIndex]" alt="Detail" />

        <!-- 左右箭頭 -->
        <button v-if="currentDetailImages.length > 1" class="arrow left-arrow" @click="prevImage">&#10094;</button>
        <button v-if="currentDetailImages.length > 1" class="arrow right-arrow" @click="nextImage">&#10095;</button>

        <button class="close-overlay" @click="closeDetailImage"><i class="fa-solid fa-xmark"></i></button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import BreadCrumb from "../components/BreadCrumb.vue";

// 彈窗目前顯示的圖片索引與陣列
const currentDetailImages = ref([]);
const currentIndex = ref(0);

// 開啟彈窗
const openDetailImage = (image) => {
  if (Array.isArray(image)) {
    currentDetailImages.value = image; // 多張
  } else {
    currentDetailImages.value = [image]; // 單張也包成陣列
  }
  currentIndex.value = 0; // 每次打開從第一張開始
};

// 左右切換
const prevImage = () => {
  currentIndex.value =
    (currentIndex.value - 1 + currentDetailImages.value.length) %
    currentDetailImages.value.length;
};

const nextImage = () => {
  currentIndex.value =
    (currentIndex.value + 1) % currentDetailImages.value.length;
};

// 關閉彈窗
const closeDetailImage = () => {
  currentDetailImages.value = [];
  currentIndex.value = 0;
};

const teamMembers = [
  {
    name: "徐采薇",
    photo: "../../public/img/AboutUs/徐采薇.jpg",
    role: "組長",
    description: "負責天文館官網整體設計與開發，包括首頁、最新消息、參觀指南、科普文章、星際論壇、服務中心及關於我們的資訊內容與客服功能。",
    detailImage: "../../public/img/AboutUs/徐采薇.png"
  },
  {
    name: "李澐",
    photo: "../../public/img/AboutUs/李澐.jpg",
    role: "組員",
    description: "負責會員系統的完整開發與維護，包括帳號註冊、登入功能、會員中心介面、會員等級管理，以及與第三方社群平台的登入系統整合。",
    detailImage: "../../public/img/AboutUs/李澐.png"
  },
  {
    name: "洪懿萱",
    photo: "../../public/img/AboutUs/洪懿萱.jpg",
    role: "技術長",
    description: "負責活動模組的完整開發與維護，包括活動總覽、活動詳情、活動回顧、報名系統、個人化的我的活動頁面。",
    detailImage: "../../public/img/AboutUs/洪懿萱.png"
  },
  {
    name: "李潔",
    photo: "../../public/img/AboutUs/李潔.jpg",
    role: "組員",
    description: "負責線上商城與訂票系統的開發與維護，涵蓋商品展示、促銷活動、展覽介紹，以及票務訂購功能、個人化的票券頁面。",
    detailImage: "../../public/img/AboutUs/李潔.png"
  },
  {
    name: "蔡愷芳",
    photo: "../../public/img/AboutUs/蔡愷芳.jpg",
    role: "組員",
    description: "負責線上商城的結帳系統開發，包括結帳總覽介面、購物明細管理、優惠活動設計與套用，以及金流串接與支付流程整合。",
    detailImage: [
      "../../public/img/AboutUs/蔡愷芳.png",
      "../../public/img/AboutUs/蔡愷芳-2.png"
    ]
  }
];

onMounted(()=>{
  window.scrollTo({ top: 0, behavior: 'smooth' });
});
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
  object-fit: contain;
  background-color: #FFFFFF;
  border-radius: 50%;
  border: 3px solid #b294ff;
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
  overflow: hidden;
}

.image-container {
  position: relative;
  width: 100vw;
  max-width: 1600px;
  height: auto;
  max-height: 90vh;
  display: flex;
  justify-content: center;
  align-items: center;
}

.image-container img {
  width: 100%;
  height: auto;
  object-fit: contain;
  border-radius: 10px;
  box-shadow: 0 0 30px rgba(178, 148, 255, 0.5);
}

/* 左右箭頭 */
.arrow {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  font-size: 40px;
  color: #fff;
  background: rgba(0,0,0,0.3);
  border: none;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  cursor: pointer;
  display: flex;
  justify-content: center;
  align-items: center;
  transition: 0.2s;
  user-select: none;
}

.arrow:hover {
  background: rgba(178, 148, 255, 0.7);
  color: #000;
}

.left-arrow {
  left: 10px;
}

.right-arrow {
  right: 10px;
}

/* 關閉按鈕 */
.close-overlay {
  position: absolute;
  top: -40px;
  right: -130px;
  width: 40px;
  height: 40px;
  font-size: 32px;
  color: #bebebe;
  background: transparent;
  border: none;
  cursor: pointer;
}

.close-overlay:hover {
  color: #FFFFFF;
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
