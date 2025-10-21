<template>
  <div class="image-wrapper">
  <img src="../../public/img/About.png" alt="">
  <div class="overlayAbout">
    <p>關於我們</p>
  </div>
</div>

  <div class="container">
    <p>關於我們</p>
  </div>
</template>

<script>
</script>

<style>
.image-wrapper {
  position: relative;      /* 容器設為相對定位，方便 overlay 絕對定位 */
  width: 100%;
  height: 550px;           /* 控制圖片高度 */
  overflow: hidden;        /* 超出部分裁切 */
}

.image-wrapper img {
  width: 100%;
  height: auto;            /* 保持比例 */
  display: block;
  position: absolute;      /* 可選，讓圖片填滿容器 */
  bottom: 0;               /* 底部對齊 */
}

.overlayAbout {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(107, 105, 105, 0.226);  /* 半透明黑色遮罩 */
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;           /* 文字顏色 */
  font-size: 60px;
  font-weight: 500;
  text-align: center;
  letter-spacing: 20px;
}
</style>
