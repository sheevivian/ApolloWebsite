<script setup>
import BreadCrumb from "../../components/BreadCrumb.vue";
import { ref, computed, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
// ⭐️ 修正：使用您指定的 YCreditPayboxWrapper
import YCreditPayboxWrapper from '../../components/YCreditPayboxWrapper.vue';

const router = useRouter();
const route = useRoute();
// 接收報名單號
const registrationNo = route.params.No;

// ------------------- 客服資訊 -------------------
const CustomerServiceEmail = "apollotw2025@gmail.com";
const CustomerServicePhone = "(03)453-3013 #202";

// ------------------- 響應式狀態 (使用 DTO 結構初始化) -------------------
const registrationDetails = ref({
  registrationNo: registrationNo || 'N/A',
  eventNo: 0,
  status: '載入中',
  contactEmail: '',
  createdAt: new Date(),

  // 金額資訊 (來自後端 DTO)
  totalAmount: 0, // 總報名費 (未折扣)
  discountAmount: 0,
  finalAmount: 0, // 最終應付金額

  // 活動資訊 (來自後端 DTO)
  Event: {
    No: 0,
    Title: '活動資料載入中...',
    StartDate: new Date(),
    UnitPrice: 0,
    ImageUrl: 'https://via.placeholder.com/350x200?text=Loading+Image',
    Location: '載入中...'
  },
  // 參與者資訊 (用於計算數量)
  Participants: []
});

const currentStep = ref(2); // 當前步驟為 2: 確認與付款
const selectedPayment = ref('creditCard'); // 預設選擇信用卡
const isDataLoading = ref(true);
const loadingMessage = ref('載入訂單資料中...');
const showCouponInput = ref(false); // 控制優惠碼輸入欄位顯示

// ------------------- Computed 屬性 -------------------

const finalEventTitle = computed(() => registrationDetails.value.Event.Title ? `${registrationDetails.value.Event.Title} - 確認與付款` : '活動報名');

// 總計應付金額 (直接使用 DTO 回傳的 FinalAmount)
const finalPaymentAmount = computed(() => registrationDetails.value.finalAmount);
const totalParticipants = computed(() => registrationDetails.value.Participants?.length || 0);

// 使用原生 JS 格式化日期 (修正 date-fns 錯誤)
const formattedEventDate = computed(() => {
  const startDate = registrationDetails.value.Event?.StartDate;
  if (!startDate) return '日期資訊未提供';

  const dateObj = new Date(startDate);

  try {
    // 確保格式化能正常運作
    const dateStr = dateObj.toLocaleDateString('zh-TW', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '.');
    const timeStr = dateObj.toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit', hour12: false });
    return `${dateStr} ${timeStr}`;
  } catch {
    return '日期格式錯誤';
  }
});

// ------------------- API Client -------------------
const apiClient = {
  baseUrl: 'https://localhost:7231',

  // 獲取實際訂單詳情 (使用我們設計的新 API)
  async fetchRegistrationDetails(regNo) {
    if (!regNo) {
      throw new Error("報名單號遺失，無法載入訂單。");
    }
    const url = `${this.baseUrl}/api/Registrations/${regNo}`;
    const response = await fetch(url);

    if (!response.ok) {
      const errorResult = await response.json();
      throw new Error(errorResult.message || `無法載入訂單詳情 (HTTP ${response.status})`);
    }
    return response.json();
  },

  // 模擬或實際呼叫後端 API，將訂單標記為已付款
  async markAsPaid(regNo) {
    const url = `${this.baseUrl}/api/Registrations/${regNo}/mark-paid`;
    const response = await fetch(url, { method: 'POST' });

    if (!response.ok) {
      const errorResult = await response.json();
      throw new Error(errorResult.message || '標記付款狀態失敗');
    }
    return response.json();
  }
};

// ------------------- 核心功能 -------------------

const fetchInitialData = async () => {
  isDataLoading.value = true;
  loadingMessage.value = '正在從後端載入訂單資料...';
  try {
    const data = await apiClient.fetchRegistrationDetails(registrationNo);

    registrationDetails.value = data;

    // 如果訂單已經是 PAID，則不允許再次付款
    if (data.status === '已付款') {
      alert('此訂單已完成付款，將導向成功頁面。');
      router.push({
        name: 'registration-success',
        params: { No: registrationNo },
        query: { status: data.status }
      });
      return;
    }

  } catch (error) {
    console.error('載入訂單資料失敗:', error);
    alert(`載入訂單資料失敗: ${error.message}，請檢查報名編號是否正確。`);
    // 載入失敗則導回我的報名頁
    router.push({ name: 'my-registrations' });
  } finally {
    isDataLoading.value = false;
  }
};


// 處理通用付款按鈕點擊 (僅處理線下付款和自控線上付款)
const handlePayment = async () => {
  if (!selectedPayment.value) {
    alert('請選擇一種付款方式！');
    return;
  }

  isDataLoading.value = true;
  const payment = selectedPayment.value;

  // --- 1. 線下繳費：現場繳費/超商/ATM (狀態：待付款) ---
  if (['onsite', 'atm', 'famiport'].includes(payment)) {
    loadingMessage.value = '訂單處理中，請稍候...';
    alert(`您選擇了${payment === 'onsite' ? '現場繳費' : payment === 'atm' ? 'ATM轉帳' : '超商繳費'}。訂單已成立，狀態為「待付款」。`);

    router.push({
      name: 'registration-success',
      params: { No: registrationNo },
      query: { payment: payment, status: '待付款' }
    });
    isDataLoading.value = false;

  }

  // --- 2. 自控線上繳費：信用卡/LINE Pay (狀態：已付款) ---
  else if (['creditCard', 'linepay'].includes(payment)) {
    loadingMessage.value = `正在導向 ${payment === 'creditCard' ? '信用卡' : 'LINE Pay'} 付款頁面... (模擬)`;

    try {
      // 模擬金流網關處理時間
      await new Promise(resolve => setTimeout(resolve, 1500));

      loadingMessage.value = '付款成功，通知後端更新訂單狀態中...';
      await apiClient.markAsPaid(registrationNo);

      alert('恭喜您，付款成功！');
      router.push({
        name: 'registration-success',
        params: { No: registrationNo },
        query: { payment: payment, status: '已付款' }
      });

    } catch (error) {
      console.error('付款處理失敗:', error);
      alert(`付款處理失敗: ${error.message}。`);
    } finally {
      isDataLoading.value = false;
    }
  }
  // 注意：對於 'paypal' 和 'ecpay'，我們依賴 YCreditPayboxWrapper 內部的邏輯來處理付款和導向。
};

const goBackToRegistration = () => {
  // 導回報名填寫頁
  router.push({
    name: 'registration',
    params: { no: registrationDetails.value.Event.No }
  });
};

onMounted(async () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
  await fetchInitialData();
});
</script>

<template>
  <div class="registration-page">
    <div v-if="isDataLoading" class="loading-overlay">
      <div class="loading-spinner"></div>
      <p>{{ loadingMessage }}</p>
    </div>

    <section class="registration-hero">
      <div class="overlayAbout">
        <p class="text-center m-0">確認與付款</p>
      </div>
    </section>

    <div class="container text-white mt-2 mb-5">
      <BreadCrumb :lastTitle="finalEventTitle" />
    </div>

    <div class="main-content-container">
      <div class="steps-container">
        <div class="step completed">
          <div class="step-circle">1</div>
          <div class="step-label">報名資料填寫 <i class="fa-regular fa-pen-to-square" style="color: #4CAF50;"></i></div>
        </div>
        <div class="step active">
          <div class="step-circle">2</div>
          <div class="step-label">確認與付款 <i class="fa-solid fa-cart-shopping" style="color: #007bff;"></i></div>
        </div>
        <div class="step">
          <div class="step-circle">3</div>
          <div class="step-label">報名成功 <i class="fa-solid fa-check" style="color: #3bc93d;"></i></div>
        </div>
      </div>

      <div class="main-content-layout">
        <div class="event-info-sidebar">
          <div class="coupon-section">
            <input type="text" placeholder="輸入優惠代碼" style="width: 70%;" />
            <button class="btn-coupon-apply">兌換</button>
          </div>

          <div class="payment-summary-card">
            <h4>付款金額 <span class="price-title">NT$ {{ finalPaymentAmount.toLocaleString() }}</span></h4>
            <button class="btn-link" @click="showCouponInput = !showCouponInput">
              {{ showCouponInput ? '— 收合訂單明細' : '＋ 展開訂單明細' }}
            </button>

            <table class="summary-table" v-if="showCouponInput">
              <thead>
                <tr>
                  <th>項目</th>
                  <th>數量</th>
                  <th>價格</th>
                  <th>小計</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    {{ registrationDetails.Event.Title }}<br>
                    <small class="text-muted">票券可用時間: {{ formattedEventDate }}</small>
                  </td>
                  <td>{{ totalParticipants }}</td>
                  <td>NT$ {{ registrationDetails.Event.UnitPrice.toLocaleString() }}</td>
                  <td>NT$ {{ registrationDetails.totalAmount.toLocaleString() }}</td>
                </tr>
                <tr v-if="registrationDetails.discountAmount > 0">
                  <td>優惠折扣</td>
                  <td></td>
                  <td></td>
                  <td class="text-danger">- NT$ {{ registrationDetails.discountAmount.toLocaleString() }}</td>
                </tr>
              </tbody>
            </table>

            <div class="final-payment-line">
              <span>付款金額</span>
              <span class="final-price">NT$ {{ finalPaymentAmount.toLocaleString() }}</span>
            </div>
          </div>

          <div class="refund-policy">
            <h4>📄 購票須知</h4>
            <p>1. 此活動票券一旦售出，恕不接受退票。</p>
            <p>2. 詳細活動規定請參閱官方頁面。</p>
            <p>3. 客服信箱: {{ CustomerServiceEmail }} / 客服電話: {{ CustomerServicePhone }}</p>
          </div>
        </div>

        <div class="payment-selection-form">
          <h2>請選擇付款方式</h2>

          <div class="payment-group">
            <div class="payment-group-header">線上付款 (立即繳費)</div>
            <label class="payment-option" :class="{ selected: selectedPayment === 'creditCard' }">
              <input type="radio" v-model="selectedPayment" value="creditCard" />
              <div class="payment-method-details">
                <i class="fas fa-credit-card"></i> 信用卡 - VISA / Master Card / JCB
              </div>
              <i class="fa-solid fa-check check-icon" v-if="selectedPayment === 'creditCard'"></i>
            </label>
            <label class="payment-option" :class="{ selected: selectedPayment === 'linepay' }">
              <input type="radio" v-model="selectedPayment" value="linepay" />
              <div class="payment-method-details">
                <i class="fa-brands fa-line"></i> LINE Pay
              </div>
              <i class="fa-solid fa-check check-icon" v-if="selectedPayment === 'linepay'"></i>
            </label>
            <label class="payment-option" :class="{ selected: selectedPayment === 'paypal' }">
              <input type="radio" v-model="selectedPayment" value="paypal" />
              <div class="payment-method-details">
                <i class="fa-brands fa-paypal"></i> PayPal
              </div>
              <i class="fa-solid fa-check check-icon" v-if="selectedPayment === 'paypal'"></i>
            </label>
            <label class="payment-option" :class="{ selected: selectedPayment === 'ecpay' }">
              <input type="radio" v-model="selectedPayment" value="ecpay" />
              <div class="payment-method-details">
                <img src="https://www.ecpay.com.tw/Content/themes/service/SearchIntegration/images/ecpay_logo.svg"
                  alt="ECPay Logo" width="80" style="margin-right: 15px;" /> 綠界科技
              </div>
              <i class="fa-solid fa-check check-icon" v-if="selectedPayment === 'ecpay'"></i>
            </label>
          </div>

          <div class="payment-group mt-4">
            <div class="payment-group-header">線下付款 / 其他 (需後續操作)</div>
            <label class="payment-option" :class="{ selected: selectedPayment === 'onsite' }">
              <input type="radio" v-model="selectedPayment" value="onsite" />
              <div class="payment-method-details">
                <i class="fa-solid fa-store"></i> 現場繳費 (展覽活動)
              </div>
              <i class="fa-solid fa-check check-icon" v-if="selectedPayment === 'onsite'"></i>
            </label>
            <label class="payment-option" :class="{ selected: selectedPayment === 'famiport' }">
              <input type="radio" v-model="selectedPayment" value="famiport" />
              <div class="payment-method-details">
                <i class="fa-solid fa-store"></i> 超商代碼 - 全家 FamiPort
              </div>
              <i class="fa-solid fa-check check-icon" v-if="selectedPayment === 'famiport'"></i>
            </label>
            <label class="payment-option" :class="{ selected: selectedPayment === 'atm' }">
              <input type="radio" v-model="selectedPayment" value="atm" />
              <div class="payment-method-details">
                <i class="fa-solid fa-building-columns"></i> ATM 轉帳 - 國泰世華銀行
              </div>
              <i class="fa-solid fa-check check-icon" v-if="selectedPayment === 'atm'"></i>
            </label>
          </div>

          <div v-if="['paypal', 'ecpay'].includes(selectedPayment)"
            class="mt-4 p-3 border rounded border-warning bg-light">
            <p class="text-danger small fw-bold">⚠️ **重要提醒**：點擊下方按鈕將導向金流網關，由於組件限制，付款成功後可能會導向購物車頁面
              (`/shop/paydone`)。請務必返回您的會員中心或查看郵件以確認報名狀態。</p>

            <YCreditPayboxWrapper :total-amount="finalPaymentAmount"
              :grouped-items="[{ name: registrationDetails.Event.Title, items: registrationDetails.Participants.map(p => ({ quantity: 1, product: { name: p.Name, price: registrationDetails.Event.UnitPrice } })) }]"
              :registration-no="registrationNo" class="mt-3" />
          </div>

          <div class="form-navigation mt-5">
            <button class="btn-secondary" @click="goBackToRegistration" :disabled="isDataLoading">上一步</button>

            <button v-if="['onsite', 'atm', 'famiport', 'creditCard', 'linepay'].includes(selectedPayment)"
              class="btn-primary" @click="handlePayment" :disabled="isDataLoading || !selectedPayment">
              {{ ['onsite', 'atm', 'famiport'].includes(selectedPayment) ? '確認訂單' : '前往付款' }} (NT$ {{
                finalPaymentAmount.toLocaleString() }})
            </button>
          </div>

        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 樣式部分保持不變 */
.registration-page {
  font-family: Arial, "Helvetica Neue", Helvetica, sans-serif;
  background-color: transparent;
}

.registration-hero {
  position: relative;
  width: 100%;
  height: 350px;
  background-image: url(https://images.pexels.com/photos/7269452/pexels-photo-7269452.jpeg);
  background-repeat: no-repeat;
  background-position: center bottom;
  background-size: cover;
  background-attachment: fixed;
}

.overlayAbout {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(107, 107, 107, 0.082);
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  font-size: 40px;
  font-weight: 500;
  text-align: center;
  letter-spacing: 15px;
}

.container {
  max-width: 1200px;
  margin-left: auto;
  margin-right: auto;
}

.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  z-index: 1001;
  color: #007bff;
  font-size: 18px;
  font-weight: bold;
}

.loading-spinner {
  border: 4px solid #f3f3f3;
  border-top: 4px solid #007bff;
  border-radius: 50%;
  width: 30px;
  height: 30px;
  animation: spin 1s linear infinite;
  margin-bottom: 10px;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}

.main-content-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 20px;
  background-color: transparent;
}

.steps-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 30px 0;
  margin-bottom: 30px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.05);
}

.step {
  display: flex;
  align-items: center;
  position: relative;
  flex: 1;
  max-width: 300px;
}

.step:not(:last-child)::after {
  content: '';
  position: absolute;
  top: 14px;
  left: 100%;
  height: 2px;
  width: 100%;
  background-color: #ccc;
  z-index: 1;
}

.step-circle {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background-color: #ccc;
  color: white;
  display: flex;
  justify-content: center;
  align-items: center;
  font-weight: bold;
  z-index: 2;
  margin-right: 10px;
}

.step.active .step-circle {
  background-color: #007bff;
}

.step.completed .step-circle {
  background-color: #4CAF50;
}

.step-label {
  font-size: 16px;
  color: #333;
  font-weight: 500;
}

.step.active .step-label {
  color: #007bff;
}

.main-content-layout {
  display: flex;
  gap: 30px;
  margin-top: 30px;
}

.event-info-sidebar {
  flex: 0 0 400px;
  background-color: white;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
  height: auto;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  padding: 20px;
}

.payment-selection-form {
  flex: 1;
  background-color: white;
  padding: 30px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.payment-selection-form h2 {
  border-bottom: 2px solid #e0e0e0;
  padding-bottom: 15px;
  margin-bottom: 20px;
}

/* --- 側邊欄付款摘要樣式 --- */
.coupon-section {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #eee;
}

.coupon-section input {
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  flex-grow: 1;
}

.btn-coupon-apply {
  background-color: #ccc;
  color: #fff;
  padding: 10px 15px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold;
  transition: background-color .2s;
}

.btn-coupon-apply:hover {
  background-color: #a0a0a0;
}

.payment-summary-card h4 {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 5px;
}

.payment-summary-card .price-title {
  font-size: 24px;
  color: #d9534f;
}

.btn-link {
  background: none;
  border: none;
  color: #007bff;
  text-decoration: none;
  cursor: pointer;
  font-size: 14px;
  margin-bottom: 15px;
  display: block;
  text-align: right;
  padding: 0;
}

.summary-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 15px;
  font-size: 14px;
}

.summary-table th,
.summary-table td {
  padding: 8px 0;
  text-align: right;
  border-bottom: 1px solid #eee;
}

.summary-table th:first-child,
.summary-table td:first-child {
  text-align: left;
}

.summary-table thead th {
  font-weight: bold;
  color: #666;
  border-bottom: 2px solid #ccc;
}

.summary-table td.text-danger {
  color: #d9534f;
  font-weight: bold;
}

.final-payment-line {
  display: flex;
  justify-content: space-between;
  padding-top: 15px;
  margin-top: 10px;
  border-top: 1px solid #ccc;
  font-weight: bold;
  font-size: 20px;
}

.final-price {
  color: #d9534f;
}

.refund-policy {
  padding: 15px 0;
  border-top: 1px solid #eee;
  margin-top: 20px;
  font-size: 14px;
  color: #666;
}

.refund-policy h4 {
  font-size: 16px;
  color: #333;
  margin-bottom: 10px;
}

/* --- 付款方式選擇樣式 --- */
.payment-group-header {
  font-size: 18px;
  font-weight: bold;
  color: #333;
  margin-bottom: 15px;
  border-left: 4px solid #007bff;
  padding-left: 10px;
}

.payment-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  margin-bottom: 10px;
  cursor: pointer;
  transition: all 0.2s;
  position: relative;
}

.payment-option:hover {
  border-color: #007bff;
}

.payment-option.selected {
  border: 2px solid #007bff;
  background-color: #f0f8ff;
}

.payment-option input[type="radio"] {
  display: none;
}

.payment-method-details {
  display: flex;
  align-items: center;
  flex-grow: 1;
  font-size: 16px;
  font-weight: 500;
}

.payment-method-details i {
  font-size: 24px;
  margin-right: 15px;
  color: #007bff;
}

.payment-method-details .fa-line {
  color: #00c300;
}

.payment-method-details .fa-store {
  color: #733db1;
}

.payment-method-details .fa-building-columns {
  color: #4CAF50;
}

.check-icon {
  color: #007bff;
  font-size: 20px;
  margin-left: 10px;
}


/* --- 導航按鈕 --- */
.form-navigation {
  display: flex;
  justify-content: flex-end;
  /* 靠右對齊 */
  gap: 15px;
  padding-top: 30px;
  border-top: 1px solid #eee;
  margin-top: 30px;
}

.btn-primary,
.btn-secondary {
  padding: 12px 30px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  font-weight: bold;
  transition: background-color 0.2s;
}

.btn-primary {
  background-color: #007bff;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background-color: #0056b3;
}

.btn-primary:disabled {
  background-color: #a0c9ef;
  cursor: not-allowed;
}

.btn-secondary {
  background-color: #f0f0f0;
  color: #666;
  border: 1px solid #ccc;
}

.btn-secondary:hover:not(:disabled) {
  background-color: #e0e0e0;
}

/* 確保 CreditPaybox 內部樣式與主頁面不衝突 */
.bg-light {
  background-color: #f8f9fa !important;
}

.border-warning {
  border-color: #ffc107 !important;
}

.fw-bold {
  font-weight: bold !important;
}
</style>
