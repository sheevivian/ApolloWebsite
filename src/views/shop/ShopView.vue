<script setup>
  /* global bootstrap, $ */
  import { ref, onMounted, computed, watch, nextTick, onBeforeUnmount } from 'vue';
  import ShopCategory from '@/components/ShopCategory.vue';
  import { RouterLink } from 'vue-router';

  const baseAddress = 'https://localhost:7231';
  const latestProducts = ref([]);
  const topSellingProducts = ref([]);
  const telProducts = ref([]);
  const scorpioProducts = ref([]);
  const scorpioProductsRandom3 = ref([]); // 改成 ref

  // 取得 API
  const fetchLatestProducts = async () => {
    try {
      const response = await fetch(`${ baseAddress }/api/Products/Latest`);
      if (!response.ok) throw new Error('API 取得失敗');
      const data = await response.json();
      latestProducts.value = data; // 將資料存入 ref
    } catch (error) {
      console.error(error);
    }
  };

  const fetchTopSellingProducts = async () => {
    try {
      const response = await fetch(`${ baseAddress }/api/Products/TopSelling`);
      if (!response.ok) throw new Error('API 取得失敗');
      const data = await response.json();
      topSellingProducts.value = data; // 將資料存入 ref
    } catch (error) {
      console.error(error);
    }
  };

  const fetchTelProducts = async () => {
    try {
      const response = await fetch(`${ baseAddress }/api/Products/TelProducts`);
      if (!response.ok) throw new Error('API 取得失敗');
      const data = await response.json();
      telProducts.value = data; // 將資料存入 ref
    } catch (error) {
      console.error(error);
    }
  };

  const fetchScorpioProducts = async () => {
    try {
      const response = await fetch(`${ baseAddress }/api/Products/ProductsByKeywords?keyword=%E5%A4%A9%E8%A0%8D%E5%BA%A7&page=1&pageSize=10&sort=newest`);
      if (!response.ok) throw new Error('API 取得失敗');
      const data = await response.json();
      scorpioProducts.value = data; // 將資料存入 ref
      const items = data.items || data;
      // 隨機取3筆
      scorpioProductsRandom3.value = items
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
    } catch (error) {
      console.error(error);
    }
  };


  const pagedProducts = computed(() => {
    const perPage = 5
    const pages = []
    for (let i = 0; i < topSellingProducts.value.length; i += perPage)
    {
      pages.push(topSellingProducts.value.slice(i, i + perPage))
    }
    return pages
  })

  // 網頁載入時自動呼叫 API
  onMounted(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });

    fetchLatestProducts();
    fetchTopSellingProducts();
    fetchTelProducts();
    fetchScorpioProducts();

    $('#ShopCateMenu').addClass('displayNone')

    $(window).on('scroll.shopmenu', function () {
      if ($(window).scrollTop() > 350) {
        $('#ShopCateMenu').fadeIn()
      } else {
        $('#ShopCateMenu').fadeOut()
      }
    })
  });

  watch(pagedProducts, async () => {
    await nextTick(); // 確保 DOM 已更新
    const carouselEl = document.getElementById('multiCarousel');
    if (carouselEl) {
      // 重新初始化 Bootstrap Carousel
      const carousel = bootstrap.Carousel.getInstance(carouselEl) || new bootstrap.Carousel(carouselEl, {});
      carousel.to(0); // 跳到第一頁
    }
  });

  onBeforeUnmount(() => {
    // 清除事件避免影響其他頁
    $(window).off('scroll.shopmenu');
  });
</script>

<template>
  <ShopCategory/>
  <div class="bg-white" style="margin-top: -45px; padding-bottom: 30px; width: 100%; overflow: hidden;">
    <!-- 輪播Banner -->
    <div id="carouselExampleIndicators" class="carousel slide custom-carousel mx-auto">
      <div class="carousel-indicators">
        <button type="button" data-bs-target="#carouselExampleIndicators" data-bs-slide-to="0" class="active" aria-current="true" aria-label="Slide 1"></button>
        <button type="button" data-bs-target="#carouselExampleIndicators" data-bs-slide-to="1" aria-label="Slide 2"></button>
        <button type="button" data-bs-target="#carouselExampleIndicators" data-bs-slide-to="2" aria-label="Slide 3"></button>
      </div>
      <div class="carousel-inner">
        <RouterLink to="/shop/search?keyword=NASA&category=PROPAS&page=1&pageSize=10" class="carousel-item active">
          <img src="https://duk.tw/ohDaFM.jpg" class="d-block w-100" alt="NASA一卡通9折">
        </RouterLink>
        <RouterLink to="/shop/search?keyword=%E8%A9%A9%E6%84%8F%E6%98%9F%E5%BA%A7%E9%95%B7%E9%A0%85%E9%8D%8A&category=PROCLO&page=1&pageSize=10" class="carousel-item">
          <img src="https://duk.tw/8g01vc.jpg" class="d-block w-100" alt="詩意星座項鍊">
        </RouterLink>
        <RouterLink to="/shop/PROJOU/110017" class="carousel-item">
          <img src="https://duk.tw/FSmOMe.jpg" class="d-block w-100" alt="天文學家不看星星">
        </RouterLink>
      </div>
      <button class="carousel-control-prev" type="button" data-bs-target="#carouselExampleIndicators" data-bs-slide="prev">
        <span class="carousel-control-prev-icon" aria-hidden="true"></span>
        <span class="visually-hidden">Previous</span>
      </button>
      <button class="carousel-control-next" type="button" data-bs-target="#carouselExampleIndicators" data-bs-slide="next">
        <span class="carousel-control-next-icon" aria-hidden="true"></span>
        <span class="visually-hidden">Next</span>
      </button>
    </div>
    <!-- 商品列表 -->
    <div class="container">
      <!-- 新品上市 -->
      <div class="displayItem">
        <h3 class="fs-3 title-style">
          <span class="deco_block me-3"></span>新品上市
        </h3>
        <div class="d-flex flex-row gap-3 flex-wrap">
          <RouterLink v-for="product in latestProducts" :key="product.productNo" :to="`/shop/${product.productCategoryNo}/${product.productNo}`" class="d-flex flex-column text-decoration-none" style="width: 200px;">
            <div class="product-card d-flex flex-column position-relative">
              <img :src="product.imageUrl" alt="" style="width: 200px; height: 200px; object-fit: cover; border-radius: 15px;">
              <template v-if="product.salePrice">
                <div class="rounded-start" style="position:absolute; top: 18px; right: 0px; padding-left: 8px; padding-right: 5px; background-color: #FF5449; box-shadow: -3px 3px 3px rgba(148, 143, 148, 0.5); font-weight: bold; ">
                  <span style="font-size: 20px; color: #FFFFFF;">
                    {{
                      (() => {
                        const discount = Math.round(product.salePrice / product.originalPrice * 100);
                        if (discount === 100) return ""; // 原價，不顯示折數
                        return discount % 10 === 0 ? discount / 10 : discount;
                      })()
                    }}
                  </span>
                  <span style="color: #FFDAD6;">折</span>
                </div>
              </template>
              <div class="mt-2 text-limit-2 " style="width: 200px; font-size: 18px; font-weight: bold; color: #000000;">
                {{ product.productName }}
              </div>
              <div class="price">
                <template v-if="product.salePrice">
                  <!-- 有折扣價 -->
                  <i class="fa-solid fa-fire" style="color: #FF5449; font-size: 20px;"></i>
                  <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
                  <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">
                    {{ product.salePrice }}
                  </span>
                  <span class="ms-2" style="font-size: 16px; color: #948F94; text-decoration: line-through;">
                    ${{ product.originalPrice }}
                  </span>
                </template>
                <template v-else>
                  <!-- 沒折扣價 -->
                  <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
                  <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">
                    {{ product.originalPrice }}
                  </span>
                </template>
              </div>
            </div>
          </RouterLink>
        </div>
      </div>

      <!-- 熱銷排行榜 -->
      <div class="displayItem">
        <h3 class="fs-3 title-style">
          <span class="deco_block me-3"></span>熱銷排行榜
        </h3>
        <div id="multiCarousel" class="carousel slide hotsale" data-bs-ride="carousel">
          <div class="carousel-inner carousel-box" style="z-index: 1;">
            <!-- 分頁 CarouselItem -->
            <div v-for="(page, pageIndex) in pagedProducts" :key="pageIndex" :class="['carousel-item', { active: pageIndex === 0 }]">
              <div class="d-flex justify-content-center gap-3 flex-wrap">
                <RouterLink v-for="(product, index) in page" :key="product.productNo" :to="`/shop/${product.productCategoryNo}/${product.productNo}`" class="d-flex flex-column text-decoration-none" style="display: block;">
                  <div class="d-flex flex-column position-relative bg-white p-3 product-card" style="width: 232px; border-radius: 15px;">
                    <!-- 勳章序號 -->
                    <div class="medal position-absolute top-0 start-0 rounded-circle m-2 text-center">
                      <span class="medal-number">{{ pageIndex * 5 + index + 1 }}</span>
                    </div>
                    <!-- 商品圖片 -->
                    <img :src="product.imageUrl" alt="" style="width:200px; height:200px; object-fit:cover; border-top-left-radius: 50px; border-top-right-radius: 50px;"/>
                    <template v-if="product.salePrice">
                      <div class="rounded-start" style="position:absolute; top: 18px; right: 0px; padding-left: 8px; padding-right: 5px; background-color: #FF5449; box-shadow: -3px 3px 3px rgba(148, 143, 148, 0.5); font-weight: bold; ">
                        <span style="font-size: 20px; color: #FFFFFF;">
                          {{
                            (() => {
                              const discount = Math.round(product.salePrice / product.originalPrice * 100);
                              if (discount === 100) return ""; // 原價，不顯示折數
                              return discount % 10 === 0 ? discount / 10 : discount;
                            })()
                          }}
                        </span>
                        <span style="color: #FFDAD6;">折</span>
                      </div>
                    </template>
                    <!-- 商品名稱與價格 -->
                    <div class="d-flex flex-column pt-2">
                      <span class="text-limit-2" style="font-size: 18px; font-weight: bold; color: #000000;">
                        {{ product.productName }}
                      </span>
                      <div class="price">
                        <template v-if="product.salePrice">
                          <!-- 有折扣價 -->
                          <i class="fa-solid fa-fire" style="color: #FF5449; font-size: 20px;"></i>
                          <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
                          <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">
                            {{ product.salePrice }}
                          </span>
                          <span class="ms-2" style="font-size: 16px; color: #948F94; text-decoration: line-through;">
                            ${{ product.originalPrice }}
                          </span>
                        </template>
                        <template v-else>
                          <!-- 沒折扣價 -->
                          <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
                          <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">
                            {{ product.originalPrice }}
                          </span>
                        </template>
                      </div>
                    </div>
                  </div>
                </RouterLink>
              </div>
            </div>
          </div>
          <!-- 左右切換按鈕 -->
          <button class="carousel-control-prev justify-content-start ms-2" type="button" data-bs-target="#multiCarousel" data-bs-slide="prev" style="width: 30px;">
            <span class="carousel-control-prev-icon"></span>
          </button>
          <button class="carousel-control-next justify-content-end me-2" type="button" data-bs-target="#multiCarousel" data-bs-slide="next" style="width: 30px;">
            <span class="carousel-control-next-icon"></span>
          </button>
        </div>
      </div>

      <!-- 主題+限定 -->
      <div class="row displayItem">
        <!-- 主題活動 -->
        <div class="col">
          <div class="d-flex flex-row">
            <h3 class="fs-3 title-style">
              <span class="deco_block me-3"></span>主題推薦
            </h3>
            <ul class="theme-tab nav nav-pills nav-fill ms-auto pe-5">
              <li class="nav-item">
                <a class="nav-link active" data-bs-toggle="tab" href="#themeA">望遠鏡85折</a>
              </li>
              <li class="nav-item">
                <a class="nav-link" data-bs-toggle="tab" href="#themeB">天蠍生日慶</a>
              </li>
              <!-- <li class="nav-item">
                <a class="nav-link" data-bs-toggle="tab" href="#themeC">交換禮物選</a>
              </li> -->
            </ul>
          </div>
          <div class="tab-content pe-4">
            <div class="tab-pane fade show active" id="themeA">
              <RouterLink to="/shop/PROTEL" class="d-flex justify-content-center">
                <img src="https://duk.tw/K1gHPi.jpg" alt="" style="width: 580px; height: 270px; object-fit: cover; border-radius: 15px;">
              </RouterLink>
              <div class="d-flex justify-content-center align-items-center mt-3 gap-3">
                <RouterLink v-for="product in telProducts" :key="product.productNo" :to="`/shop/${product.productCategoryNo}/${product.productNo}`" class="d-flex flex-column text-decoration-none" style="width: 180px;">
                  <div class="product-card d-flex flex-column position-relative">
                    <img :src="product.imageUrl" alt="" style="width: 180px; height: 180px; object-fit: cover; border-radius: 15px;">
                    <template v-if="product.salePrice">
                      <div class="rounded-start" style="position:absolute; top: 18px; right: 0px; padding-left: 8px; padding-right: 5px; background-color: #FF5449; box-shadow: -3px 3px 3px rgba(148, 143, 148, 0.5); font-weight: bold; ">
                        <span style="font-size: 20px; color: #FFFFFF;">
                          {{
                            (() => {
                              const discount = Math.round(product.salePrice / product.originalPrice * 100);
                              if (discount === 100) return ""; // 原價，不顯示折數
                              return discount % 10 === 0 ? discount / 10 : discount;
                            })()
                          }}
                        </span>
                        <span style="color: #FFDAD6;">折</span>
                      </div>
                    </template>
                    <div class="mt-2 text-limit-2 " style="width: 180px; font-size: 18px; font-weight: bold; color: #000000;">
                      {{ product.productName }}
                    </div>
                    <div class="price">
                      <template v-if="product.salePrice">
                        <!-- 有折扣價 -->
                        <i class="fa-solid fa-fire" style="color: #FF5449; font-size: 20px;"></i>
                        <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
                        <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">
                          {{ product.salePrice }}
                        </span>
                        <span class="ms-2" style="font-size: 16px; color: #948F94; text-decoration: line-through;">
                          ${{ product.originalPrice }}
                        </span>
                      </template>
                      <template v-else>
                        <!-- 沒折扣價 -->
                        <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
                        <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">
                          {{ product.originalPrice }}
                        </span>
                      </template>
                    </div>
                  </div>
                </RouterLink>
                <!-- <div class="d-flex flex-column justify-content-center align-items-center">
                  <img src="https://images.unsplash.com/photo-1503602642458-232111445657" alt="" style="width: 180px; height: 180px; object-fit: cover; border-radius: 15px;">
                  <span class="mt-2 text-limit-2" style="font-size: 18px; font-weight: bold; width: 180px;">我是範例我是範例我是範例我是範例我是範例我是範例</span>
                  <div class="price ms-auto">
                    <span class="me-2" style="font-size: 16px; text-decoration: line-through;">$300</span>
                    <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
                    <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">270</span>
                  </div>
                </div>
                <div class="d-flex flex-column justify-content-center align-items-center">
                  <img src="https://images.unsplash.com/photo-1503602642458-232111445657" alt="" style="width: 180px; height: 180px; object-fit: cover; border-radius: 15px;">
                  <span class="mt-2 text-limit-2" style="font-size: 18px; font-weight: bold; width: 180px;">我是範例我是範例我是範例我是範例我是範例我是範例</span>
                  <div class="price ms-auto">
                    <span class="me-2" style="font-size: 16px; text-decoration: line-through;">$300</span>
                    <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
                    <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">270</span>
                  </div>
                </div> -->
              </div>
            </div>
            <div class="tab-pane fade" id="themeB">
              <RouterLink to="/shop/search?keyword=%E5%A4%A9%E8%A0%8D%E5%BA%A7&category=&page=1&pageSize=10" class="d-flex justify-content-center">
                <img src="https://duk.tw/Hb4jQp.jpg" alt="" style="width: 580px; height: 270px; object-fit: cover; border-radius: 15px;">
              </RouterLink>
              <div class="d-flex justify-content-center align-items-center mt-3 gap-3">
                <RouterLink v-for="product in scorpioProductsRandom3" :key="product.productNo" :to="`/shop/${product.productCategoryNo}/${product.productNo}`" class="d-flex flex-column text-decoration-none" style="width: 180px;">
                  <div class="product-card d-flex flex-column position-relative">
                    <img :src="product.imageUrl" alt="" style="width: 180px; height: 180px; object-fit: cover; border-radius: 15px;">
                    <template v-if="product.salePrice">
                      <div class="rounded-start" style="position:absolute; top: 18px; right: 0px; padding-left: 8px; padding-right: 5px; background-color: #FF5449; box-shadow: -3px 3px 3px rgba(148, 143, 148, 0.5); font-weight: bold; ">
                        <span style="font-size: 20px; color: #FFFFFF;">
                          {{
                            (() => {
                              const discount = Math.round(product.salePrice / product.originalPrice * 100);
                              if (discount === 100) return ""; // 原價，不顯示折數
                              return discount % 10 === 0 ? discount / 10 : discount;
                            })()
                          }}
                        </span>
                        <span style="color: #FFDAD6;">折</span>
                      </div>
                    </template>
                    <div class="mt-2 text-limit-2 " style="width: 180px; font-size: 18px; font-weight: bold; color: #000000;">
                      {{ product.productName }}
                    </div>
                    <div class="price">
                      <template v-if="product.salePrice">
                        <!-- 有折扣價 -->
                        <i class="fa-solid fa-fire" style="color: #FF5449; font-size: 20px;"></i>
                        <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
                        <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">
                          {{ product.salePrice }}
                        </span>
                        <span class="ms-2" style="font-size: 16px; color: #948F94; text-decoration: line-through;">
                          ${{ product.originalPrice }}
                        </span>
                      </template>
                      <template v-else>
                        <!-- 沒折扣價 -->
                        <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
                        <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">
                          {{ product.originalPrice }}
                        </span>
                      </template>
                    </div>
                  </div>
                </RouterLink>
              </div>
              <!-- <div class="d-flex justify-content-center">
                <img src="https://picsum.photos/200" alt="" style="width: 580px; height: 270px; object-fit: cover; border-radius: 15px;">
              </div>
              <div class="d-flex justify-content-center align-items-center mt-3 gap-3">
                <div class="d-flex flex-column justify-content-center align-items-center">
                  <img src="https://images.unsplash.com/photo-1503602642458-232111445657" alt="" style="width: 180px; height: 180px; object-fit: cover; border-radius: 15px;">
                  <span class="mt-2 text-limit-2" style="font-size: 18px; font-weight: bold; width: 180px;">我是範例</span>
                  <div class="price ms-auto">
                    <span class="me-2" style="font-size: 16px; text-decoration: line-through;">$300</span>
                    <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
                    <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">270</span>
                  </div>
                </div>
                <div class="d-flex flex-column justify-content-center align-items-center">
                  <img src="https://images.unsplash.com/photo-1503602642458-232111445657" alt="" style="width: 180px; height: 180px; object-fit: cover; border-radius: 15px;">
                  <span class="mt-2 text-limit-2" style="font-size: 18px; font-weight: bold; width: 180px;">我是範例我是範例我是範例我是範例我是範例我是範例</span>
                  <div class="price ms-auto">
                    <span class="me-2" style="font-size: 16px; text-decoration: line-through;">$300</span>
                    <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
                    <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">270</span>
                  </div>
                </div>
                <div class="d-flex flex-column justify-content-center align-items-center">
                  <img src="https://images.unsplash.com/photo-1503602642458-232111445657" alt="" style="width: 180px; height: 180px; object-fit: cover; border-radius: 15px;">
                  <span class="mt-2 text-limit-2" style="font-size: 18px; font-weight: bold; width: 180px;">我是範例我是範例我是範例我是範例我是範例我是範例</span>
                  <div class="price ms-auto">
                    <span class="me-2" style="font-size: 16px; text-decoration: line-through;">$300</span>
                    <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
                    <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">270</span>
                  </div>
                </div>
              </div> -->
            </div>
            <!-- <div class="tab-pane fade" id="themeC">
                            <div class="d-flex justify-content-center">
                <img src="https://picsum.photos/200" alt="" style="width: 580px; height: 270px; object-fit: cover; border-radius: 15px;">
              </div>
              <div class="d-flex justify-content-center align-items-center mt-3 gap-3">
                <div class="d-flex flex-column justify-content-center align-items-center">
                  <img src="https://images.unsplash.com/photo-1503602642458-232111445657" alt="" style="width: 180px; height: 180px; object-fit: cover; border-radius: 15px;">
                  <span class="mt-2 text-limit-2" style="font-size: 18px; font-weight: bold; width: 180px;">我是範例</span>
                  <div class="price ms-auto">
                    <span class="me-2" style="font-size: 16px; text-decoration: line-through;">$300</span>
                    <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
                    <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">270</span>
                  </div>
                </div>
                <div class="d-flex flex-column justify-content-center align-items-center">
                  <img src="https://images.unsplash.com/photo-1503602642458-232111445657" alt="" style="width: 180px; height: 180px; object-fit: cover; border-radius: 15px;">
                  <span class="mt-2 text-limit-2" style="font-size: 18px; font-weight: bold; width: 180px;">我是範例我是範例我是範例我是範例我是範例我是範例</span>
                  <div class="price ms-auto">
                    <span class="me-2" style="font-size: 16px; text-decoration: line-through;">$300</span>
                    <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
                    <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">270</span>
                  </div>
                </div>
                <div class="d-flex flex-column justify-content-center align-items-center">
                  <img src="https://images.unsplash.com/photo-1503602642458-232111445657" alt="" style="width: 180px; height: 180px; object-fit: cover; border-radius: 15px;">
                  <span class="mt-2 text-limit-2" style="font-size: 18px; font-weight: bold; width: 180px;">我是範例我是範例我是範例我是範例我是範例我是範例</span>
                  <div class="price ms-auto">
                    <span class="me-2" style="font-size: 16px; text-decoration: line-through;">$300</span>
                    <span style="font-size: 16px; color: #FF5449; font-weight: bolder;">$</span>
                    <span style="font-size: 24px; color: #FF5449; font-weight: bolder;">270</span>
                  </div>
                </div>
              </div>
            </div> -->
          </div>
        </div>
        <!-- 阿波羅限定 -->
        <div class="col">
          <h3 class="fs-3 title-style">
            <span class="deco_block me-3"></span>阿波羅限定
          </h3>
          <RouterLink to="/shop/PROCLO/110012" class="d-flex flex-row gap-3 py-2 ps-2 pe-3 text-decoration-none" style="border: 2px solid #733DB1; border-radius: 20px; box-shadow: 8px 8px 0px 0px rgb(174 151 199 / 0.6);">
            <img src="https://i.ibb.co/sdcwV3pK/110012-1.jpg" alt="" style="width: 150px; height: 150px; object-fit: cover; border-radius: 15px;">
            <div>
              <span class="text-limit-1" style="font-size: 20px; font-weight: bold; color: #000000;">NASA工讀生T恤</span>
              <p class="text-limit-3 pt-1 mb-0" style="color: #948F94">
                🧪理工系穿搭神器：上課報告、實驗室日常都百搭；🚀科學展覽／活動制服：展場參展穿這件超有感；🎁送禮推薦：送給太空迷、理工生、老師都超實用；🏠居家耍廢舒適感：質感布料，單穿也很讚！
              </p>
              <div class="d-flex justify-content-end align-items-center mt-2 gap-1">
                <span class="fs-4 fw-bold" style="color: #FF5449">獨家價格</span>
                <div class="p-1 d-flex justify-content-center align-items-end rounded-pill" style="background-color: #FF5449; width: 80px;">
                  <!-- <span class="me-2" style="font-size: 16px; color: #FFDAD6; text-decoration: line-through;">$300</span> -->
                  <div class="d-flex align-items-end">
                    <span style="font-size: 16px; color: #FFFFFF; font-weight: bolder;">$</span>
                    <span style="font-size: 24px; color: #FFFFFF; font-weight: bolder; line-height: 1;">800</span>
                  </div>
                </div>
              </div>
            </div>
          </RouterLink>
          <RouterLink to="/shop/PROKIT/110062" class="d-flex flex-row gap-3 mt-4 py-2 ps-3 pe-2 text-decoration-none" style="border: 2px solid #733DB1; border-radius: 20px; box-shadow: 8px 8px 0px 0px rgb(174 151 199 / 0.6);">
            <div>
              <span class="text-limit-1" style="font-size: 20px; font-weight: bold; color: #000000;">NASA液態宇宙旋轉杯</span>
              <p class="text-limit-3 pt-1 mb-0" style="color: #948F94">
                喝水的同時，也能仰望星空？看過《星際效應》或《銀翼殺手2049》嗎？靈感來自宇宙探測器鏡頭下的星雲運動，內層液體採用與「迷幻星球」相同的視覺科技。這是一種懸浮微粒流體，遇到轉動會顯現出「流動的方向與速度」，能真實模擬氣流、洋流或星雲運動。NASA 與教育單位甚至用它做為風洞與流體模擬教具！Rheoscopic Fluid 液體中懸浮的微粒（如金屬片或二氧化鈦）在水中會隨流動呈現方向性，這種技術不只美觀，也實用。NASA、MIT、各大研究機構都使用它來觀察流體動力學的可視化過程。
              </p>
              <div class="d-flex justify-content-start align-items-center mt-2 gap-1">
                <span class="fs-4 fw-bold" style="color: #FF5449">獨家價格</span>
                <div class="p-1 d-flex justify-content-center align-items-end rounded-pill" style="background-color: #FF5449; width: 80px;">
                  <!-- <span class="me-2" style="font-size: 16px; color: #FFDAD6; text-decoration: line-through;">$300</span> -->
                  <div class="d-flex align-items-end">
                    <span style="font-size: 16px; color: #FFFFFF; font-weight: bolder;">$</span>
                    <span style="font-size: 24px; color: #FFFFFF; font-weight: bolder; line-height: 1;">950</span>
                  </div>
                </div>
              </div>
            </div>
            <img src="https://i.ibb.co/Fqwq9jt8/110062.jpg" alt="" style="width: 150px; height: 150px; object-fit: cover; border-radius: 15px;">
          </RouterLink>
          <RouterLink to="/shop/PROKIT/106005" class="d-flex flex-row gap-2 mt-4 py-2 ps-2 pe-3 text-decoration-none" style="border: 2px solid #733DB1; border-radius: 20px; box-shadow: 8px 8px 0px 0px rgb(174 151 199 / 0.6);">
            <img src="https://i.ibb.co/f6wRtYR/106005.jpg" alt="" style="width: 150px; height: 150px; object-fit: cover; border-radius: 15px;">
            <div>
              <span class="text-limit-1" style="font-size: 20px; font-weight: bold; color: #000000;">NASA星雲感溫變色杯</span>
              <p class="text-limit-3 pt-1 mb-0" style="color: #948F94">
                別以為它只是外表浮誇的宇宙迷，這個杯子真的會感應溫度！當冷的時候，它像宇宙背景一樣深邃神秘表面只露出NASA LOGO+我們生活的地球及若隱若現的星星點點！但只要你倒入熱水、熱咖啡、熱牛奶、或任何熱到能讓你打起精神的液體——Boom！🌠改變分子排列方式，讓隱藏的星雲圖案浮現。每次倒入熱飲，都是一次穿越星雲的體驗。
              </p>
              <div class="d-flex justify-content-end align-items-center mt-2 gap-1">
                <span class="fs-4 fw-bold" style="color: #FF5449">獨家價格</span>
                <div class="p-1 d-flex justify-content-center align-items-end rounded-pill" style="background-color: #FF5449; width: 80px;">
                  <!-- <span class="me-2" style="font-size: 16px; color: #FFDAD6; text-decoration: line-through;">$490</span> -->
                  <div class="d-flex align-items-end">
                    <span style="font-size: 16px; color: #FFFFFF; font-weight: bolder;">$</span>
                    <span style="font-size: 24px; color: #FFFFFF; font-weight: bolder; line-height: 1;">490</span>
                  </div>
                </div>
              </div>
            </div>
          </RouterLink>
        </div>
      </div>

      <!-- 精選文章 -->
      <!-- <div class="row displayItem">
        <h3 class="fs-3 title-style">
          <span class="deco_block me-3"></span>天文知識庫
        </h3>
      </div> -->
    </div>
  </div>
</template>



<style scoped>
  .displayNone{
    display: none;
  }

  .custom-carousel {
    height: 650px;
    width: 100vw;
  }

  .custom-carousel .carousel-inner {
    margin-top: 100px;
    height: 650px;
    width: 100vw;
  }

  .product-card img{
    filter: brightness(0.88) contrast(1.2);
  }

  .displayItem {
    margin-top: 50px;
    margin-bottom: 30px;
  }

  .deco_block {
    border-left: 6px solid #733DB1;
    border-right: 6px solid #733DB1;
  }

  .title-style {
    font-weight: 900;
    margin-bottom: 20px;
  }

  .text-limit-1{
    display: -webkit-box;
    -webkit-line-clamp: 1;   /* 顯示 1 行 */
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .text-limit-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2;   /* 顯示 2 行 */
    -webkit-box-orient: vertical;
    overflow: hidden;
    min-height: calc(1.5em * 2); /* 固定高度為 2 行（依字體行高調整） */
    line-height: 1.5em;
  }

  .text-limit-3 {
    display: -webkit-box;
    -webkit-line-clamp: 3;   /* 顯示 3 行 */
    -webkit-box-orient: vertical;
    overflow: hidden;
    min-height: calc(1.5em * 3); /* 固定高度為 3 行（依字體行高調整） */
    line-height: 1.5em;
  }

  .carousel-box {
    background-color: rgba(174, 151, 199, 0.5);
    padding: 20px 0px 20px 0px;
    border-radius: 20px;

  }

  .hotsale .carousel-control-prev-icon,
  .hotsale .carousel-control-next-icon {
    background-image: none; /* 先移除原本 Bootstrap 的圖示 */
    width: 18px;
    height: 18px;
  }

  /* 自訂左箭頭 */
  .hotsale .carousel-control-prev-icon {
    background-image: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' fill='%23AE97C7' viewBox='0 0 16 16'><path d='M11 1L3 8l8 7'/></svg>");
    background-size: contain;
    background-repeat: no-repeat;
    transform: scale(1.5);
  }

  /* 自訂右箭頭 */
  .hotsale .carousel-control-next-icon {
    background-image: url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' fill='%23AE97C7' viewBox='0 0 16 16'><path d='M5 1l8 7-8 7'/></svg>");
    background-size: contain;
    background-repeat: no-repeat;
    transform: scale(1.5);
  }

  .medal {
    height: 40px;
    width: 40px;
    background-color: rgb(248, 213, 56);
    box-shadow: 1px 1px 2px #000000;
    z-index: 10;
  }

  .medal-number{
    font-weight: bold;
    font-size: 24px;
    color: #FFFFFF;
    text-shadow: 1px 1px 2px #000000;
  }

  .theme-tab .nav-link {
    color: #733DB1;
    font-size: 18px;
    padding: 3px 15px;
    border-radius: 20px;
  }

  .theme-tab .nav-link.active {
    color: #FFFFFF;
    background-color: #733DB1;
  }
</style>
