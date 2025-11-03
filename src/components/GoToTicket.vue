<template>
  <!-- 線上購票浮水印 -->
  <div id="goToTicket"
       style="padding: 20px 15px;"
       data-bs-toggle="modal"
       data-bs-target="#quickTicket">
    <div style="min-height: calc(1em * 2); line-height: 1em;">
      線<br/>上<br/>購<br/>票
    </div>
  </div>

  <!-- Modal -->
  <div class="modal fade no-overflow" id="quickTicket" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog">
      <div class="modal-content">
        <div class="modal-header">
          <h1 class="modal-title fs-5" id="exampleModalLabel">Modal title</h1>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <div class="modal-body"> ... </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
          <button type="button" class="btn btn-primary">Save changes</button>
        </div>
      </div>
    </div>
  </div>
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
    $("#backToTop").off("click");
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

<style>
  body.modal-open {
    overflow: auto !important;
  }
</style>
