<template>
  <header class="ticketTopbar">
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
            <li><RouterLink to="/guide/tic">門票資訊</RouterLink></li>
            <li><RouterLink to="/guide/tic">館區地圖</RouterLink></li>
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
            <!-- <li><RouterLink to="/service/contact">聯絡我們</RouterLink></li> -->
          </ul>
        </li>
        <li><RouterLink to="/aboutus" class="nav-link">關於我們</RouterLink></li>
      </ul>
    </nav>
    <div class="d-flex flex-row justify-content-center align-items-center" style="list-style: none;">
      <li v-if="isLoggedIn" class="me-2">
        <a @click="onCartClick" class="text-white text-decoration-none fs-3" data-bs-toggle="tooltip" data-bs-placement="bottom"
          data-bs-title="購物車" data-bs-trigger="hover" style="cursor: pointer;">
          <div class="position-relative">
            <i class="fi fi-ts-shopping-cart" style="display:flex; align-items: center; width: 42px; height: 42px;">
            </i>
            <div class="position-absolute rounded-circle d-flex justify-content-center align-items-center"
                  style="width: 25px; height: 25px; background-color: #FFA500; top: -3px; right: 0;">
              <div class="text-center" style="font-size: 14px; line-height: 1.1rem; padding: 1px;">
                {{ cartCount }}
              </div>
            </div>
          </div>
        </a>
      </li>
      <li v-else class="me-1">
        <a @click="showLoginAlert" class="text-white text-decoration-none fs-3" data-bs-toggle="tooltip" data-bs-placement="bottom"
          data-bs-title="請先登入會員" data-bs-trigger="hover" style="cursor: pointer;">
            <i class="fi fi-ts-shopping-cart" style="display:flex; align-items: center; width: 42px; height: 42px;"></i>
        </a>
      </li>
    </div>
  <div class="member me-5">
    <ul>
      <!-- 已登入 -->
      <li class="member-item" v-if="isLoggedIn">
        <RouterLink
          to="/member"
          class="member-link text-white text-decoration-none d-flex justify-content-center align-items-center"
        >
        <img
          v-if="userAvatar"
          :src="userAvatar"
          alt="會員頭貼"
          class="member-avatar"
        />

        <!-- <i v-else class="fi fi-tr-circle-user fs-3" style="display:flex; align-items: center; width: 42px; height: 42px;"></i> -->

        <div class="member-name" style="width: 80px; overflow: hidden;">{{ userName }}</div>
</RouterLink>
        <!-- 下拉選單 -->
      <ul class="member-dropdown">
        <li><RouterLink to="/member">會員中心</RouterLink></li>
        <li><RouterLink to="/member/profile">編輯資料</RouterLink></li>
        <li><RouterLink to="/member/level">會員等級</RouterLink></li>
        <li><RouterLink to="/member/showPass">銀河通行證</RouterLink></li>
        <li><RouterLink to="/member/favorite">星際收藏艙</RouterLink></li>
        <!-- <li><RouterLink to="/member/order">訂單紀錄</RouterLink></li> -->
      </ul>
    </li>

      <!-- 未登入 -->
      <li v-else class="member-item-guest" @click="goToLogin">
        <div
          class="guest-icon"
          data-bs-toggle="tooltip"
          data-bs-placement="bottom"
          title="請先登入會員"
        >
          <i class="fi fi-tr-circle-user fs-3" style="display:flex; align-items: center; width: 42px; height: 42px;"></i>
        </div>
      </li>
    </ul>
  </div>

  </header>
</template>

<script setup>
  /* global bootstrap, $ */
  import { RouterLink, useRoute, useRouter } from 'vue-router';
  import { defineProps, defineEmits, ref, watch, watchEffect, onMounted, onBeforeUnmount, nextTick } from 'vue';
  import Swal from 'sweetalert2';

  const route = useRoute();
  const router = useRouter();


  const props = defineProps({
    cartCount: { type: Number, default: 0 }
  });
  const emit = defineEmits(['refresh-cart']);

  const onCartClick = async () => {
    try {
      // 先呼叫父元件方法更新購物車數量
      emit('refresh-cart') // 假設父元件有 fetchCartCount 方法
      // 等待更新完成後再導向購物車頁
      router.push('/shop/cart')
    } catch (err) {
      console.error('更新購物車數量失敗', err)
    }
  }

    // 購物車沒登入跳出提醒
  const showLoginAlert = () => {
    Swal.fire({
      title: "錯誤",
      text: "請先登入會員",
      icon: "error",
    })
  };

   // ==================== 會員相關 ====================
    const isLoggedIn = ref(!!localStorage.getItem('token'))
    const userAvatar = ref(null)
    const userName = ref('')

    // 載入會員頭貼
    const loadUserAvatar = () => {
      const userData = localStorage.getItem('user')
      if (userData) {
        try {
          const user = JSON.parse(userData)
            if (user.AvatarOption) {
              userAvatar.value = `/img/avatars/avatar${user.AvatarOption}.png`
            } else {
              userAvatar.value = `/img/avatars/avatar1.png` // 預設頭像
              }
                    // 🔹 取得名稱或帳號
      userName.value = user.Name || user.Account || '會員'
    } catch (e) {
      console.error('解析會員資料失敗', e)}
      }
    }

    // 當使用者登入或登出時更新狀態
    watchEffect(() => {
      isLoggedIn.value = !!localStorage.getItem('token')
      if (isLoggedIn.value) {
        loadUserAvatar()
      } else {
        userAvatar.value = null
      }
    })

    // 監聽會員資料更新事件
    const handleUserUpdate = () => {
      loadUserAvatar()
    }

    const goToLogin = () => {
      const isLoggedIn = localStorage.getItem('token')
      if (isLoggedIn) {
        router.push('/member')
      } else {
        router.push('/login')
      }
    }

    const logout = () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      userAvatar.value = null;
      alert('已登出');
    };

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

  // ================= 滾動控制 ticketTopbar 顏色 =================
  const handleScroll = () => {
    if (route.path.includes('/ticket')) {
      $(".ticketTopbar").addClass("display fixed");
    } else {
      $(".ticketTopbar").removeClass("display fixed");
    }
  };

    onMounted(() => {
      loadUserAvatar()
      window.addEventListener('user-updated', handleUserUpdate)
      window.addEventListener('click', handleClickOutside);
      window.addEventListener('resize', handleResize);

      $(window).on("scroll.ticketTopbar", handleScroll);
      handleScroll();

      document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(el => new bootstrap.Tooltip(el));

      // ==================== 主導覽列 hover ====================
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

        item.addEventListener("mouseleave", (e) => {
          clearTimeout(showTimer);
          hideTimer = setTimeout(() => {
            if (!submenu.contains(e.relatedTarget)) {
              $(submenu).stop(true, true).slideUp(200);
            }
          }, 200); // 🔹 延長延遲收起時間
        });

        submenu.addEventListener("mouseenter", () => clearTimeout(hideTimer));
        submenu.addEventListener("mouseleave", (e) => {
          if (item.contains(e.relatedTarget)) return;
          hideTimer = setTimeout(() => $(submenu).stop(true, true).slideUp(200), 300);
        });
      });

      // ==================== 會員下拉 hover ====================
      const memberItems = document.querySelectorAll(".member .member-item");
      memberItems.forEach((item) => {
        const submenu = item.querySelector(".member-dropdown");
        if (!submenu) return;

        let showTimer, hideTimer;

        item.addEventListener("mouseenter", () => {
          clearTimeout(hideTimer);
          showTimer = setTimeout(() => {
            $(submenu).stop(true, true).slideDown(200);
          }, 250);
        });

        item.addEventListener("mouseleave", (e) => {
          clearTimeout(showTimer);
          if (submenu.contains(e.relatedTarget)) return;
          hideTimer = setTimeout(() => $(submenu).stop(true, true).slideUp(200), 300);
        });

        submenu.addEventListener("mouseenter", () => clearTimeout(hideTimer));
        submenu.addEventListener("mouseleave", (e) => {
          if (item.contains(e.relatedTarget)) return;
          hideTimer = setTimeout(() => $(submenu).stop(true, true).slideUp(200), 400);
        });
      });

    });

    onBeforeUnmount(() => {
      window.removeEventListener('user-updated', handleUserUpdate)
      $(window).off("scroll.ticketTopbar");
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('click', handleClickOutside);
    });

    watch(() => route.path, () => {
      handleScroll();
      if (isMobile.value) {
        menuOpen.value = false;
      }
    });


      // 登入後頭貼就沒有"請先登入"的tooltip
  watch(isLoggedIn, () => {
    // 每次登入狀態改變，重新初始化 tooltip
    setTimeout(() => {
      document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(el => new bootstrap.Tooltip(el));
    }, 100);
  });

  let tooltipInstances = []

const disposeTooltips = () => {
  tooltipInstances.forEach(t => t.dispose())
  tooltipInstances = []
}

const initTooltips = async () => {
  await nextTick()  // 等 Vue DOM 更新完成
  disposeTooltips()

  document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(el => {
    const tooltip = new bootstrap.Tooltip(el)
    tooltipInstances.push(tooltip)
  })
}

// 初次掛載
onMounted(() => {
  initTooltips()
})

// 當 route、登入狀態或 cartPage 改變時
watch([() => route.path, isLoggedIn], () => {
  initTooltips()
})
</script>


<style scoped>
/* ================= ticketTopbar ================= */
  .ticketTopbar {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 55px;
    padding: 15px 30px;
    display: none;
    align-items: center;
    background: rgba(128, 0, 128, 0);
    color: white;
    z-index: 1000;
    transition: background-color 0.5s ease, color 0.5s ease, opacity 0.5s ease;
  }

  .ticketTopbar.fixed {
    position: fixed;
    background: #733DB1;
    color: white;
    opacity: 1;
  }

  .ticketTopbar.display {
    display: flex;
  }

  .ticketTopbar h4 {
    flex-shrink: 0;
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


/* ================= 會員頭貼樣式 ================= */
/* 頭貼樣式 */
.member-avatar {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  object-fit: cover;
  transition: all 0.3s ease;
}

.member-avatar:hover {
  transform: scale(1.1);
  border-color: #ffb84d;
  box-shadow: 0 0 10px rgba(255, 184, 77, 0.6);
}

.member-name {
  font-size: 18px;
  font-weight: 500;
  color: #fff;
   white-space: nowrap; /* 防止名稱換行 */
}

/* ================= 會員中心下拉選單 ================= */
.member {
  position: relative;
  flex-shrink: 0;
}

.member ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

.member-item {
  position: relative;
  cursor: pointer;
}

.member-link {
  display: flex;
  align-items: center; /* 垂直置中頭貼與文字 */
  gap: 8px; /* 控制頭貼與名稱之間的距離 */
}

.member-dropdown {
  position: absolute;
  top: 50px; /* 🔹與 nav 下拉相同高度 */
  left: 50%;
  transform: translateX(-50%);
  background: white;
  border-radius: 15px;
  padding: 10px 0;
  list-style: none;
  min-width: 170px;
  display: none;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  text-align: center;
  z-index: 999;
}

/* 下拉選單項目 */
.member-dropdown li a {
  display: inline-block;       /* 讓底線可控 */
  color: black;
  border-bottom: 1px solid rgba(184, 180, 180, 0.904);
  width: 80%;                  /* 控制底線長度 */
  padding: 8px 0;
  text-decoration: none;
  transition: color 0.3s ease;
}

.member-dropdown {
  background: #fff; /* 固定白底 */
}


.member-dropdown li a:hover {
  color: #733DB1; /* 字體變紫 */
}

.member-dropdown li:last-child a {
  border-bottom: none;
}

/* ================= 未登入時的提示樣式 ================= */
.member-item-guest {
  position: relative;
  cursor: pointer;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
}

.guest-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
}

.member-item-guest:hover .login-tooltip {
  opacity: 1;
  visibility: visible;
}

  .member {
    flex-shrink: 0;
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

  .title-link {
    text-decoration: none;
    color: #FFFFFF;
    cursor: pointer;
  }

  .title-link:hover,
  .title-link:focus,
  .title-link:active {
    text-decoration: none;
    color: #FFFFFF;
  }

  .nav>ul>li>.nav-link {
    position: relative;
    display: inline-block;
    padding: 8px 12px;
    color: inherit;
    text-decoration: none;
  }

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

  .nav>ul>li:hover>.nav-link::after {
    width: 78%;
  }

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
      display: none;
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
      color: #733DB1;
      border-color: #2e0d4d;
      transform: scale(1.1);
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

   /* 動畫 */
@keyframes fadeSlideIn {
  from {
    opacity: 0;
    transform: translate(-50%, -10px);
  }
  to {
    opacity: 1;
    transform: translate(-50%, 0);
  }
}
</style>
