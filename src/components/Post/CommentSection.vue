<template>
  <div class="comment-container">
    <!-- 🔹 顯示留言 -->
    <div v-if="comments.length" class="comment-list" ref="commentListRef">
      <CommentItem
        v-for="comment in comments"
        :key="comment.no"
        :comment="comment"
        :current-user-no="currentUserNo"
        @reply="handleReply"
        @delete="deleteComment"
      />
    </div>

    <div v-if="typingUsers.length" class="typing-indicator">
      <span v-for="(user, index) in typingUsers" :key="user.userNo">
        {{ user.userName }}{{ index < typingUsers.length - 1 ? '、' : '' }}
      </span>
      正在留言...
    </div>

    <p v-if="!comments.length && !typingUsers.length" class="no-comment">
      開啟宇宙對話！
    </p>



    <!-- 🔹 新增留言區 -->
    <div class="add-comment ">
      <textarea
        v-model="newComment"
        placeholder="發送你的宇宙訊息..."
        rows="1"
        @keydown.enter.prevent="submitComment"
        @input="notifyTyping"
      ></textarea>
      <button class="btn-input" @click="submitComment" :disabled="isSubmitting || !newComment.trim()">
        發送
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick, onMounted, watch } from "vue";
import axios from "axios";
import CommentItem from "./CommentItem.vue";
import { initSignalR, getConnection } from "../../singalR/singalrPost";
import Swal from 'sweetalert2';
import "sweetalert2/dist/sweetalert2.min.css";

const props = defineProps({
  postNo: Number,
  currentUserNo: [String, Number],
  currentUserName:String
});

let connection = null;
const API_URL = "https://localhost:7231/api/Comment"; // ✅ 依你實際後端位置調整
const comments = ref([]);
const emit = defineEmits(['comment-added']);
const newComment = ref("");
const isSubmitting = ref(false);
const commentListRef = ref(null);
const typingUsers = ref([]);
let typingTimeout = null;

function notifyTyping() {
  if (!connection) return;

  // 廣播正在輸入
  connection.invoke("Typing", props.postNo, props.currentUserNo, props.currentUserName, true);

  // 每次輸入都 reset 定時器
  if (typingTimeout) clearTimeout(typingTimeout);
  typingTimeout = setTimeout(() => {
    connection.invoke("Typing", props.postNo, props.currentUserNo, props.currentUserName, false);
  }, 1000); // 停止輸入 1.5 秒後通知停止
}

async function loadComments() {
  try {
    const res = await axios.get(`${API_URL}/post/${props.postNo}`);
    comments.value = res.data;
  } catch (err) {
    console.error("載入留言失敗:", err);
  }
}

function getTotalComments(commentsList) {
  if (!commentsList || !commentsList.length) return 0;

  return commentsList.reduce((sum, c) => {
    // 自身 + 子留言
    return sum + 1 + getTotalComments(c.replies);
  }, 0);
}

async function submitComment() {
  if (!newComment.value.trim()) return;
  try {
    isSubmitting.value = true;

    const res = await axios.post(API_URL, {
      postNo: props.postNo,
      userNo: props.currentUserNo,
      content: newComment.value
    });

    const savedComment = res.data;
    newComment.value = "";

    // 🔹 廣播給所有連線使用者
    if (connection) {
      await connection.invoke("SendComment", props.postNo, savedComment);
    }

    // 🔹 只針對頂層留言滾動
    await nextTick(() => {
      const listElement = commentListRef.value;
      if (listElement) {
        listElement.scrollTop = listElement.scrollHeight;
      }
    });

    emit('comment-added', props.postNo, getTotalComments(comments.value));

  } catch (err) {
    console.error("新增留言失敗:", err);
  } finally {
    isSubmitting.value = false;
  }
}

async function deleteComment(commentNo) {
  const swalWithBootstrapButtons = Swal.mixin({
    customClass: {
      confirmButton: "btn btn-alertdelete mx-3",
      cancelButton: "btn btn-no mx-3"
    },
    buttonsStyling: false
  });

  const result = await swalWithBootstrapButtons.fire({
    title: "確定要刪除留言嗎？",
    text: "刪除後將無法復原喔！",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "刪除留言",
    cancelButtonText: "保留留言",
    reverseButtons: true,
    theme: 'dark'
  });
  if (!result.isConfirmed) return;

  try {
    await axios.delete(`${API_URL}/${commentNo}?userNo=${props.currentUserNo}`);

    if (connection) {
      await connection.invoke("DeleteComment", props.postNo, commentNo);
    }

    // 🔹 立即更新自己端 UI
    comments.value = removeCommentFromTree(comments.value, commentNo);
    emit('comment-deleted', props.postNo, getTotalComments(comments.value));

  } catch (err) {
    console.error("刪除留言失敗:", err);
  }
}

async function handleReply(parentNo, replyText) {
  if (!replyText.trim()) return;

  try {
    const res = await axios.post(API_URL, {
      postNo: props.postNo,
      userNo: props.currentUserNo,
      content: replyText,
      parentCommentNo: parentNo
    });

    const savedReply = res.data;

    if (connection) {
      await connection.invoke("SendComment", props.postNo, savedReply);
    }

    emit('comment-added', props.postNo, getTotalComments(comments.value));

  } catch (err) {
    console.error("回覆留言失敗:", err);
  }
}

function addReplyToTree(commentsList, reply) {
  for (let c of commentsList) {
    if (c.no === reply.parentCommentNo) {
      c.replies = c.replies || [];
      c.replies.push(reply);
      return true;
    }
    if (c.replies?.length) {
      if (addReplyToTree(c.replies, reply)) return true;
    }
  }
  return false;
}

function removeCommentFromTree(commentsList, commentNo) {
  return commentsList.filter(c => {
    if (c.no === commentNo) return false;
    if (c.replies?.length) {
      c.replies = removeCommentFromTree(c.replies, commentNo);
    }
    return true;
  });
}

onMounted(loadComments);
watch(() => props.postNo, loadComments);

onMounted(async () => {
  await loadComments();

  connection = getConnection() || await initSignalR();

  // 🔹 新增留言事件
  connection.on("ReceiveComment", (postNo, comment) => {
    if (postNo !== props.postNo) return;

    if (!comment.parentCommentNo) {
      comments.value.push(comment);
    } else {
      addReplyToTree(comments.value, comment);
    }
    emit('comment-added', props.postNo, getTotalComments(comments.value));
  });

  // 🔹 刪除留言事件
  connection.on("ReceiveDeleteComment", (postNo, commentNo) => {
    if (postNo !== props.postNo) return;

    comments.value = removeCommentFromTree(comments.value, commentNo);
    emit('comment-deleted', props.postNo, getTotalComments(comments.value));
  });

  // 🔹 接收正在輸入訊號
  connection.on("ReceiveTyping", (postNo, userNo, userName, isTyping) => {
    if (postNo !== props.postNo) return;

    if (isTyping) {
      // 加入列表
      if (!typingUsers.value.find(u => u.userNo === userNo)) {
        typingUsers.value.push({ userNo, userName });
      }
    } else {
      // 移出列表
      typingUsers.value = typingUsers.value.filter(u => u.userNo !== userNo);
    }
  });
});

</script>

<style scoped>
.comment-container {
  color: #fff;
  display: flex;
  flex-direction: column;
  height: 100%;
}

.add-comment {
  margin-top:auto;
  background-color: #3d3d3d;
  padding: 10px 0px 0px 0px;
  gap: 10px;
  display: flex;
  border-top: 1px solid #818080;
}

.add-comment textarea {
  flex: 1;
  resize: none;
  overflow-y:hidden;
  white-space: pre-wrap;
  word-break: break-word;
  border-radius: 6px;
  padding: 10px 15px;
  border: 1px solid #666565;
  background-color: #666565;
  color: #ffffff;
  line-height: 1.4;
}

.add-comment textarea:focus{
  box-shadow: 0 0 0 .1rem rgba(145, 13, 253, 0.096);
  border: 1px solid #9b9999;
  outline: none;
}

.add-comment textarea::placeholder {
  color: #ffffff96;
  opacity: 1;
}

.add-comment button {
  flex-shrink: 0;
  border-radius: 6px;
}

.btn-input{
  width: 70px;
  background-color: transparent;
  border:#b294ff8e solid 1px;
  color: #b294ff;
  font-size: 16px;
  border-radius: 8px;
  cursor: pointer;
  transition: 0.3s;
}

.btn-input:hover {
  border:#b294ff solid 1px;
  color: #ffffff;
}

.comment-list {
  flex-grow: 1;
  overflow-y: scroll;
  scrollbar-width: none;
}

.no-comment {
  color: #aaa;
  text-align: center;
  margin-top: 10px;
}

.typing-indicator {
  font-size: 0.9rem;
  color: #b79dcf;
  margin-top: 10px;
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

.btn-no{
  background-color: rgb(154, 154, 156) !important;
  color: rgb(255, 255, 255) !important;
}

.btn-no:hover{
  background-color: #494949 !important;
}
</style>
