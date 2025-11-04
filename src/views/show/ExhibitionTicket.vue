<script setup>
  import { ref, onMounted, onBeforeUnmount } from "vue";
  import { RouterLink } from "vue-router";
  import $ from "jquery";
  import "slick-carousel";
  import "slick-carousel/slick/slick.css";
  import "slick-carousel/slick/slick-theme.css";


  const baseAddress = "https://localhost:7231";
  const resultExhibis = ref({});
  const activeIndex = ref(0); // 目前選中的票券 index

  // 呼叫展覽
  const fetchExhibis = async () => {
    try {
      const response = await fetch(`${ baseAddress }/api/Tickets/QuickBook`);
      if (!response.ok) throw new Error('API 取得失敗');
      const data = await response.json();
      resultExhibis.value = data; // 將資料存入 ref
    } catch (error) {
      console.error(error);
    }
  };

  const selectTicket = (index) => {
    activeIndex.value = index;
    $(".ticket-carousel").slick("slickGoTo", index); // 點擊後同步 Slick 位置
  };

  function formatTicPrice(num) {
    return num.toString().padStart(2, ' ');
  }


  onMounted(() => {
    // 第一次進入會在最上方
    window.scrollTo({ top: 0, behavior: 'smooth' });

    fetchExhibis().then(() => {
      $(".ticket-carousel").slick({
        centerMode: true,
        centerPadding: "60px",
        slidesToShow: 5,
        arrows: true,
        dots: true,
        focusOnSelect: true,
        responsive: [
          { breakpoint: 768, settings: { slidesToShow: 1 } }
        ]
      });

      // Slick 滑動後更新 activeIndex
      $(".ticket-carousel").on("afterChange", (event, slick, currentSlide) => {
        activeIndex.value = currentSlide;
      });
    });
  });

  onBeforeUnmount(() => {
    $(".ticket-carousel").slick("unslick");
  });
</script>

<template>
  <div class="bg-white ticket-page">
    <div class="container pt-5">
      <div class="pb-3" style="border-bottom: 2px solid #000000;">
        <span class="fs-1 fw-bold me-3">請選擇欲訂購票券</span>
        <span class="fs-5">詳細展覽介紹請前往<RouterLink to="/show/exhibition">此連結</RouterLink>。</span>
      </div>
    </div>
    <div class="ticket-carousel">
      <div  v-for="(exhibi, index) in resultExhibis"
            class="ticket"
            style="padding: 0px"
            :key="exhibi.ticket.ticketNo"
            @click="selectTicket(index)">
        <div class="img-wrapper">
          <img :src="exhibi.ticket.imageUrl" style="width: 100%; height: 100% ; object-fit: cover;">
          <!-- 分類標籤 -->
          <div v-if="exhibi.ticket.ticCateName" class="rounded-pill fs-6 fw-bold cateTag"
            :class="{
              'bg-primary text-white': exhibi.ticket.ticCateNo === 'TICPER',
              'bg-warning text-dark': exhibi.ticket.ticCateNo === 'TICPLA',
              'bg-danger text-white': exhibi.ticket.ticCateNo === 'TICSPE',
              'bg-success text-white': exhibi.ticket.ticCateNo === 'TICCOA',
              'bg-info text-white': exhibi.ticket.ticCateNo === 'TICTHE',
            }">
            {{ exhibi.ticket.ticCateName }}
          </div>
          <!-- 展覽名稱 -->
          <div class="fs-3 fw-bold text-white text-limit-2 exhibiTitle">
            {{ exhibi.ticket.ticketName }}
          </div>
        </div>
        <div class="price fs-5">
          <div v-for="price in exhibi.prices" :key="price.ticketTypeNo" class="ticket-price">
            <div class="ps-3">{{ price.type }}</div>
            <div class="dots"></div>
            <div class="pe-3 price-amount">${{ formatTicPrice(price.price) }}</div>
          </div>
        </div>
        <a href="#" class="btn">前往訂購</a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ticket-page {
   padding-top: 55px;
   padding-bottom: 30px;
   height: 100vh;
   overflow-x: hidden;
}

/* 輪播區 */
:deep(.ticket-carousel) {
  margin: 3rem auto;
  /* max-width: 900px;  */
  /* width: 80%; */
}

:deep(.ticket) {
  height: 600px;
  background: #e0e0e0;
  border-radius: 16px;
  position: relative;
  box-sizing: border-box;
  text-align: left;
  color: #333;
  cursor: pointer;
}

:deep(.ticket::before),
:deep(.ticket::after) {
  content: "";
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  width: 60px;
  height: 60px;
  background: #FFFFFF;
  border-radius: 50%;
  z-index: 10;
}
:deep(.ticket::before) {
  top: -30px;
}
:deep(.ticket::after) {
  bottom: -30px;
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

:deep(.slick-slide .ticket) {
  width: 240px;
  height: 600px;
  background: #e0e0e0;
  border-radius: 16px;
  position: relative;
  padding: 2rem 1rem;
  box-sizing: border-box;
  text-align: left;
  color: #333;
  cursor: pointer;
  transition: all 0.3s ease; /* 放大/變色動畫 */
}

/* 當滑到中央的 slide，讓票券變黃 */
:deep(.slick-current .ticket) {
  background: #ffe45c;
}

.text-limit-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;   /* 顯示 2 行 */
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: calc(1.2em * 2); /* 固定高度為 2 行（依字體行高調整） */
  line-height: 1.2em;
}

.img-wrapper {
  position: relative;
  width: 100%;
  height: 300px;
  overflow: hidden;
  border-top-right-radius: 16px;
  border-top-left-radius: 16px;
}

.img-wrapper img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 遮罩層 */
.img-wrapper::after {
  content: "";
  position: absolute;
  inset: 0; /* 等同 top:0; left:0; right:0; bottom:0 */
  background: linear-gradient(to bottom, rgba(0, 0, 0, 0.1), rgba(0, 0, 0, 0.3));
  pointer-events: none; /* 不影響點擊 */
  z-index: 1;
}

.cateTag {
  width: fit-content;
  height: 30px;
  padding: 3px 8px;
  position: absolute;
  bottom: 90px;
  left: 15px;
  z-index: 2;
  box-shadow: 3px 3px 6px rgba(0, 0, 0, 0.5);
}

.exhibiTitle {
   position: absolute;
   bottom: 15px;
   left: 15px;
   padding-right: 15px;
   z-index: 2;
   text-shadow: 3px 3px 6px rgba(0, 0, 0, 0.5);
}

.ticket-price {
  display: flex;
  align-items: center;
  justify-content: space-between; /* 左右對齊 */
}

.dots {
  flex: 1; /* 佔滿中間空間 */
  border-bottom: 2px dotted #000; /* 虛線 */
  margin: 0 8px; /* 文字與虛線間距 */
}

.price-amount {
  white-space: nowrap; /* 防止換行 */
}

</style>
