<template>
  <div>
    <!-- 固定背景圖區 -->
    <section class="about-hero">
      <div class="overlayAbout">
        <p class="text-center m-0">星際論壇</p>
      </div>
    </section>

    <div class="container text-white mt-2 mb-5">
      <BreadCrumb />

      <!-- 新增貼文按鈕 -->
      <div class="text-end mb-3">
        <button class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#addPostModal">
          <i class="fa-solid fa-plus"></i> 新增貼文
        </button>
      </div>

      <div class="posts-list">
        <div
          v-for="post in posts"
          :key="post.id"
          class="post-card"
          data-bs-toggle="modal"
          :data-bs-target="'#postModal'+post.id"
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

          <!-- 愛心 / 收藏 -->
          <div class="card-actions fs-4">
            <span><i class="fa-solid fa-heart"></i>{{ post.likes }}</span>
            <span><i class="fa-solid fa-bookmark"></i>{{ post.favorites }}</span>
          </div>

          <!-- hover 底部展開文字層 -->
          <div class="card-hover-overlay">
            <div class="post-user">{{ post.user }}</div>
            <div class="post-content">{{ post.content }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 🔹 每篇貼文的 Bootstrap Modal -->
    <div
      v-for="post in posts"
      :key="'modal-'+post.id"
      class="modal fade"
      :id="'postModal'+post.id"
      tabindex="-1"
      aria-hidden="true"
    >
      <div class="modal-dialog modal-lg modal-dialog-centered">
        <div class="modal-content bg-dark text-white">
          <div class="modal-header border-secondary">
            <h5 class="modal-title">{{ post.title }}</h5>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <p>{{ post.content }}</p>
            <div v-for="img in post.images" :key="img" class="mb-3">
              <img :src="img" class="img-fluid rounded" />
            </div>
          </div>
          <div class="modal-footer border-secondary">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">關閉</button>
          </div>
        </div>
      </div>
    </div>

    <!-- 🔹 新增貼文 Modal -->
    <div class="modal fade" id="addPostModal" tabindex="-1" aria-hidden="true">
      <div class="modal-dialog modal-lg modal-dialog-centered">
        <div class="modal-content bg-dark text-white">
          <div class="modal-header border-secondary">
            <h5 class="modal-title">新增貼文</h5>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="addPost">
              <div class="mb-3">
                <label class="form-label">標題</label>
                <input v-model="newPost.title" class="form-control bg-secondary text-white" required />
              </div>
              <div class="mb-3">
                <label class="form-label">作者</label>
                <input v-model="newPost.user" class="form-control bg-secondary text-white" required />
              </div>
              <div class="mb-3">
                <label class="form-label">內容</label>
                <textarea v-model="newPost.content" class="form-control bg-secondary text-white" rows="3" required></textarea>
              </div>
              <div class="mb-3">
                <label class="form-label">圖片網址（可多筆用逗號分隔）</label>
                <input v-model="newPost.imageUrls" class="form-control bg-secondary text-white" />
              </div>
              <div class="text-end">
                <button type="submit" class="btn btn-success">送出</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
/* global bootstrap */
import { ref, onMounted } from "vue";
import BreadCrumb from "../components/BreadCrumb.vue";

onMounted(() => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

const posts = ref([
  {
    id: 1,
    title: "星際論壇第一篇",
    user: "Alice",
    category: "科技",
    content: "這是第一篇貼文內容，文字會超過兩行...",
    images: [
      "https://images.pexels.com/photos/844297/pexels-photo-844297.jpeg",
      "https://images.pexels.com/photos/12469412/pexels-photo-12469412.jpeg",
    ],
    likes: 12,
    favorites: 3,
    carouselIndex: 0,
  },
  {
    id: 2,
    title: "第二篇貼文",
    user: "Bob",
    category: "天文",
    content: "第二篇貼文內容，短一些",
    images: [],
    likes: 5,
    favorites: 1,
    carouselIndex: 0,
  },
  {
    id: 3,
    title: "第三篇貼文",
    user: "Carol",
    category: "探索",
    content: "第三篇貼文內容，有一張圖片",
    images: [
      "https://images.pexels.com/photos/844297/pexels-photo-844297.jpeg",
    ],
    likes: 8,
    favorites: 2,
    carouselIndex: 0,
  },
]);

const newPost = ref({
  title: "",
  user: "",
  content: "",
  imageUrls: "",
});

function next(post) {
  post.carouselIndex = (post.carouselIndex + 1) % post.images.length;
}

function prev(post) {
  post.carouselIndex =
    (post.carouselIndex - 1 + post.images.length) % post.images.length;
}

function addPost() {
  const id = posts.value.length + 1;
  const imgs = newPost.value.imageUrls
    ? newPost.value.imageUrls.split(",").map((s) => s.trim())
    : [];
  posts.value.unshift({
    id,
    title: newPost.value.title,
    user: newPost.value.user,
    category: "未分類",
    content: newPost.value.content,
    images: imgs,
    likes: 0,
    favorites: 0,
    carouselIndex: 0,
  });
  newPost.value = { title: "", user: "", content: "", imageUrls: "" };

  // 關閉 modal
  const modalEl = document.getElementById("addPostModal");
  const modal = bootstrap.Modal.getInstance(modalEl);
  modal.hide();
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
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(107, 107, 107, 0.082);
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  font-size: 60px;
  font-weight: 500;
  text-align: center;
  letter-spacing: 20px;
}

.posts-list {
  display: flex;
  flex-wrap: wrap;
  gap: 25px;
  justify-content: center;
}

.post-card {
  width: 378px;
  height: 500px;
  position: relative;
  overflow: hidden;
  border-radius: 12px;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.post-card:hover {
  transform: scale(1.02);
}

.post-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

.carousel-prev,
.carousel-next {
  position: absolute;
  top: 40%;
  background: transparent;
  border: none;
  color: white;
  font-size: 3rem;
  width: 40px;
  height: 80px;
  cursor: pointer;
}

.carousel-prev {
  left: 0px;
}
.carousel-next {
  right: 0px;
}

.card-actions {
  position: absolute;
  top: 10px;
  right: 20px;
  color: #fff;
  display: flex;
  gap: 10px;
  z-index: 5;
}

.card-hover-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 80px;
  background: linear-gradient(to top, rgba(0, 0, 0, 1) 20%, rgba(0, 0, 0, 0) 100%);
  color: #fff;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 10px 20px;
  overflow: hidden;
  transition: height 0.3s ease;
  box-sizing: border-box;
  z-index: 4;
}

.post-card:hover .card-hover-overlay {
  height: 150px;
}

.card-hover-overlay > div {
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
}
</style>
