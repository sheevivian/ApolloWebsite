<template>
  <header class="topbar" id="official">
    <RouterLink to="/" class="title-link">
      <h3 class="m-0 train mx-5 mx30px">APOLLO</h3>
    </RouterLink>

    <!-- 漢堡按鈕 -->
    <div ref="hamburgerRef" class="hamburger me-4" @click="toggleMenu" v-if="isMobile">
      &#9776; <!-- 三條線符號 -->
    </div>

    <nav ref="navRef" :class="['nav', 'flex-grow-1', 'ms-5', { open: menuOpen || !isMobile }]">

      <ul>
        <li><RouterLink to="/New" class="nav-link">最新消息</RouterLink></li>
        <li>
          <span class="nav-link">參觀指南</span>
          <ul>
            <li><RouterLink to="/guide/about">認識天文館</RouterLink></li>
            <li><RouterLink to="/guide/time">開館時間</RouterLink></li>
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
        <li><RouterLink to="/aboutus" class="nav-link">關於我們</RouterLink></li>
      </ul>
    </nav>

    <div class="member me-5 mx30px">
      <RouterLink to="/member" class="text-white text-decoration-none fs-3" data-bs-toggle="tooltip" data-bs-placement="bottom"
        data-bs-title="會員中心" data-bs-trigger="hover">
        <i class="fi fi-tr-circle-user" style="width: 30px;height: 30px; display:flex; align-items: center;"></i>
      </RouterLink>
    </div>
  </header>

  <header class="topbar" id="shopping">
    <RouterLink to="/shop" class="title-link">
      <h3 class="m-0 train mx-5">APOLLO<i class="fi fi-ts-gift mx-1"></i>SHOP</h3>
    </RouterLink>

    <div class="d-flex flex-row search-group mx-5">
      <div class="dropdown">
        <button id="categoryBtn"
                class="search-category rounded-start dropdown-toggle"
                type="button"
                data-bs-toggle="dropdown"
                aria-expanded="false">
          全站
        </button>

        <ul class="search-menu dropdown-menu">
          <li><a class="dropdown-item">全站</a></li>
          <li><a class="dropdown-item">卡片書籤</a></li>
          <li><a class="dropdown-item">服包飾品</a></li>
          <li><a class="dropdown-item">益智桌遊</a></li>
          <li><a class="dropdown-item">地球儀</a></li>
          <li><a class="dropdown-item">生活雜貨</a></li>
          <li><a class="dropdown-item">書籍刊物</a></li>
          <li><a class="dropdown-item">餐廚用品</a></li>
          <li><a class="dropdown-item">交通卡</a></li>
          <li><a class="dropdown-item">設計文具</a></li>
          <li><a class="dropdown-item">望遠鏡</a></li>
        </ul>
      </div>
      <input type="text" class="search-input" placeholder="請輸入關鍵字">
      <button class="search-btn rounded-end"><i class="fi fi-rs-search"></i></button>
    </div>

    <nav class="nav flex-grow-1 mx-5" id="navbarShop">

    </nav>

    <div class="member me-5 d-flex flex-row gap-3">
      <div class="d-flex flex-row gap-3">
        <RouterLink to="/"  class="text-white text-decoration-none fs-3" data-bs-toggle="tooltip" data-bs-placement="bottom"
          data-bs-title="官方網站" data-bs-trigger="hover">
          <i class="fi fi-tr-globe" style="width: 30px;height: 30px; display:flex; align-items: center;"></i>
        </RouterLink>
        <RouterLink to="/shop/cart" class="text-white text-decoration-none fs-3" data-bs-toggle="tooltip" data-bs-placement="bottom"
          data-bs-title="購物車" data-bs-trigger="hover">
          <i class="fi fi-ts-shopping-cart" style="width: 30px;height: 30px; display:flex; align-items: center;"></i>
        </RouterLink>
      </div>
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
import { ref, watch, onMounted, onBeforeUnmount } from 'vue';

export default {
  name: 'TopBar',
  components: { RouterLink },
  setup() {
    const route = useRoute();

    // ================= 響應式漢堡選單 =================
    const isMobile = ref(window.innerWidth < 1300);
    const menuOpen = ref(false);
    const navRef = ref(null);
    const hamburgerRef = ref(null);

    const toggleMenu = () => {
      menuOpen.value = !menuOpen.value;
    };

    const handleResize = () => {
      isMobile.value = window.innerWidth < 1300;
      if (!isMobile.value) menuOpen.value = false;
    };

    const handleClickOutside = (event) => {
      if (isMobile.value && menuOpen.value) {
        const clickedNav = navRef.value && navRef.value.contains(event.target);
        const clickedHamburger = hamburgerRef.value && hamburgerRef.value.contains(event.target);

        if (!clickedNav && !clickedHamburger) {
          menuOpen.value = false;
        }
      }
    };

    // ================= 滾動控制 topbar 顏色 =================
    const handleScroll = () => {
      if (route.path === '/404') {
          $(".topbar").addClass("fixed");
          $("#official").show();
          $("#shopping").hide();
      } 
      else if (route.path.includes('/shop')){
          $(".topbar").addClass("fixed");
          $("#official").hide();
          $("#shopping").show();
      } 
      else {
          if ($(window).scrollTop() > 200) {
            $(".topbar").addClass("fixed");
            $("#official").show();
            $("#shopping").hide();
          } else {
            $(".topbar").removeClass("fixed");
            $("#official").show();
            $("#shopping").hide();
          }
      }
    };

    onMounted(() => {
      window.addEventListener('click', handleClickOutside);
      // 監聽視窗大小改變
      window.addEventListener('resize', handleResize);

      // 監聽滾動事件
      $(window).on("scroll.topbar", handleScroll);
      handleScroll();

      // 啟用 Bootstrap tooltip
      document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(el => new bootstrap.Tooltip(el));
      
      // ShopBar搜尋欄選擇分類
      document.querySelectorAll('.search-menu .dropdown-item').forEach(item => {
          item.addEventListener('click', function () {
            const selectedText = this.textContent.trim();
            document.getElementById('categoryBtn').textContent = selectedText;
          });
        });

      // 下拉選單延遲 + 停留效果（含緩衝區）
      const navItems = document.querySelectorAll(".nav > ul > li");

      navItems.forEach((item) => {
        const submenu = item.querySelector("ul");
        if (!submenu) return;

        let showTimer, hideTimer;

        item.addEventListener("mouseenter", () => {
          clearTimeout(hideTimer);
          showTimer = setTimeout(() => {
            $(submenu).stop(true, true).slideDown(200);
          }, 300);
        });

        item.addEventListener("mouseleave", () => {
          clearTimeout(showTimer);
          hideTimer = setTimeout(() => {
            if (!submenu.matches(':hover')) {
              $(submenu).stop(true, true).slideUp(200);
            }
          }, 300);
        });

        submenu.addEventListener("mouseenter", () => clearTimeout(hideTimer));
        submenu.addEventListener("mouseleave", () => {
          hideTimer = setTimeout(() => $(submenu).stop(true, true).slideUp(200), 300);
        });
      });
    });

    onBeforeUnmount(() => {
      $(window).off("scroll.topbar");
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('click', handleClickOutside);
    });

    // 路由切換監控
    watch(() => route.path, () => {
      handleScroll();
      if (isMobile.value) {
        menuOpen.value = false; // 手機時換頁自動收合漢堡選單
      }
    });

    return { isMobile, menuOpen, toggleMenu, navRef, hamburgerRef };
  }
}
</script>


<style scoped>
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
    background: #ffa500;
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

  /* 漢堡按鈕 */
  .hamburger {
    font-size: 30px;
    cursor: pointer;
    color: white;
    margin-left: auto;
    display: none;
  }

  @media (max-width: 1300px) {
    .hamburger {
      display: block;
    }

    .nav>ul>li>.nav-link::after {
      display: none;  /* 隱藏底線 */
    }

    .mx30px{
      margin: 30px 0 !important;
    }

    .nav {
      position: absolute;
      top: 55px;
      left: 0;
      width: 100%;
      background: #33184e;
      display: none;
      flex-direction: column;
      padding: 0px 0;
      margin: 0 !important;
    }

    .nav.open {
      display: flex;
    }

    .nav ul {
      flex-direction: column;
      gap: 0;
    }

    .nav ul li {
      width: 100%;
      text-align: center;
    }

    .nav>ul>li:hover {
      background-color: #8a848b3b;
    }

    .nav ul li ul {
      position: relative;
      top: 0;
      left: 0;
      background: #604a75;
      border-radius: 0;
      box-shadow: none;
      display: none;
      padding: 5px 0;
    }

    .nav>ul>li>ul>li>a:hover {
      color: #c8c2ce;
    }

    .nav ul li:hover > ul {
      display: block;
    }

    .nav ul li ul li a {
      color: #fff;
      border-bottom: none;
      width: 100%;
      padding: 5px 0;
    }

    /* ============ TopbarShop ============ */
    /* ============ SearchBar ============= */
    .search-group{
      height: 30px;
      width: 400px;
    }
    .search-category {
        background-color: #ffffff;
        color: #733DB1;
        height: 100%;
        border: none;
        padding: 0 12px;
        cursor: pointer;
    }
    .btn-category:hover {
        background-color: #ffffff;
        color: #733DB1;
    }
    .search-menu {
        border: #733DB1 solid 1px;
        box-shadow: 4px 4px 0px 0px rgb(174 151 199 / 0.8);
    }
    .search-menu .dropdown-item {
        color: #733DB1;
        border: #733DB1;
    }
    .search-menu .dropdown-item:hover {
        color: #FFFFFF;
        background-color: rgb(174 151 199 / 0.8);
        cursor: pointer;
    }


    /* input 欄位 */
    .search-input {
        flex: 1;  /* 自動填滿剩餘空間 */
        border: none;
        padding: 0.5rem;
    }

    /* focus 狀態 */
    .search-input:focus {
        outline: none;
        box-shadow: none;
    }

    /* button */
    .search-btn {
        background-color:#FFFFFF;
        color: #733DB1;
        height: 100%;
        border: none;
        padding: 3px 9px 0 12px;
        cursor: pointer;
    }

    .search-btn:hover {
        color: #FFFFFF;
        background-color: #AE97C7;
    }
</style>
