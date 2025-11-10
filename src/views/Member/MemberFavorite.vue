<template>
  <div :class="['member-layout', { 'mobile-layout': isMobile }]">

    <div class="member-content flex-grow-1 p-4">
      <div class="container-fluid">
        <div class="welcome-card p-4 mb-4 rounded shadow-sm">
          <h4>
            <i class="fi fi-ss-galaxy-star fs-3 me-2"></i>
            <span>星際收藏艙</span>
          </h4>
          <p class="text-light mb-0">
            將你喜愛的論壇貼文一一收藏進星際收藏艙，隨時回顧與整理你的收藏宇宙
          </p>
        </div>

        <!-- 資訊卡區塊 -->

        <div class="d-flex flex-wrap">
          <div
            v-for="post in posts"
            :key="post.no"
            class="finger post"
          >
            <img
              :src="post.images?.[0]?.url || 'https://m.media-amazon.com/images/I/21-j8L82nlL._AC_UF894,1000_QL80_.jpg'"
              class="post-img"
              @click="openPostDetail(post)"
            />

            <!-- hover 底部展開文字層 -->
            <div class="card-hover-overlay">
              <div class="post-user">{{ post.userName }} 的文章</div>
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
          />

      </div>
    </div>
  </div>
</template>

<script setup>
/* global bootstrap */
import { ref, onMounted } from 'vue'
import PostDetail from "@/components/Post/PostDetail.vue";

const currentUser = ref(null);
const posts = ref({});
const selectedPost = ref(null);
const isPostDetailVisible = ref(false);
const baseFaqsUrl = "https://localhost:7231/api/Posts";

function openPostDetail(post) {
  selectedPost.value = post;
  isPostDetailVisible.value = true;
}

function closePostDetail() {
  isPostDetailVisible.value = false;
  selectedPost.value = null; // 清空選中的貼文
  fetchPersonalFavorite(currentUser.value.No)
}

function next(post) {
  if (!post.carouselIndex) post.carouselIndex = 0;
  post.carouselIndex = (post.carouselIndex + 1) % post.images.length;
}

function prev(post) {
  if (!post.carouselIndex) post.carouselIndex = 0;
  post.carouselIndex = (post.carouselIndex - 1 + post.images.length) % post.images.length;
}

function handleEditPost(post) {
  selectedPost.value = post;
  isPostDetailVisible.value = false;
  const modalEl = document.getElementById('editPostModal');
  const modal = new bootstrap.Modal(modalEl);
  modal.show();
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

    closePostDetail()
    fetchPersonalFavorite(currentUser.value.No)

  } catch (err) {
    console.error("❌ 錯誤:", err);
    alert("刪除貼文失敗，請稍後再試");
  }
}

async function handleLike(post) {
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
  const token = localStorage.getItem('token');
  if (!token) return alert('Token 遺失，請重新登入！');

  const requestBody = { UserNo: currentUser.value.No };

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

  } catch (error) {
    console.error(error);
    alert(error.message);
  }
}

async function fetchPersonalFavorite(userNo) {
  try{
    const res = await fetch(`https://localhost:7231/api/Posts/${userNo}/favorite`,{
      method: 'GET',
    })

    if (!res.ok) {
      const errorText = await res.text();
      console.error('後端錯誤詳細:', errorText);
      throw new Error('切換收藏失敗，請檢查後端日誌。');
    }

    const data = await res.json();
    console.log(data)
    posts.value = data;
    console.log(posts)

  } catch (error){
    console.log(error)
  }
}

onMounted(() => {

  const token = localStorage.getItem('token');
  const userData = localStorage.getItem('user');

  if (token && userData) {
    currentUser.value = JSON.parse(userData);
  } else {
    currentUser.value = null;
  }

  console.log(currentUser.value)

  fetchPersonalFavorite(currentUser.value.No)
})

</script>

<style scoped>
.welcome-card {
  background: linear-gradient(10deg, #733db1, #D4EBFF);
  color: white;
  border-radius: 16px;
  height: 110px;
}

.post-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}

.post:hover {
  transform: translateY(-2px);
}

.post{
  background-color: black;
  width: 309px;
  height: 309px;
  margin: 4px;
  border-radius: 8px;
  position: relative;
  overflow: hidden;
}

.finger{
  cursor: pointer;
}

.card-hover-overlay {
  position: absolute;
  bottom: -70px;
  left: 0;
  width: 100%;
  height: 80px;
  background: linear-gradient(to top, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0) 100%);
  color: #ffffff;
  font-size: 20px;
  font-weight: bold;
  display: flex;
  flex-direction: column;
  justify-content: start;
  padding: 10px 20px;
  overflow: hidden;
  transition: height 0.3s ease;
  box-sizing: border-box;
  z-index: 4;
}

.post:hover .card-hover-overlay{
  height: 120px;
}
</style>
