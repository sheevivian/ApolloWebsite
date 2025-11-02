<template>
<!-- 回到頂部按鈕 -->
  <button id="backToTop">↑</button>
</template>

<script>
import $ from 'jquery'

export default {
    name: 'BackTotop',
    mounted() {
    // 監聽滾動事件
        $(window).on("scroll", function () {
        // 顯示/隱藏 回到頂部按鈕
        if ($(window).scrollTop() > 300) {
            $("#backToTop").fadeIn();
        } else {
            $("#backToTop").fadeOut();
        }
        });

        // 回到頂部按鈕事件
        $("#backToTop").on("click", function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
        });
    },
    beforeUnmount() {
        // 離開頁面時解除綁定事件
        $(window).off("scroll");
        $("#backToTop").off("click");
    }
}
</script>

<style>
/* ================= 回到頂部按鈕 ================= */
    #backToTop {
      position: fixed;
      bottom: 40px;
      right: 40px;
      width: 50px;
      height: 50px;
      border: none;
      border-radius: 50%;
      background: #733db1bd;
      color: white;
      font-size: 20px;
      cursor: pointer;
      display: none;
      /* 預設隱藏 */
      z-index: 1100;
      transition: opacity 0.5s ease;
    }

    #backToTop:hover {
      background: rgb(111, 42, 184);
    }

    html {
      scroll-behavior: smooth;
    }
</style>
