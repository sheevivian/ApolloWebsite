<template>
  <div>
    <!-- 固定背景圖區 -->
    <section class="about-hero">
      <div class="overlayAbout">
        <p class="text-center m-0">常見問題</p>
      </div>
    </section>

    <div class="container text-white mt-2 mb-5">
      <BreadCrumb />

      <!-- FAQ Accordion -->
      <div class="accordion mt-4" id="faqAccordion">
        <div
          v-for="(item, index) in faqs.items"
          :key="item.no"
          class="accordion-item"
        >
          <div class="accordion-header d-flex align-items-center" :id="'heading' + index">
            <button
              class="accordion-button collapsed ps-2"
              type="button"
              data-bs-toggle="collapse"
              :data-bs-target="'#collapse' + index"
              aria-expanded="false"
              :aria-controls="'collapse' + index"
            >
              <div class="d-flex justify-content-between align-items-center w-100 text-white">
                <div>
                  <strong class="me-3">Q{{ index + 1 }}.</strong>
                  <span class="fw-bold fs-6">{{ item.question }}</span>
                </div>

                <span
                  class="badge rounded-pill me-3 custom-badge"
                  :class="getCategoryClass(item.categoryNo)"
                >
                  {{ item.categoryName || '未分類' }}
                </span>
              </div>
            </button>
          </div>

          <div
            :id="'collapse' + index"
            class="accordion-collapse collapse"
            data-bs-parent="#faqAccordion"
          >
            <div class="accordion-body text-white">
              <span class="fw-bold pe-2">A:</span>
              <span v-html="item.answer"></span>

              <div class="text-end mt-2">
                更新日期：{{ formatDate(item.updateDate) }}
              </div>
            </div>
          </div>
        </div>

        <!-- 分頁按鈕 -->
        <nav v-if="faqs.totalPages > 1" class="mt-4">
          <ul class="pagination justify-content-center">
            <li class="page-item" :class="{ disabled: currentPage === 1 }">
              <button class="page-link" @click="changePage(currentPage - 1)">上一頁</button>
            </li>

            <li
              class="page-item"
              v-for="page in faqs.totalPages"
              :key="page"
              :class="{ active: currentPage === page }"
            >
              <button class="page-link" @click="changePage(page)">{{ page }}</button>
            </li>

            <li class="page-item" :class="{ disabled: currentPage === faqs.totalPages }">
              <button class="page-link" @click="changePage(currentPage + 1)">下一頁</button>
            </li>
          </ul>
        </nav>
      </div>
    </div>
  </div>
</template>

<script setup>
import BreadCrumb from "../../components/BreadCrumb.vue";
import { onMounted, ref } from "vue";

const baseFaqsUrl = "https://localhost:7231/api/Faqs";
const faqs = ref({
  page: 1,
  pageSize: 20,
  total: 0,
  totalPages: 0,
  items: []
});

const currentPage = ref(1);

onMounted(() => {
  fetchFaqs(currentPage.value);
});

async function fetchFaqs(page) {
  try {
    const res = await fetch(`${baseFaqsUrl}?page=${page}&pageSize=20`);
    if (!res.ok) {
      alert("API取得失敗");
      faqs.value.items = [];
      return;
    }
    const data = await res.json();
    faqs.value = data;
    currentPage.value = data.page;
  } catch (error) {
    console.error(error);
  }
}

function changePage(page) {
  if (page < 1 || page > faqs.value.totalPages) return;
  fetchFaqs(page);
}

// 格式化日期
function formatDate(dateStr) {
  const date = new Date(dateStr);
  return date.toLocaleDateString();
}

// 對應 MVC GetCategoryClass
function getCategoryClass(categoryNo) {
  switch (categoryNo) {
    case 1:
      return "bg-account text-body-secondary";
    case 2:
      return "bg-product text-body-secondary";
    case 3:
      return "bg-order text-body-secondary";
    case 4:
      return "bg-money text-body-secondary";
    case 5:
      return "bg-delivery text-body-secondary";
    case 6:
      return "bg-service text-body-secondary";
    case 7:
      return "bg-event text-body-secondary";
    case 8:
      return "bg-other text-body-secondary";
    default:
      return "bg-secondary text-body-secondary";
  }
}

</script>

<style>
.bg-account {
    background-color: #FFAB91 !important
}

.bg-product {
    background-color: #B0BEC5 !important
}

.bg-order {
    background-color: #C5E1A5 !important
}

.bg-money {
    background-color: #FFE082 !important
}

.bg-delivery {
    background-color: #EDE7F6 !important
}

.bg-service {
    background-color: #FFCC80 !important
}

.bg-event {
    background-color: #E0F7FA !important
}

.bg-other {
    background-color: #90CAF9 !important
}
</style>

<style scoped>
/* =============== 頁首區（背景圖固定） =============== */
.about-hero {
  position: relative;
  width: 100%;
  height: 450px;
  background-image: url("https://images.pexels.com/photos/25945248/pexels-photo-25945248.jpeg");
  background-repeat: no-repeat;
  background-position: center bottom; /* 水平置中，底部對齊 */
  background-size: cover;             /* 填滿容器 */
  background-attachment: fixed;       /* 背景固定 */
}

/* 遮罩與文字 */
.overlayAbout {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(107, 107, 107, 0.082); /* 半透明遮罩 */
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  font-size: 60px;
  font-weight: 500;
  text-align: center;
  letter-spacing: 20px;
}

.custom-badge {
  font-size: 0.8rem;
}

.custom-badge {
    display: inline-block; /* 讓寬度固定生效 */
    width: 120px; /* 固定寬度，可依需求調整 */
    text-align: center; /* 文字置中 */
    padding: 5px 15px; /* 調整上下左右的空間，使 badge 放大 */
    font-size: 12px; /* 保持文字大小不變 */
    height: auto; /* 讓高度自動配合 padding */
    font-weight: lighter; /* 讓文字加粗 */
}

/* Accordion 項目背景透明、無外框與陰影 */
.accordion .accordion-item {
    background-color: transparent; /* 背景透明 */
    border: none; /* 去掉外框線 */
    box-shadow: none; /* 去掉陰影 */
    border-bottom: 1px solid #dee2e6; /* 每列下方分隔線 */
}

/* 最後一列不要線（可選） */
.accordion .accordion-item:last-child {
    border-bottom: none;
}

/* Accordion 按鈕透明 */
.accordion .accordion-button {
    background-color: transparent;
    border: none;
    box-shadow: none;
}

/* 展開時按鈕透明 */
.accordion .accordion-button:focus,
.accordion .accordion-button:not(.collapsed) {
    background-color: transparent;
    box-shadow: none;
}

/* Accordion body 背景透明 */
.accordion .accordion-body {
    background-color: transparent;
    padding: 1rem 6rem; /* 可依需求調整 */
}

.accordion-header:hover {
    background-color: #FCF6E0 !important;
}

.accordion-header.actived {
    background-color: #FCF6E0;
}

.accordion-header.active {
    background-color: #FCF6E0;
}

/* accordion 項目展開時，整個 header + body 左側顯示線 */
.accordion-item.show-left-line {
    border-left: 4px solid #FFB84C; /* 線的顏色與寬度可調整 */
}

.form-check:hover{
    background-color: #EAECF4;
}
</style>
