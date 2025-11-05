<!-- 📄 src/views/Member/MemberLayout.vue -->
<template>
  <div class="member-layout">
    <!-- Sidebar -->
    <MemberSidebar class="sidebar" />

    <!-- 主內容區 -->
    <div class="member-content">
      <RouterView /> <!-- ✅ 子頁面在這裡渲染 -->
    </div>
  </div>
</template>

<script setup>
import MemberSidebar from '@/components/MemberSidebar.vue'
</script>

<style scoped>
.member-layout {
  display: flex;
  min-height: 100vh;
  background-color: #f8f9fa;
}

.sidebar {
  width: 240px;
  flex-shrink: 0;
}

.member-content {
  flex-grow: 1;
  min-height: 100vh;
  overflow-y: auto;
  background-color: #ffffff; /* ✅ 可暫時用黑色測試是否有顯示 */
  position: relative;
  z-index: 2; /* 🔹 確保內容在 Sidebar 之上 */
}
</style>
