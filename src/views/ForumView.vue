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

      <div v-if="isLoading" class="loading-message text-center py-5 text-secondary">
        <p class="h4">內容載入中...</p>
      </div>

      <div v-else>
        <div class="posts-list">
          <div
            v-for="post in posts.items"
            :key="post.no"
            class="post-card"
          >
            <img
              :src="post.images[post.carouselIndex || 0]?.url"
              class="post-img"
              data-bs-toggle="modal"
              :data-bs-target="'#postModal'+post.no"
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
              <span class="me-1"><i class="fa-solid fa-heart" style="color: red;"></i>{{ post.likeCount }}</span>
              <span class="me-1"><i class="fa-solid fa-comment-dots" style="color: rgb(70, 200, 240);"></i>{{ post.commentCount }}</span>
              <span><i class="fa-solid fa-bookmark" style="color: #ffa500;"></i>{{ post.favoriteCount }}</span>
            </div>

            <!-- hover 底部展開文字層 -->
            <div class="card-hover-overlay">
              <div class="post-user">{{ post.userName }}</div>
              <div class="post-content">{{ post.content }}</div>
            </div>
          </div>
        </div>
      </div>




    </div>

    <!-- 🔹 每篇貼文的 Bootstrap Modal -->
    <div
      v-for="post in posts.items"
      :key="'modal-'+post.no"
      class="modal fade"
      :id="'postModal'+post.no"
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
              <img :src="img.url" class="img-fluid rounded" />
            </div>
          </div>
          <div class="modal-footer border-secondary">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">關閉</button>
          </div>
        </div>
      </div>
    </div>

    <!-- 🔹 新增貼文 Modal -->
    <!-- <div class="modal fade" id="addPostModal" tabindex="-1" aria-hidden="true">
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
    </div> -->

  </div>
</template>

<script setup>
/* global bootstrap */
import { ref, onMounted } from "vue";
import BreadCrumb from "../components/BreadCrumb.vue";

const baseFaqsUrl = "https://localhost:7231/api/Posts";
const currentPage = ref(1);
const pageSizeOptions = [5, 10, 15, 20, 25, 30]; // 下拉選單選項
const pageSize = ref(10); // 預設 10 筆
const isLoading = ref(false);
const posts = ref({
  page: 1,
  pageSize: 20,
  total: 0,
  totalPages: 0,
  items: []
});

async function fetchAllPosts(page) {
  try {
    isLoading.value = true;
    const res = await fetch(`${baseFaqsUrl}?page=${page}&pageSize=${pageSize.value}`,
    {method: "GET", headers: { "Content-Type": "application/json" }});

    if (!res.ok) {
      alert("API取得失敗");
      posts.value.items = [];
      return;
    }
    const data =await res.json();
    console.log(data)
    // 將每篇貼文的圖片依 sortOrder 排序，並初始化 carouselIndex
    posts.value.items = data.items.map(post => ({
      ...post,
      images: post.images.sort((a, b) => a.sortOrder - b.sortOrder),
      carouselIndex: 0
    }));
    currentPage.value = data.page;
  } catch (error) {
    console.error(error);
  } finally {
    isLoading.value = false;
  }
}

async function fetchCreatPosts() {
  try {
    const res = await fetch(baseFaqsUrl,
    {method: "POST", headers: { "Content-Type": "application/json" }});

    if (!res.ok) {
      alert("API取得失敗");
      posts.value.items = [];
      return;
    }
    const data =await res.json();
    console.log(data)
  } catch (error) {
    console.error(error);
  }
}

onMounted(() => {
  window.scrollTo({ top: 0, behavior: "smooth" });
  fetchAllPosts(1)
});

function next(post) {
  if (!post.carouselIndex) post.carouselIndex = 0;
  post.carouselIndex = (post.carouselIndex + 1) % post.images.length;
}

function prev(post) {
  if (!post.carouselIndex) post.carouselIndex = 0;
  post.carouselIndex = (post.carouselIndex - 1 + post.images.length) % post.images.length;
}

// function addPost() {
//   const id = posts.value.length + 1;
//   const imgs = newPost.value.imageUrls
//     ? newPost.value.imageUrls.split(",").map((s) => s.trim())
//     : [];
//   posts.value.unshift({
//     id,
//     title: newPost.value.title,
//     user: newPost.value.user,
//     category: "未分類",
//     content: newPost.value.content,
//     images: imgs,
//     likes: 0,
//     favorites: 0,
//     carouselIndex: 0,
//   });
//   newPost.value = { title: "", user: "", content: "", imageUrls: "" };

//   // 關閉 modal
//   const modalEl = document.getElementById("addPostModal");
//   const modal = bootstrap.Modal.getInstance(modalEl);
//   modal.hide();
// }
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
  left: 10px;
}
.carousel-next {
  right: 10px;
}

.card-actions {
  position: absolute;
  top: 15px;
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
