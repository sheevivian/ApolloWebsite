<template>
  <header class="shopTopbar" id="shopping">
    <RouterLink v-if="isCartPage" to="/" class="title-link">
      <h3 class="m-0 train mx-5">APOLLO</h3>
    </RouterLink>
    <RouterLink v-else  to="/shop" class="title-link">
      <h3 class="m-0 train mx-5">APOLLO<i class="fi fi-ts-gift mx-1"></i>SHOP</h3>
    </RouterLink>

    <div v-if="!isCartPage" class="d-flex flex-row search-group mx-5" :class="d-none">
      <div class="dropdown">
        <button id="categoryBtn"
                class="search-category rounded-start dropdown-toggle"
                type="button"
                data-bs-toggle="dropdown"
                aria-expanded="false">
          全站
        </button>

        <ul class="search-menu dropdown-menu">
          <li><a class="dropdown-item" data-value="">全站</a></li>
          <li><a class="dropdown-item" data-value="PROCAR">卡片書籤</a></li>
          <li><a class="dropdown-item" data-value="PROCLO">服包飾品</a></li>
          <li><a class="dropdown-item" data-value="PROGAM">益智桌遊</a></li>
          <li><a class="dropdown-item" data-value="PROGLO">地球儀</a></li>
          <li><a class="dropdown-item" data-value="PROGRO">生活雜貨</a></li>
          <li><a class="dropdown-item" data-value="PROJOU">書籍刊物</a></li>
          <li><a class="dropdown-item" data-value="PROKIT">餐廚用品</a></li>
          <li><a class="dropdown-item" data-value="PROPAS">交通卡</a></li>
          <li><a class="dropdown-item" data-value="PROSTA">設計文具</a></li>
          <li><a class="dropdown-item" data-value="PROTEL">望遠鏡</a></li>
        </ul>
      </div>
        <input
          type="text"
          class="search-input"
          placeholder="請輸入關鍵字"
          v-model="searchKeyword"
          @keyup.enter="handleSearch"
        />
      <button class="search-btn rounded-end" @click="handleSearch">
        <i class="fi fi-rs-search"></i>
      </button>
    </div>

    <nav class="nav flex-grow-1 mx-5" id="navbarShop">

    </nav>


    <div class="d-flex flex-row justify-content-center align-items-center" style="list-style: none;">
        <li v-if="isCartPage" class="me-1" data-bs-toggle="tooltip" data-bs-placement="bottom"
          data-bs-title="訂票系統" data-bs-trigger="hover">
        <RouterLink to="/ticket/quickBook"  class="text-white text-decoration-none fs-3">
            <i class="fi fi-ts-ticket" style="display:flex; align-items: center; width: 42px; height: 42px;"></i>
        </RouterLink>
      </li>
      <li v-if="isCartPage" class="me-1" data-bs-toggle="tooltip" data-bs-placement="bottom"
          data-bs-title="線上商城" data-bs-trigger="hover">
        <RouterLink to="/shop"  class="text-white text-decoration-none fs-3">
            <i class="fi fi-ts-shopping-bag" style="display:flex; align-items: center; width: 42px; height: 42px;"></i>
        </RouterLink>
      </li>
      <li v-else class="me-1" data-bs-toggle="tooltip" data-bs-placement="bottom"
          data-bs-title="官方網站" data-bs-trigger="hover">
        <RouterLink to="/"  class="text-white text-decoration-none fs-3">
            <i class="fi fi-tr-globe" style="display:flex; align-items: center; width: 42px; height: 42px;"></i>
        </RouterLink>
      </li>
      <li v-if="isCartPage" class="me-1" style="display: none;">
      </li>
      <li v-else-if="isLoggedIn" class="me-2" data-bs-toggle="tooltip" data-bs-placement="bottom"
          data-bs-title="購物車" data-bs-trigger="hover">
        <a @click="onCartClick" class="text-white text-decoration-none fs-3" style="cursor: pointer;">
          <div class="position-relative">
            <i class="fi fi-ts-shopping-cart" style="display:flex; align-items: center; width: 42px; height: 42px;">
            </i>
            <div class="position-absolute rounded-circle d-flex justify-content-center align-items-center "
                  style="width: 25px; height: 25px; background-color: #FFA500; top: -3px; right: 0;">
              <div class="text-center" style="font-size: 14px; line-height: 1.1rem; padding: 1px;">
                {{ cartCount }}
              </div>
            </div>
          </div>
        </a>
      </li>
      <li v-else class="me-1" data-bs-toggle="tooltip" data-bs-placement="bottom"
          data-bs-title="請先登入會員" data-bs-trigger="hover">
        <a @click="showLoginAlert" class="text-white text-decoration-none fs-3" style="cursor: pointer;">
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
  import { defineProps, defineEmits, ref, watch, computed, watchEffect, onMounted, onBeforeUnmount, nextTick } from 'vue';
  import { useRoute, useRouter, RouterLink } from 'vue-router';
  import Swal from 'sweetalert2';

  const route = useRoute();
  const router = useRouter();

  // ======更新購物車======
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

  const isCartPage = computed(() =>
    route.path === '/shop/cart' ||
    route.path === '/shop/checkout' ||
    route.path === '/shop/paydone' ||
    route.path === '/shop/ordercheck'
  )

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
    if (isLoggedIn.value) {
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

  // const toggleMenu = () => {
  //   menuOpen.value = !menuOpen.value;
  // };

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

  // ============ 滾動控制 shopTopbar 顏色 ==============
  const handleScroll = () => {
    if (route.path.includes('/shop')) {
      $(".shopTopbar").addClass("display color-style fixed");
    } else {
      $(".shopTopbar").removeClass("display color-style fixed");
    }
    if (route.path.includes('/shop/cart') ||
        route.path.includes('/shop/checkout') ||
        route.path.includes('/shop/paydone') ||
        route.path.includes('/shop/ordercheck')
    ){
      $(".shopTopbar").removeClass("color-style");
    }
  };

  // 購物車沒登入跳出提醒
  const showLoginAlert = () => {
    Swal.fire({
      title: "錯誤",
      text: "請先登入會員",
      icon: "error",
    })
  };

  // 登入後頭貼就沒有"請先登入"的tooltip
  watch(isLoggedIn, () => {
    // 每次登入狀態改變，重新初始化 tooltip
    setTimeout(() => {
      document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(el => new bootstrap.Tooltip(el));
    }, 100);
  });

  // ================= 搜尋功能 =================

  // ----------------- 搜尋狀態 -----------------
  const searchKeyword = ref('');
  const selectedCategory = ref('');

  // ----------------- 搜尋事件 -----------------
  const handleSearch = () => {
    const keyword = searchKeyword.value.trim();
    const category = selectedCategory.value === '' ? '' : selectedCategory.value;

    // 防呆：沒有關鍵字就不跳轉
    if (!keyword) return;

    // 跳轉到搜尋頁，帶 query 參數
    router.push({
      path: '/shop/search',
      query: {
        keyword,
        category,
        page: 1,
        pageSize: 10
      }
    });
  };

  // --------------- 分類選單事件 ----------------
  const handleCategorySelect = (event) => {
    const text = event.target.textContent.trim();
    const value = event.target.dataset.value;

    selectedCategory.value = value;

    const categoryBtn = document.getElementById('categoryBtn');
    if (categoryBtn) categoryBtn.textContent = text;
  };

  // -------------- 初始化 dropdown --------------
  onMounted(() => {
    document.querySelectorAll('.search-menu .dropdown-item').forEach(item => {
      item.addEventListener('click', handleCategorySelect);
    });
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
watch([() => route.path, isLoggedIn, isCartPage], () => {
  initTooltips()
})


  // ================= 生命週期 =================
  onMounted(() => {
    loadUserAvatar()
    window.addEventListener('user-updated', handleUserUpdate)
    // 全域事件
    window.addEventListener('click', handleClickOutside);
    window.addEventListener('resize', handleResize);

    // 滾動事件
    $(window).on("scroll.shopTopbar", handleScroll);
    handleScroll();

    // 更新登入狀態，11/10加的
    // const token = localStorage.getItem('token')
    // isLoggedIn.value = !!token


    // 啟用 Bootstrap tooltip
    document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(el => new bootstrap.Tooltip(el));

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
    $(window).off("scroll.shopTopbar");
    window.removeEventListener('resize', handleResize);
    window.removeEventListener('click', handleClickOutside);
  });

  // 路由切換監控
  watch(() => route.path, (newPath) => {
    handleScroll();
    if (isMobile.value) {
      menuOpen.value = false; // 手機時換頁自動收合漢堡選單
    }


    // ✅ 如果不是 /shop/search 頁面，就清空搜尋欄與分類
    if (!newPath.includes('/shop/search')) {
      searchKeyword.value = '';
      selectedCategory.value = '';
      const categoryBtn = document.getElementById('categoryBtn');
      if (categoryBtn) categoryBtn.textContent = '全站';
    }
  });


  // 監聽關鍵字變化，即時搜尋
  watch(searchKeyword, () => {
    handleSearch();
  });

  // 監聽分類變化
  watch(selectedCategory, (newVal, oldVal) => {
    if (newVal !== oldVal) {
      // 只有當有輸入文字時才觸發搜尋
      if (searchKeyword.value.trim()) {
        handleSearch();
      }
    }
  });

</script>


<style scoped>
/* ================= shopTopbar ================= */
  .shopTopbar {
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

  .shopTopbar.color-style {
    background: #733DB1;
    color: white;
    opacity: 1;
  }

  .shopTopbar.fixed {
    position: fixed;
  }

  .shopTopbar.display {
    display: flex;

  }

   .shopTopbar.shopCart {
    display: none;

  }

  .shopTopbar h4 {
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

  /*右邊會員中心固定*/
   /* .member {
    flex-shrink: 0;

  } */

  /* 下拉選單 */
  /* .nav ul li ul {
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
  } */

  /* .nav ul li ul li a {
    display: inline-block;
    color: black;
    border-bottom: 1px solid rgba(184, 180, 180, 0.904);
    width: 80%;
  }

  .nav ul li ul li a:hover {
    color: #733DB1;
  }

  .nav ul li ul li:last-child a {
    border-bottom: none;
  } */



  /* 針對 RouterLink 移除底線與 hover/focus 變色 */
  /* .title-link {
    text-decoration: none;
    color: #FFFFFF;
    cursor: pointer;
  } */

  /* .title-link:hover,
  .title-link:focus,
  .title-link:active {
    text-decoration: none;
    color: #FFFFFF;

  /* 第一層 nav-link（無論 a 或 span） */
  /* .nav>ul>li>.nav-link {
    position: relative;
    display: inline-block;
    padding: 8px 12px;
    color: inherit;
    text-decoration: none;
  } */

  /* 底線效果 */
  /* .nav>ul>li>.nav-link::after {
    content: "";
    position: absolute;
    left: 10px;
    bottom: 4px;
    width: 0%;
    height: 3px;
    background: #ffa500;
    transition: width 0.3s ease;
    border-radius: 5px;
  } */

  /* hover 第一層 li 時，底線展開 */
  /* .nav>ul>li:hover>.nav-link::after {
    width: 78%;
  } */

  /* hover 顏色變化 */
  /* .nav>ul>li>.nav-link:hover,
  .nav>ul>li>.nav-link:focus {
    color: #FFFFFF;
    text-decoration: none;
  } */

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
  }

    /* ============ shopTopbarShop ============ */
    /* ============ SearchBar ============= */
    .search-group{
      height: 30px;
      width: 600px;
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
