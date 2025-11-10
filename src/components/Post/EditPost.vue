<template>
  <!-- 🔹 Loading 遮罩 -->
  <div v-if="isLoading" class="loading-overlay">
    <DotLottieVue style="height: 300px; width: 300px" autoplay loop src="https://lottie.host/1b93877a-7baa-4124-8990-7e51befc4eec/HlQZNI8pQ1.lottie" />
    <p class="loading-text mt-3">正在更新貼文...</p>
  </div>

  <div class="modal fade" id="editPostModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-xl modal-dialog-centered">
      <div class="modal-content bg-dark text-white">
        <div class="modal-header border-secondary">
          <h5 class="modal-title postTitle">編輯宇宙觀測日誌✒️</h5>
          <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
        </div>

        <div class="modal-body p-4">
          <form @submit.prevent="submitEdit">
            <div class="row g-4">
              <div class="col-lg-6">
                <!-- 內文 -->
                <div class="mb-3">
                  <label for="postContent" class="form-label">貼文內容</label>
                  <textarea
                    id="postContent"
                    v-model="content"
                    class="form-control bg-secondary text-white"
                    rows="10"
                    placeholder="想說點什麼？"
                    style="resize: none;"></textarea>
                </div>

                <!-- 上傳圖片 -->
                <div class="mb-3 d-flex justify-content-between align-items-center">
                  <div class="">
                    <label for="imageUpload" class="form-label m-0">選擇圖片（可多張）</label>
                    <input
                      id="imageUpload"
                      type="file"
                      multiple
                      @change="onFileChange"
                      class="inputPhoto"
                      accept="image/*"
                    />
                  </div>
                  <label for="imageUpload" class="btn-upload">
                    <i class="bi bi-upload me-2"></i> 上傳圖片
                  </label>
                </div>

                <!-- 縮圖拖拉排序 -->
                <div class="thumbnail py-2 px-3">
                  <small class="d-block text-white-50">拖拉可排序、點擊縮圖可切換預覽</small>
                  <div v-if="imageFiles.length" class="thumbnail-sort-area rounded mt-auto">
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

              <!-- 圖片預覽 -->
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
                      &#9664;
                    </button>
                    <button
                      type="button"
                      class="btn-right translate-middle-y"
                      @click="nextImage"
                      :disabled="imageFiles.length <= 1"
                      v-if="imageFiles.length > 1"
                    >
                      &#9654;
                    </button>
                  </div>
                  <div v-else class="image-placeholder d-flex align-items-center justify-content-center text-muted rounded h-100">
                    <p class="mb-0 text-white-50">請在左側上傳圖片進行預覽</p>
                  </div>
                </div>
              </div>
            </div>

            <div class="text-end pt-4 border-top border-secondary mt-4">
              <button type="submit" class="btn-more">儲存修改</button>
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
import { ref, watch, onMounted, computed } from 'vue';
import Swal from 'sweetalert2';
import "sweetalert2/dist/sweetalert2.min.css";

const props = defineProps({
  post: { type: Object, required: true },
  userNo: { type: String, required: true }
});
const emit = defineEmits(['updated']);

const isLoading = ref(false);
const content = ref('');
const imageFiles = ref([]); // { id?, file?, preview }
const deleteImageIds = ref([]);
const dragIndex = ref(null);
const currentImageIndex = ref(null);
const skipConfirmClose = ref(false);
const originalContent = ref('');
const originalImageFiles = ref([]);

// 初始化表單
watch(() => props.post, (newPost) => {
  if (!newPost) return;
  content.value = newPost.content || '';
  deleteImageIds.value = []; // 確保重置
  imageFiles.value = (newPost.images || []).map(img => ({
    id: img.no, // 舊圖 ID
    preview: img.url
  }));
  currentImageIndex.value = imageFiles.value.length > 0 ? 0 : null;
  originalContent.value = newPost.content || '';
  originalImageFiles.value = JSON.parse(JSON.stringify(imageFiles.value)); // 深度複製
}, { immediate: true });

// 監控 imageFiles
watch(imageFiles, (newVal) => {
  if (newVal.length === 0) currentImageIndex.value = null;
  else if (currentImageIndex.value === null && newVal.length > 0) currentImageIndex.value = 0;
  else if (currentImageIndex.value !== null && currentImageIndex.value >= newVal.length) currentImageIndex.value = newVal.length - 1;
}, { deep: true });

// 上傳新圖
function onFileChange(e) {
  const files = Array.from(e.target.files);
  files.forEach(file => imageFiles.value.push({ file, preview: URL.createObjectURL(file) }));
  if (currentImageIndex.value === null && imageFiles.value.length > 0) currentImageIndex.value = 0;
  e.target.value = '';
}

// 拖拉排序
function dragStart(index) { dragIndex.value = index; }
function drop(index) {
  if (dragIndex.value === null) return;
  const dragged = imageFiles.value[dragIndex.value];
  imageFiles.value.splice(dragIndex.value, 1);
  imageFiles.value.splice(index, 0, dragged);

  // 更新 currentImageIndex
  if (currentImageIndex.value === dragIndex.value) currentImageIndex.value = index;
  else if (currentImageIndex.value > dragIndex.value && currentImageIndex.value <= index) currentImageIndex.value--;
  else if (currentImageIndex.value < dragIndex.value && currentImageIndex.value >= index) currentImageIndex.value++;

  dragIndex.value = null;
}

function removeImage(index) {
  const removedImg = imageFiles.value[index];
  console.log(removedImg)
  if (removedImg.id) deleteImageIds.value.push(removedImg.id);
  // 🚨 修正：只有新圖需要釋放 URL，避免對舊圖的 URL 執行 revokeObjectURL
  if (removedImg.file) {
     URL.revokeObjectURL(removedImg.preview); // 釋放 URL 資源
  }

  imageFiles.value.splice(index, 1);

  // 處理 currentImageIndex
 if (currentImageIndex.value === index) {
    if (imageFiles.value.length === 0) {
      currentImageIndex.value = null;
    } else if (index >= imageFiles.value.length) {
      currentImageIndex.value = imageFiles.value.length - 1;
    }
 } else if (currentImageIndex.value > index) {
   currentImageIndex.value--;
 }
}

// 輪播
function nextImage() { if (imageFiles.value.length === 0) return; currentImageIndex.value = (currentImageIndex.value + 1) % imageFiles.value.length; }
function prevImage() { if (imageFiles.value.length === 0) return; currentImageIndex.value = (currentImageIndex.value - 1 + imageFiles.value.length) % imageFiles.value.length; }


const hasChanges = computed(() => {

    // 1. 檢查內容是否變更
    if (content.value !== originalContent.value) {
        return true;
    }

    // 2. 檢查是否有舊圖被刪除
    if (deleteImageIds.value.length > 0) {
        return true;
    }

    // 3. 檢查是否有新圖被上傳
    const newImageCount = imageFiles.value.filter(img => !img.id).length;
    if (newImageCount > 0) {
        return true;
    }

    // 4. 檢查舊圖的數量和順序是否變更 (這是最複雜的檢查)
    const currentOldImages = imageFiles.value
        .filter(img => img.id)
        .map(img => img.id);

    const originalOldImages = originalImageFiles.value.map(img => img.id);

    // a) 檢查舊圖數量是否一致 (如果刪除列表是空的，但數量不同，表示有問題)
    if (currentOldImages.length !== originalOldImages.length) {
        // 理論上這個檢查可以被 deleteImageIds.value.length > 0 涵蓋
        return true;
    }

    // b) 檢查舊圖順序是否變更
    for (let i = 0; i < currentOldImages.length; i++) {
        // 如果當前順序中的 ID 與原始順序中的 ID 不匹配，表示順序變更
        if (currentOldImages[i] !== originalOldImages[i]) {
            return true;
        }
    }

    return false;
});


// 🎯 最終修正版 submitEdit 函式 (使用 JSON 傳輸和正確列表格式)
async function submitEdit() {
  if (!props.post || !props.userNo) return;

  if (!content.value.trim() && imageFiles.value.length === 0) {
    Swal.fire({
      title: "錯誤",
      text: "請輸入內文或上傳至少一張圖片",
      icon: "error",
      theme: 'dark'
    })
    return;
  }

  isLoading.value = true;
  const formData = new FormData();
  formData.append('PostNo', props.post.no);
  formData.append('Content', content.value || '');
  formData.append('UserNo', props.userNo);

  // 1. 🔹 刪除舊圖 (必須使用 [] 格式)
  deleteImageIds.value.forEach(id => formData.append('DeleteImageIds[]', id)); // 🚨 修正

  const finalImageOrderMap = {}; // 僅用於舊圖的 ID: 順序
  const newImageFiles = [];
  const newImageOrderNos = [];

 // 2. 遍歷所有圖片，分離新舊圖並記錄最終順序
  imageFiles.value.forEach((img, i) => {
    if (img.id) {
      // ✅ 舊圖：將 ID 和最終順序 i 存入 Map
      finalImageOrderMap[img.id] = i;
    } else {
      // ✅ 新圖：記錄檔案和最終順序 i
      newImageFiles.push(img.file);
      newImageOrderNos.push(i);
    }
  });

    // 🚨 關鍵除錯點 A：檢查前端 Map 是否正確
    console.log('--- FINAL DEBUG MAP (Frontend) ---');
    console.log('Final Image Order Map:', finalImageOrderMap);
    console.log('New Image Order Nos:', newImageOrderNos);
    console.log('--- END DEBUG (Frontend) ---');


  // 3. 傳送舊圖的最終順序 Map
  // 🎯 修正：使用 FinalImageOrderMapJson (配合後端手動解析)
  formData.append('FinalImageOrderMapJson', JSON.stringify(finalImageOrderMap)); // 🚨 修正

  // 4. 傳送新圖的檔案和對應的順序列表
  newImageFiles.forEach((file) => {
    formData.append('NewImages', file);
  });

  // 🎯 修正：使用 NewImageOrderNos[] 確保後端正確接收列表
  newImageOrderNos.forEach((order) => {
    formData.append('NewImageOrderNos[]', order); // 🚨 修正
  });

  try {
    const res = await fetch(`https://localhost:7231/api/Posts/${props.post.no}`, {
      method: 'PUT',
      body: formData
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`更新失敗 (代碼: ${res.status}): ${errorText.substring(0, 100)}...`);
    }

    const data = await res.json();
    emit('updated', data);

    // 🔹 清空刪除列表
    deleteImageIds.value = [];

    // 🔹 關閉 modal
    skipConfirmClose.value = true;
    const modalEl = document.getElementById('editPostModal');
    bootstrap.Modal.getInstance(modalEl)?.hide();


  } catch (e) {
    alert(e.message);
    console.error('更新貼文時發生錯誤:', e);
  } finally {
    isLoading.value = false;
  }
}

onMounted(() => {
  const modalEl = document.getElementById("editPostModal");

  modalEl.addEventListener('hide.bs.modal', async (e) => {
    if (skipConfirmClose.value) {
      skipConfirmClose.value = false;
      return;
    }

    // 🟡 若使用者有輸入內容或上傳圖片 → 顯示 SweetAlert2
    if (hasChanges.value) {
      e.preventDefault();

      const swalWithBootstrapButtons = Swal.mixin({
        customClass: {
          confirmButton: "btn btn-cancel mx-3",
          cancelButton: "btn btn-editing mx-3"
        },
        buttonsStyling: false
      });

      const result = await swalWithBootstrapButtons.fire({
        title: "要結束編輯嗎？",
        text: "你的觀測日誌還沒儲存喔～",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "結束任務",
        cancelButtonText: "繼續編輯",
        reverseButtons: true,
        background: "#1e1e1e",
        color: "#fff"
      });

      if (result.isConfirmed) {
        skipConfirmClose.value = true;
        const modal = bootstrap.Modal.getInstance(modalEl);
        modal.hide();

        // 🔄 重置表單
        content.value = props.post.content || '';
        imageFiles.value = (props.post.images || []).map(img => ({
          id: img.no,
          preview: img.url
        }));
        deleteImageIds.value = [];
        currentImageIndex.value = imageFiles.value.length > 0 ? 0 : null;
      }
      return;
    }

    // ✅ 沒變更就直接關閉（順便重置）
    content.value = props.post.content || '';
    imageFiles.value = (props.post.images || []).map(img => ({
      id: img.no,
      preview: img.url
    }));
    deleteImageIds.value = [];
    currentImageIndex.value = imageFiles.value.length > 0 ? 0 : null;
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
  color: #bbb; /* 改成你想要的顏色 */
  opacity: 1; /* 預設會半透明，改成1讓顏色完全顯示 */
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
