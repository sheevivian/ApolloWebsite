<template>
  <div>
    <!-- 固定背景圖區 -->
    <section class="about-hero">
      <div class="overlayAbout">
        <p class="text-center m-0">星際論壇</p>
      </div>
    </section>

    <div class="container text-white mt-2 mb-5 ">
      <BreadCrumb/>
      <div class="posts-list">
        <div
          v-for="post in posts"
          :key="post.id"
          class="post-card"
          @click="post.showModal = true"
        >
          <img
            :src="post.images.length > 0 ? post.images[post.carouselIndex] : 'https://via.placeholder.com/378x500?text=No+Image'"
            class="post-img"
          />

          <!-- Carousel 按鈕 -->
          <button
            v-if="post.images.length > 1"
            class="carousel-prev"
            @click.stop="prev(post)"
          >‹</button>
          <button
            v-if="post.images.length > 1"
            class="carousel-next"
            @click.stop="next(post)"
          >›</button>

          <!-- 愛心 / 收藏數 -->
          <div class="card-actions">
            <span>❤️ {{ post.likes }}</span>
            <span>🔖 {{ post.favorites }}</span>
          </div>

          <!-- hover 顯示用文字 -->
          <div class="card-hover-overlay">
            <div>{{ post.user }}</div>
            <div class="text-truncate">{{ post.content }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal 展示完整貼文 -->
    <div v-for="post in posts" :key="'modal-'+post.id">
      <div v-if="post.showModal" class="modal-backdrop" @click="post.showModal = false">
        <div class="modal-content" @click.stop>
          <h3>{{ post.title }}</h3>
          <p>{{ post.content }}</p>
          <div v-for="img in post.images" :key="img">
            <img :src="img" class="modal-img" />
          </div>
          <button @click="post.showModal=false">關閉</button>
        </div>
      </div>
    </div>
  </div>
</template>


<script setup>
import { ref, onMounted } from "vue";
import BreadCrumb from "../components/BreadCrumb.vue";

onMounted(()=>{
  window.scrollTo({ top: 0, behavior: 'smooth' });
})

const posts = ref([
  {
    id: 1,
    title: '星際論壇第一篇',
    user: 'Alice',
    category: '科技',
    content: '這是第一篇貼文內容，文字會超過兩行...',
    images: [
      'https://images.pexels.com/photos/844297/pexels-photo-844297.jpeg',
      'https://images.pexels.com/photos/12469412/pexels-photo-12469412.jpeg'
    ],
    likes: 12,
    favorites: 3,
    carouselIndex: 0,
    showModal: false
  },
  {
    id: 2,
    title: '第二篇貼文',
    user: 'Bob',
    category: '天文',
    content: '第二篇貼文內容，短一些',
    images: [],
    likes: 5,
    favorites: 1,
    carouselIndex: 0,
    showModal: false
  },
  {
    id: 3,
    title: '第三篇貼文',
    user: 'Carol',
    category: '探索',
    content: '第三篇貼文內容，有一張圖片',
    images: ['https://images.pexels.com/photos/844297/pexels-photo-844297.jpeg'],
    likes: 8,
    favorites: 2,
    carouselIndex: 0,
    showModal: false
  }
])

function next(post) {
  post.carouselIndex = (post.carouselIndex + 1) % post.images.length;
}

function prev(post) {
  post.carouselIndex = (post.carouselIndex - 1 + post.images.length) % post.images.length;
}
</script>

<style scoped>
.about-hero {
  position: relative;
  width: 100%;
  height: 450px;
  background: url("https://images.pexels.com/photos/10013654/pexels-photo-10013654.jpeg");
  background-repeat: no-repeat;
  background-position: center bottom;
  background-size: cover;
  background-attachment: fixed;
}

.overlayAbout {
  position: absolute;
  top:0; left:0;
  width:100%; height:100%;
  background: rgba(107,107,107,0.082);
  display:flex; justify-content:center; align-items:center;
  color:white;
  font-size:60px; font-weight:500; text-align:center;
  letter-spacing:20px;
}

.posts-list {
  display:flex; flex-wrap:wrap; gap:16px; justify-content:center;
}

.post-card {
  width: 378px;
  height: 500px; /* 長方形 */
  position: relative;
  overflow: hidden;
  border-radius: 12px;
  cursor: pointer;
  transition: transform 0.3s ease;
}
.post-card:hover { transform: scale(1.02); }

.post-img {
  width: 100%;
  height: 100%;
  object-fit: cover;       /* 填滿整個卡片 */
  object-position: center; /* 置中 */
}

/* Carousel 按鈕 */
.carousel-prev, .carousel-next {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background: rgba(0,0,0,0.3);
  border: none;
  color: white;
  font-size: 1.5rem;
  width: 30px;
  height: 50px;
  cursor: pointer;
}
.carousel-prev { left: 5px; }
.carousel-next { right: 5px; }

/* 類型標籤 */
.card-category-overlay {
  position: absolute;
  top: 10px;
  left: 0;
  background: #FFB84C;
  padding: 5px 10px;
  border-radius: 0 12px 12px 0;
  font-weight: 500;
  font-size: 0.85rem;
}

/* 愛心 / 收藏 */
.card-actions {
  position: absolute;
  top: 10px;
  right: 10px;
  color: #fff;
  display: flex;
  gap: 10px;
  z-index: 5;
}

/* hover 顯示文字 */
.card-hover-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  max-height: 60px;
  background: rgba(0,0,0,0.5);
  color: #fff;
  padding: 5px 10px;
  overflow: hidden;
  transition: max-height 0.3s ease;
}
.post-card:hover .card-hover-overlay {
  max-height: 120px;
}

.modal-backdrop {
  position:fixed; top:0; left:0; width:100%; height:100%;
  background:rgba(0,0,0,0.7);
  display:flex; justify-content:center; align-items:center;
  z-index:1000;
}
.modal-content {
  background:#222; color:white; padding:20px; border-radius:12px;
  max-width:800px; width:90%;
}
.modal-img { width:100%; margin-bottom:10px; }
</style>
