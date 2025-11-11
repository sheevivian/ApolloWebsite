<template>
  <div>
    <!-- 隱藏按鈕容器 -->
    <div class="team-buttons-wrapper">
      <div class="team-buttons">
        <button
          v-for="(member, index) in teamMembers"
          :key="index"
          @click="openLightbox(index)"
        >
          {{ member.name }}
        </button>
      </div>
    </div>

    <!-- 彈窗 -->
    <div v-if="images.length" class="image-overlay" @click="close">
      <div class="image-container" @click.stop>
        <img :src="images[currentIndex]" :alt="imagesNames[currentIndex]" />

        <!-- 左右箭頭 -->
        <button v-if="images.length > 1" class="arrow left-arrow" @click="prev">&#10094;</button>
        <button v-if="images.length > 1" class="arrow right-arrow" @click="next">&#10095;</button>

        <button class="close-overlay" @click="close"><i class="fa-solid fa-xmark"></i></button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

// ======= 寫死資料 =======
const teamMembers = [
  { name: "徐采薇", detailImage: ["../../public/img/AboutUs/徐采薇.png"] },
  { name: "李澐", detailImage: ["../../public/img/AboutUs/李澐.png"] },
  { name: "洪懿萱", detailImage: ["../../public/img/AboutUs/洪懿萱.png"] },
  { name: "李潔", detailImage: ["../../public/img/AboutUs/李潔.png"] },
  { name: "蔡愷芳", detailImage: [
      "../../public/img/AboutUs/蔡愷芳.png",
      "../../public/img/AboutUs/蔡愷芳-2.png"
    ]
  },
  { name: "結語", detailImage: ["../../public/img/AboutUs/結尾.png"] },
]

// ======= Lightbox 狀態 =======
const currentIndex = ref(0)
const images = ref([])
const imagesNames = ref([])

// 打開 Lightbox
const openLightbox = (memberIndex) => {
  images.value = teamMembers[memberIndex].detailImage
  imagesNames.value = teamMembers[memberIndex].detailImage.map(() => teamMembers[memberIndex].name)
  currentIndex.value = 0
}

// 左右切換
const prev = () => {
  currentIndex.value = (currentIndex.value - 1 + images.value.length) % images.value.length
}
const next = () => {
  currentIndex.value = (currentIndex.value + 1) % images.value.length
}

// 關閉彈窗
const close = () => {
  images.value = []
  imagesNames.value = []
}
</script>

<style scoped>
/* ======= 隱藏按鈕在左下角 ======= */
.team-buttons-wrapper {
  position: fixed;
  left: 0px;
  bottom: 100px;
  transform: translateX(-90%);
  transition: transform 0.3s ease;
  z-index: 1000;
  width: 120px;
}

.team-buttons-wrapper:hover {
  transform: translateX(0);
}

.team-buttons {
  display: flex;
  flex-direction: column;
  gap: 10px;
  background: transparent;
  padding: 10px;
  border-radius: 10px 0 0 10px;
}

.team-buttons button {
  padding: 10px 20px;
  border: none;
  background-color: transparent;
  color: #fff;
  border-radius: 12px;
  cursor: pointer;
  font-weight: bold;
}

.team-buttons button:hover {
  background-color: #a178ff49;
}

/* ======= Lightbox ======= */
.image-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0,0,0,0.9);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
}

.image-container {
  position: relative;
  width: 100vw;
  max-width: 1600px;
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
}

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
}

.arrow:hover {
  background: rgba(178,148,255,0.7);
  color: #000;
}

.left-arrow { left: 10px; }
.right-arrow { right: 10px; }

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
</style>
