<script setup>
import BreadCrumb from "../../components/BreadCrumb.vue";
import { ref, computed, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter();
const route = useRoute();

// 1. 確保 registrationNo 被正確初始化 (使用路由參數 :No)
const registrationNo = ref(route.params.No || null);

// 檢查報名編號是否遺失
if (!registrationNo.value) {
  console.warn('⚠️ 缺少報名編號 (route.params.No)。無法載入訂單詳情。');
}

// 沿用 registrationview.vue 的 API 客戶端結構
const apiClient = {
  getAuthToken: () => localStorage.getItem('token'),
  baseUrl: 'https://localhost:7231',

  /**
   * 從後端 API 根據 RegistrationNo 獲取報名/訂單詳情。
   * 修正：根據使用者提供的 JSON 結構進行精確的欄位映射。
   */
  async fetchRegistrationDetails(regNo) {
    if (!regNo) {
      throw new Error('API 呼叫失敗：報名編號為空。');
    }

    const url = `${this.baseUrl}/api/Registrations/${regNo}`;
    const token = this.getAuthToken();

    try {
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        if (response.status === 404) throw new Error(`報名編號 ${regNo} 不存在。`);
        const errorResult = await response.json();
        console.error("報名詳情 API 錯誤詳情:", errorResult);
        throw new Error(errorResult.detail || errorResult.title || `載入訂單資料失敗 (HTTP ${response.status})`);
      }

      const result = await response.json();

      // 由於 API 回傳的頂層就是報名資料，我們直接使用 result
      const regData = result;

      // 報名人數 (quantity) 從 participants 陣列的長度取得
      const quantity = regData.participants ? regData.participants.length : 1;

      // 檢查 event 物件是否存在，用於抓取活動詳情
      const eventData = regData.event || {};

      // *** 這是根據 JSON 結構修正後的欄位映射部分 ***
      return {
        registrationNo: regData.registrationNo,
        eventNo: regData.eventNo,

        // 活動名稱：從 event.title 取得
        title: eventData.title || '活動名稱未提供',

        // 單價：從 event.fee 取得
        unitPrice: eventData.fee || 0,

        // 報名人數：從 participants 陣列長度取得
        quantity: quantity,

        // 總金額：從頂層 totalAmount 或 finalAmount 取得
        totalAmount: regData.totalAmount || regData.finalAmount || 0,

        // 日期：從 event.startDate 取得
        date: eventData.startDate || '日期資訊未提供',

        // 地點：從 event.location 取得
        location: eventData.location || '地點資訊未提供',

        // 圖片：從 event.image 取得
        image: eventData.image || 'https://images.pexels.com/photos/1761279/pexels-photo-1761279.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',

        // 聯絡人：從 participants 陣列的第一位取得
        contactName: (regData.participants && regData.participants[0]) ? regData.participants[0].name : '未提供',
      };
      // **********************************

    } catch (error) {
      console.error("載入報名詳情失敗:", error.message);
      throw new Error(`無法載入訂單資訊: ${error.message}`);
    }
  },

  /**
   * 處理付款提交 (此處為示意，需串接金流服務)
   */
  async submitPayment(regNo, paymentMethod) {
    // 這裡需要串接導向金流服務的 API
    const url = `${this.baseUrl}/api/Payments/Submit`;
    const token = this.getAuthToken();

    const payload = {
      registrationNo: regNo,
      paymentMethod: paymentMethod,
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorResult = await response.json();
      throw new Error(errorResult.detail || errorResult.title || '支付提交失敗');
    }

    const result = await response.json();

    // 假設後端回傳一個導向的 URL (如果是線上金流)
    if (paymentMethod === 'ecpay_credit' || paymentMethod === 'paypal') {
      const gatewayUrl = result.redirectUrl;
      if (gatewayUrl) {
        // *** 實際導向金流服務商 ***
        window.location.href = gatewayUrl;
        return { success: true, message: "導向金流頁面...", action: 'redirect_gateway' };
      }
    }

    // 如果是現場繳費 (onsite)
    if (paymentMethod === 'onsite') {
      return { success: true, message: "已選擇現場付款。", action: 'redirect_success' };
    }

    return result;
  }
};

// 狀態管理
const eventDetails = ref({});
const isDataLoading = ref(true);
const loadingMessage = ref('載入訂單與活動詳情中...');
const currentStep = ref(2);

// 支付頁特有狀態
const selectedPaymentMethod = ref('ecpay_credit');
const isDetailCollapsed = ref(false);
const isCreditCardInfoVisible = computed(() => selectedPaymentMethod.value === 'ecpay_credit');

// Computed Properties
const finalEventTitle = computed(() => eventDetails.value.title ? `${eventDetails.value.title} - 確認與付款` : '活動確認與付款');
const totalAmount = computed(() => eventDetails.value.totalAmount || 0);

// 支付方式列表
const paymentMethods = ref([
  { id: 'ecpay_credit', name: '線上付款 (信用卡 / ATM)', provider: '綠界科技 ECPay', icon: 'fa-solid fa-credit-card', category: '線上付款' },
  { id: 'paypal', name: 'PayPal', provider: 'PayPal', icon: 'fa-brands fa-paypal', category: '線上付款' },
  { id: 'onsite', name: '現場繳費', provider: '活動當天', icon: 'fa-solid fa-money-bill-wave', category: '線下付款' },
]);


// ------------------- 核心功能: 載入數據 -------------------
const fetchInitialData = async () => {
  // 檢查 registrationNo 是否存在
  if (!registrationNo.value) {
    // 此處不應該執行，因為 onMounted 已經處理了此檢查
    return;
  }

  isDataLoading.value = true;
  loadingMessage.value = '載入報名與活動資料中...';
  try {
    // 使用 ref 的值
    const data = await apiClient.fetchRegistrationDetails(registrationNo.value);

    if (!data) throw new Error('報名資料載入失敗');
    eventDetails.value = data;

  } catch (error) {
    alert(`資料載入失敗: ${error.message}，請聯絡客服。`);
  } finally {
    isDataLoading.value = false;
  }
};

// 處理付款提交
const handlePaymentSubmit = async () => {
  if (!selectedPaymentMethod.value) {
    alert('請選擇一種支付方式！');
    return;
  }
  if (totalAmount.value === 0) {
    alert('訂單金額為零，無需支付。請直接聯絡客服確認報名結果。');
    return;
  }

  isDataLoading.value = true;
  loadingMessage.value = '處理支付中...';

  try {
    // 使用 ref 的值
    const result = await apiClient.submitPayment(registrationNo.value, selectedPaymentMethod.value);

    if (result.action === 'redirect_success') {
      alert(`訂單 ${registrationNo.value} 提交成功，將前往成功頁面。`);

      setTimeout(() => {
        router.push({ name: 'registration-success', params: { No: registrationNo.value } });
      }, 1000);
    }
    else if (result.action === 'redirect_gateway') {
      loadingMessage.value = '已導向金流服務商，請稍候...';
      // 頁面已跳轉，無需將 isDataLoading.value 設為 false
      return;
    }

  } catch (error) {
    console.error("支付提交錯誤:", error.message);
    alert(`支付發生錯誤: ${error.message}，請聯絡本館客服。`);
  } finally {
    isDataLoading.value = false;
  }
};

onMounted(async () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // 確保有編號才執行載入
  if (registrationNo.value) {
    await fetchInitialData();
  } else {
    // 如果連 onMounted 都沒有編號，發出警報並導向
    alert('錯誤：缺少報名編號。將導向首頁。');
    router.push({ name: 'home' });
  }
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
        <p class="text-center m-0">活動報名</p>
      </div>
    </section>
    <div class="container text-white mt-2 mb-5">
      <BreadCrumb :lastTitle="finalEventTitle" />
    </div>

    <div class="main-content-container">
      <div class="steps-container">
        <div :class="['step', { completed: currentStep > 1 }]">
          <div class="step-circle">1</div>
          <div class="step-label">報名資料填寫 <i class="fa-regular fa-pen-to-square" style="color: #4CAF50;"></i></div>
        </div>
        <div :class="['step', { active: currentStep === 2 }, { completed: currentStep > 2 }]">
          <div class="step-circle">2</div>
          <div class="step-label">確認與付款 <i class="fa-solid fa-cart-shopping" style="color: #FFD43B;"></i></div>
        </div>
        <div :class="['step', { active: currentStep === 3 }, { completed: currentStep > 3 }]">
          <div class="step-circle">3</div>
          <div class="step-label">報名成功 <i class="fa-solid fa-check" style="color: #3bc93d;"></i></div>
        </div>
      </div>

      <div v-if="registrationNo" class="main-content-layout">

        <div class="event-info-sidebar">
          <img :src="eventDetails.image" :alt="eventDetails.title || '活動圖片'" class="event-image" />
          <div class="event-details">
            <h4>{{ eventDetails.title || '載入中...' }}</h4>
            <p class="event-meta">🗓️ {{ eventDetails.date }}</p>
            <p class="event-meta">📍 {{ eventDetails.location }}</p>
            <hr />
            <div class="summary-section">
              <h4>報名資訊</h4>
              <div class="summary-item">
                <span>報名人數：</span>
                <span>{{ eventDetails.quantity || 0 }} 名</span>
              </div>
              <div class="summary-item total">
                <span>活動費用（每名）：</span>
                <span>NT$ {{ (eventDetails.unitPrice || 0).toLocaleString() }}</span>
              </div>
              <div class="summary-item total-amount">
                <span>費用總計</span>
                <span class="price">NT$ {{ totalAmount.toLocaleString() }}</span>
              </div>
            </div>
            <hr />
            <div class="refund-policy">
              <h4>📄 購票須知</h4>
              <p>1. 此活動票券一旦售出，恕不接受退票。</p>
              <p>2. 詳細活動規定請參閱官方頁面。</p>
            </div>
          </div>
        </div>

        <div class="registration-form payment-form">
          <h2>2. 報名確認與付款</h2>
          <div class="alert-success mb-4">
            ✅ 訂單 **{{ registrationNo }}** 已成立。請完成付款以確認報名。
          </div>

          <div :class="['accordion-item', { 'is-open': isDetailCollapsed }]">
            <div class="accordion-header" @click="isDetailCollapsed = !isDetailCollapsed">
              <h3>🛒 訂單明細</h3>
              <i :class="['fas', isDetailCollapsed ? 'fa-chevron-up' : 'fa-chevron-down']"></i>
            </div>
            <div class="accordion-content" :style="{ 'max-height': isDetailCollapsed ? '500px' : '0' }">
              <div class="detail-content-inner">
                <div class="summary-item detail-header">
                  <span>項目</span>
                  <span>數量 / 單價</span>
                </div>
                <div class="summary-item">
                  <span>{{ eventDetails.title || '活動項目' }}</span>
                  <span>{{ eventDetails.quantity || 0 }} x NT$ {{ (eventDetails.unitPrice || 0).toLocaleString()
                    }}</span>
                </div>
                <hr class="detail-hr" />
                <div class="summary-item total-amount">
                  <span>費用總計</span>
                  <span class="price">NT$ {{ totalAmount.toLocaleString() }}</span>
                </div>
                <p class="contact-info">訂單編號: {{ registrationNo }} | 聯絡人：{{ eventDetails.contactName || '載入中...' }}</p>
              </div>
            </div>
          </div>

          <div class="form-section payment-section">
            <h4>💳 選擇支付方式</h4>
            <div class="payment-options-list">
              <div v-for="method in paymentMethods" :key="method.id"
                :class="['payment-option', { 'selected': selectedPaymentMethod === method.id }]"
                @click="selectedPaymentMethod = method.id">
                <input type="radio" :id="method.id" :value="method.id" v-model="selectedPaymentMethod"
                  class="radio-input" />
                <label :for="method.id" class="radio-label">
                  <i :class="[method.icon, 'payment-icon']"></i>
                  <div class="option-details">
                    <span class="option-name">{{ method.name }}</span>
                    <small class="provider-name">{{ method.provider }}</small>
                  </div>
                </label>
              </div>

              <div v-if="isCreditCardInfoVisible" class="credit-card-info-accordion">
                <div class="credit-card-content">
                  <h5>信用卡支付說明 (綠界科技)：</h5>
                  <p>1. 點擊「確認支付」後，系統將導引至綠界科技的安全金流服務頁面。</p>
                  <p>2. 您可選擇使用 **Visa, MasterCard, JCB** 信用卡進行一次性或分期付款 (若活動有開放)。</p>
                  <p>3. 請確保您的網路連線安全，並於時限內完成付款。</p>
                </div>
              </div>
            </div>
          </div>

          <div class="form-navigation">
            <button class="btn-secondary"
              @click="router.push({ name: 'registration', params: { no: eventDetails.eventNo || '123' } })"
              :disabled="isDataLoading">
              返回上一步 (修改資料)
            </button>
            <button class="btn-primary" @click="handlePaymentSubmit"
              :disabled="isDataLoading || !selectedPaymentMethod || totalAmount === 0">
              {{ isDataLoading ? '處理中...' : `確認並支付 NT$ ${totalAmount.toLocaleString()}` }}
            </button>
          </div>
        </div>
      </div>
      <div v-else class="alert-warning text-center p-5">
        <h4>🔴 訂單載入失敗</h4>
        <p>您似乎是直接訪問了此頁面，請先回到活動頁面完成報名步驟。</p>
        <button class="btn-primary" @click="router.push({ name: 'home' })">返回首頁</button>
      </div>
    </div>

    <div v-if="false" class="login-modal-overlay"></div>
  </div>
</template>

<style scoped>
.registration-page {
  font-family: Arial, "Helvetica Neue", Helvetica, sans-serif;
  background-color: transparent
}

.registration-hero {
  position: relative;
  width: 100%;
  height: 450px;
  background-image: url(https://images.pexels.com/photos/7269452/pexels-photo-7269452.jpeg);
  background-repeat: no-repeat;
  background-position: center bottom;
  background-size: cover;
  background-attachment: fixed
}

.overlayAbout {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(107, 107, 107, .082);
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  font-size: 60px;
  font-weight: 500;
  text-align: center;
  letter-spacing: 20px
}

.container {
  max-width: 1200px;
  margin-left: auto;
  margin-right: auto
}

.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, .9);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  z-index: 1001;
  color: #007bff;
  font-size: 18px;
  font-weight: bold
}

.loading-spinner {
  border: 4px solid #f3f3f3;
  border-top: 4px solid #007bff;
  border-radius: 50%;
  width: 30px;
  height: 30px;
  animation: spin 1s linear infinite;
  margin-bottom: 10px
}

@keyframes spin {
  0% {
    transform: rotate(0deg)
  }

  100% {
    transform: rotate(360deg)
  }
}

.main-content-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 20px;
  background-color: transparent
}

.steps-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 30px 0;
  margin-bottom: 30px;
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, .05)
}

.step {
  display: flex;
  align-items: center;
  position: relative;
  flex: 1;
  max-width: 300px
}

.step:not(:last-child)::after {
  content: '';
  position: absolute;
  top: 14px;
  left: 100%;
  height: 2px;
  width: 100%;
  background-color: #ccc;
  z-index: 1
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
  margin-right: 10px
}

.step.active .step-circle {
  background-color: #007bff
}

.step.completed .step-circle {
  background-color: #4CAF50
}

.step-label {
  font-size: 16px;
  color: #333;
  font-weight: 500
}

.step.active .step-label {
  color: #007bff
}

.main-content-layout {
  display: flex;
  gap: 30px;
  margin-top: 30px;
  flex-direction: row;
}

.event-info-sidebar {
  flex: 0 0 350px;
  background-color: white;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
  height: auto;
  box-shadow: 0 2px 4px rgba(0, 0, 0, .05);
}

.registration-form {
  flex: 1;
  background-color: white;
  padding: 30px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, .05);
}

.event-image {
  width: 100%;
  height: auto;
  object-fit: cover
}

.event-details,
.summary-section,
.refund-policy {
  padding: 15px
}

.event-details h4 {
  margin-top: 0;
  color: #333
}

.event-meta {
  font-size: 14px;
  color: #666
}

hr {
  border: none;
  border-top: 1px solid #eee;
  margin: 15px 0
}

.registration-form h2 {
  border-bottom: 2px solid #e0e0e0;
  padding-bottom: 15px;
  margin-bottom: 20px
}

.registration-form h4 {
  margin-top: 30px;
  margin-bottom: 15px;
  font-size: 20px;
  color: #733db1
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-size: 15px
}

.summary-item.total-amount {
  font-weight: bold;
  font-size: 18px;
  color: #d9534f;
  margin-top: 10px
}

.summary-item.total-amount .price {
  font-size: 20px
}

.form-navigation {
  display: flex;
  justify-content: flex-end;
  gap: 15px;
  padding-top: 30px;
  border-top: 1px solid #eee;
  margin-top: 30px
}

.btn-primary,
.btn-secondary {
  padding: 10px 25px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  font-weight: bold;
  transition: background-color .2s
}

.btn-primary {
  background-color: #007bff;
  color: white
}

.btn-primary:hover {
  background-color: #0056b3
}

.btn-primary:disabled {
  background-color: #a0c9ef;
  cursor: not-allowed
}

.btn-secondary {
  background-color: #f0f0f0;
  color: #666;
  border: 1px solid #ccc
}

.btn-secondary:hover {
  background-color: #e0e0e0
}

.payment-form h2 {
  color: #007bff;
}

.accordion-item {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  margin-bottom: 25px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.accordion-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background-color: #f8f9fa;
  cursor: pointer;
  transition: background-color 0.2s;
}

.accordion-header:hover {
  background-color: #f1f3f5;
}

.accordion-header h3 {
  margin: 0;
  font-size: 18px;
  color: #333;
  display: flex;
  align-items: center;
}

.accordion-header i {
  transition: transform 0.3s ease;
  color: #666;
}

.accordion-item:not(.is-open) .accordion-header i {
  transform: rotate(180deg);
}

.accordion-content {
  transition: max-height 0.3s ease-in-out;
  max-height: 0;
  overflow: hidden;
  background-color: #fff;
}

.accordion-item.is-open .accordion-content {
  max-height: 500px !important;
}

.detail-content-inner {
  padding: 20px;
}

.detail-hr {
  border: none;
  border-top: 1px dashed #e0e0e0;
  margin: 15px 0;
}

.contact-info {
  text-align: right;
  font-size: 13px;
  color: #888;
  margin-top: 10px;
}

.summary-item.detail-header {
  font-weight: bold;
  color: #555;
  border-bottom: 1px solid #eee;
  padding-bottom: 5px;
  margin-bottom: 10px;
}

.alert-warning {
  padding: 10px;
  margin-bottom: 15px;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 500;
  background-color: #fff3cd;
  border: 1px solid #ffeeba;
  color: #856404;
}

.alert-success {
  padding: 10px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  background-color: #d4edda;
  border: 1px solid #c3e6cb;
  color: #155724;
}

.payment-section {
  margin-top: 30px;
  border-top: 1px solid #eee;
  padding-top: 15px;
}

.payment-options-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.payment-option {
  cursor: pointer;
  border: 1px solid #ccc;
  border-radius: 8px;
  padding: 15px;
  transition: all 0.2s;
  background-color: #fff;
  display: flex;
  align-items: center;
}

.payment-option:hover {
  border-color: #007bff;
  box-shadow: 0 0 5px rgba(0, 123, 255, 0.1);
}

.payment-option.selected {
  border: 2px solid #007bff;
  background-color: #e6f7ff;
}

.radio-input {
  display: none;
}

.radio-label {
  display: flex;
  align-items: center;
  cursor: pointer;
  width: 100%;
  margin-bottom: 0;
}

.payment-icon {
  font-size: 22px;
  margin-right: 15px;
  width: 30px;
  text-align: center;
  color: #007bff;
}

.option-details {
  display: flex;
  flex-direction: column;
}

.option-name {
  font-weight: 600;
  color: #333;
  font-size: 16px;
}

.provider-name {
  font-size: 12px;
  color: #888;
}

.credit-card-info-accordion {
  margin: 5px 0 15px;
  background-color: #f7f7f7;
  border: 1px solid #eee;
  border-radius: 8px;
  overflow: hidden;
}

.credit-card-content {
  padding: 15px;
  font-size: 14px;
}

.credit-card-content h5 {
  font-size: 15px;
  color: #007bff;
  margin-top: 0;
  margin-bottom: 10px;
  font-weight: bold;
}

.credit-card-content p {
  margin-bottom: 5px;
  line-height: 1.6;
  color: #555;
}
</style>
