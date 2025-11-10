<template>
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
            @click="openPostDetail(post)"
            loading="lazy"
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
              <span class="me-2" @click.stop="handleLike(post)">
                <i :class="post.isLiked ? 'fa-solid fa-heart heart' : 'fa-regular fa-heart'"></i>
                {{ post.likeCount }}
              </span>
              <span>
                <i class="fa-regular fa-comment-dots"></i>
                <!-- <i class="fa-solid fa-comment-dots" style="color: rgb(70, 200, 240);"></i> -->
                {{ post.commentCount }}
              </span>
            </div>
            <div class="right-actions">
              <span @click.stop="handleFavorite(post)">
                <i :class="post.isFavorited ? 'fa-solid fa-bookmark favorite' : 'fa-regular fa-bookmark'"></i>
                {{ post.favoriteCount }}
              </span>

            </div>
          </div>

          <!-- 點愛心時的動畫 -->
          <transition name="heart-burst">
            <i v-if="post.showBigHeart" class="fa-solid fa-heart big-heart"></i>
          </transition>
        </div>
      </div>
    </div>

    <!-- 分頁 -->
    <PaginationPart :currentPage="currentPage" :totalPages="posts.totalPages" @changePage="changePage" />
  </div>

  <!-- Toast 區塊 -->
  <div class="toastStyle">
    <div id="liveToast" class="toast align-items-center text-white toastColor" role="alert" aria-live="assertive" aria-atomic="true" ref="toastRef" style="width: 260px;">
      <div class="d-flex" >
        <div class="toast-body">
        </div>
      </div>
    </div>
  </div>

  <!-- 🔹 每篇貼文的 Bootstrap Modal -->
  <PostDetail
    :show="isPostDetailVisible"
    :post="selectedPost"
    :currentUserNo="currentUser?.No"
    :currentUserName="currentUser?.Name"
    @close="closePostDetail"
    @like-post="handleLike"
    @favorite-post="handleFavorite"
    @prev-image="prev"
    @next-image="next"
    @delete-post="handleDeletePost"
    @edit-post="handleEditPost"
    @refresh-comment-count="onRefreshCommentCount"
  />

  <EditPostModal
    ref="editPostModalRef"
    :post="selectedPost"
    :userNo="currentUser?.No"
    @updated="fetchAllPosts(currentPage)"
  />

</template>

<script setup>
/* global bootstrap */
import * as signalR from "@microsoft/signalr";
import { ref, onMounted } from "vue";
import BreadCrumb from "../components/BreadCrumb.vue";
import PaginationPart from "../components/PaginationPart.vue";
import AddPostModal from "../components/Post/AddPost.vue";
import PostDetail from "@/components/Post/PostDetail.vue";
import EditPostModal from "@/components/Post/EditPost.vue";
import { initSignalR, getConnection } from "../singalR/singalrPost";
import Swal from 'sweetalert2';

let connection = null;
const baseFaqsUrl = "https://localhost:7231/api/Posts";
const currentPage = ref(1);
const toastRef = ref(null);
const pageSize = ref(12); // 預設 10 筆
const isLoading = ref(false);
const selectedPost = ref(null);
const isPostDetailVisible = ref(false);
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

    let url = `${baseFaqsUrl}?page=${page}&pageSize=${pageSize.value}`;

    // 如果已登入，把 userNo 傳給 API
    if (currentUser.value?.No) {
      url += `&userNo=${currentUser.value.No}`;
    }

    const token = localStorage.getItem('token'); // 取得 Token
    const headers = { "Content-Type": "application/json" };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(url, { method: "GET", headers });

    if (!res.ok) {
      alert("API取得失敗");
      posts.value.items = [];
      return;
    }

    const data = await res.json();

    // 排序圖片 & 初始化 carouselIndex
    posts.value = {
      ...data,
      items: data.items.map(post => ({
        ...post,
        images: post.images.sort((a, b) => a.sortOrder - b.sortOrder),
        carouselIndex: 0,
        showBigHeart: false
      }))
    };

    currentPage.value = data.page;
  } catch (error) {
    console.error(error);
  } finally {
    isLoading.value = false;
  }
}


async function handleLike(post) {
  if (!isLoggedIn.value || !currentUser.value?.No) {
    return Swal.fire({
      title: "錯誤",
      text: "請先登入會員",
      icon: "error",
      theme: 'dark'
    });
  }

  const token = localStorage.getItem('token');
  if (!token) return alert('Token 遺失，請重新登入！');

  const requestBody = {
      UserNo: currentUser.value.No
  };

  try {
    const res = await fetch(`${baseFaqsUrl}/${post.no}/like`, {
      method: 'POST',
      headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(requestBody)
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error('後端錯誤詳細:', errorText);
      throw new Error('切換愛心失敗，請檢查後端日誌。');
    }

    const data = await res.json();
    console.log(data)
    post.isLiked = data.liked;
    post.likeCount += data.liked ? 1 : -1;

    if (connection && connection.state === signalR.HubConnectionState.Connected) {
      try {
        await connection.invoke("UpdateLike", post.no, post.likeCount);
      } catch (err) {
        console.error("SignalR invoke error:", err);
      }
    }

    if (post.isLiked) {
      post.showBigHeart = true;
      setTimeout(() => {
        post.showBigHeart = false;
      }, 1000); // 1 秒後消失
    }
  } catch (error) {
    console.error(error);
    alert(error.message);
  }
}

async function handleFavorite(post) {
  if (!isLoggedIn.value || !currentUser.value?.No) {
    return Swal.fire({
      title: "錯誤",
      text: "請先登入會員",
      icon: "error",
      theme: 'dark'
    });
  }

  const token = localStorage.getItem('token');
  if (!token) return alert('Token 遺失，請重新登入！');

  const requestBody = {
      UserNo: currentUser.value.No
  };

  try {
    const res = await fetch(`${baseFaqsUrl}/${post.no}/favorite`, {
      method: 'POST',
      headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(requestBody)
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error('後端錯誤詳細:', errorText);
      throw new Error('切換收藏失敗，請檢查後端日誌。');
    }

    const data = await res.json();
    post.isFavorited = data.favorited;
    post.favoriteCount += data.favorited ? 1 : -1;
    post.favoriteClickCount += 1;

    if (connection && connection.state === signalR.HubConnectionState.Connected) {
      try {
        await connection.invoke("UpdateFavorite", post.no, post.favoriteCount);
      } catch (err) {
        console.error("SignalR invoke error:", err);
      }
    }

    if (data.favorited) {
      showToast(`已將這篇貼文送入你的星際收藏艙 🚀`);
    }

  } catch (error) {
    console.error(error);
    alert(error.message);
  }
}

async function handleDeletePost(postNo) {
  if (!postNo) return;

  try {
    const res = await fetch(`https://localhost:7231/api/Posts/${postNo}`, {
      method: "DELETE",
    });

    if (!res.ok) throw new Error("刪除失敗");

    const result = await res.json();
    console.log("✅ 刪除成功:", result);

    // 🔹 從前端移除該筆貼文
    posts.value.items = posts.value.items.filter(p => p.no !== postNo);
    // 🔹 關閉 modal
    isPostDetailVisible.value = false;

  } catch (err) {
    console.error("❌ 錯誤:", err);
    alert("刪除貼文失敗，請稍後再試");
  }
}


onMounted(async () => {
  // 滾動回頂
  window.scrollTo({ top: 0, behavior: "smooth" });

  // 讀登入資訊
  const token = localStorage.getItem('token');
  const userData = localStorage.getItem('user');

  if (token && userData) {
    currentUser.value = JSON.parse(userData);
    isLoggedIn.value = true;
  } else {
    currentUser.value = null;
    isLoggedIn.value = false;
  }

  // 初始化 SignalR
  connection = await initSignalR();

  if (connection) {
    // 訂閱留言新增事件
    connection.on("ReceiveComment", (postNo, comment) => {
      const target = posts.value.items.find(p => p.no === postNo);
      if (target) target.commentCount += 1;
    });

    // 訂閱留言刪除事件
    connection.on("ReceiveDeleteComment", (postNo, commentNo) => {
      const target = posts.value.items.find(p => p.no === postNo);
      if (target) target.commentCount -= 1;
    });

    connection.on("ReceivePostLike", (postNo, likeCount) => {
      const target = posts.value.items.find(p => p.no === postNo);
      if (target) {
        target.likeCount = likeCount;
      }
      if (selectedPost.value?.no === postNo) {
        selectedPost.value.likeCount = likeCount;
      }
    });

    connection.on("ReceivePostFavorite", (postNo, favoriteCount) => {
      const target = posts.value.items.find(p => p.no === postNo);
      if (target) {
        target.favoriteCount = favoriteCount;
      }
      if (selectedPost.value?.no === postNo) {
        selectedPost.value.favoriteCount = favoriteCount;
      }
    });
  }

  // 最後抓貼文
  fetchAllPosts(1);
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
//分頁切換
function changePage(page) {
  if (page < 1 || page > posts.value.totalPages) return;
  fetchAllPosts(page);

  // ✨ 加上這段，分頁時自動滑回最上方
  window.scrollTo({
    top: 400,
    behavior: 'smooth' // 平滑滾動
  });
}

function showToast(message) {
  if (!toastRef.value) return;
  const toastEl = toastRef.value;
  toastEl.querySelector('.toast-body').innerText = message;
  const toast = new bootstrap.Toast(toastEl);
  toast.show();
}

// 📌 打開詳細頁組件
function openPostDetail(post) {
  selectedPost.value = post;
  isPostDetailVisible.value = true;
}

// 📌 關閉詳細頁組件
function closePostDetail() {
  isPostDetailVisible.value = false;
  selectedPost.value = null; // 清空選中的貼文
}

function handleEditPost(post) {
  selectedPost.value = post;
  isPostDetailVisible.value = false;
  const modalEl = document.getElementById('editPostModal');
  const modal = new bootstrap.Modal(modalEl);
  modal.show();
}

function onRefreshCommentCount(postNo, newCount) {
  const target = posts.value.items.find(p => p.no === postNo);
  if (target) target.commentCount = newCount;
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
  color: #d0b9e9;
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
  background: linear-gradient(to bottom, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0) 100%);
  color: #fff;
  display: flex;
  flex-direction: column;
  justify-content: start;
  padding: 10px 20px;
  overflow: hidden;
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
  word-break: break-all;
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

.heart{
  color: red;
}

.favorite{
  color: #ffa500;
}

.toastStyle{
  z-index: 11;
  position: fixed;
  top: 12%;
  right: 20px;
}

.toastColor{
  background-color: #f1a20fc9;
  border-radius: 8px;
}

.big-heart {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) scale(0.3);
  color: red;
  font-size: 100px;
  opacity: 0;
  pointer-events: none;
  z-index: 10;
}

/* 動畫過渡 */
.heart-burst-enter-active {
  animation: heartPop 1s ease-out forwards;
}

@keyframes heartPop {
  0% {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.3);
  }
  40% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1.2);
  }
  60% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1.2);
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -50%) scale(0.3);
  }
}

@media (max-width: 1000px) {
  .post-card {
    width: 328px;
    height: 480px;
  }

  .posts-list {
    gap: 15px;
  }

}
</style>
