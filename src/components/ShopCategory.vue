<template>
    <div class="menu_cate">
        <div class="box-cate d-flex flex-column">
            <a class="text-start fs-6 title-cate p-2 ps-3">商品分類</a>
            <a class="btn btn-cate text-start fs-6 rounded-0">卡片書籤</a>
            <a class="btn btn-cate text-start fs-6 rounded-0">服包飾品</a>
            <a class="btn btn-cate text-start fs-6 rounded-0">益智桌遊</a>
            <a class="btn btn-cate text-start fs-6 rounded-0">地球儀</a>
            <a class="btn btn-cate text-start fs-6 rounded-0">生活雜貨</a>
            <a class="btn btn-cate text-start fs-6 rounded-0">書籍刊物</a>
            <a class="btn btn-cate text-start fs-6 rounded-0">餐廚用品</a>
            <a class="btn btn-cate text-start fs-6 rounded-0">交通卡</a>
            <a class="btn btn-cate text-start fs-6 rounded-0">設計文具</a>
            <a class="btn btn-cate text-start fs-6 rounded-0">望遠鏡</a>
        </div>
    </div>
</template>

<style>
  .menu_cate {
    position: fixed;
    top: 100px;
    left: 80px;
    z-index: 1000;
    width: 180px;
  }
  .box-cate{
    width: 180px;
    border: 2px solid #733DB1;
    border-radius: 10px;
    box-shadow: 8px 8px 0px 0px rgb(174 151 199 / 0.6);
    overflow: hidden;
  }
  .title-cate{
    background-color: #733DB1;
    color: white;
    text-decoration: none;
  }
  .btn-cate{
    color: #733DB1;
    background-color: #FFFFFF;
    border: none;
  }
  .btn-cate:hover{
    color: #FFFFFF;
    background-color: #AE97C7;
    opacity: 0.8;
  }
</style>

