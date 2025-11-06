<template>
  <div class="comment-item">
    <div class="comment-header">
      <strong>{{ comment.userName }}</strong>
      <small>{{ formatDate(comment.createdAt) }}</small>
    </div>
    <div class="comment-content">{{ comment.content }}</div>

    <div class="comment-actions">
      <button class="btn btn-sm btn-outline-light me-1" @click="toggleReply">回覆</button>
      <button
        v-if="comment.userNo === currentUserNo"
        class="btn btn-sm btn-outline-danger"
        @click="$emit('delete', comment.no)"
      >
        刪除
      </button>
    </div>

    <!-- 🔹 回覆輸入框 -->
    <div v-if="showReply" class="reply-box">
      <textarea v-model="replyText" rows="2" placeholder="回覆這則留言..." />
      <button class="btn btn-sm btn-primary" @click="submitReply">送出</button>
      <button class="btn btn-sm btn-secondary" @click="showReply = false">取消</button>
    </div>

    <!-- 🔹 子留言 -->
    <div class="reply-list" v-if="comment.replies?.length">
      <CommentItem
        v-for="reply in comment.replies"
        :key="reply.no"
        :comment="reply"
        :current-user-no="currentUserNo"
        @reply="(parentNo, replyText) => $emit('reply', parentNo, replyText)"
        @delete="deleteId => $emit('delete', deleteId)"
      />
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";

const props = defineProps({
  comment: Object,
  currentUserNo: [String, Number]
});

const emit = defineEmits(["reply", "delete"]);
const showReply = ref(false);
const replyText = ref("");

function toggleReply() {
  showReply.value = !showReply.value;
}

function submitReply() {
  if (!replyText.value.trim()) return;
  emit("reply", props.comment.no, replyText.value);
  replyText.value = "";
  showReply.value = false;
}

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleString("zh-TW", { hour12: false });
}
</script>

<style scoped>
.comment-item {
  margin-bottom: 10px;
  padding: 8px;
  border-left: 2px solid #7b7b7b;
  background-color: #2f2f2f;
  border-radius: 6px;
}

.comment-header {
  display: flex;
  justify-content: space-between;
  font-size: 0.9rem;
  color: #ccc;
}

.comment-content {
  margin-top: 4px;
  color: #fff;
  white-space: pre-wrap;
}

.comment-actions {
  margin-top: 4px;
}

.reply-box {
  margin-top: 6px;
}

.reply-box textarea {
  width: 100%;
  resize: none;
  border-radius: 6px;
  border: none;
  padding: 6px;
  margin-bottom: 5px;
}

.reply-list {
  margin-left: 15px;
  margin-top: 8px;
  border-left: 1px dashed #555;
  padding-left: 10px;
}
</style>
