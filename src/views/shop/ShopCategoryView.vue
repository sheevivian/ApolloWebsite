<script setup>
  import { ref, onMounted, watch, computed } from 'vue';
  import { useRoute } from "vue-router";
  import ShopCategory from '@/components/ShopCategory.vue';
  import ShopBreadCrumb from '@/components/ShopBreadCrumb.vue';


  const route = useRoute();
  const category = computed(() => route.params.category);;

  const baseAddress = 'https://localhost:7231';
  const categoryProducts = ref([]);

  // 取得 API
  const fetchCategoryProducts = async (categoryNo) => {
    try {
      const response = await fetch(`${ baseAddress }/api/Products/ProductCategory/${ categoryNo }`);
      if (!response.ok) throw new Error('API 取得失敗');
      const data = await response.json();
      categoryProducts.value = data; // 將資料存入 ref
    } catch (error) {
      console.error(error);
    }
  };


  // 網頁載入時自動呼叫 API
  onMounted(() => {
    fetchCategoryProducts(category.value);
  });

  // 監聽 category 變化
watch(
  () => category.value,
  (newCategory) => {
    fetchCategoryProducts(newCategory);
  }
);

</script>

<template>
  <ShopCategory/>
  <div class="bg-white" style="margin-top: 45px; padding-top: 55px; padding-bottom: 30px;">
    <div class="container">
      <div class="d-flex flex-row">
        <ShopBreadCrumb/>
        <button class="ms-auto btndanger">測試</button>
      </div>
      <!-- 排序 -->
      <div></div>
      <!-- 商品列表 -->
      <div class="row row-cols-3 row-cols-md-5 g-4">
        <RouterLink
          v-for="product in categoryProducts"
          class="col text-decoration-none product-card position-relative"
          :key="product.productNo"
          :to="`/shop/${product.productCategoryNo}/${product.productNo}`">
          <div class="card h-100">
            <template v-if="product.salePrice">
              <div class="rounded-start" style="z-index: 10; position:absolute; top: 18px; right: 0px; padding-left: 5px; padding-right: 3px; background-color: #FF5449; box-shadow: -3px 3px 3px rgba(148, 143, 148, 0.5); font-weight: bold; ">
                <span style="font-size: 20px; color: #FFFFFF;">{{ Math.round(product.salePrice / product.originalPrice * 100) }}</span>
                <span style="color: #FFDAD6;">折</span>
              </div>
            </template>
            <img :src="product.imageUrl" class="card-img-top" :alt="product.productName">
            <div class="card-body" style="padding: 10px;">
              <h5 class="card-title fw-bold text-limit-2" style="font-size: 18px;">
                {{ product.productName }}
              </h5>
              <div class="card-text">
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
          </div>
        </RouterLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
  .text-limit-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2;   /* 顯示 2 行 */
    -webkit-box-orient: vertical;
    overflow: hidden;
    min-height: calc(1.5em * 2); /* 固定高度為 2 行（依字體行高調整） */
    line-height: 1.5em;
  }

  .product-card img{
    filter: brightness(0.88) contrast(1.2);
  }
</style>
