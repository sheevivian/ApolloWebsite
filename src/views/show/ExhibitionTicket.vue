<script setup>
  import { onMounted, onBeforeUnmount } from "vue";
  import $ from "jquery";
  import "slick-carousel";
  import "slick-carousel/slick/slick.css";
  import "slick-carousel/slick/slick-theme.css";

  onMounted(() => {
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
  <div class="ticket-page bg-white" style="margin-top: -45px; padding-bottom: 30px;">
    <p class="desc">
      請選擇欲訂購票券 詳細展覽介紹請前往
      <a href="#">此連結</a>。
    </p>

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
.ticket-page {
  text-align: center;
  color: #333;
  margin: 0;
  padding: 2rem;
}

.desc {
  margin-top: 1rem;
  font-weight: bold;
}

.desc a {
  color: #007bff;
  text-decoration: underline;
}

/* 輪播區 */
.ticket-carousel {
  margin: 3rem auto;
  max-width: 900px; /* 至少 240 * 3 + 間距 */
  width: 80%;
}

.ticket {
  width: 240px;
  height: 380px;
  background: #e0e0e0;
  border-radius: 16px;
  position: relative;
  padding: 2rem 1rem;
  box-sizing: border-box;
  text-align: left;
  color: #333;
}

.ticket::before,
.ticket::after {
  content: "";
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  width: 60px;
  height: 30px;
  background: #fff;
  border-radius: 50%;
}
.ticket::before {
  top: -15px;
}
.ticket::after {
  bottom: -15px;
}

.ticket.active {
  background: #ffe45c;
}

.badge {
  display: inline-block;
  background: #dc3545;
  color: #fff;
  font-size: 0.8rem;
  border-radius: 0.5rem;
  padding: 0.2rem 0.5rem;
  margin-bottom: 0.5rem;
}

.ticket h3 {
  font-size: 1.3rem;
  margin: 0.5rem 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.price {
  margin-top: 1rem;
  line-height: 1.6;
}

.btn {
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

.slick-prev:before,
.slick-next:before {
  color: #ccc;
  font-size: 2rem;
}

.slick-dots li button:before {
  color: #999;
}

.slick-dots li.slick-active button:before {
  color: #333;
}
</style>
