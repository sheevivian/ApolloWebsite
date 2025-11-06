<script setup>
  import { ref, onMounted, onBeforeUnmount } from "vue";
  import { RouterLink, useRouter } from "vue-router";
  import $ from "jquery";
  import "slick-carousel";
  import "slick-carousel/slick/slick.css";
  import "slick-carousel/slick/slick-theme.css";


  const baseAddress = "https://localhost:7231";
  const resultExhibis = ref({});
  const activeIndex = ref(0); // 目前選中的票券 index



  // // 重新寫購票按鈕
  const router = useRouter();
  const goToBookTic = (exhibiId) => {
    router.push(`/ticket/${exhibiId}`);
  };

  // 日期格式化
  function formatDate(dateStr) {
    // 保持不變
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')}`;
  }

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

  // function formatTicPrice(num) {
  //   return num.toString().padStart(2, ' ');
  // }


  onMounted(() => {
    // 第一次進入會在最上方
    window.scrollTo({ top: 0, behavior: 'smooth' });

    fetchExhibis().then(() => {
      $(".ticket-carousel").slick({
        slidesToShow: 5,
        arrows: false,
        dots: true,
        focusOnSelect: true,
        centerMode: true,
        centerPadding: "30px",
        initialSlide: 0,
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
            style="padding: 0px;"
            :key="exhibi.ticket.ticketNo"
            @click="selectTicket(index)">
        <div class="mask"></div>
        <div class="img-wrapper">
          <img :src="exhibi.ticket.imageUrl" style="width: 100%; height: 100% ; object-fit: cover;">
          <!-- 地點時間 -->
          <div class="timeLoca">
            <template v-if="exhibi.ticket.startDate">
              <div>
                <i class="fa-solid fa-clock" style="margin-left: 3px; font-size: 18px;"></i>
                {{ formatDate(exhibi.ticket.startDate) }}~{{ formatDate(exhibi.ticket.endDate) }}
              </div>
            </template>
              <div>
                <i class="fa-solid fa-location-dot" style="margin-left: 3px; font-size: 20px;"></i>{{ exhibi.ticket.location }}
              </div>
          </div>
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
            <div class="ps-4">{{ price.type }}</div>
            <div class="dots"></div>
            <div style="font-size: 18px;">$</div>
            <div class="pe-4 price-amount">{{ price.price }}</div>
          </div>
        </div>
        <div class="px-3">
          <!-- 只有中央票券按鈕才可點 -->
          <div class="btn btnGoToBook fs-4"
               @click.stop="activeIndex === index && goToBookTic(exhibi.ticket.ticketNo)">
            前往訂購
          </div>
        </div>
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

:deep(.slick-slide .ticket) {
  height: 600px;
  background-color: #CDC3D4 !important;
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

/* 新增遮罩層 */
:deep(.ticket .mask) {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  border-radius: 16px;
  z-index: 5;
  pointer-events: auto !important; /* 攔截滑鼠 */
}

/* hover 時可淡出一些 */
:deep(.slick-slide:not(.slick-center):hover .ticket .mask) {
  background: rgba(0, 0, 0, 0.2);
  z-index: 3;
}

:deep(.slick-slide.slick-center .ticket .mask) {
  background: rgba(0, 0, 0, 0); /* 或 opacity:0 */
  pointer-events: none !important;
}

/* 保證內容層在遮罩上方 */
:deep(.ticket > *:not(.mask)) {
  position: relative;
  z-index: 4;
}

:deep(.price) {
  margin-top: 1rem;
  line-height: 1.6;
}

:deep(.btnGoToBook) {
  opacity: 0;
  display: block;
  width: 100%;
  background-color: #733DB1;
  color: #FFFFFF;
  text-align: center;
  border-radius: 2rem;
  padding: 0.5rem 0;
  font-weight: bold;
  margin-top: 2.5rem;
  text-decoration: none;
  z-index: 2;
  border: none;
}

:deep(.slick-center .btnGoToBook) {
  opacity: 1;
  transform: translateY(-1rem);
  transition: opacity 0.5s ease, transform 0.5s ease;
}

/* hover 狀態 */
:deep(.slick-center .btnGoToBook:hover) {
  background-color: rgba(115, 61, 177, 0.8); /* 避免太透明，建議 0.8 */
}

:deep(.slick-center .btnGoToBook:focus),
:deep(.slick-center .btnGoToBook:active) {
  opacity: 1;
  background-color: #572e87 !important;
  color: #FFFFFF;
}

:deep(.slick-prev),
:deep(.slick-next) {
  z-index: 20; /* 確保顯示在最上層 */
  width: 100px;
  height: 100px;

}

/* 可微調位置：往外移出輪播範圍一點 */
:deep(.slick-prev) {
  left: 285px;
}
:deep(.slick-next) {
  right: 285px;
}

:deep(.slick-prev:before),
:deep(.slick-next:before) {
  color: #FFFFFF;
  font-size: 90px;
  opacity: 0.8;
  text-shadow: 3px 3px 6px rgba(0, 0, 0, 0.5);
}

:deep(.slick-dots) {
  bottom: -50px; /* 向下移出一些距離，可依需求調整 */
}

:deep(.slick-dots li button:before) {
  font-size: 12px;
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
  transition: all 0.3s ease; /* 變色動畫 */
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
  height: 330px;
  overflow: hidden;
  border-top-right-radius: 16px;
  border-top-left-radius: 16px;
}

:deep(.ticket .img-wrapper img) {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

/* 滑鼠移上去 */
:deep(.ticket:hover .img-wrapper img) {
  transform: scale(1.05); /* 輕微放大效果 */
}

/* 遮罩層 */
/* 上暈 */
:deep(.ticket .img-wrapper)::after {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 130px; /* 暈框高度 */
  background: linear-gradient(to bottom, rgba(0, 0, 0, 0.8), rgba(0, 0, 0, 0));
  pointer-events: none; /* 不影響滑鼠 */
  z-index: 1;
}

/* 下暈 */
:deep(.ticket .img-wrapper)::before {
  content: "";
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 180px; /* 暈框高度 */
  background: linear-gradient(to bottom, rgba(0, 0, 0, 0), rgba(0, 0, 0, 0.8));
  pointer-events: none; /* 不影響滑鼠 */
  z-index: 1;
}

.timeLoca {
  opacity: 0;
  color: #FFFFFF;
  position: absolute;
  top: 40px;
  right: 15px;
  z-index: 2;
  text-shadow: 3px 3px 6px rgba(0, 0, 0, 0.5);
  font-size: 20px;
  display: flex;
  flex-direction: column;
  align-items: end;
}

/* 輪到中間的 ticket 時顯示 */
:deep(.slick-center .ticket .timeLoca) {
  opacity: 1;
  visibility: visible;
  transform: translateY(1rem);
  top: 24px;
  transition: opacity 0.5s ease, transform 0.5s ease;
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
  display: inline-block;
  width: 60px; /* 固定寬度，確保 $ 對齊 */
  text-align: right; /* 右對齊 */
  white-space: nowrap; /* 防止換行 */
}

</style>
