<template>
<header class="topbar">
    <!-- 左邊 LOGO -->
    <h3 class="m-0 train mx-5">APOLLO</h3>

    <!-- 中間導航 -->
    <nav class="nav flex-grow-1 ms-5">
      <ul>
        <li><a href="#">最新消息</a></li>
        <li>
          <a href="#">參觀指南</a>
          <ul>
            <li><a href="#">認識天文館</a></li>
            <li><a href="#">開放時間</a></li>
            <li><a href="#">門票資訊</a></li>
            <li><a href="#">來館交通</a></li>
            <li><a href="#">參觀須知</a></li>
          </ul>
        </li>
        <li><a href="#">展覽活動</a></li>

        <li>
          <a href="#">星空探索</a>
          <ul>
            <li><a href="#">宇宙新知</a></li>
            <li><a href="#">天象預報</a></li>
            <li><a href="#">線上觀星</a></li>
            <li><a href="#">觀星指南</a></li>
          </ul>
        </li>
        <li><a href="#">星際論壇</a></li>
        <li><a href="#">線上商城</a>
           <ul>
            <li><a href="#">紀念品商城</a></li>
            <li><a href="#">展場票券站</a></li>
            <router-link to="/Cart" class="nav-link">
            我的購物車
          </router-link>
            
            
          </ul>
        
        </li>
        <li>
          <a href="#">服務中心</a>
          <ul>
            <li><a href="#">常見問題</a></li>
            <li><a href="#">失物招領</a></li>
            <li><a href="#">聯絡我們</a></li>
          </ul>
        </li>
        <li><a href="#">關於我們</a></li>
      </ul>
    </nav>

    <!-- 右邊會員中心 -->
    <div class="member me-5">
      <a href="#" class="text-white text-decoration-none fs-3" data-bs-toggle="tooltip" data-bs-placement="bottom"
        data-bs-title="會員中心" data-bs-trigger="hover"><i class="fi fi-tr-circle-user"
          style="width: 30px;height: 30px; display:flex; align-items: center;"></i></a>
    </div>
  </header>
</template>

<script>
export default {
  name: 'TopBar',
  props: {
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
      background: rgba(48, 30, 82, 0.925);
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
      top: 100%;
      left: 0;
      background: white;
      padding: 10px 0;
      list-style: none;
      min-width: 120px;
      display: none;
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
    }

    .nav ul li ul li a {
      color: black;
    }

    .nav ul li:hover ul {
      display: block;
    }

    /* 只選第一層 ul 的 li a */
    .nav>ul>li>a {
      position: relative;
      display: inline-block;
    }

    .nav>ul>li>a::after {
      content: "";
      position: absolute;
      left: 10px;
      bottom: 4px;
      width: 0%;
      height: 3px;
      background: rgb(248, 213, 56);
      transition: width 0.3s ease;
      border-radius: 5px;
      /* 線條圓角 */
    }

    /* hover 第一層 li 時，底線展開 (包含子選單範圍) */
    .nav>ul>li:hover>a::after {
      width: 78%;
    }

</style>