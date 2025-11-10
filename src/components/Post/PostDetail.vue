<template>
  <transition name="fade">
    <div v-if="show" class="custom-modal-backdrop" @click.self="closeModal">
      <transition name="slide-up">
        <div v-if="show" class="post-detail-container">

          <button class="close-btn" @click="closeModal">
            <i class="fa-solid fa-xmark"></i>
          </button>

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
                class="detail-img" loading="lazy"
              />

              <button v-if="post.images.length > 1" class="carousel-prev" @click.stop="prev(post)">‹</button>

              <button v-if="post.images.length > 1" class="carousel-next" @click.stop="next(post)">›</button>
            </div>

            <div class="post-detail-info-section">
              <div class="info-header">
                <p class="user-name-title">{{ post.userName }}</p>
                <p class="post-date-time">{{ formatDateTime(post.createdAt) }}</p>
              </div>

              <div class="info-scrollable">
                <div class="post-content-detail-wrapper">
                  <p class="post-content-detail m-0">{{ post.content }}</p>
                </div>
              </div>

              <div class="info-actions text-white">
                <div class="d-flex fs-5">
                  <span class="me-3 finger" @click.stop="$emit('like-post', post)">
                    <i :class="post.isLiked ? 'fa-solid fa-heart heart' : 'fa-regular fa-heart'"></i>
                    {{ post.likeCount }}
                  </span>
                  <span>
                    <i class="fa-regular fa-comment-dots" ></i>
                    {{ localPost.commentCount }}
                  </span>
                </div>
                <div class="fs-5">
                  <span @click.stop="$emit('favorite-post', post)" class="finger">
                    <i :class="post.isFavorited ? 'fa-solid fa-bookmark favorite' : 'fa-regular fa-bookmark'"></i>
                    {{ post.favoriteCount }}
                  </span>
                </div>
              </div>

              <div class="comments-wrapper flex-grow-1">
                <CommentSection
                  v-if="post"
                  :post-no="post.no"
                  :current-user-no="currentUserNo"
                  :current-user-name="currentUserName"
                  @comment-added="updateCommentCount"
                  @comment-deleted="updateCommentCount"
                />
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
    type: [Number, String],
    default: null
  },
  currentUserName: String
});
const localPost = ref({ ...props.post });

const emit = defineEmits(['close', 'like-post', 'favorite-post', 'prev-image', 'next-image']);

function closeModal() {
  emit('close');
}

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
    emit('delete-post', props.post.no);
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
    // ⭐️ 顯示 Modal 時：禁止 body 滾動
    document.body.style.overflow = 'hidden';
    // 等 DOM 真的渲染完再初始化
    setTimeout(() => initTooltips(), 50);
  } else {
    // ⭐️ 關閉 Modal 時：恢復 body 滾動
    document.body.style.overflow = '';
  }
});

function initTooltips() {
  document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(el => {
    new bootstrap.Tooltip(el);
  });
}

</script>

<style scoped>
.custom-modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1050;
  backdrop-filter: blur(5px);
}

.post-detail-container {
  background-color: #fff;
  max-width: 90vw;
  max-height: 90vh;
  width: 1200px;
  height: 800px;
  display: flex;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
  position: relative;
}

.close-btn {
  position: fixed;
  top: 10px;
  right: 20px;
  background: none;
  border: none;
  color: #fffefe83;
  font-size: 2rem;
  cursor: pointer;
}

.close-btn:hover {
  color: #e6acee;
}

.post-detail-content {
  display: flex;
  width: 100%;
  height: 100%;
}

.post-detail-image-section {
  flex: 4;
  position: relative;
  background-color: #000;
}

.detail-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: center;
}

.post-detail-info-section {
  flex: 2;
  background-color: #3d3d3d;
  color: #000;
  display: flex;
  flex-direction: column;
  padding: 20px;
}

.info-scrollable {
  padding: 10px 10px 0px 10px;
}

.info-actions {
  /* info-actions 的樣式調整 */
  border-bottom: #818080 solid 1px;
  border-top: #818080 solid 1px;
  padding-top: 5px;
  padding-bottom: 5px;
  /* 移除 margin-top: auto; 讓它緊接在內容滾動區塊之後 */
  margin: 10px 0; /* 在上下加點間距 */
  display: flex;
  justify-content: space-between;
}

.info-header {
  padding-bottom: 10px;
  border-bottom: 1px solid #818080;
}

.user-name-title {
  color: #d0b9e9;
  font-size: 1.2rem;
  font-weight: bold;
  margin: 0px;
}

.post-content-detail {
  white-space: pre-wrap;
  text-align: justify;
  color: #ffffff;
  word-break: break-all;
}

.post-content-detail-wrapper {
  max-height: 280px;
  min-height: 50px;
  overflow-y: auto;
  padding-right: 10px;
  scrollbar-width:none;
  color: #ffffff;
}

.comments-wrapper {
  flex-grow: 1; /* 佔用 info-actions 以下的所有剩餘空間 */
  overflow-y: auto; /* 啟用垂直滾動 */
  padding-right: 10px; /* 為滾動條留出空間 */
  scrollbar-width: thin;
}

.post-date-time {
  font-size: 0.9rem;
  color: #cac8c8;
  margin-bottom: 0px;
}

.comments-section {
  flex-grow: 1;
}


.heart {
  color: red;
}

.favorite {
  color: #ffa500;
}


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

.carousel-prev {
  left: 10px;
}

.carousel-next {
  right: 10px;
}

hr{
  color: #FFFFFF;
}

.edit-btn{
  position: absolute;
  top: 20px;
  right: 60px;
  background: none;
  border: none;
  color: #87a0f3a2;
  font-size: 24px;
  cursor: pointer;
  z-index: 10;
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
  color: #fa8a8aa1;
  font-size: 24px;
  cursor: pointer;
  z-index: 10;
  transition: all 0.3s ease;
}

.trash-btn:hover{
  transform: translateY(-2px);
  color: #fd0909;
}

.finger{
  cursor: pointer;
}

@media (max-width: 1000px) {
  .post-detail-container {
    background-color: #fff;
    max-width: 90vw;
    max-height: 65vh;
    display: flex;
    overflow: hidden;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
    position: relative;
  }

  .post-detail-image-section {
    flex: 3;
    position: relative;
    background-color: #000;
  }

  .post-content-detail-wrapper {
    max-height: 200px;
  }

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
