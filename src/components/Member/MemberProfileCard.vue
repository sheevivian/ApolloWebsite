<template>
  <div class="info-card p-4 rounded shadow-sm flex-fill">
    <h5 class="mb-3">
      <i class="fi fi-rr-user me-2"></i>個人資料
    </h5>
    <p class="text-muted mb-3">資料僅供個人管理，不會公開顯示。</p>

    <div class="info-line"><strong>Email：</strong>{{ user?.Email || '未設定' }}</div>
    <div class="info-line"><strong>姓名：</strong>{{ user?.Name || '未設定' }}</div>
    <div class="info-line mb-3"><strong>手機：</strong>{{ user?.Phone || '未設定' }}</div>

    <RouterLink
      to="/member/profile"
      class="btn btn-outline-primary btn-sm mt-auto align-self-start"
    >
      <i class="fi fi-rr-edit me-2"></i>編輯資料
    </RouterLink>
  </div>
</template>

<script setup>
import { RouterLink } from 'vue-router'
defineProps({
  user: Object
})
</script>
