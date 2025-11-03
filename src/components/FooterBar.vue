<template>
  <footer class="footer">
    <div class="footer-container">
      <!-- 第一欄 -->
      <div class="footer-col">
        <h4>關於我們</h4>
        <p>阿波羅天文館</p>
        <p>開館時間：9:30-17:30 / 每周一公休</p>
        <p>地址：桃園市中壢區新生路二段421號</p>
      </div>

      <!-- 第二欄 -->
      <div class="footer-col">
        <h4>快速連結</h4>
        <ul>
          <li><RouterLink to="/new" class="nav-link">最新消息</RouterLink></li>
          <li><RouterLink to="/show/exhibition">展覽資訊</RouterLink></li>
          <li><RouterLink to="/show/event">活動總覽</RouterLink></li>
          <li><RouterLink to="/shop" class="nav-link">線上商城</RouterLink></li>
          <li><RouterLink to="/service/faq">常見問題</RouterLink></li>
        </ul>
      </div>

      <!-- 第三欄 -->
      <div class="footer-col">
        <h4>聯絡我們</h4>
        <p>郵件：apollotw2025@gmail.com</p>
        <p>總機：(03)453-3013 #202</p>
        <div class="socials">
          <a href="#" class="facebook" target="_blank" data-bs-toggle="tooltip" data-bs-placement="bottom" data-bs-title="官方Facebook" data-bs-trigger="hover"><i class="fa-brands fa-facebook"></i></a>
          <a href="#" class="instagram" target="_blank" data-bs-toggle="tooltip" data-bs-placement="bottom" data-bs-title="官方Instagram" data-bs-trigger="hover"><i class="fa-brands fa-instagram"></i></a>
          <a href="https://lin.ee/hZ1RLB1" target="_blank" class="line" data-bs-toggle="tooltip" data-bs-placement="bottom" data-bs-title="官方Line" data-bs-trigger="hover"><i class="fa-brands fa-line"></i></a>
          <!-- <a href="https://lin.ee/hZ1RLB1" target="_blank" class="mail" data-bs-toggle="tooltip" data-bs-placement="bottom" data-bs-title="官方Email" data-bs-trigger="hover"><i class="fa-regular fa-envelope"></i></a> -->
        </div>
      </div>
    </div>

    <div class="mt-3 text-center" style="font-size: 14px;">
      Copyright &copy; Apollo Astronomical Museum 2025
    </div>
    <div class="text-center my-2" style="font-size: 14px;">
      本資料僅供學術研究與教育用途，非商業使用。
    </div>
  </footer>
</template>

<style scoped>
.footer {
  height: auto;
  background-color: #1d1d1d;
  color: white;
  padding: 30px 20px 5px 20px;
}

.footer-container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 30px;
  max-width: 1200px;
  margin: 0 auto;
  align-items: start; /* 頂端對齊 */
}

.footer-col {
  flex: 1;
  min-width: 100px; /* 小螢幕時自動換行 */
  margin: 10px;
}

.footer-col h4 {
  font-size: 20px;
  margin-bottom: 15px;
  color: #b290d8;
}

.footer-col p,
.footer-col li,
.footer-col a {
  font-size: 14px;
  color: white;
  text-decoration: none;
  margin-bottom: 8px;
}

.footer-col ul {
  list-style: none;
  padding: 0;
}

.footer-col li {
  margin-bottom: 8px;
}

.footer-col a:hover {
  color: #b39eca;
}

.socials a {
  margin-right: 10px;
  font-size: 30px;
  color: white;
}

.facebook:hover {
  color: #1877F2 !important;
}

.instagram:hover {
  color: #ee42d7 !important;
}

.line:hover {
  color: #00B900 !important;
}

.mail:hover {
  color: #e91818 !important;
}

</style>

<script setup>
/* global bootstrap */
import { onMounted } from 'vue';

  onMounted(()=>{
    // 啟用 Bootstrap tooltip
      document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(el => new bootstrap.Tooltip(el));
  })
</script>
