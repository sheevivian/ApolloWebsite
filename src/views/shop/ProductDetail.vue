<script setup>
  import { ref, computed, onMounted, watch, defineEmits } from "vue";
  import { useRoute, useRouter } from "vue-router";
  import ShopCategory from '@/components/ShopCategory.vue';
  import ShopBreadCrumb from '@/components/ShopBreadCrumb.vue';
  import Swal from 'sweetalert2';


  const baseAddress = 'https://localhost:7231';
  const route = useRoute();
  const product = ref(null);
  const loading = ref(true);
  const error = ref("");
  const router = useRouter();


  // ================= 登入狀態 =================
  const currentUser = ref(null);
  const isLoggedIn = ref(false);

  // ================= 購物車數量 ================
  const emit = defineEmits(['refresh-cart']);

  const quantity = ref(1); // 數量

  const isRedirect = ref(false);
  async function handleSubmit() {

    // 沒有商品資料就不執行
    if (!product.value) return;

    // 確保數量合法
    const qty = Math.min(Math.max(quantity.value, 1), product.value.stock);

    // 模擬會員ID，真實可從登入取得
    // var userNo = "11";

    // 沒登入請他登入
    if (!isLoggedIn.value || !currentUser.value?.No) {
      return Swal.fire({
        title: "錯誤",
        text: "請先登入會員",
        icon: "error",
        theme: 'light'
      });
    }
    const token = localStorage.getItem('token'); // 取得 Token
      if (!token) return alert('Token 遺失，請重新登入！');

    const headers = { "Content-Type": "application/json" };
      if (token) headers['Authorization'] = `Bearer ${token}`;

    const payload = {
      userNo: currentUser.value.No,
      cartCategory: "商品",
      productNo: product.value.productNo,
      quantity: qty,
    };


  try {
    const res = await fetch(`${baseAddress}/api/Cart/AddToProductCart`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      Swal.fire({
        title: `加入購物車失敗，請稍後再試。`,
        icon: "error",
        theme: "light",
        timer: 1500,
        showConfirmButton: false,
      });
      return; // 加這行：失敗就中止執行
    }

    // ✅ 成功情況下根據 isRedirect 顯示不同行為
    if (isRedirect.value) {
      // 如果要跳轉的按鈕 → 不顯示提示，只跳轉
      router.push('/shop/cart');
      emit('refresh-cart');
    } else {
      // 如果不是跳轉按鈕 → 顯示成功提示
      Swal.fire({
        title: `已成功加入購物車 ${qty} 件！`,
        icon: "success",
        theme: "light",
        timer: 1500,
        showConfirmButton: false,
      });
      emit('refresh-cart');
    }

  } catch (err) {
    console.error("伺服器錯誤:", err);
    alert("伺服器錯誤，請稍後再試。");
  }
};

  onMounted(async () => {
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

    try {
      const id = route.params.id;
      const res = await fetch(`${baseAddress}/api/Products/ProductDetail/${id}`);
      if (!res.ok) throw new Error("找不到商品");
      product.value = await res.json();

    // 初始化數量
    quantity.value = product.value.stock > 0 ? 1 : 0;
      } catch (err) {
        error.value = err.message;
      } finally {
        loading.value = false;
      }
    });

  // 計算按鈕狀態
  const canIncrease = computed(() => product.value && quantity.value < product.value.stock);
  const canDecrease = computed(() => quantity.value > 1);

  // 監控quantity，不讓超過庫存或小於0
  watch(quantity, (val) => {
    if (!product.value) return;   // 如果product.value還沒有資料(null或undefined)直接結束函式
    if (val > product.value.stock) quantity.value = product.value.stock;
    if (val < 1 && product.value.stock > 0) quantity.value = 1;
  });

  // 監控 product.stock，如果庫存 0，quantity 自動設為 0
  watch(() => product.value?.stock, (stock) => {
    if (stock === 0) {
      quantity.value = 0;
    } else if (quantity.value === 0) {
      quantity.value = 0;
    }
  });

</script>

<template>
  <ShopCategory/>
  <div class="bg-white" style="margin-top: 45px; padding-top: 55px;">
    <div class="container" v-if="product">
        <!-- 麵包屑 -->
        <ShopBreadCrumb :category="product.productCategory" :productName="product.productName"/>
        <!-- 商品資訊 -->
        <div class="productInfo-column">
            <!-- 商品圖片 -->
            <div class="col-6">
                <!-- 圖片輪播 -->
                <div id="carouselExampleIndicators" class="product-img-box carousel slide">
                    <!-- 下方指引 -->
                    <div class="carousel-indicators">
                      <button
                        v-for="(img, index) in product.imageUrls"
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
                        v-for="(img, index) in product.imageUrls"
                        :key="img"
                        :class="['carousel-item', { active: index === 0 }]"
                      >
                      <div class="product-img">
                        <img :src="img" class="d-block w-100" :alt="`商品圖 ${index + 1}`" />
                      </div>
                      </div>
                    </div>
                    <!-- <div class="carousel-inner">
                        <div class="carousel-item active ">
                            <img src="https://i.ibb.co/jZ5qFg1G/1-1.jpg" class="d-block w-100" alt="...">
                        </div>
                        <div class="carousel-item">
                            <img src="https://i.ibb.co/rGkFKRb0/1-2.jpg" class="d-block w-100" alt="...">
                        </div>
                        <div class="carousel-item">
                            <img src="https://i.ibb.co/YBv2Lh31/1-3.jpg" class="d-block w-100" alt="...">
                        </div>
                    </div> -->
                    <!-- 左右箭頭 -->
                    <button v-if="product.imageUrls && product.imageUrls.length > 1" class="carousel-control-prev" type="button" data-bs-target="#carouselExampleIndicators"
                        data-bs-slide="prev">
                        <span class="carousel-control-prev-icon" aria-hidden="true"></span>
                        <span class="visually-hidden">Previous</span>
                    </button>
                    <button v-if="product.imageUrls && product.imageUrls.length > 1" class="carousel-control-next" type="button" data-bs-target="#carouselExampleIndicators"
                        data-bs-slide="next">
                        <span class="carousel-control-next-icon" aria-hidden="true"></span>
                        <span class="visually-hidden">Next</span>
                    </button>
                </div>
            </div>
            <!-- 商品資料 -->
            <div class="col-6 d-flex flex-column">
                    <!-- 商品名稱 -->
                    <h1 class="fs-2 fw-bold">{{ product.productName }}</h1>

                    <!-- 價格 -->
                    <template v-if="product.salePrice">
                      <div class="d-flex flex-column mt-3 mb-2">
                        <li class="text-decoration-line-through fs-5" style="list-style: none;">
                          定價 {{ product.originalPrice }} 元
                        </li>
                        <div class="mt-1 d-flex justufy-content-center align-items-center">
                           <span class="me-2 rounded-pill p-1 pe-2 text-white text-center fs-4" style="background-color: var(--ErrorColor);">
                              <i class="fa-solid fa-fire"></i>限時
                          </span>
                          <li class="fs-5" style="list-style: none;">
                            <span class="salePrice">
                              {{
                                (() => {
                                  const discount = Math.round(product.salePrice / product.originalPrice * 100);
                                  if (discount === 100) return ""; // 原價，不顯示折數
                                  return discount % 10 === 0 ? discount / 10 : discount;
                                })()
                              }}
                            </span>折
                            <span class="salePrice">{{ product.salePrice }}</span>元
                          </li>
                        </div>
                      </div>
                    </template>
                    <template v-else>
                      <div class="d-flex align-items-end mt-3">
                        <li class="fs-5" style="list-style: none;">
                          定價 <span class="salePrice">{{ product.originalPrice }}</span>元
                        </li>
                      </div>
                    </template>

                    <!-- 數量 -->
                    <div class="d-flex align-items-center mt-3">
                      <div class="fs-5">數量</div>
                      <div  class="quanBlock d-flex align-items-center ms-2"
                            :data-stock="product.stock"
                            :class="{ 'quanBlock-Disable': quantity === 0 }">
                        <button class="btnQuanMinus" :disabled="!canDecrease" @click="quantity--">
                          <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16" class="svgQuanMinus">
                            <path fill-rule="evenodd" d="M20,12 L20,13 L5,13 L5,12 L20,12 Z" />
                          </svg>
                        </button>
                        <div class="inputQuan">
                          <input  type="number"
                                  v-model.number="quantity"
                                  class="fs-5"
                                  :min="1"
                                  :max="product.stock"
                                  :disabled="product.stock === 0"
                                  @input="() => {
                                    if(quantity > product.stock)
                                      quantity = product.stock;
                                    if(quantity < 1 && product.stock > 0)
                                      quantity = 1 }"
                          />
                        </div>
                        <button class="btnQuanPlus" :disabled="!canIncrease" @click="quantity++">
                          <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16" class="svgQuanPlus">
                            <path fill-rule="evenodd" d="M13,5 L13,12 L20,12 L20,13 L13,13 L13,20 L12,20 L11.999,13 L5,13 L5,12 L12,12 L12,5 L13,5 Z"/>
                          </svg>
                        </button>
                      </div>
                    </div>

                    <!-- 商品特色 -->
                    <template v-if="product.salePoint">
                      <div class="fs-5 mt-5 rounded-3 bgPoint">
                          {{ product.salePoint }}
                      </div>
                    </template>

                    <!-- 購物車鈕 -->
                    <div class="mt-5 row justify-content-between gap-2" style="padding-left: 12px; padding-right: 12px;">
                        <div class="fs-5 btn btnBuy col" @click="isRedirect = true; handleSubmit()">
                          直接購買
                        </div>
                        <div class="fs-5 btn btnCart col" @click="isRedirect = false; handleSubmit()">加入購物車</div>
                    </div>

                    <!-- 收合條款 -->
                    <div class="mt-auto accordion accordion-flush custom-accordion" id="accordionFlushExample">
                          <!-- 配送方式 -->
                          <div class="accordion-item">
                              <h2 class="accordion-header">
                                  <button class="fs-4 fw-bold ps-0 accordion-button collapsed" type="button"
                                          data-bs-toggle="collapse" data-bs-target="#flush-collapseDelivery"
                                          aria-expanded="false" aria-controls="flush-collapseDelivery">
                                      配送方式
                                  </button>
                              </h2>
                              <div id="flush-collapseDelivery" class="accordion-collapse collapse"
                                  data-bs-parent="#accordionFlushExample">
                                  <div class="accordion-body fs-5">
                                      店面取貨｜宅配寄送
                                  </div>
                              </div>
                          </div>
                          <!-- 付款方式 -->
                          <div class="accordion-item">
                              <h2 class="accordion-header">
                                  <button class="fs-4 fw-bold ps-0 accordion-button collapsed" type="button"
                                          data-bs-toggle="collapse" data-bs-target="#flush-collapsePay"
                                          aria-expanded="false" aria-controls="flush-collapsePay">
                                      付款方式
                                  </button>
                              </h2>
                              <div id="flush-collapsePay" class="accordion-collapse collapse"
                                  data-bs-parent="#accordionFlushExample">
                                  <div class="accordion-body fs-5">
                                      信用卡｜PayPal
                                  </div>
                              </div>
                          </div>
                          <div class="accordion-item"></div>
                    </div>
            </div>
        </div>
        <!-- 商品介紹 -->
        <div class="mt-5">
            <ul class="nav nav-tabs custom-nav">
                <li class="nav-item">
                    <a class="nav-link active" data-bs-toggle="tab" href="#description">商品介紹</a>
                </li>
                <!-- <li class="nav-item">
                    <a class="nav-link" data-bs-toggle="tab" href="#review">商品評論</a>
                </li> -->
            </ul>
        </div>
        <div class="tab-content p-5">
            <div  class="tab-pane fade show active"
                  style="min-height: 300px;"
                  id="description"
                  v-html="product.productDescription">
            </div>
            <!-- <div class="tab-pane fade" id="review"> -->
                <!-- 總評分 -->
                <!-- <div class="d-flex flex-row">
                    <div class="col-3 d-flex flex-column align-items-center">
                        <div class="review-score">4.7</div>
                        <div>
                            <i class="fa-solid fa-star"></i>
                            <i class="fa-solid fa-star"></i>
                            <i class="fa-solid fa-star"></i>
                            <i class="fa-solid fa-star"></i>
                            <i class="fa-solid fa-star"></i>
                        </div>
                        <div>
                            1,163篇評論
                        </div>
                    </div>
                    <div class="col-9">
                        <div class="mt-1 d-flex flex-row align-items-center">
                            <div class="me-3">5</div>
                            <div class="progress custom-progress col-11" role="progressbar" aria-label="Basic example" aria-valuenow="95" aria-valuemin="0" aria-valuemax="100">
                                <div class="progress-bar" style="width: 95%"></div>
                            </div>
                        </div>
                        <div class="mt-1 d-flex flex-row align-items-center">
                            <div class="me-3">4</div>
                            <div class="progress custom-progress col-11" role="progressbar" aria-label="Basic example" aria-valuenow="3" aria-valuemin="0" aria-valuemax="100">
                                <div class="progress-bar" style="width: 3%"></div>
                            </div>
                        </div>
                        <div class="mt-1 d-flex flex-row align-items-center">
                            <div class="me-3">3</div>
                            <div class="progress custom-progress col-11" role="progressbar" aria-label="Basic example" aria-valuenow="0" aria-valuemin="0" aria-valuemax="100">
                                <div class="progress-bar" style="width: 0%"></div>
                            </div>
                        </div>
                        <div class="mt-1 d-flex flex-row align-items-center">
                            <div class="me-3">2</div>
                            <div class="progress custom-progress col-11" role="progressbar" aria-label="Basic example" aria-valuenow="1" aria-valuemin="0" aria-valuemax="100">
                                <div class="progress-bar" style="width: 1%"></div>
                            </div>
                        </div>
                        <div class="mt-1 d-flex flex-row align-items-center">
                            <div class="me-3">1</div>
                            <div class="progress custom-progress col-11" role="progressbar" aria-label="Basic example" aria-valuenow="1" aria-valuemin="0" aria-valuemax="100">
                                <div class="progress-bar" style="width: 1%"></div>
                            </div>
                        </div>
                    </div>
                </div> -->
                <!-- 評論 -->
                  <!-- <div class="d-flex flex-column cusReview">
                    <div class="d-flex flex-row mb-3">
                        <div class="me-2 fw-bold">happydog</div>
                        <div>
                            <i class="fa-solid fa-star"></i>
                            <i class="fa-solid fa-star"></i>
                            <i class="fa-solid fa-star"></i>
                            <i class="fa-solid fa-star"></i>
                            <i class="fa-solid fa-star"></i>
                        </div>
                        <div class="ms-auto">
                            2025/10/20
                        </div>
                    </div>
                    <p class="ps-2">很精緻。</p>
                    <div class="review-img"></div>
                  </div>
            </div> -->
        </div>
    </div>
  </div>
</template>

<style>
  :root {
      --primaryColor: #733DB1;
      --secondaryColor: #AE97C7;
      --tertiaryColor: #D4EBFF;
      --ErrorColor: #FF5449;
      --NeutralColor: #948F94;
      --NeutralVariantColor: #958E98;
  }

  .productInfo-column {
      display: flex;
      justify-content: space-between;
  }

  .product-img-box{
      width: 600px;
      height: 600px;
  }

  .product-img {
      width: 600px;
      height: 600px;
      border: 1px solid var(--NeutralVariantColor);
      overflow: hidden;
  }

  .product-img img {
      width: 100%;
      height: 100%;
      object-fit: cover; /* 保持比例完整 */
  }

  .salePrice {
      color: var(--ErrorColor);
      font-weight: bold;
      font-size: 2rem;
      vertical-align: baseline;
      line-height: 1;
  }

  .quanBlock {
      background: #ffffff;
      border-color: #000000;
      border-style: solid;
      border-width: 1px;
      box-sizing: content-box;
      display: inline-flex;
      justify-content: space-between;
  }

  .quanBlock-Disable {
    background-color: #E8E0EA !important;
  }

  .btnQuanMinus {
      align-items: center;
      display: inline-flex;
      position: relative;
      padding: 3px 0px 3px 4px;
      background-color: #ffffff;
      color: #000000;
      border: none;
  }

  .svgQuanMinus {
      font: inherit;
      height: calc((24 / 16) * 1em);
      width: calc((24 / 16) * 1em);
      font-weight: bold;
      transform: scale(0.8);
      transform-origin: center;
  }

  .inputQuan {
      align-items: center;
      display: inline-flex;
      position: relative;
      background-color: #ffffff;
      border: none;
  }

  .inputQuan input {
      all: unset;
      box-sizing: border-box;
      width: 30px;
      text-align: center;
      color: #000000;
  }

  /* 關掉input number的上下按鈕 */
  .inputQuan input::-webkit-outer-spin-button,
  .inputQuan input::-webkit-inner-spin-button {
      -webkit-appearance: none;
      margin: 0;
  }

  /* 關掉input number的上下按鈕-Firefox */
  .inputQuan input[type=number] {
      -moz-appearance: textfield;
  }

  .btnQuanPlus {
      align-items: center;
      display: inline-flex;
      position: relative;
      padding: 3px 4px 3px 0px;
      background-color: #ffffff;
      color: #000000;
      border: none;
  }

  .svgQuanPlus {
      font: inherit;
      height: calc((24 / 16) * 1em);
      width: calc((24 / 16) * 1em);
      font-weight: bold;
      transform: scale(0.8);
      transform-origin: center;
  }

  .btnQuanPlus:disabled,
  .inputQuan input:disabled,
  .btnQuanMinus:disabled {
    background-color: #E8E0EA !important;
    cursor: not-allowed;
  }

  .btnBuy{
      background-color: var(--primaryColor) !important;
      color: #fff !important;
      border-radius: 0% !important;
  }

  .btnBuy:hover {
      background-color: var(--secondaryColor) !important;
  }

  .btnCart{
      background-color:transparent !important;
      color: var(--primaryColor) !important;
      border: var(--primaryColor) solid 1px !important;
      border-radius: 0% !important;
  }

  .btnCart:hover {
      background-color: var(--secondaryColor) !important;
      color: #fff !important;
  }

  .btnHeart{
      background-color:transparent !important;
      color: var(--primaryColor) !important;
      border: var(--primaryColor) solid 1px !important;
      border-radius: 0% !important;
  }

  .btnHeart:hover {
      background-color: var(--secondaryColor) !important;
      color: #fff !important;
  }

  /* ===============================
    自訂 Accordion 樣式
    =============================== */

  /* -------------------------------
    Accordion 按鈕箭頭 & 展開符號
  ---------------------------------*/
  .custom-accordion .accordion-button::after {
      content: "";
      width: 1rem;
      height: 1rem;
      background-repeat: no-repeat;
      background-size: 1rem;
      border: none;
      transition: none;           /* 取消旋轉動畫 */
      transform: none !important; /* 固定箭頭方向 */
      background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' stroke='black' stroke-width='2'><path d='M8 1v14M1 8h14'/></svg>"); /* 預設 + 符號 */
  }

  /* 展開時箭頭變「－」 */
  .custom-accordion .accordion-button:not(.collapsed)::after {
      background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' stroke='black' stroke-width='2'><path d='M1 8h14'/></svg>");
  }

  /* -------------------------------
    Accordion 按鈕樣式
  ---------------------------------*/
  /* 預設底線 */
  .custom-accordion .accordion-button {
      border-bottom: 1px solid var(--NeutralVariantColor);
  }

  /* 展開時移除底線、背景、文字顏色 */
  .custom-accordion .accordion-button:not(.collapsed) {
      background-color: #ffffff !important;
      color: #000000;
      border-bottom: none; /* 移除 header 底線，避免與 body 底線重疊 */
      box-shadow: none;
  }

  /* -------------------------------
    移除按鈕 focus / active 藍框
  ---------------------------------*/
  .custom-accordion .accordion-button:focus,
  .custom-accordion .accordion-button:active {
      outline: none;
      box-shadow: none;
  }

  /* -------------------------------
    Accordion 內容樣式
  ---------------------------------*/
  .custom-accordion .accordion-body {
      border-bottom: 1px solid var(--NeutralVariantColor);
      padding-left: 0;
      padding-top: 0;
  }

  /* -------------------------------
    Accordion 展開/收合動畫
  ---------------------------------*/
  .custom-accordion .accordion-collapse {
      transition: height 0.3s ease, opacity 0.3s ease; /* 可調整時間讓動畫更順暢 */
      opacity: 0;  /* 收合時透明 */
  }

  .custom-accordion .accordion-collapse.show {
      transition: height 0.3s ease, opacity 0.3s ease; /* 可調整時間讓動畫更順暢 */
      opacity: 1;  /* 展開時可見 */
  }

  .bgPoint{
      background-color: var(--secondaryColor) !important;
      color:#ffffff;
      padding: 8px 12px;
  }

  .custom-nav .nav-item .nav-link{
      color: #000000;
      font-size: 20px;
  }

  .custom-nav .nav-item .nav-link.active{
      color: #000000;
      font-size: 20px;
      font-weight: bold;
  }

  .review-score{
      font-size: 60px;
      font-weight: bold;
  }

  /* 自訂顏色 */
  .custom-progress .progress-bar {
    background-color: var(--primaryColor); /* 這裡換成你的變數 */
  }

  .cusReview{
      padding: 18px 24px;
      margin-top: 60px;
      border: 2px solid var(--secondaryColor);
      border-radius: 10px;
  }
</style>
