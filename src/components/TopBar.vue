<template>
  <header class="topbar">
    <RouterLink to="/" class="title-link">
      <h3 class="m-0 train mx-5 mx30px">APOLLO</h3>
    </RouterLink>

    <!-- 漢堡按鈕 -->
    <div ref="hamburgerRef" class="hamburger me-4" @click="toggleMenu" v-if="isMobile">
      &#9776; <!-- 三條線符號 -->
    </div>

    <nav ref="navRef" :class="['nav', 'flex-grow-1', 'ms-5', { open: menuOpen || !isMobile }]">

      <ul>
        <li><RouterLink to="/new" class="nav-link">最新消息</RouterLink></li>
        <li>
          <RouterLink to="/guide" class="nav-link">參觀指南</RouterLink>
          <ul>
            <li><RouterLink to="/guide/about">認識天文館</RouterLink></li>
            <li><RouterLink to="/guide/time">開館時間</RouterLink></li>
            <li><RouterLink to="/guide/ticket">門票資訊</RouterLink></li>
            <li><RouterLink to="/guide/ticket">館區地圖</RouterLink></li>
            <li><RouterLink to="/guide/transport">來館交通</RouterLink></li>
            <li><RouterLink to="/guide/rules">參觀須知</RouterLink></li>
          </ul>
        </li>
        <li>
          <RouterLink to="/show" class="nav-link">展覽活動</RouterLink>
          <ul>
            <li><RouterLink to="/show/exhibition">展覽資訊</RouterLink></li>
            <li><RouterLink to="/show/event">活動總覽</RouterLink></li>
          </ul>
        </li>
        <li>
          <RouterLink to="/star" class="nav-link">星空探索</RouterLink>
          <ul>
            <li><RouterLink to="/star/knowledge">宇宙新知</RouterLink></li>
            <li><RouterLink to="/star/forecast">天氣&天象預報</RouterLink></li>
            <li><RouterLink to="/star/staronline">線上觀星</RouterLink></li>
            <li><RouterLink to="/star/starmap">觀星指南</RouterLink></li>
          </ul>
        </li>
        <li><RouterLink to="/forum" class="nav-link">星際論壇</RouterLink></li>
        <li><RouterLink to="/shop" class="nav-link">線上商城</RouterLink></li>
        <li>
          <RouterLink to="/service" class="nav-link">服務中心</RouterLink>
          <ul>
            <li><RouterLink to="/service/faq">常見問題</RouterLink></li>
            <li><RouterLink to="/service/lostinfo">失物招領</RouterLink></li>
            <li><RouterLink to="/service/contact">聯絡我們</RouterLink></li>
          </ul>
        </li>
        <li><RouterLink to="/aboutus" class="nav-link">關於我們</RouterLink></li>
      </ul>
    </nav>
  <div class="member me-5">
  <ul>
    <li class="member-item" v-if="isLoggedIn">
  <!-- 已登入時顯示下拉選單 -->
  <RouterLink to="/member" class="member-link text-white text-decoration-none fs-3">
    <i class="fi fi-tr-circle-user"></i>
  </RouterLink>

  <div class="member-menu">
    <ul class="member-dropdown">
      <li><RouterLink to="/member/user">個人資料</RouterLink></li>
      <li><RouterLink to="/member/vip">會員等級</RouterLink></li>
      <li><RouterLink to="/member/order">訂單紀錄</RouterLink></li>
      <li><RouterLink to="/member/like">收藏</RouterLink></li>
      <li><RouterLink to="/member/setup">設定</RouterLink></li>
      <li><a href="#" @click.prevent="logout">登出</a></li>
    </ul>
  </div>
</li>

<li v-else @click="goToLogin" class="text-white fs-4" style="cursor:pointer;">
  <i class="fi fi-tr-circle-user"></i> 登入
</li>

  </ul>
</div>

  </header>
</template>

<script>
/* global bootstrap, $ */
import { RouterLink, useRoute, useRouter  } from 'vue-router';
import { ref, watch, watchEffect, onMounted, onBeforeUnmount } from 'vue';

export default {
  name: 'TopBar',
  components: { RouterLink },
  setup() {
    const route = useRoute();
    const router = useRouter();

    // ==================== 點會員圖案跳轉登入頁 ====================
    const goToLogin = () => {
      const isLoggedIn = localStorage.getItem('token'); // ← 這裡可以改成你判斷登入的方式
      if (isLoggedIn) {
        router.push('/member'); // 已登入 → 進會員中心
      } else {
        router.push('/login'); // 未登入 → 進登入頁
      }
    };
    const isLoggedIn = ref(!!localStorage.getItem('token'))

      // 當使用者登入或登出時更新狀態
      watchEffect(() => {
        isLoggedIn.value = !!localStorage.getItem('token')
      })

    const logout = () => {
      localStorage.removeItem('token') // 清除登入資訊
      alert('已登出')
      router.push('/login') // 回登入頁
    }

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
      if (route.path.includes('/shop') || route.path.includes('/member') ) {
          $(".topbar").addClass("remove");
      } else {
        $(".topbar").removeClass("remove");
        if ($(window).scrollTop() > 200) {
          $(".topbar").addClass("fixed");
        } else {
          $(".topbar").removeClass("fixed");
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

      // 下拉選單延遲 + 停留效果（含緩衝區）
      const navItems = document.querySelectorAll(".nav > ul > li,.member-item");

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

    return { isMobile, menuOpen, toggleMenu, navRef, hamburgerRef, goToLogin , logout , isLoggedIn };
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

  .topbar.remove {
    display: none;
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


/* 會員中心的style */
/* ================= 會員中心下拉選單 ================= */
.member {
  position: relative;
}

.member ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

.member-item {
  position: relative;
}

/* 預設隱藏 */
.member-dropdown {
  position: absolute;
  top: 48px;
  right: 0; /* 👈 改成右對齊 */
  background: white;
  border-radius: 15px;
  padding: 10px 0;
  list-style: none;
  min-width: 130px;
  display: none;
  text-align: center;
  box-shadow: 0 4px 8px rgba(0,0,0,0.2);
  z-index: 1000;
}

/* 滑過 icon 顯示下拉 */
.member-item:hover > .member-dropdown {
  display: block;
}

/* 子項目樣式 */
.member-dropdown li a {
  display: inline-block;
  color: black;
  border-bottom: 1px solid rgba(184, 180, 180, 0.904);
  width: 80%;
  text-decoration: none;
  padding: 8px 0;
}

.member-dropdown li a:hover {
  color: #733DB1;
}

.member-dropdown li:last-child a {
  border-bottom: none;
}

  .member {
    flex-shrink: 0;
    /* 右邊會員中心固定 */
  }

/* ================= 會員中心下拉選單 ================= */


/* 下拉選單 */
.nav ul li ul {
  position: absolute;
  text-align: center;
  border-radius: 15px;
  top: 50px;
  left: -36px;
  background: white;
  padding: 10px 0;
  list-style: none;
  min-width: 170px;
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
    .member-link i {
      width: 42px;
      height: 42px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      transition: all 0.3s ease;
      border: 2px solid transparent;
    }

    .member-link:hover i {
      background-color: white;
      color: #733DB1; /* 你網站主色 */
      border-color: #2e0d4d;
      transform: scale(1.1); /* 稍微放大 */
      box-shadow: 0 0 8px rgba(43, 76, 140, 0.4);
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
  }
</style>
