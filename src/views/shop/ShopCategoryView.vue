<script setup>
  /* global bootstrap */
  import { ref, onMounted, computed, watch, defineEmits } from 'vue';
  import { useRoute } from "vue-router";
  import ShopCategory from '@/components/ShopCategory.vue';
  import ShopBreadCrumb from '@/components/ShopBreadCrumb.vue';
  import ShopPaginationPart from "@/components/ShopPaginationPart.vue";
  import Swal from 'sweetalert2';

  const baseAddress = 'https://localhost:7231';
  const route = useRoute();
  const category = computed(() => route.params.category);
  const currentPage = ref(1);
  const pageSize = ref(10);
  const categoryProducts = ref({ page: 1, pageSize: 10, total: 0, totalPages: 0, items: [] });
  const quantity = ref(1); // 數量

  // ================= 登入狀態 =================
  const currentUser = ref(null);
  const isLoggedIn = ref(false);

  // ================= 購物車數量 ================
  const emit = defineEmits(['refresh-cart']);

  // 控制 checkbox 狀態
  const showSortOption = ref(false)
  const sortOption = ref('newest');

  // 排序選項
  const sortOptions = [
    { value: 'newest', label: '新品上市' },
    { value: 'priceDesc', label: '價格高到低' },
    { value: 'priceAsc', label: '價格低到高' },
    { value: 'onSale', label: '活動商品優先' },
  ];

  // 取得分類商品
  async function fetchCategoryProducts(page) {
    try{
      const categoryNo = route.params.category;

      // ✅ 判斷是否要用 sortOption，否則用 newest
      const sort = showSortOption.value ? sortOption.value : 'newest'

      const res = await fetch(`${baseAddress}/api/Products/ProductsByCategorySort/${categoryNo}?page=${page}&pageSize=${pageSize.value}&sort=${sort}`);
      if (!res.ok) {
        alert("API取得失敗");
        categoryProducts.value.items = [];
        return;
      }
      const data = await res.json();
      categoryProducts.value = data;
      currentPage.value = data.page;
        console.log(data);
    } catch (error){
      console.log(error)
    }
  }

  // 分頁切換
  function changePage(page)
   {
    if (page < 1 || page > categoryProducts.value.totalPages)
      return;
    fetchCategoryProducts(page);
  }
  // 切換顯示筆數
  function changePageSize(size)
  {
    pageSize.value = size;
    currentPage.value = 1; // 換筆數時回到第一頁
    fetchCategoryProducts(currentPage.value);
  }
  // 切換排序選項
  function changeSort(value) {
    sortOption.value = value;
    currentPage.value = 1; // 切換排序回第一頁
    fetchCategoryProducts(currentPage.value);
  }


  const productDetail = ref(null); // 存 API 回來的商品詳細資料
  // 點擊購物車icon叫modal
  const openCartModal = async (id) => {
    try {
      // 使用 fetch 呼叫 RESTful API
      const response = await fetch(`${baseAddress}/api/Products/ProductDetail/${id}`);
      if (!response.ok) throw new Error('抓取商品資料失敗');
      productDetail.value = await response.json(); // 將回傳 JSON 存到 ref

      // 初始化數量
      quantity.value = productDetail.value.stock > 0 ? 1 : 0;
    } catch (error)
    {
      console.error(error);
    }

    // 打開 Bootstrap Modal
    const modalEl = document.getElementById('cartModal');
    const modal = new bootstrap.Modal(modalEl); modal.show();
  };

  const addToCart = async () => {
    if (!productDetail.value) return; // 沒有商品資料就不執行

    // 沒登入請他登入
    if (!isLoggedIn.value || !currentUser.value?.No) {
      return Swal.fire({
        title: "錯誤",
        text: "請先登入會員",
        icon: "error",
        theme: 'dark'
      });
    }

    // 確保數量合法
    const qty = Math.min(Math.max(quantity.value, 1), productDetail.value.stock);

    // 取得token
    const token = localStorage.getItem('token'); // 取得 Token
      if (!token) return alert('Token 遺失，請重新登入！');

    const headers = { "Content-Type": "application/json" };
      if (token) headers['Authorization'] = `Bearer ${token}`;

    const payload = {
      userNo: currentUser.value.No,
      cartCategory: "商品",
      productNo: productDetail.value.productNo,
      quantity: qty,
    };

    try {
      const res = await fetch(`${baseAddress}/api/Cart/AddToProductCart`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      console.log(payload)

      if (res.ok) {
        Swal.fire({
          title: `已成功加入購物車 ${qty} 件！`,
          // text: "",
          icon: "success",
          theme: 'light',
          timer: 1500,
          showConfirmButton: false,
        });
        emit('refresh-cart');
      } else {
        const errorText = await res.text();
        console.error("加入購物車失敗:", errorText);
        Swal.fire({
          title: `加入購物車失敗，請稍後再試。`,
          // text: "",
          icon: "success",
          theme: 'light',
          timer: 1500,
          showConfirmButton: false,
        });
      }
    } catch (err) {
      console.error("伺服器錯誤:", err);
      alert("伺服器錯誤，請稍後再試。");
    }

     closeModal(); // 關閉並清除遮罩
  };

  const closeModal = () => {
    const modalEl = document.getElementById('cartModal');
    const modalInstance = bootstrap.Modal.getInstance(modalEl);

    if (modalInstance) {
      modalInstance.hide();

      modalEl.addEventListener('hidden.bs.modal', () => {
        // 清掉殘留 backdrop
        document.querySelectorAll('.modal-backdrop').forEach(el => el.remove());

        // 恢復捲軸
        document.body.classList.remove('modal-open');
        document.body.style.overflow = '';
        document.body.style.paddingRight = ''; // ← 這行很重要！
      }, { once: true });
    }
  };

  function viewMore() {
    closeModal(); // 關閉並清除遮罩
  }

  function closeModalbtn() {
    closeModal(); // 關閉並清除遮罩
  }

  // 計算按鈕狀態
  const canIncrease = computed(() => productDetail.value && quantity.value < productDetail.value.stock);
  const canDecrease = computed(() => quantity.value > 1);

  // 監控quantity，不讓超過庫存或小於0
  watch(quantity, (val) => {
    if (!productDetail.value) return; // 如果product.value還沒有資料(null或undefined)直接結束函式
    if (val > productDetail.value.stock)
      quantity.value = productDetail.value.stock;
    if (val < 1 && productDetail.value.stock > 0) quantity.value = 1;
  });

  // 網頁載入時自動呼叫 API
  onMounted(() => {
    // 滾動回頂
    window.scrollTo({ top: 0, behavior: "smooth" });

    // 讀登入資訊
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (token && userData) {
      currentUser.value = JSON.parse(userData);
      isLoggedIn.value = true;
    } else {
      currentUser.value = null;
      isLoggedIn.value = false;
    }

    fetchCategoryProducts(currentPage.value);
  });

  // 監聽分類變化（例如從 /shop/PROKIT → /shop/PROFOOD）
  watch(() => category.value,
    (newCategory, oldCategory) => {
      if (newCategory !== oldCategory) {
        currentPage.value = 1;
        pageSize.value = 10;

        // ✅ 切換分類時，回復預設排序狀態
        showSortOption.value = false;
        sortOption.value = 'newest';

        fetchCategoryProducts(currentPage.value);
      }
    }
  );

  watch(showSortOption, async (newVal) => {
    currentPage.value = 1;

    if (newVal) {
      // ✅ 1️⃣ 先立刻把 sortOption 改成 "newest"（讓畫面立即切換）
      sortOption.value = 'newest';

      // ✅ 2️⃣ 接著再重新抓資料
      await fetchCategoryProducts(currentPage.value);
    } else {
      // ✅ 關閉時也用 newest 排序
      sortOption.value = 'newest';
      await fetchCategoryProducts(currentPage.value);
    }
  });

</script>

<template>
  <ShopCategory/>
  <div class="bg-white" style="margin-top: 45px; padding-top: 55px; padding-bottom: 100px;">
    <div class="container">
      <div class="d-flex flex-row">
        <ShopBreadCrumb/>
        <!-- 開啟排序器 -->
        <!-- 排序器 -->
        <div
          v-show="showSortOption"
          class="sortOption d-flex gap-1 align-items-center flex-wrap ms-auto mb-3 me-3">
          <div
            v-for="option in sortOptions"
            :key="option.value"
            @click="changeSort(option.value)"
            :class="['btn','rounded-pill', sortOption === option.value ? 'selectedOp' : 'unSelectedOp']"
          >
            {{ option.label }}
          </div>
        </div>
        <div class="d-flex justify-content-end align-items-center mb-3 me-3">
          <label class="switch">
            <input type="checkbox" v-model="showSortOption">
            <span class="slider"></span>
          </label>
        </div>
        <!-- 每頁顯示幾筆 -->
        <div class="d-flex justify-content-end align-items-center mb-3">
          <select
            v-model="pageSize"
            @change="changePageSize(Number(pageSize))"
            class="form-select w-auto rounded-pill page-size-select" style="padding-left: 15px; padding-right: 32px;">
            <option value="10">每頁10筆</option>
            <option value="15">每頁15筆</option>
            <option value="20">每頁20筆</option>
          </select>
        </div>
      </div>

      <!-- 商品列表 -->
      <div class="row row-cols-3 row-cols-md-5 g-4">
        <RouterLink
          v-for="product in categoryProducts.items"
          class="col text-decoration-none product-card position-relative"
          :key="product.productNo"
          :to="`/shop/${product.productCategoryNo}/${product.productNo}`">
          <div class="card h-100">
            <template v-if="product.salePrice">
              <div class="rounded-start" style="z-index: 10; position:absolute; top: 18px; right: 0px; padding-left: 8px; padding-right: 5px; background-color: #FF5449; box-shadow: -3px 3px 3px rgba(148, 143, 148, 0.5); font-weight: bold; ">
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
            <img :src="product.imageUrl" class="card-img-top" :alt="product.productName">
            <div class="card-body" style="padding: 10px;">
              <h5 class="card-title fw-bold text-limit-2" style="font-size: 18px;">
                {{ product.productName }}
              </h5>
              <div class="card-text">
                <div class="price d-flex align-items-end">
                  <div>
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
                  <div class="ms-auto">
                    <div
                      class="btn btn-outline-secondary add-cart-btn d-flex justify-content-center align-items-center ms-auto"
                      style="width: 40px; height: 40px; border-radius: 50%; opacity: 0.5;"
                      data-bs-toggle="modal" data-bs-target="#cartModal"
                      @click.stop.prevent="openCartModal(product.productNo)">
                      <i class="fi fi-rr-shopping-cart" style="font-size: 20px; line-height: 1;"></i>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </RouterLink>
      </div>

      <!-- 分頁 -->
      <ShopPaginationPart
          :currentPage="currentPage"
          :totalPages="categoryProducts.totalPages"
          @changePage="changePage"
        />
    </div>
  </div>

  <!-- Modal -->
  <div class="modal fade" id="cartModal" tabindex="-1">
    <div class="modal-dialog modal-dialog-centered" style="max-width: 800px;">
      <div class="modal-content p-0">
        <div class="modal-header pb-0" style="border: none;">
          <button type="button"
            class="btn-close"
            data-bs-dismiss="modal"
            aria-label="Close"
            @click="closeModalbtn">
          </button>
        </div>
        <div class="modal-body px-4 pb-4" v-if="productDetail">
          <div class="d-flex flex-row gap-4">
            <!-- 圖片輪播 -->
            <div class="col">
              <div id="carouselExampleIndicators" class="m-product-img-box carousel slide">
                  <!-- 下方指引 -->
                  <div class="carousel-indicators">
                    <button
                      v-for="(img, index) in productDetail.imageUrls"
                      :key="index"
                      type="button"
                      data-bs-target="#carouselExampleIndicators"
                      :data-bs-slide-to="index"
                      :class="{ active: index === 0 }"
                      :aria-label="`Slide ${index + 1}`"
                    ></button>
                  </div>
                  <!-- 圖片檔案 -->
                  <div class="carousel-inner">
                    <div
                      v-for="(img, index) in productDetail.imageUrls"
                      :key="img"
                      :class="['carousel-item', { active: index === 0 }]"
                    >
                      <div class="m-product-img">
                        <img :src="img" class="d-block w-100" :alt="`商品圖 ${index + 1}`" />
                      </div>
                    </div>
                  </div>
                  <!-- 左右箭頭 -->
                  <button v-if="productDetail.imageUrls && productDetail.imageUrls.length > 1" class="carousel-control-prev" type="button" data-bs-target="#carouselExampleIndicators"
                      data-bs-slide="prev">
                      <span class="carousel-control-prev-icon" aria-hidden="true"></span>
                      <span class="visually-hidden">Previous</span>
                  </button>
                  <button v-if="productDetail.imageUrls && productDetail.imageUrls.length > 1" class="carousel-control-next" type="button" data-bs-target="#carouselExampleIndicators"
                      data-bs-slide="next">
                      <span class="carousel-control-next-icon" aria-hidden="true"></span>
                      <span class="visually-hidden">Next</span>
                  </button>
              </div>
            </div>
            <div class="col">
              <div class="fw-bold fs-5">
                {{ productDetail.productName }}
              </div>

              <!-- 價格 -->
              <template v-if="productDetail.salePrice">
                <div class="d-flex flex-column mt-3 mb-2">
                  <li class="text-decoration-line-through fs-5" style="list-style: none;">
                    定價 {{ productDetail.originalPrice }} 元
                  </li>
                  <div class="mt-1 d-flex justufy-content-center align-items-center">
                      <span class="me-2 rounded-pill p-1 pe-2 text-white text-center fs-4" style="background-color: var(--ErrorColor);">
                        <i class="fa-solid fa-fire"></i>限時
                    </span>
                    <li class="fs-5" style="list-style: none;">
                      <span class="m-salePrice">
                        {{Math.round((productDetail.salePrice / productDetail.originalPrice) * 100)}}</span>折
                      <span class="m-salePrice">{{ productDetail.salePrice }}</span>元
                    </li>
                  </div>
                </div>
              </template>
              <template v-else>
                <div class="d-flex align-items-end mt-3">
                  <li class="fs-5" style="list-style: none;">
                    定價 <span class="m-salePrice">{{ productDetail.originalPrice }}</span>元
                  </li>
                </div>
              </template>

              <!-- 數量 -->
              <div class="d-flex align-items-center mt-3">
                <div class="fs-5">數量</div>
                <div  class="m-quanBlock d-flex align-items-center ms-2"
                      :data-stock="productDetail.stock"
                      :class="{ 'm-quanBlock-Disable': quantity === 0 }">
                  <button class="m-btnQuanMinus" :disabled="!canDecrease" @click="quantity--">
                    <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16" class="m-svgQuanMinus">
                      <path fill-rule="evenodd" d="M20,12 L20,13 L5,13 L5,12 L20,12 Z" />
                    </svg>
                  </button>
                  <div class="m-inputQuan">
                    <input  type="number"
                            v-model.number="quantity"
                            class="fs-5"
                            :min="1"
                            :max="productDetail.stock"
                            :disabled="productDetail.stock === 0"
                            @input="() => {
                              if(quantity > productDetail.stock)
                                quantity = productDetail.stock;
                              if(quantity < 1 && productDetail.stock > 0)
                                quantity = 1 }"
                    />
                  </div>
                  <button class="m-btnQuanPlus" :disabled="!canIncrease" @click="quantity++">
                    <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16" class="m-svgQuanPlus">
                      <path fill-rule="evenodd" d="M13,5 L13,12 L20,12 L20,13 L13,13 L13,20 L12,20 L11.999,13 L5,13 L5,12 L12,12 L12,5 L13,5 Z"/>
                    </svg>
                  </button>
                </div>
              </div>

              <!-- 購物車鈕 -->
              <div class="mt-5 row justify-content-between gap-2 mb-1" style="padding-left: 12px; padding-right: 12px;">
                  <div class="fs-5 btn m-btnCart col" @click="addToCart">加入購物車</div>
              </div>

              <RouterLink
                :to="`/shop/${productDetail.productCategoryNo}/${productDetail.productNo}`"
                class="fs-6"
                style="color:#000000;"
                @click="viewMore">
                查看更多商品資訊
              </RouterLink>
            </div>
          </div>
        </div>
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

  .page-size-select {
    border: 2px solid #733DB1;
  }

  .page-size-select:focus {
    outline: none;
    box-shadow: 0 0 0 0.2rem rgba(174, 151, 199, 0.3); /* 柔和灰暈 */
  }

  /* .add-cart-btn {
    border: 1px solid #733DB1;
    color: #733DB1;
  } */

  .product-card img{
    filter: brightness(0.88) contrast(1.2);
  }

  /* 排序區塊開啟 */
  .switch {
    position: relative;
    display: inline-block;
    width: 76px;
    height: 38px;
  }

  .switch input {
    opacity: 0;
    width: 0;
    height: 0;
  }

  .slider {
    position: absolute;
    cursor: pointer;
    inset: 0;
    background-color: #FFFFFF;
    border: 2px solid #733DB1;
    transition: 0.4s;
    border-radius: 50rem;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1rem;
    color: #000000;
    font-weight: 400;
    line-height: 1.5;
  }

  .slider:before {
    content: "";
    position: absolute;
    height: 20px;
    width: 20px;
    left: 7px;
    bottom: 7px;
    background-color: #AE97C7;
    transition: 0.4s;
    border-radius: 50rem;
  }


  /* 開啟時的顏色與滑塊位移 */
  input:checked + .slider {
    background-color: #AE97C7;
  }
  input:checked + .slider:before {
    transform: translateX(36px);
    background-color: #FFFFFF;
  }

  /* 不同狀態文字 */
  .switch input:not(:checked) + .slider::after {
    padding-left: 24px;
    content: "排序";
  }
  .switch input:checked + .slider::after {
    padding-right: 24px;
    color: #FFFFFF;
    content: "排序";
  }

  .m-product-img-box{
      width: 360px;
      height: 360px;
  }

  .m-product-img {
      width: 360px;
      height: 360px;
      border: 1px solid var(--NeutralVariantColor);
      overflow: hidden;
  }

  .m-product-img img {
      width: 100%;
      height: 100%;
      object-fit: cover; /* 保持比例完整 */
  }

  .m-salePrice {
      color: #FF5449;
      font-weight: bold;
      font-size: 2rem;
      vertical-align: baseline;
      line-height: 1;
  }

  .m-quanBlock {
      background: #ffffff;
      border-color: #000000;
      border-style: solid;
      border-width: 1px;
      box-sizing: content-box;
      display: inline-flex;
      justify-content: space-between;
  }

  .m-quanBlock-Disable {
    background-color: #E8E0EA !important;
  }

  .m-btnQuanMinus {
      align-items: center;
      display: inline-flex;
      position: relative;
      padding: 3px 0px 3px 4px;
      background-color: #ffffff;
      color: #000000;
      border: none;
  }

  .m-svgQuanMinus {
      font: inherit;
      height: calc((24 / 16) * 1em);
      width: calc((24 / 16) * 1em);
      font-weight: bold;
      transform: scale(0.8);
      transform-origin: center;
  }

  .m-inputQuan {
      align-items: center;
      display: inline-flex;
      position: relative;
      background-color: #ffffff;
      border: none;
  }

  .m-inputQuan input {
      all: unset;
      box-sizing: border-box;
      width: 30px;
      text-align: center;
      color: #000000;
  }

  /* 關掉input number的上下按鈕 */
  .m-inputQuan input::-webkit-outer-spin-button,
  .m-inputQuan input::-webkit-inner-spin-button {
      -webkit-appearance: none;
      margin: 0;
  }

  /* 關掉input number的上下按鈕-Firefox */
  .m-inputQuan input[type=number] {
      -moz-appearance: textfield;
  }

  .m-btnQuanPlus {
      align-items: center;
      display: inline-flex;
      position: relative;
      padding: 3px 4px 3px 0px;
      background-color: #ffffff;
      color: #000000;
      border: none;
  }

  .m-svgQuanPlus {
      font: inherit;
      height: calc((24 / 16) * 1em);
      width: calc((24 / 16) * 1em);
      font-weight: bold;
      transform: scale(0.8);
      transform-origin: center;
  }

  .m-btnQuanPlus:disabled,
  .m-inputQuan input:disabled,
  .m-btnQuanMinus:disabled {
    background-color: #E8E0EA !important;
    cursor: not-allowed;
  }

  .m-btnCart{
      background-color: #733DB1 !important;
      color: #FFFFFF !important;
      border-radius: 0% !important;
  }

  .m-btnCart:hover {
      background-color: #AE97C7 !important;
      color: #FFFFFF !important;
  }

  .selectedOp,
  .selectedOp:focus,
  .selectedOp:active {
    background-color: #AE97C7;
    color: #FFFFFF;
  }

  .unSelectedOp,
  .unSelectedOp:focus,
  .unSelectedOp:active {
    border: 2px solid #AE97C7;
    color: #AE97C7;
  }

  .sortOption {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

[v-cloak] .sortOption {
  display: none;
}

.sortOption[style*="display: none"] {
  opacity: 0;
  transform: translateX(20px);
}

.sortOption[style*="display: block"] {
  opacity: 1;
  transform: translateX(0);
}

</style>
