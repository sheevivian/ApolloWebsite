<template>
  <GoToTicket />
  <div style="overflow: hidden;">
    <!-- 版頭 -->
    <section class="exhi-hero">
      <div class="overlayExhi">
        <p class="text-center m-0">展覽資訊</p>
      </div>
    </section>
    <!-- 內容物 -->
    <div class="container text-white mt-2 mb-5" style="padding-bottom: 100px;">
      <BreadCrumb />
      <!-- 常態展 -->
      <div>
        <!-- 標題 -->
        <div class="d-flex justify-center-content align-items-center mb-4">
          <span class="me-2 p-0" style="border: 8px solid #733DB1; border-top: 20px solid #733DB1; border-bottom: 20px solid #733DB1;"></span>
          <span class="fs-1">常設展覽</span>
        </div>
        <!-- 輪播介紹 -->
        <section class="cm-carousel">
          <div class="carousel-viewport">
            <ul class="carousel-track">
              <li class="carousel-slide">
                <div class="carousel-img-box">
                  <img src="https://images.pexels.com/photos/41953/earth-blue-planet-globe-planet-41953.jpeg" alt="展區1">
                </div>
                <div class="slide-caption">
                  <h3>1F 地球與人類的天空</h3>
                  <p>從仰望星空開始，了解人類與宇宙的關係。展出古代天文儀器、世界星座故事與觀星文化牆，搭配互動式「我的星空記錄」系統，讓觀眾輸入生日與地點，即可生成當晚星象。此樓也設有服務中心與天文館導覽劇場，作為探索的起點。</p>
                </div>
              </li>
              <li class="carousel-slide">
                <div class="carousel-img-box">
                  <img src="https://science.nasa.gov/wp-content/uploads/2023/10/edu-solar-system-large.png" alt="展區2">
                </div>
                <div class="slide-caption">
                  <h3>2F 太陽系探險基地</h3>
                  <p>以「太陽系任務中心」為概念，介紹太陽與八大行星的特性與互動模型。觀眾可透過體感裝置模擬「太空漫步」、體驗不同星球重力，並觀察行星運行軌道的立體模型。孩子可在「行星任務站」完成探索任務，蒐集行星徽章。<br/><br/></p>
                </div>
              </li>
              <li class="carousel-slide">
                <div class="carousel-img-box">
                  <img src="https://images.pexels.com/photos/2150/sky-space-dark-galaxy.jpg" alt="展區3">
                </div>
                <div class="slide-caption">
                  <h3>3F 星際奧秘與宇宙邊界</h3>
                  <p>進入浩瀚無垠的宇宙主題展。內容涵蓋恆星誕生、銀河系結構、黑洞與宇宙膨脹理論。透過沉浸式 360° 投影與聲光特效，重現「宇宙大爆炸」與「銀河之心」的奇觀。另有「外星生命研究站」，展示最新系外行星發現與人類探測任務。</p>
                </div>
              </li>
              <li class="carousel-slide">
                <div class="carousel-img-box">
                  <img src="https://images.pexels.com/photos/262662/pexels-photo-262662.jpeg" alt="展區3">
                </div>
                <div class="slide-caption">
                  <h3>4F 未來航向與阿波羅任務中心</h3>
                  <p>以未來太空探索為主軸，結合「阿波羅任務模擬艙」互動體驗，讓觀眾扮演太空人進行月球登陸。展出火箭、太空艙與太空衣真實比例模型，並介紹人類未來登火星與太空殖民計畫。頂樓觀測平台提供望遠鏡夜間觀星活動，收尾於真實的星空下。</p>
                </div>
              </li>
            </ul>
          </div>

          <!-- controls -->
          <button class="carousel-btn prev" aria-label="上一張"><i class="fi fi-rr-angle-small-left"></i></button>
          <button class="carousel-btn next" aria-label="下一張"><i class="fi fi-rr-angle-small-right"></i></button>
        </section>
      </div>

      <!-- 特展 -->
      <div style="margin-top:100px">
        <!-- 標題 -->
        <div class="d-flex align-items-center mb-5">
          <span class="me-2 p-0" style="border: 8px solid #733DB1; border-top: 20px solid #733DB1; border-bottom: 20px solid #733DB1;"></span>
          <span class="fs-1">限定特展</span>
        </div>
        <!-- 介紹 -->
        <section>
          <RouterLink to="/ticket/2" class="spexialEx-box row gap-5 text-decoration-none d-flex justify-content-center align-items-center">
            <div class="col p-0">
              <div class="spexialEx-img-box">
                <img src="https://i.ibb.co/B5W36fSb/ticket-island.jpg" alt="">
              </div>
            </div>
            <div class="col d-flex flex-column text-white">
              <span class="fs-1 fw-bold">星銀島大冒險</span>
              <span class="fs-3">2025.10.03 (五)~2026.03.20 (五)</span>
              <span class="fs-3">
                <i class="fa-solid fa-location-dot"></i>1F 特展A區
              </span>
            </div>
          </RouterLink>

          <RouterLink to="/ticket/3" class="spexialEx-box row mt-5 gap-5 text-decoration-none d-flex justify-content-end align-items-center">
            <div class="col d-flex flex-column align-items-end">
              <div class="col d-flex flex-column text-white">
                <span class="fs-1 fw-bold">水漾星球：宇宙航海王</span>
                <span class="fs-3">2025.08.22 (五)~2025.12.12(五)</span>
                <span class="fs-3">
                  <i class="fa-solid fa-location-dot"></i>1F 特展B區
                </span>
              </div>
            </div>
            <div class="col p-0 position-relative">
              <div class="spexialEx-img-box">
                <img src="https://i.ibb.co/tTh6MfP7/ticket-mercury.jpg" alt="">
              </div>
            </div>
          </RouterLink>
        </section>
      </div>

      <!-- 星際探險 -->
      <div style="margin-top:100px">
        <!-- 標題 -->
        <div class="d-flex align-items-center mb-5">
          <span class="me-2 p-0" style="border: 8px solid #733DB1; border-top: 20px solid #733DB1; border-bottom: 20px solid #733DB1;"></span>
          <span class="fs-1">星際探險</span>
        </div>
        <!-- 介紹 -->
        <section>
          <RouterLink to="/ticket/4" class="bg-white text-decoration-none d-flex align-items-center">
            <div class="p-4 row">
              <div class="col" style="height: 400px; overflow: hidden; display: flex; justify-content: center; align-items: center;">
                <img src="https://i.ibb.co/k2t2Vd9Z/ticket-spaceshuttle.jpg" style="object-fit: cover; width: 100%; height: 100%;">
              </div>
              <div class="col d-flex flex-column text-black justify-content-center">
                <span class="fs-1 fw-bold">星際探險</span>
                <span class="fs-3">
                  <i class="fa-solid fa-location-dot"></i>3F 星際探險
                </span>
                <p class="py-3 ps-2 pe-3" style="color: #948F94;">
                  搭乘低速列車穿梭太陽系，探索外星世界、超新星爆炸與黑洞，結合影片、燈光與特效，將有限空間化為無限宇宙。十分鐘旅程，體驗駕駛太空船遨翔星海的壯觀與驚奇，成為探索未知宇宙的先鋒！
                </p>
              </div>
            </div>
          </RouterLink>
        </section>
      </div>

      <!-- 星空劇院 -->
      <div style="margin-top:100px">
        <!-- 標題 -->
        <div class="d-flex align-items-center mb-5">
          <span class="me-2 p-0" style="border: 8px solid #733DB1; border-top: 20px solid #733DB1; border-bottom: 20px solid #733DB1;"></span>
          <span class="fs-1">星空劇院</span>
        </div>
        <!-- 介紹 -->
        <section>
          <RouterLink to="/ticket/5" class="spexialEx-box row gap-5 text-decoration-none d-flex justify-content-center align-items-center">
            <div class="col p-0">
              <div class="spexialEx-img-box">
                <img src="https://i.ibb.co/VYnYWz9d/ticket-konan.jpg" alt="">
              </div>
            </div>
            <div class="col d-flex flex-column text-white">
              <span class="fs-1 fw-bold">名偵探柯南：閃爍的太空船</span>
              <span class="fs-3">2025.09.03 (三)~2026.04.17 (五)</span>
              <span class="fs-3">
                <i class="fa-solid fa-location-dot"></i>4F 星空劇院
              </span>
            </div>
          </RouterLink>

          <RouterLink to="/ticket/6" class="spexialEx-box row mt-5 gap-5 text-decoration-none d-flex justify-content-end align-items-center">
            <div class="col d-flex flex-column align-items-end">
              <div class="col d-flex flex-column text-white">
                <span class="fs-1 fw-bold">獅子座流星雨：夜空的閃耀奇蹟</span>
                <span class="fs-3">2025.09.03 (三)~2025.12.05 (五)</span>
                <span class="fs-3">
                  <i class="fa-solid fa-location-dot"></i>4F 星空劇院
                </span>
              </div>
            </div>
            <div class="col p-0 position-relative">
              <div class="spexialEx-img-box">
                <img src="https://i.ibb.co/PG3k7ShC/ticket-planetarium.jpg" alt="">
              </div>
            </div>
          </RouterLink>
        </section>
      </div>

      <!-- 立體劇場 -->
      <div style="margin-top:100px">
        <!-- 標題 -->
        <div class="d-flex align-items-center mb-5">
          <span class="me-2 p-0" style="border: 8px solid #733DB1; border-top: 20px solid #733DB1; border-bottom: 20px solid #733DB1;"></span>
          <span class="fs-1">立體劇場</span>
        </div>
        <!-- 介紹 -->
        <section class="row gap-3">
          <RouterLink to="/ticket/7" class="col bg-white text-decoration-none d-flex align-items-center">
            <div class="py-4 px-2 row">
              <div class="col" style="height: 400px; overflow: hidden; display: flex; justify-content: center; align-items: center;">
                <img src="https://i.ibb.co/1tz8JMLV/ticket-spaceman.jpg" style="object-fit: cover; width: 100%; height: 100%;">
              </div>
              <div class="col d-flex flex-column text-black justify-content-center">
                <span class="fs-2 fw-bold">太空新疆域</span>
                <span class="fs-5"><i class="fa-solid fa-clock" style="font-size:18px; width: 18px; height: 18px; margin-right: 5px;"></i>2025.09.03~2026.04.17</span>
                <span class="fs-5">
                  <i class="fa-solid fa-location-dot" style="width: 18px; height: 18px; margin-right: 5px;"></i>2F 立體劇院
                </span>
                <p class="py-3 ps-2 pe-3" style="color: #948F94;">
                  50多年前，人類開啟太空時代，發射衛星、探測器並登月，改變世界。如今，新的太空黃金時代已來臨，創新者與企業家競相投入火箭、太空站與月球門戶建設。我們正邁向近地軌道、月球、火星及更遠星域，太空科技影響力日益擴大，而更多未知仍等待我們探索。
                </p>
              </div>
            </div>
          </RouterLink>

          <RouterLink to="/ticket/8" class="col bg-white text-decoration-none d-flex align-items-center">
            <div class="py-4 px-2 row">
              <div class="col" style="height: 400px; overflow: hidden; display: flex; justify-content: center; align-items: center;">
                <img src="https://i.ibb.co/gLSfVZRz/ticket-blackhole.jpg" style="object-fit: cover; width: 100%; height: 100%;">
              </div>
              <div class="col d-flex flex-column text-black justify-content-center">
                <span class="fs-2 fw-bold text-limit-2">光年之外：穿越星際的奇幻旅程</span>
                <span class="fs-5 mt-3"><i class="fa-solid fa-clock" style="font-size:18px; width: 18px; height: 18px; margin-right: 5px;"></i>2025.10.01~2026.09.30</span>
                <span class="fs-5">
                  <i class="fa-solid fa-location-dot" style="width: 18px; height: 18px; margin-right: 5px;"></i>2F 立體劇院
                </span>
                <p class="py-3 ps-2 pe-3" style="color: #948F94;">
                  走進全新立體劇場，搭乘虛擬太空船穿越星系與星雲，感受黑洞吸力、超新星爆炸與遙遠星球的壯麗景觀。結合360度投影與環繞音效，觀眾彷彿置身浩瀚宇宙，探索光年之外的奇幻星際旅程，體驗科學與想像力交織的震撼宇宙冒險。
                </p>
              </div>
            </div>
          </RouterLink>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup>
/* global $ */
import { RouterLink } from "vue-router";
import BreadCrumb from "../../components/BreadCrumb.vue";
import GoToTicket from "../../components/GoToTicket.vue";

$(function(){
  const $track = $('.carousel-track');
  const $slides = $track.children();
  const slideCount = $slides.length;
  let current = 0;
  let width = $('.cm-carousel').width();
  let autoplayInterval = 4500;
  let timer;

  // === 加入頭尾克隆 ===
  const $firstClone = $slides.first().clone().addClass('clone');
  const $lastClone = $slides.last().clone().addClass('clone');
  $track.prepend($lastClone);
  $track.append($firstClone);

  const $allSlides = $track.children();
  // const totalCount = $allSlides.length;
  let slideWidth = $slides.eq(0).outerWidth(true);

  // === 初始化 ===
  recalc();
  goTo(current, 0);
  $allSlides.eq(current + 1).addClass('active');
  startAutoplay();

  // === 重新計算寬度 ===
  function recalc(){
    width = $('.cm-carousel').width();
    slideWidth = $slides.eq(0).outerWidth(true);
    goTo(current, 0);
  }
  $(window).on('resize', recalc);

  // === 中央定位演算法 ===
  function goTo(index, duration = 600){
    current = index;

    // 計算中央偏移量（讓 active 在正中央）
    const centerOffset = (width / 2) - (slideWidth / 2);
    const x = -(index + 1) * slideWidth + centerOffset;

    $track.css('transition-duration', duration + 'ms');
    $track.css('transform', `translateX(${x}px)`);

    // active 樣式維護
    $allSlides.removeClass('active');
    let targetIndex = index + 1;
    if (targetIndex < 0) targetIndex = slideCount;
    if (targetIndex > slideCount) targetIndex = 1;
    $allSlides.eq(targetIndex).addClass('active');
  }

  // === 無縫跳轉 ===
  $track.on('transitionend', function(){
    if (current >= slideCount) {
      current = 0;
      noTransitionJump();
    }
    if (current < 0) {
      current = slideCount - 1;
      noTransitionJump();
    }
  });

  // === 瞬移校正位置（避免閃爍）===
  function noTransitionJump(){
    const centerOffset = (width / 2) - (slideWidth / 2);
    const x = -(current + 1) * slideWidth + centerOffset;
    $track.css('transition-duration', '0ms');
    $track.css('transform', `translateX(${x}px)`);
    $allSlides.removeClass('active').eq(current + 1).addClass('active');
  }

  // === 控制按鈕 ===
  function next(){ goTo(current + 1); }
  function prev(){ goTo(current - 1); }
  $('.carousel-btn.next').on('click', function(){ pauseAutoplay(); next(); });
  $('.carousel-btn.prev').on('click', function(){ pauseAutoplay(); prev(); });

  // === 自動播放 ===
  function startAutoplay(){ timer = setInterval(next, autoplayInterval); }
  function pauseAutoplay(){ clearInterval(timer); }
  $('.cm-carousel').on('mouseenter', pauseAutoplay).on('mouseleave', startAutoplay);

  // === 觸控滑動 ===
  let touchStartX = 0, touchEndX = 0;
  $('.carousel-viewport').on('touchstart', function(e){
    pauseAutoplay();
    touchStartX = e.originalEvent.touches[0].clientX;
  });
  $('.carousel-viewport').on('touchmove', function(e){
    touchEndX = e.originalEvent.touches[0].clientX;
  });
  $('.carousel-viewport').on('touchend', function(){
    const delta = touchEndX - touchStartX;
    if(Math.abs(delta) > 40){
      if(delta < 0) next(); else prev();
    }
    startAutoplay();
    touchStartX = touchEndX = 0;
  });
});

document.addEventListener('DOMContentLoaded', function(){
  // Intersection Observer：當元素進入視窗時加上 .in-view
  const ioOptions = {
    root: null,
    rootMargin: '0px 0px -10% 0px', // 看到元素底部 10% 時就觸發
    threshold: 0.12
  };
  const onIntersect = (entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        // 若只想觸發一次，可取消 observe
        obs.unobserve(entry.target);
      }
    });
  };
  const observer = new IntersectionObserver(onIntersect, ioOptions);
  document.querySelectorAll('.animate-on-scroll').forEach(el => observer.observe(el));
});
</script>




<style scoped>
.exhi-hero {
  position: relative;
  width: 100%;
  height: 450px;
  background: url("https://upload.wikimedia.org/wikipedia/commons/thumb/6/60/Webb_finds_candidates_for_first_young_brown_dwarfs_outside_the_Milky_Way_-_Flickr_-_James_Webb_Space_Telescope.png/1200px-Webb_finds_candidates_for_first_young_brown_dwarfs_outside_the_Milky_Way_-_Flickr_-_James_Webb_Space_Telescope.png")center bottom/cover no-repeat;
  background-repeat: no-repeat;
  background-position: center bottom;
  background-size: cover;
  background-attachment: fixed
}

.overlayExhi {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(107, 107, 107, 0.274); /* 半透明遮罩 */
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  font-size: 60px;
  font-weight: 500;
  text-align: center;
  letter-spacing: 20px;
}

.cm-carousel {
  position: relative;
  max-width: 1200px;
  margin: 0 auto;
  overflow: visible;
}

.carousel-viewport {
  overflow: visible;
  position: relative;
  width: 100%;
}

.carousel-track {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  transition: transform 600ms ease;
}

.carousel-slide {
  flex: 0 0 70%;  /* 中間主要圖佔 70% 寬度 */
  box-sizing: border-box;
  position: relative;
  transition: transform 600ms ease, opacity 600ms ease;
  opacity: 0.4;
  transform: scale(0.9);
}

.carousel-slide.active {
  opacity: 1;
  transform: scale(1);
  z-index: 2;
}
/* 讓非 active 圖片有遮罩 */
.carousel-slide::after {
  content: "";
  position: absolute;
  inset: 0;
  background: rgba(0,0,0,0.4);
  opacity: 1;
  transition: opacity 600ms ease;
  border-radius: 50px;
}
.carousel-slide.active::after {
  opacity: 0;
}

.carousel-img-box {
  border: 6px solid #FFFFFF;
  border-radius: 50px;
  width: 100%;
  height: 500px;
  overflow: hidden;
  display: flex;
  justify-content: center; /* 水平置中 */
  align-items: center;     /* 垂直置中 */
}

.carousel-img-box img {
  width: 100%;
  height: auto;
  object-fit: cover;
}

.slide-caption {
  position: absolute;
  bottom: 6px;
  background: rgba(0,0,0,0.45);
  color: #FFFFFF;
  padding: 12px 16px;
  border-bottom-left-radius: 50px;
  border-bottom-right-radius: 50px;
  margin: 0px 6px;
}

.carousel-btn {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background: #FFFFFF;
  color: #948F94;
  opacity: 0.3;
  border: none;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  cursor: pointer;
  z-index: 5;
  font-size: 35px;
}

.carousel-btn.prev {
  left: 200px;
}

.carousel-btn.next {
  right: 200px;
}

.carousel-btn:hover {
  opacity: 0.8;
}

.spexialEx-box:hover {
  transform: scale(1.02);
}

.spexialEx-img-box {
  border-radius: 15px;
  height: 400px;
  overflow: hidden;
  display: flex;
  justify-content: center;
  align-items: center;
  box-shadow: 13px 13px 0px 0px #FFFFFF;
}

.spexialEx-img-box img {
  width: 100%;
  height: auto;
  object-fit: cover;
}

.text-limit-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;   /* 顯示 2 行 */
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: calc(1.2em * 2); /* 固定高度為 2 行（依字體行高調整） */
  line-height: 1.2em;
}

</style>
