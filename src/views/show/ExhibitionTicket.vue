<script setup>
  import { onMounted, onBeforeUnmount } from "vue";
  import $ from "jquery";
  import "slick-carousel";
  import "slick-carousel/slick/slick.css";
  import "slick-carousel/slick/slick-theme.css";
import { RouterLink } from "vue-router";

  onMounted(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });

    $(".ticket-carousel").slick({
      centerMode: true,
      centerPadding: "60px",
      slidesToShow: 3,
      arrows: true,
      dots: true,
      focusOnSelect: true,
      responsive: [
        {
          breakpoint: 768,
          settings: {
            slidesToShow: 1
          }
        }
      ]
    });
  });

  onBeforeUnmount(() => {
    $(".ticket-carousel").slick("unslick");
  });
</script>

<template>
  <div class="bg-white" style="padding-top: 55px; padding-bottom: 30px; height: 100vh;">
    <div class="container pt-5">
      <div class="pb-3" style="border-bottom: 2px solid #000000;">
        <span class="fs-1 fw-bold me-3">請選擇欲訂購票券</span>
        <span class="fs-5">詳細展覽介紹請前往<RouterLink to="/show/exhibition">此連結</RouterLink>。</span>
      </div>
    </div>


      <div class="ticket-carousel">
        <div class="ticket active">
          <span class="badge">中秋特展</span>
          <h3>Title abc...</h3>
          <div class="price">
            一般票價：$80<br />
            優待票價：$64
          </div>
          <a href="#" class="btn">前往訂購</a>
        </div>
        <div class="ticket"></div>
        <div class="ticket"></div>
        <div class="ticket"></div>
        <div class="ticket"></div>
      </div>
    </div>

</template>

<style scoped>
/* 輪播區 */
:deep(.ticket-carousel) {
  margin: 3rem auto;
  /* max-width: 900px;  */
  /* width: 80%; */
}

:deep(.ticket) {
  width: 240px;
  height: 600px;
  background: #e0e0e0;
  border-radius: 16px;
  position: relative;
  padding: 2rem 1rem;
  box-sizing: border-box;
  text-align: left;
  color: #333;
}

:deep(.ticket::before),
:deep(.ticket::after) {
  content: "";
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  width: 60px;
  height: 30px;
  background: #fff;
  border-radius: 50%;
}
:deep(.ticket::before) {
  top: -15px;
}
:deep(.ticket::after) {
  bottom: -15px;
}

:deep(.ticket.active) {
  background: #ffe45c;
}

:deep(.badge) {
  display: inline-block;
  background: #dc3545;
  color: #fff;
  font-size: 0.8rem;
  border-radius: 0.5rem;
  padding: 0.2rem 0.5rem;
  margin-bottom: 0.5rem;
}

:deep(.ticket h3) {
  font-size: 1.3rem;
  margin: 0.5rem 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

:deep(.price) {
  margin-top: 1rem;
  line-height: 1.6;
}

:deep(.btn) {
  display: block;
  width: 100%;
  background: #7f5fff;
  color: #fff;
  text-align: center;
  border-radius: 2rem;
  padding: 0.5rem 0;
  font-weight: bold;
  margin-top: 2rem;
  text-decoration: none;
}

:deep(.slick-prev:before),
:deep(.slick-next:before) {
  color: #ccc;
  font-size: 2rem;
}

:deep(.slick-dots li button:before) {
  color: #999;
}

:deep(.slick-dots li.slick-active button:before) {
  color: #333;
}
:deep(.slick-slide) {
  margin: 0 10px;
}
</style>
