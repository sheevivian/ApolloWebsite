<template>
  <div class="d-flex">
    <MemberSidebar /> <!-- ← 左側欄 -->
    <div class="flex-grow-1 p-4">
      <h2>會員中心首頁</h2>
      <p>這裡是會員資訊內容。</p>
    </div>
  </div>8
  <div class="container">
    
  </div>
</template>

<script setup>
import MemberSidebar from '@/components/MemberSidebar.vue'
</script>

<style scoped>
.member-layout {
  margin-top: 60px; /* ← 根據你的 topbar 高度調整 */
}
</style>
