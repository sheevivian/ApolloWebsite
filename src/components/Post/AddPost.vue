<template>
  <div class="modal fade" id="addPostModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-xl modal-dialog-centered">
      <div class="modal-content bg-dark text-white">
        <div class="modal-header border-secondary">
          <h5 class="modal-title">新增貼文</h5>
          <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal"></button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="submitPost">

            <div class="mb-3">
              <label class="form-label">內容</label>
              <textarea
                v-model="content"
                class="form-control bg-secondary text-white"
                rows="3"
                placeholder="輸入貼文內容..."></textarea>
            </div>

            <div class="mb-3">
              <label class="form-label">上傳圖片（可多張，拖拉可排序）</label>
              <input type="file" multiple @change="onFileChange" class="form-control bg-secondary text-white" accept="image/*"/>
            </div>

            <div v-if="imageFiles.length" class="d-flex flex-wrap gap-2 mb-3">
              <div
                v-for="(img, i) in imageFiles"
                :key="i"
                class="position-relative"
                draggable="true"
                @dragstart="dragStart(i)"
                @dragover.prevent
                @drop="drop(i)"
              >
                <img :src="img.preview" class="rounded" style="width:120px;height:120px;object-fit:cover"/>
                <button type="button" class="btn btn-sm btn-danger position-absolute top-0 end-0" @click="removeImage(i)">×</button>
              </div>
            </div>

            <div class="text-end">
              <button type="submit" class="btn btn-success">送出</button>
            </div>

          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
/* global bootstrap */
import { ref, watch, onMounted } from 'vue';

const props = defineProps({
  userNo: { type: String, required: true }
});
const emit = defineEmits(['post-added']);

const content = ref('');
const imageFiles = ref([]); // 每個元素 { file: File, preview: string }
const dragIndex = ref(null);
const userNo = ref(props.userNo);

// 監聽 props 更新 userNo
watch(() => props.userNo, (val) => {
  userNo.value = val;
});

// 上傳圖片
function onFileChange(e) {
  const files = Array.from(e.target.files);
  files.forEach(file => {
    imageFiles.value.push({ file, preview: URL.createObjectURL(file) });
  });
}

// 拖拉排序
function dragStart(index) {
  dragIndex.value = index;
}

function drop(index) {
  const dragged = imageFiles.value[dragIndex.value];
  imageFiles.value.splice(dragIndex.value, 1);
  imageFiles.value.splice(index, 0, dragged);
  dragIndex.value = null;
}

function removeImage(index) {
  imageFiles.value.splice(index, 1);
}

// 提交貼文
async function submitPost() {
  if (!userNo.value) {
    alert("請填寫完整使用者資訊！");
    return;
  }

  try {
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
    modal.hide();

    // 清空表單
    resetForm();

    emit("post-added");
  } catch (error) {
    console.error(error);
    alert("上傳發生錯誤，請稍後再試！");
  }
}

// 🔹 重置表單
function resetForm() {
  content.value = "";
  imageFiles.value = [];
}

// 🔹 監聽 modal 關閉
onMounted(() => {
  const modalEl = document.getElementById("addPostModal");
  modalEl.addEventListener('hidden.bs.modal', () => {
    resetForm();
  });
});
</script>
