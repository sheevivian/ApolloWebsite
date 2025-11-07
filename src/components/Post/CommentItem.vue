<template>
  <div class="comment-item">
    <div class="comment-header justify-content-between">
      <strong>{{ comment.userName }}</strong>
      <small>{{ formatDate(comment.createdAt) }}</small>
    </div>
    <div class="comment-content">{{ comment.content }}</div>

    <div class="comment-actions">
      <button class="me-1" @click="toggleReply">回覆</button>
      <button
        v-if="comment.userNo === currentUserNo"
        class="btn-outline-danger"
        @click="$emit('delete', comment.no)"
      >
        刪除
      </button>
    </div>

    <!-- 🔹 回覆輸入框 -->
    <div v-if="showReply" class="reply-box">
      <textarea v-model="replyText" rows="1" placeholder="發送訊息..." @keydown.enter.prevent="submitReply"></textarea>
      <button class="btn-primary" @click="submitReply">送出</button>
      <button class="btn-cancel" @click="showReply = false">取消</button>
    </div>
    <hr>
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
  padding: 5px 10px;
  transition: all 0.2s ease;
}

hr{
  margin: 5px;
}

/* 懸停效果 (可選) */
.comment-item:hover {
  background-color: #333333;
}

/* ⭐️ 留言 Header (用戶名 & 時間) ⭐️ */
.comment-header {
  display: flex;
  align-items: center;
  gap: 10px; /* 用戶名與時間的間距 */
  font-size: 0.9rem;
  padding-bottom: 4px; /* 與內容區隔 */
  border-bottom: 1px dashed #5a5a5a; /* 輕微分隔線 */
}

.comment-header strong {
  color: #d0b9e9; /* 用戶名顏色 (與 Post Header 一致) */
  font-size: 1rem;
}

.comment-header small {
  color: #a0a0a0; /* 時間顏色 */
  font-size: 0.8rem;
}

/* ⭐️ 留言內容 ⭐️ */
.comment-content {
  margin-top: 6px;
  color: #fff;
  white-space: pre-wrap; /* 保留換行 */
  word-break: break-word; /* 解決長單詞或數字溢出 */
  line-height: 1.5;
  text-align: justify;
}

/* ⭐️ 操作按鈕 ⭐️ */
.comment-actions {
  display: flex;
  align-items: center;
}

/* 美化回覆/刪除按鈕 (這裡用標準 CSS 代替 Bootstrap 類) */
.comment-actions button {
  padding: 5px 5px;
  font-size: 0.8rem;
  cursor: pointer;
  transition: background-color 0.3s, color 0.3s;
  background: none;
  border: none;
}

/* 回覆按鈕 (Replicating btn-outline-light) */
.comment-actions .me-1 {
  color: #c0c0c0b6;
  margin-right: 5px;
}

.comment-actions .me-1:hover {
  color: #ffffff;
}

/* 刪除按鈕 (Replicating btn-outline-danger) */
.comment-actions .btn-outline-danger {
  color: #ff4d4dad;
}

.comment-actions .btn-outline-danger:hover {
  color: #ff4d4d;
}


/* ⭐️ 回覆輸入框 ⭐️ */
.reply-box {
  margin-top: 10px;
  padding-top: 8px;
  border-top: 1px dotted #555;
  display: flex;
  gap: 5px;
  align-items: flex-end;
}

.reply-box textarea {
  flex: 1;
  width: 100%;
  resize: none;
  overflow-y:hidden;
  white-space: pre-wrap;
  word-break: break-word;
  border-radius: 6px;
  padding: 6px 15px;
  border: 1px solid #666565;
  background-color: #464545a2;
  color: #ffffff;
  line-height: 1.4;
}

.reply-box textarea:focus{
  box-shadow: 0 0 0 .1rem rgba(145, 13, 253, 0.096);
  border: 1px solid #9b9999;
  outline: none;
}

.reply-box textarea::placeholder {
  color: #ffffff96;
  opacity: 1;
}

.reply-box .btn-primary,
.reply-box .btn-cancel {
  /* 簡化回覆送出/取消按鈕的樣式 */
  padding: 5px 10px;
  font-size: 16px;
  height: fit-content;
}

.reply-box .btn-primary {
  background-color: transparent;
  border:#b294ff8e solid 1px;
  color: #b294ff;
  border-radius: 8px;
  cursor: pointer;
  transition: 0.3s;
}

.reply-box .btn-primary:hover,.reply-box .btn-cancel:hover {
  color: #FFFFFF;
}

.reply-box .btn-cancel {
  background-color: transparent !important;
  border:#7a7b7c solid 1px;
  color: #c8c8c9;
  border-radius: 8px;
  cursor: pointer;
  transition: 0.3s;
}


/* ⭐️ 子留言 (Replies) ⭐️ */
.reply-list {
  margin-left: 0px;
  margin-top: 10px; /* 增加與父留言間距 */
  border-left: 2px solid #a77eb1;
  padding-left: 15px;
}
</style>
