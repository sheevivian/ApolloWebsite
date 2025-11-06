<template>
  <transition name="fade">
    <div v-if="show" class="custom-modal-backdrop" @click.self="closeModal">
      <transition name="slide-up">
        <div v-if="show" class="post-detail-container">
          <button class="close-btn" @click="closeModal">
            <i class="fa-solid fa-xmark"></i>
          </button>
          <!-- 僅限發文者本人顯示 -->
          <template v-if="currentUserNo && post?.userNo === currentUserNo">
            <button class="edit-btn" @click.stop="$emit('edit-post', post)" data-bs-toggle="tooltip" data-bs-placement="bottom" data-bs-title="編輯貼文" data-bs-trigger="hover">
              <i class="fa-solid fa-pen-to-square"></i>
            </button>
            <button class="trash-btn" @click="confirmDelete" data-bs-toggle="tooltip" data-bs-placement="bottom" data-bs-title="刪除貼文" data-bs-trigger="hover">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </template>

          <div class="post-detail-content" v-if="post">
            <div class="post-detail-image-section">
              <img
                :src="post.images?.[post.carouselIndex || 0]?.url || 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSHNcLH50bT6-VoIzqWV19ASP1S1ZokgQBy1Q&s'"
                class="detail-img"
              />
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
            </div>

            <div class="post-detail-info-section">
              <div class="info-header">
                <p class="user-name-title">{{ post.userName }}</p>
                <p class="post-date-time">{{ formatDateTime(post.createdAt) }}</p>
              </div>
              <hr style="margin-top: 10px;"/>

              <div class="info-scrollable"> <div class="info-body">
                  <p class="post-content-detail m-0">{{ post.content }}</p>
                </div>
                <hr v-if="post.content && post.content.trim().length > 0" />
                <div class="comments-section">
                  <p>留言區</p>
                  <CommentSection
                    v-if="post"
                    :post-no="post.no"
                    :current-user-no="currentUserNo"
                    @comment-added="updateCommentCount"
                    @comment-deleted="updateCommentCount"
                  />
                </div>
              </div>
              <div class="info-actions text-white">
                <div class="left-actions d-flex fs-5">
                  <span class="me-3" @click.stop="$emit('like-post', post)">
                    <i :class="post.isLiked ? 'fa-solid fa-heart heart' : 'fa-regular fa-heart'"></i>
                    {{ post.likeCount }}
                  </span>
                  <span>
                    <i class="fa-regular fa-comment-dots"></i>
                    {{ localPost.commentCount }}
                  </span>
                </div>
                <div class="right-actions fs-5">
                  <span @click.stop="$emit('favorite-post', post)">
                    <i :class="post.isFavorited ? 'fa-solid fa-bookmark favorite' : 'fa-regular fa-bookmark'"></i>
                    {{ post.favoriteCount }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </transition>
    </div>
  </transition>
</template>

<script setup>
/* global bootstrap */
import { defineProps, defineEmits, onMounted, watch, ref } from 'vue';
import CommentSection from './CommentSection.vue';
import Swal from 'sweetalert2';
import "sweetalert2/dist/sweetalert2.min.css";

const props = defineProps({
  show: {
    type: Boolean,
    required: true
  },
  post: {
    type: Object,
    default: null
  },
  currentUserNo: {
    type: [Number, String], // 必須根據你在 Forum.vue 傳入的類型來設定
    default: null
  }
});
const localPost = ref({ ...props.post });

const emit = defineEmits(['close', 'like-post', 'favorite-post', 'prev-image', 'next-image']);

// 關閉 Modal
function closeModal() {
  emit('close');
}

// 格式化日期 (可以從父組件引入或直接貼過來)
function formatDateTime(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleString('zh-TW', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
}

// 圖片輪播控制 (將邏輯從 Forum.vue 移過來)
function next(post) {
  emit('next-image', post);
}

function prev(post) {
  emit('prev-image', post);
}

async function confirmDelete() {
  const swalWithBootstrapButtons = Swal.mixin({
    customClass: {
      confirmButton: "btn btn-alertdelete mx-3",
      cancelButton: "btn btn-cancel mx-3"
    },
    buttonsStyling: false
  });

  const result = await swalWithBootstrapButtons.fire({
    title: "確定要刪除此貼文嗎？",
    text: "刪除後將無法復原喔！",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "刪除貼文",
    cancelButtonText: "保留貼文",
    reverseButtons: true,
    theme: 'dark'
  });

  if (result.isConfirmed) {
    emit('delete-post', props.post.no); // ✅ 發送事件給父層
    await Swal.fire({
      title: "已刪除！",
      text: "貼文已成功刪除",
      icon: "success",
      timer: 2000,
      showConfirmButton: false,
      theme: 'dark'
    });
  }
}

function updateCommentCount(postNo, newCount) {
  if (localPost.value?.no === postNo) {
    localPost.value.commentCount = newCount;
    emit('refresh-comment-count', postNo, newCount);
  }
}

onMounted(() => {
  initTooltips();
});

watch(() => props.post, (newPost) => {
  localPost.value = { ...newPost };
});

watch(() => props.show, (newVal) => {
  if (newVal) {
    // 等 DOM 真的渲染完再初始化
    setTimeout(() => initTooltips(), 50);
  }
});

function initTooltips() {
  document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(el => {
    new bootstrap.Tooltip(el);
  });
}

</script>

<style scoped>
/* 📌 遮罩背景 */
.custom-modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.7); /* 半透明黑背景 */
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1050; /* 比一般 modal 高 */
  backdrop-filter: blur(5px); /* 輕微模糊背景，提升質感 */
}

/* 📌 內容容器 (模擬 IG 大視窗) */
.post-detail-container {
  background-color: #fff; /* 白色背景 */
  max-width: 90vw; /* 最大寬度 */
  max-height: 90vh; /* 最大高度 */
  width: 1200px; /* 寬度可以設定一個標準值 */
  height: 800px; /* 高度可以設定一個標準值 */
  display: flex; /* 啟用 Flexbox 佈局 */
  overflow: hidden; /* 確保內容不會溢出 */
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
  position: relative;
}

/* 關閉按鈕 */
.close-btn {
  position: fixed;
  top: 10px;
  right: 20px;
  background: none;
  border: none;
  color: #fffefe83;
  font-size: 2rem;
  cursor: pointer;
  z-index: 10; /* 確保它在最上層 */
}

.close-btn:hover {
  color: #e6acee;
}

/* 內容區塊 */
.post-detail-content {
  display: flex;
  width: 100%;
  height: 100%;
}

/* 圖片區 (佔左側，例如 60%) */
.post-detail-image-section {
  flex: 4; /* 佔比 3/5 */
  position: relative;
  background-color: #000; /* 圖片載入前或背景 */
}

.detail-img {
  width: 100%;
  height: 100%;
  object-fit: contain; /* 確保圖片完整顯示 */
  object-position: center;
}

/* 資訊/留言區 (佔右側，例如 40%) */
.post-detail-info-section {
  flex: 2; /* 佔比 2/5 */
  background-color: #3d3d3d;
  color: #000;
  display: flex; /* 啟用 Flexbox */
  flex-direction: column; /* 垂直排列子元素 */
  padding: 20px;
  /* ❗ 移除這裡的 overflow-y: auto; */
}

.info-scrollable {
  flex-grow: 1;
  overflow-y: auto;
  padding: 0px 10px;
  scrollbar-width: none;
}

.comments-section {
  padding: 10px 0;
}

.info-actions {
  /* 底部區域，不需要 flex-grow */
  border-top: #a3a3a3 solid 1px;
  padding-top: 15px;
  display: flex;
  justify-content: space-between;
  /* 確保它總是位於底部 */
  margin-top: auto;
}

.user-name-title {
  color: #d0b9e9;
  font-size: 1.2rem;
  font-weight: bold;
  margin: 0px;
}

.post-content-detail {
  white-space: pre-wrap; /* 保留換行 */
  text-align: justify;
  color: #ffffff;
}

.post-date-time {
  font-size: 0.9rem;
  color: #cac8c8;
  margin-bottom: 0px;
}

.comments-section {
  flex-grow: 1; /* 佔據剩餘空間 */
  padding: 10px 0;
}

.info-actions {
  border-top: #a3a3a3 solid 1px;
  padding-top: 15px;
  display: flex;
  justify-content: space-between;
}

.heart {
  color: red;
}
.favorite {
  color: #ffa500;
}

/* 📌 過渡動畫 (可選) */
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}

.slide-up-enter-active, .slide-up-leave-active {
  transition: transform 0.3s ease-out;
}
.slide-up-enter-from, .slide-up-leave-to {
  transform: translateY(50px) scale(0.95);
  opacity: 0;
}
/* 圖片輪播按鈕的樣式如果需要，請從 Forum.vue 搬過來 */
.carousel-prev,
.carousel-next {
  position: absolute;
  top: 42%;
  background: transparent;
  border: none;
  color: rgba(255, 255, 255, 0.623);
  font-size: 4rem;
  width: 40px;
  height: 80px;
  cursor: pointer;
}

.carousel-prev:hover,
.carousel-next:hover {
  color: rgb(255, 255, 255);
}
.carousel-prev { left: 10px; }
.carousel-next { right: 10px; }

hr{
  color: #FFFFFF;
}

.edit-btn{
  position: absolute;
  top: 20px;
  right: 60px;
  background: none;
  border: none;
  color: #4b73f5f8;
  font-size: 25px;
  cursor: pointer;
  z-index: 10; /* 確保它在最上層 */
  transition: all 0.3s ease;
}

.edit-btn:hover{
  transform: translateY(-2px);
  color: #9cb2fd;
}

.trash-btn{
  position: absolute;
  top: 20px;
  right: 20px;
  background: none;
  border: none;
  color: #f74545da;
  font-size: 25px;
  cursor: pointer;
  z-index: 10; /* 確保它在最上層 */
  transition: all 0.3s ease;
}

.trash-btn:hover{
  transform: translateY(-2px);
  color: #fd0909;
}
</style>

<style>
.btn-alertdelete{
  background-color: #ffa500 !important;
  color: rgb(255, 255, 255) !important;
}

.btn-alertdelete:hover{
  background-color: #d68f09 !important;
}

.btn-cancel{
  background-color: rgb(154, 154, 156) !important;
  color: rgb(255, 255, 255) !important;
}

.btn-cancel:hover{
  background-color: #494949 !important;
}
</style>
