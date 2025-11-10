<template>
  <!-- 🔹 Loading 遮罩 -->
  <div v-if="isLoading" class="loading-overlay">
    <DotLottieVue style="height: 300px; width: 300px" autoplay loop src="https://lottie.host/1b93877a-7baa-4124-8990-7e51befc4eec/HlQZNI8pQ1.lottie" />
    <p class="loading-text mt-3">正在發布貼文...</p>
  </div>
  <div class="modal fade" id="addPostModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-xl modal-dialog-centered">
      <div class="modal-content bg-dark text-white">
        <div class="modal-header border-secondary">
          <h5 class="modal-title postTitle">寫下你的宇宙觀測日誌🚀</h5>
          <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
        </div>

        <div class="modal-body p-4">
          <form @submit.prevent="submitPost">
            <div class="row g-4">
              <div class="col-lg-6">
                <div class="mb-3 position-relative">
                  <label for="postContent" class="form-label">貼文內容</label>
                  <textarea
                    id="postContent"
                    v-model="content"
                    class="form-control bg-secondary text-white"
                    rows="10"
                    placeholder="想說點什麼？"
                    style="resize: none;">
                  </textarea>

                  <!-- 按鈕放在右上角 -->
                  <div class="position-absolute" style="right: 5px; top: -10px;">
                    <button
                      type="button"
                      class="fw-bold fs-6 d-flex justify-content-center align-items-center input-btn"
                      style="width:40px; height:40px; border-radius:50%; border: 1px solid #D0CBCB;"
                      @click="inputText">
                      <i class="fa-solid fa-wand-sparkles"></i>
                    </button>
                  </div>
                </div>

                <div class="mb-3 d-flex justify-content-between align-items-center">
                  <div class="">
                    <label for="imageEdit" class="form-label m-0">選擇圖片（可多張）</label>
                    <input
                      id="imageEdit"
                      type="file"
                      multiple
                      @change="onFileChange"
                      class="inputPhoto"
                      accept="image/*"
                    />
                  </div>
                  <label for="imageEdit" class="btn-upload">
                    <i class="bi bi-upload me-2"></i> 上傳圖片
                  </label>
                </div>

                <div class="thumbnail py-2 px-3">
                  <small class="d-block text-white-50">拖拉可排序、點擊縮圖可切換預覽</small>
                  <div v-if="imageFiles.length" class="thumbnail-sort-area  rounded  mt-auto">
                    <div class="d-flex flex-wrap gap-2 overflow-auto thumbnail-scroll-container">
                      <div
                        v-for="(img, i) in imageFiles"
                        :key="i"
                        class="position-relative thumbnail-item"
                        :class="{ 'active-thumb': i === currentImageIndex }"
                        draggable="true"
                        @dragstart="dragStart(i)"
                        @dragover.prevent
                        @drop="drop(i)"
                        @click="currentImageIndex = i"
                      >
                        <img :src="img.preview" class="rounded thumbnail-img" alt="縮圖" loading="lazy"/>
                        <button type="button" class="btn-close position-absolute top-0 end-0 p-1 bg-opacity-75 rounded-circle" @click.stop="removeImage(i)"></button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="col-lg-6 d-flex flex-column">
                <div class="preview-area position-relative">
                  <label for="imageUpload" class="form-label">圖片預覽</label>
                  <div v-if="currentImageIndex !== null" class="image-display-box rounded shadow-lg">
                    <img :src="imageFiles[currentImageIndex].preview" class="img-fluid rounded" alt="貼文圖片預覽" loading="lazy"/>

                    <button
                      type="button"
                      class="btn-left translate-middle-y"
                      @click="prevImage"
                      :disabled="imageFiles.length <= 1"
                      v-if="imageFiles.length > 1"
                    >
                      &#9664; </button>
                    <button
                      type="button"
                      class="btn-right translate-middle-y"
                      @click="nextImage"
                      :disabled="imageFiles.length <= 1"
                      v-if="imageFiles.length > 1"
                    >
                      &#9654; </button>
                  </div>
                  <div v-else class="image-placeholder d-flex align-items-center justify-content-center text-muted rounded h-100">
                    <p class="mb-0 text-white-50">請在左側上傳圖片進行預覽</p>
                  </div>
                </div>
              </div>
            </div>

            <div class="text-end pt-4 border-top border-secondary mt-4">
              <button type="submit" class="btn-more">發布</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
/* global bootstrap */
import { DotLottieVue } from '@lottiefiles/dotlottie-vue'
import { ref, watch, onMounted } from 'vue';
import Swal from 'sweetalert2';

const props = defineProps({
  userNo: { type: String, required: true }
});
const emit = defineEmits(['post-added']);

const isLoading = ref(false);
const content = ref('');
const imageFiles = ref([]); // 每個元素 { file: File, preview: string }
const dragIndex = ref(null);
const userNo = ref(props.userNo);
const currentImageIndex = ref(null); // 追蹤目前預覽的圖片索引
const skipConfirmClose = ref(false);

// 監聽 props 更新 userNo
watch(() => props.userNo, (val) => {
  userNo.value = val;
});

// 監聽圖片陣列，如果為空則重置 currentImageIndex，否則設為第一張
watch(imageFiles, (newVal) => {
  if (newVal.length === 0) {
    currentImageIndex.value = null;
  } else if (currentImageIndex.value === null && newVal.length > 0) {
    currentImageIndex.value = 0;
  } else if (currentImageIndex.value !== null && currentImageIndex.value >= newVal.length) {
    // 處理刪除最後一張圖片的情況
    currentImageIndex.value = newVal.length - 1;
  }
}, { deep: true });

//一鍵輸入
function inputText(){
  content.value =
"第一篇貼文必須交給星星吧✨\n" +
"想看各位的器材🔭還有最引以為傲的星空照片\n" +
"一般手機和相機也歡迎參戰！！\n" +
"我先！\n" +
"相機: ZWO ASI533mc-pro\n" +
"主鏡: ASKAR 107phq at 749mm\n" +
"赤道儀: iOptron GEM45 EC";
}

// 上傳圖片
function onFileChange(e) {
  const files = Array.from(e.target.files);
  files.forEach(file => {
    imageFiles.value.push({ file, preview: URL.createObjectURL(file) });
  });
  // 如果是第一次上傳，設定第一張為預覽
  if (currentImageIndex.value === null && imageFiles.value.length > 0) {
    currentImageIndex.value = 0;
  }
  e.target.value = ''; // 清空 input value
}

// 拖拉排序
function dragStart(index) {
  dragIndex.value = index;
}

function drop(index) {
  if (dragIndex.value === null) return;

  const dragged = imageFiles.value[dragIndex.value];
  imageFiles.value.splice(dragIndex.value, 1);
  imageFiles.value.splice(index, 0, dragged);

  // 拖拉後更新 currentImageIndex 的值
  if (currentImageIndex.value === dragIndex.value) {
      currentImageIndex.value = index;
  } else if (currentImageIndex.value > dragIndex.value && currentImageIndex.value <= index) {
      currentImageIndex.value--;
  } else if (currentImageIndex.value < dragIndex.value && currentImageIndex.value >= index) {
      currentImageIndex.value++;
  }

  dragIndex.value = null;
}

// 移除圖片
function removeImage(index) {
  URL.revokeObjectURL(imageFiles.value[index].preview); // 釋放 URL 資源
  imageFiles.value.splice(index, 1);

  // 處理 currentImageIndex
  if (currentImageIndex.value === index) {
    if (imageFiles.value.length === 0) {
      currentImageIndex.value = null;
    } else if (index >= imageFiles.value.length) {
      currentImageIndex.value = imageFiles.value.length - 1;
    } else {
      // 保持索引不變，會自動顯示下一張
    }
  } else if (currentImageIndex.value > index) {
    // 如果刪除的圖片在當前圖片之前，索引往前移一位
    currentImageIndex.value--;
  }
}

// 輪播：下一張
function nextImage() {
  if (imageFiles.value.length === 0) return;
  currentImageIndex.value = (currentImageIndex.value + 1) % imageFiles.value.length;
}

// 輪播：上一張
function prevImage() {
  if (imageFiles.value.length === 0) return;
  currentImageIndex.value = (currentImageIndex.value - 1 + imageFiles.value.length) % imageFiles.value.length;
}

// 提交貼文
async function submitPost() {
  if (!userNo.value) {
    Swal.fire({
      title: "警告",
      text: "請填寫完整使用者資訊",
      icon: "warning",
      theme: 'dark'
    })
    return;
  }

  if (!content.value.trim() && imageFiles.value.length === 0) {
    Swal.fire({
      title: "錯誤",
      text: "請輸入內文或上傳至少一張圖片",
      icon: "error",
      theme: 'dark'
    })
    return;
  }

  try {
    isLoading.value = true;

    const formData = new FormData();
    formData.append("UserNo", userNo.value);
    formData.append("Content", content.value || "");

    imageFiles.value.forEach((obj, i) => {
      formData.append("ImageFiles", obj.file);
      formData.append("ImageOrderNos", i);
    });

    const res = await fetch("https://localhost:7231/api/Posts", {
      method: "POST",
      body: formData
    });

    if (!res.ok) {
      alert("新增失敗！");
      return;
    }

    const data = await res.json();
    console.log("新增成功", data);

    const modalEl = document.getElementById("addPostModal");
    const modal = bootstrap.Modal.getInstance(modalEl);
    skipConfirmClose.value = true;
    modal.hide();
    Swal.fire({
      title: "新增成功",
      icon: "success",
      timer: 2000,
      showConfirmButton: false,
      theme: 'dark'
    })

    // 清空表單
    resetForm();

    emit("post-added");
  } catch (error) {
    console.error(error);
    alert("上傳發生錯誤，請稍後再試！");
  } finally {
    isLoading.value = false; // 🔹 關閉 loading 遮罩
  }
}

// 🔹 重置表單
function resetForm() {
  content.value = "";
  imageFiles.value.forEach(img => URL.revokeObjectURL(img.preview)); // 釋放預覽 URL
  imageFiles.value = [];
  currentImageIndex.value = null;
}

// 🔹 監聽 modal 關閉
onMounted(() => {
  const modalEl = document.getElementById("addPostModal");

  modalEl.addEventListener('hide.bs.modal', async (e) => {
    if (skipConfirmClose.value) {
      skipConfirmClose.value = false; // 用完就重置
      return;
    }

    // 若使用者有輸入內容或上傳圖片
    if (content.value.trim() !== '' || imageFiles.value.length > 0) {
      e.preventDefault(); // 🔸 阻止 modal 先關閉

      // SweetAlert2 設定（自訂樣式）
      const swalWithBootstrapButtons = Swal.mixin({
        customClass: {
          confirmButton: "btn btn-cancel mx-3",
          cancelButton: "btn btn-editing mx-3"
        },
        buttonsStyling: false
      });

      // 顯示提示
      const result = await swalWithBootstrapButtons.fire({
        title: "要結束觀測任務嗎？",
        text: "你的觀測日誌還沒儲存喔～",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "結束任務",
        cancelButtonText: "繼續新增",
        reverseButtons: true,
        background: "#1e1e1e",
        color: "#fff"
      });

      if (result.isConfirmed) {
        // ✅ 防止再次觸發 SweetAlert
        skipConfirmClose.value = true;

        // 關閉 modal
        const modal = bootstrap.Modal.getInstance(modalEl);
        modal.hide();
      }
    }
  });

  // modal 完全關閉後重置表單
  modalEl.addEventListener('hidden.bs.modal', () => {
    resetForm();
  });
});
</script>

<style scoped>
.preview-area {
  height: 450px; /* <--- 設定一個固定的高度，您可以根據需求調整 */
  position: relative;
  flex-shrink: 0; /* 確保在 flex 容器中保持高度 */
}

/* 確保圖片容器填滿固定高度 */
.image-display-box {
  height: 100%; /* 佔滿 .preview-area 的高度 */
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #343a40;
  border: #d0a1ff 1px solid !important;
}

/* 確保圖片佔位符填滿固定高度 */
.image-placeholder {
  height: 100%;
  border: #d0a1ff 1px solid !important;
}

/* 確保圖片在容器內正確縮放 */
.image-display-box img {
  max-height: 100%;
  max-width: 100%;
  object-fit: contain; /* 確保圖片完全可見 */
}

/* 縮圖樣式 */
.thumbnail-item {
  width: 80px;
  height: 80px;
  top: 10px;
  cursor: pointer;
  border: 2px solid transparent;
  transition: border-color 0.2s;
  flex-shrink: 0; /* 確保縮圖不被擠壓 */
}

.thumbnail{
  height: 128px;
  border: #d0a1ff solid 1px;
  border-radius: 6px;
}

.thumbnail-sort-area{
  height: 90px;
}

.thumbnail-item.active-thumb {
  border-color: rgba(158, 43, 252, 0.637); /* 綠色邊框表示當前預覽圖片 */
  border-radius: 6px;
}

.thumbnail-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.thumbnail-scroll-container {
  height: 100%;
}

/* 調整刪除按鈕位置和大小 */
.thumbnail-item .btn-close {
  transform: translate(50%, -50%);
  font-size: 0.5rem;
  opacity: 1;
  z-index: 10;
}

.thumbnail-item .btn-close{
  background-color: #bf87ffd2;
  --bs-btn-close-color: #FFFFFF !important;
}

.postTitle{
  font-size: 24px;
  font-weight: bolder;
  color: #D4EBFF;
  letter-spacing: 3px;
}

.inputPhoto{
  display: none;
}

.form-label{
  font-size: 18px;
  font-weight: 600;
}

.btn-upload{
  border: #ffa500 solid 1px;
  border-radius: 6px;
  padding: 5px 20px;
  color: #ffa500;
  font-weight: 600;
  font-size: 14px;
}

.btn-upload:hover {
  border: #000000 solid 1px;
  padding: 5px 20px;
  color: #000000;
  background-color: #ffa500;
}

textarea{
 background-color: rgba(46, 45, 45, 0.548) !important;
 color: rgb(255, 255, 255) !important;
 border: #d9baf7 solid 1px !important;
}

.form-control:focus{
  box-shadow: 0 0 0 .25rem rgba(145, 13, 253, 0.25);
}

.btn-left{
  position: absolute;
  top: 260px;
  padding: 30px 15px;
  left: 0px;
  margin-left: 1px;
  color: #FFFFFF;
  background-color: rgba(26, 25, 25, 0.486);
  border: none;
  border-radius: 0px 8px 8px 0px;
}

.btn-right{
  position: absolute;
  top: 260px;
  padding: 30px 15px;
  right: 0px;
  margin-right: 1px;
  color: #FFFFFF;
  background-color: rgba(26, 25, 25, 0.486);
  border: none;
  border-radius: 8px 0px 0px 8px;
}

#postContent::placeholder {
  color: #bbb;
  opacity: 1;
}

.btn-more {
  padding: 6px 20px;
  border-radius: 6px;
  border: 2px solid #d0a1ff;
  background-color: transparent;
  color: #ffffff;
  font-size: 16px;
  cursor: pointer;
  text-decoration: none;
  transition: all 0.3s ease;
}

.btn-more:hover {
  background-color: #a95bf760;
}

/* 🔹 全畫面遮罩 */
.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.75);
  z-index: 2000; /* 高於 modal */
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}


/* 🔹 提示文字 */
.loading-text {
  color: #ffffff;
  font-size: 18px;
  letter-spacing: 1px;
}

.input-btn{
  background-color: transparent;
  color: #ffffff;
  border: 2px solid #d0a1ff !important;
}

.input-btn:hover{
  background-color: #a95bf760;
}

</style>

<style>
.btn-editing{
  background-color: rgb(112, 102, 224) !important;
  color: rgb(255, 255, 255);
}

.btn-editing:hover{
  background-color: #534ba3 !important;
}

.btn-cancel{
  background-color: rgb(154, 154, 156) !important;
  color: rgb(255, 255, 255);
}

.btn-cancel:hover{
  background-color: #494949 !important;
}
</style>
