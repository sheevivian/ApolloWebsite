<template>
  <div class="comment-container">
    <!-- 🔹 新增留言區 -->
    <div class="add-comment">
      <textarea
        v-model="newComment"
        placeholder="寫下你的留言..."
        rows="2"
      ></textarea>
      <button class="btn btn-primary btn-sm" @click="submitComment" :disabled="isSubmitting || !newComment.trim()">
        發送
      </button>
    </div>

    <!-- 🔹 顯示留言 -->
    <div v-if="comments.length" class="comment-list">
      <CommentItem
        v-for="comment in comments"
        :key="comment.no"
        :comment="comment"
        :current-user-no="currentUserNo"
        @reply="handleReply"
        @delete="deleteComment"
      />
    </div>

    <p v-else class="no-comment">還沒有留言，成為第一個留言的人吧 🌟</p>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from "vue";
import axios from "axios";
import CommentItem from "./CommentItem.vue";
import { initSignalR, getConnection } from "../../singalR/singalrPost";

const props = defineProps({
  postNo: Number,
  currentUserNo: [String, Number]
});

let connection = null;
const API_URL = "https://localhost:7231/api/Comment"; // ✅ 依你實際後端位置調整
const comments = ref([]);
const emit = defineEmits(['comment-added']);
const newComment = ref("");
const isSubmitting = ref(false);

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

    emit('comment-added', props.postNo, getTotalComments(comments.value));

  } catch (err) {
    console.error("新增留言失敗:", err);
  } finally {
    isSubmitting.value = false;
  }
}

async function deleteComment(commentNo) {
  if (!confirm("確定要刪除這則留言嗎？")) return;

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
});


</script>

<style scoped>
.comment-container {
  color: #fff;
  padding-bottom: 10px;
}

.add-comment {
  display: flex;
  flex-direction: column;
  margin-bottom: 15px;
}

.add-comment textarea {
  resize: none;
  border-radius: 8px;
  border: none;
  padding: 8px;
  margin-bottom: 5px;
}

.add-comment button {
  align-self: flex-end;
}

.comment-list {
  margin-top: 10px;
}

.no-comment {
  color: #aaa;
  text-align: center;
  font-style: italic;
}
</style>
