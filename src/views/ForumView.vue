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

      <!-- 只有登入會員顯示新增貼文按鈕 -->
      <div class="text-end mb-3" v-if="isLoggedIn">
        <button class="btn-more btn-position" data-bs-toggle="modal" data-bs-target="#addPostModal">
          <i class="fa-solid fa-plus"></i> 新增貼文
        </button>
      </div>

      <!-- 沒登入顯示提示 -->
      <div v-else>
      </div>

      <AddPostModal
        :userNo="currentUser?.No"
        @post-added="fetchAllPosts(1)"
      />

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
              :src="post.images?.[post.carouselIndex || 0]?.url || 'https://m.media-amazon.com/images/I/21-j8L82nlL._AC_UF894,1000_QL80_.jpg'"
              class="post-img"
              data-bs-toggle="modal"
              :data-bs-target="'#postModal'+post.no"
            />

            <!-- hover 底部展開文字層 -->
            <div class="card-hover-overlay">
              <div class="post-user">{{ post.userName }}</div>
              <div class="post-dateTime">{{ formatDateTime(post.createdAt) }}</div>
            </div>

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
            <div class="like-overlay">
              <div class="post-content">{{ post.content }}</div>
            </div>

            <div class="card-actions fs-4">
              <div class="left-actions d-flex">
                <span class="me-2">
                  <i class="fa-solid fa-heart" style="color: red;"></i>{{ post.likeCount }}
                </span>
                <span>
                  <i class="fa-solid fa-comment-dots" style="color: rgb(70, 200, 240);"></i>{{ post.commentCount }}
                </span>
              </div>
              <div class="right-actions">
                <i class="fa-solid fa-bookmark" style="color: #ffa500;"></i>{{ post.favoriteCount }}
              </div>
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

  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import BreadCrumb from "../components/BreadCrumb.vue";
import AddPostModal from "../components/Post/AddPost.vue";

const baseFaqsUrl = "https://localhost:7231/api/Posts";
const currentPage = ref(1);
const pageSizeOptions = [5, 10, 15, 20, 25, 30]; // 下拉選單選項
const pageSize = ref(20); // 預設 10 筆
const isLoading = ref(false);
const posts = ref({
  page: 1,
  pageSize: 20,
  total: 0,
  totalPages: 0,
  items: []
});

// ================= 登入狀態 =================
const currentUser = ref(null);
const isLoggedIn = ref(false);

async function fetchAllPosts(page) {
  try {
    isLoading.value = true;
    const res = await fetch(`${baseFaqsUrl}?page=${page}&pageSize=${pageSize.value}`,
    {method: "GET", headers: { "Content-Type": "application/json" }});

    if (!res.ok) {
      alert("新增貼文API取得失敗");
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

onMounted(() => {
  window.scrollTo({ top: 0, behavior: "smooth" });
  const token = localStorage.getItem('token');
  const userData = localStorage.getItem('user');

  if (token && userData) {
    currentUser.value = JSON.parse(userData);
    isLoggedIn.value = true;
  } else {
    currentUser.value = null;
    isLoggedIn.value = false;
  }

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

// 格式化日期
function formatDateTime(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleString('zh-TW', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false  // 關閉 12 小時制 → 使用 24 小時制
  });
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
  width: 410px;
  height: 600px;
  position: relative;
  overflow: hidden;
  border-radius: 12px;
  border: 2px rgb(92, 90, 90) solid;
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

.post-user{
  color: #AE97C7;
  padding: 0px 5px;
  font-size: 24px;
  font-weight: 600;
}

.post-dateTime{
  padding: 2px 5px;
  font-size: 14px;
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
  border-top: #a3a3a3 solid 1px;
  position: absolute;
  padding-top: 5px;
  bottom: 15px;
  right: 20px;
  left: 20px; /* 讓寬度撐開整個卡片 */
  color: #fff;
  display: flex;
  justify-content: space-between; /* 左右分開 */
  align-items: center;
  z-index: 5;
}

.left-actions {
  display: flex;
  gap: 10px;
}

.right-actions {
  display: flex;
  align-items: center;
}

.card-hover-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 80px;
  background: linear-gradient(to bottom, rgba(0, 0, 0, 1) 20%, rgba(0, 0, 0, 0) 100%);
  color: #fff;
  display: flex;
  flex-direction: column;
  justify-content: start;
  padding: 10px 20px;
  overflow: hidden;
  transition: height 0.3s ease;
  box-sizing: border-box;
  z-index: 4;
}

.like-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 110px;
  background: linear-gradient(to top, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0) 100%);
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

.post-content{
  position: absolute;
  top: 0px;
  left: 0;
  padding: 0px 20px;

}

.post-card:hover .like-overlay {
  height: 160px;
}

.like-overlay > div {
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.post-card:hover .like-overlay > div {
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
}

.btn-more {
  width: 120px;
  background-color: transparent;
  border:#b294ff solid 2px;
  color: #b294ff;
  font-size: 16px;
  padding: 8px;
  border-radius: 8px;
  cursor: pointer;
  transition: 0.3s;
  font-weight: bold;
}

.btn-more:hover {
  background-color: rgba(157, 122, 255, 0.397);
}

</style>
