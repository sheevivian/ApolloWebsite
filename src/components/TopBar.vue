<template>
  <header class="topbar">
    <RouterLink to="/" class="title-link">
      <h3 class="m-0 train mx-5">APOLLO</h3>
    </RouterLink>

    <nav class="nav flex-grow-1 ms-5">
      <ul>
        <li><RouterLink to="/New" class="nav-link">最新消息</RouterLink></li>
        <li>
          <span class="nav-link">參觀指南</span>
          <ul>
            <li><RouterLink to="/guide/about">認識天文館</RouterLink></li>
            <li><RouterLink to="/guide/time">開放時間</RouterLink></li>
            <li><RouterLink to="/guide/ticket">門票資訊</RouterLink></li>
            <li><RouterLink to="/guide/transport">來館交通</RouterLink></li>
            <li><RouterLink to="/guide/rules">參觀須知</RouterLink></li>
          </ul>
        </li>
        <li>
          <span class="nav-link">展覽活動</span>
          <ul>
            <li><RouterLink to="/show/exhibition">展覽資訊</RouterLink></li>
            <li><RouterLink to="/show/event">活動總覽</RouterLink></li>
          </ul>
        </li>
        <li>
          <span class="nav-link">星空探索</span>
          <ul>
            <li><RouterLink to="/star/knowledge">宇宙新知</RouterLink></li>
            <li><RouterLink to="/star/forecast">天象預報</RouterLink></li>
            <li><RouterLink to="/star/staronline">線上觀星</RouterLink></li>
            <li><RouterLink to="/star/starmap">觀星指南</RouterLink></li>
          </ul>
        </li>
        <li><RouterLink to="/forum" class="nav-link">星際論壇</RouterLink></li>
        <li><RouterLink to="/shop" class="nav-link">線上商城</RouterLink></li>
        <li>
          <span class="nav-link">服務中心</span>
          <ul>
            <li><RouterLink to="/service/faq">常見問題</RouterLink></li>
            <li><RouterLink to="/service/lost">失物招領</RouterLink></li>
            <li><RouterLink to="/service/contact">聯絡我們</RouterLink></li>
          </ul>
        </li>
        <li><RouterLink to="/about" class="nav-link">關於我們</RouterLink></li>
      </ul>
    </nav>

    <div class="member me-5">
      <RouterLink to="/member" class="text-white text-decoration-none fs-3" data-bs-toggle="tooltip" data-bs-placement="bottom"
        data-bs-title="會員中心" data-bs-trigger="hover">
        <i class="fi fi-tr-circle-user" style="width: 30px;height: 30px; display:flex; align-items: center;"></i>
      </RouterLink>
    </div>
  </header>
</template>

<script>
/* global bootstrap, $ */
import { RouterLink, useRoute } from 'vue-router';
import { watch, onMounted, onBeforeUnmount } from 'vue';

export default {
  name: 'TopBar',
  components: { RouterLink },
  setup() {
    const route = useRoute();

    // 滾動控制 topbar 顏色
    const handleScroll = () => {
      if (route.path === '/' || route.path === '/about') {
        if ($(window).scrollTop() > 200) {
          $(".topbar").addClass("fixed");
        } else {
          $(".topbar").removeClass("fixed");
        }
      } else {
        $(".topbar").addClass("fixed");
      }
    };

    onMounted(() => {
      // 滾動事件
      $(window).on("scroll.topbar", handleScroll);
      handleScroll();

      // bootstrap tooltip
      document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(el => new bootstrap.Tooltip(el));

      // 下拉選單延遲 + 停留效果
      const navItems = document.querySelectorAll(".nav ul li");
      navItems.forEach((item) => {
        const submenu = item.querySelector("ul");
        if (!submenu) return;

        let timer;
        item.addEventListener("mouseenter", () => {
          timer = setTimeout(() => {
            $(submenu).stop(true, true).slideDown(200);
          }, 500);
        });
        item.addEventListener("mouseleave", () => {
          clearTimeout(timer);
          $(submenu).stop(true, true).slideUp(200);
        });
      });
    });

    onBeforeUnmount(() => {
      $(window).off("scroll.topbar");
    });

    // 路由切換監控
    watch(() => route.path, () => {
      handleScroll();
    });
  }
}
</script>

<style>
/* ================= Topbar ================= */
    .topbar {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 55px;
      padding: 15px 30px;
      display: flex;
      align-items: center;
      background: rgba(128, 0, 128, 0);
      color: white;
      z-index: 1000;
      transition: background-color 0.5s ease, color 0.5s ease, opacity 0.5s ease;
    }

    .topbar.fixed {
      position: fixed;
      background: #733DB1;
      color: white;
      opacity: 1;

    }

    .topbar h4 {
      flex-shrink: 0;
      /* 左邊 LOGO 不會被壓縮 */
    }

    .train {
      font-family: "Train One", sans-serif;
    }

    .nav ul {
      margin: 0;
      padding: 0;
      list-style: none;
      display: flex;
      gap: 20px;
    }

    .nav ul li {
      position: relative;
    }

    .nav ul li a {
      color: inherit;
      text-decoration: none;
      padding: 8px 12px;
      display: block;
    }

    .member {
      flex-shrink: 0;
      /* 右邊會員中心固定 */
    }

    /* 下拉選單 */
    .nav ul li ul {
      position: absolute;
      text-align: center;
      border-radius: 15px;
      top: 48px;
      left: -21px;
      background: white;
      padding: 10px 0;
      list-style: none;
      min-width: 130px;
      display: none;
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
    }

    .nav ul li ul li a {
      display: inline-block;     /* 讓底線寬度可控 */
      color: black;
      border-bottom: 1px solid rgba(184, 180, 180, 0.904);
      width: 80%;                /* 👈 控制線的長度 (例：80%) */
    }

    .nav ul li ul li a:hover {
      color: #733DB1;
    }

    .nav ul li ul li:last-child a {
      border-bottom: none;
    }

    .nav ul li:hover > ul,
    .nav ul li ul:hover {
      display: block;
    }

    /* 針對 RouterLink 移除底線與 hover/focus 變色 */
    .title-link {
      text-decoration: none; /* 移除底線 */
      color: #FFFFFF;        /* 文字顏色 */
      cursor: pointer;       /* 手型 */
    }

    .title-link:hover,
    .title-link:focus,
    .title-link:active {
      text-decoration: none; /* 確保 hover/focus/active 無底線 */
      color: #FFFFFF;        /* 顏色不變 */
    }

    /* 第一層 nav-link（無論 a 或 span） */
    .nav>ul>li>.nav-link {
      position: relative;
      display: inline-block;
      padding: 8px 12px;
      color: inherit;
      text-decoration: none;
    }

    /* 底線效果 */
    .nav>ul>li>.nav-link::after {
      content: "";
      position: absolute;
      left: 10px;
      bottom: 4px;
      width: 0%;
      height: 3px;
      background: rgb(248, 213, 56);
      transition: width 0.3s ease;
      border-radius: 5px;
    }

    /* hover 第一層 li 時，底線展開 */
    .nav>ul>li:hover>.nav-link::after {
      width: 78%;
    }

    /* hover 顏色變化 */
    .nav>ul>li>.nav-link:hover,
    .nav>ul>li>.nav-link:focus {
      color: #FFFFFF;
      text-decoration: none;
    }

</style>
