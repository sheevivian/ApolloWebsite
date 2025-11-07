<template>
  <!-- 線上購票浮水印 -->
  <RouterLink
    to="/ticket/quickBook"
    id="goToTicket"
    style="padding: 20px 15px;">
    <div style="min-height: calc(1em * 2); line-height: 1em;">
      線<br/>上<br/>購<br/>票
    </div>
  </RouterLink>
</template>

<script setup>
  /* global $ */
  import { onMounted, onBeforeUnmount } from 'vue';

  onMounted(() => {
    // 監聽滾動事件
    $(window).on("scroll", function () {
      // 顯示/隱藏 回到頂部按鈕
      if ($(window).scrollTop() > 300)
      {
        $("#goToTicket").fadeIn();
      } else {
        $("#goToTicket").fadeOut();
      }
    });
  });

  onBeforeUnmount(() => {
    // 離開頁面時解除綁定事件
    $(window).off("scroll");
    $("#goToTicket").off("click");
  });
</script>

<style scoped>
/* ================= 回到頂部按鈕 ================= */
#goToTicket {
  position: fixed;
  bottom: 110px;
  right: 40px;
  width: 50px;
  height: 120px;
  border: none;
  border-radius: 30px;
  background: #733db1bd;
  color: white;
  text-decoration: none;
  font-size: 20px;
  cursor: pointer;
  display: none; /* 預設隱藏 */
  z-index: 1100;
  transition: opacity 0.5s ease;
}

#goToTicket:hover {
  background: rgb(111, 42, 184);
}
</style>
