<script setup>
  import { useRoute } from 'vue-router'
  const route = useRoute()
</script>

<template>
    <div class="menu_cate displayNone" id="ShopCateMenu">
        <div class="box-cate d-flex flex-column">
            <a class="text-start fs-6 title-cate p-2 ps-3">商品分類</a>
            <RouterLink
              to="/shop/PROCAR"
              class="btn btn-cate text-start fs-6 rounded-0"
              :class="{ active: route.params.category === 'PROCAR' }">
              卡片書籤
            </RouterLink>
            <RouterLink to="/shop/PROCLO"
              class="btn btn-cate text-start fs-6 rounded-0"
              :class="{ active: route.params.category === 'PROCLO' }">
              服包飾品
            </RouterLink>
            <RouterLink
              to="/shop/PROGAM"
              class="btn btn-cate text-start fs-6 rounded-0"
              :class="{ active: route.params.category === 'PROGAM' }">
              益智桌遊
            </RouterLink>
            <RouterLink
              to="/shop/PROGLO"
              class="btn btn-cate text-start fs-6 rounded-0"
              :class="{ active: route.params.category === 'PROGLO' }">
              地球儀
            </RouterLink>
            <RouterLink to="/shop/PROGRO"
              class="btn btn-cate text-start fs-6 rounded-0"
              :class="{ active: route.params.category === 'PROGRO' }">
              生活雜貨
            </RouterLink>
            <RouterLink
              to="/shop/PROJOU"
              class="btn btn-cate text-start fs-6 rounded-0"
              :class="{ active: route.params.category === 'PROJOU' }">
              書籍刊物
            </RouterLink>
            <RouterLink
              to="/shop/PROKIT"
              class="btn btn-cate text-start fs-6 rounded-0"
              :class="{ active: route.params.category === 'PROKIT' }">
              餐廚用品
            </RouterLink>
            <RouterLink to="/shop/PROPAS"
              class="btn btn-cate text-start fs-6 rounded-0"
              :class="{ active: route.params.category === 'PROPAS' }">
              交通卡
            </RouterLink>
            <RouterLink to="/shop/PROSTA"
              class="btn btn-cate text-start fs-6 rounded-0"
              :class="{ active: route.params.category === 'PROSTA' }">
              設計文具
            </RouterLink>
            <RouterLink to="/shop/PROTEL"
              class="btn btn-cate text-start fs-6 rounded-0"
              :class="{ active: route.params.category === 'PROTEL' }">
              望遠鏡
            </RouterLink>
        </div>
    </div>
</template>

<style scoped>
.menu_cate {
  position: fixed;
  top: 100px;
  left: 60px;
  z-index: 1000;
  width: 180px;
}

.box-cate {
  width: 180px;
  border: 2px solid #733db1;
  border-radius: 10px;
  box-shadow: 8px 8px 0px 0px rgb(174 151 199 / 0.6);
  overflow: hidden;
}

.title-cate {
  background-color: #733db1;
  color: white;
  text-decoration: none;
}

.btn-cate {
  color: #733db1;
  background-color: #ffffff;
  border: none;
}

.btn-cate:hover {
  color: #ffffff;
  background-color: #ae97c7;
}

.btn-cate.active {
  color: #ffffff;
  background-color: #ae97c7;
}
</style>

