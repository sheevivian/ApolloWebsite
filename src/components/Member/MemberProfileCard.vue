<template>
  <div class="info-card p-4 rounded shadow-sm flex-fill">
    <!-- 標題 -->
    <h5 class="mb-2">
      <i class="fi fi-rr-user me-2"></i>個人資料
    </h5>
    <hr>

    <!-- 個人資訊 -->
    <div class="info-line"><strong>Email：</strong>{{ user?.Email || '未設定' }}</div>
    <div class="info-line"><strong>姓名：</strong>{{ user?.Name || '未設定' }}</div>
    <div class="info-line mb-3"><strong>手機：</strong>{{ user?.Phone || '未設定' }}</div>

    <!-- 下方資訊區：左文字 + 右按鈕 -->
    <div class="info-footer d-flex justify-content-between align-items-center mt-3">
      <p class="text-muted mb-0 small">資料僅供個人管理，不會公開顯示。</p>

      <RouterLink
        to="/member/profile"
        class="btn btn-sm custom-purple-btn"
      >
        <i class="fi fi-rr-edit me-2"></i>編輯資料
      </RouterLink>
    </div>
  </div>
</template>

<script setup>
import { RouterLink } from 'vue-router'
defineProps({
  user: Object
})
</script>

<style scoped>
.custom-purple-btn {
  background-color: #733DB1;  /* 紫色背景 */
  border-color: #733DB1;
  color: #fff;
  transition: all 0.3s ease;
}
.custom-purple-btn:hover {
  background-color: #5a2f8c;
  border-color: #5a2f8c;
  color: #fff;
}

/* 標題與分隔線距離微調 */
.info-card h5 {
  margin-bottom: 0.4rem;
}
.info-card hr {
  margin-top: 0.4rem;
  margin-bottom: 1rem;
}

/* footer 區域間距與排版 */
.info-footer {
  border-top: 1px solid #e5e5e5;
  padding-top: 0.75rem;
}
</style>
