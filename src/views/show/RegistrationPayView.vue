<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import BreadCrumb from "../../components/BreadCrumb.vue";
import YCreditPayboxWrapper from "../../components/YCreditPayboxWrapper.vue";

const formatEventDate = (startDateStr, endDateStr) => {
  const startDate = startDateStr ? new Date(startDateStr) : null;
  const endDate = endDateStr ? new Date(endDateStr) : null;
  if (!startDate || isNaN(startDate) || !endDate || isNaN(endDate)) {
    return '日期資訊未提供';
  }

  const timeOptions = { hour: '2-digit', minute: '2-digit' };
  const startTime = startDate.toLocaleTimeString([], timeOptions);
  const endTime = endDate.toLocaleTimeString([], timeOptions);

  // 檢查是否為同一天 (只比較日期部分)
  const isSameDay = startDate.toLocaleDateString() === endDate.toLocaleDateString();

  if (isSameDay) {
    // 同一天：只顯示一次日期 + 時間範圍
    return `${startDate.toLocaleDateString()} ${startTime} - ${endTime}`;
  } else {
    // 跨日：顯示完整的日期時間範圍
    const startFull = `${startDate.toLocaleDateString()} ${startTime}`;
    const endFull = `${endDate.toLocaleDateString()} ${endTime}`;
    return `${startFull} - ${endFull}`;
  }
};


// --- 1. 路由相關設定 ---
const router = useRouter();
const route = useRoute();

const registrationNo = ref(route.params.No || null);

if (!registrationNo.value) {
  console.warn('⚠️ 缺少報名編號 (route.params.No)。無法載入訂單詳情。');
}

// --- 2. 外部 API 客戶端定義 (可考慮移到獨立檔案) ---
const apiClient = {
  getAuthToken: () => localStorage.getItem('token'),
  baseUrl: 'https://localhost:7231',

  /**
   * 取得報名與活動詳情
   */
  async fetchRegistrationDetails(regNo) {
    if (!regNo) {
      throw new Error('API 呼叫失敗：報名編號為空。');
    }

    const url = `${this.baseUrl}/api/Registrations/${regNo}`;
    const token = this.getAuthToken();

    try {
      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!response.ok) {
        if (response.status === 404) throw new Error(`報名編號 ${regNo} 不存在。`);
        const errorText = await response.text();
        let errorResult = {};
        try { errorResult = JSON.parse(errorText); } catch { }

        console.error("報名詳情 API 錯誤詳情:", errorResult);
        throw new Error(errorResult.detail || errorResult.title || `載入訂單資料失敗 (HTTP ${response.status})`);
      }

      const regData = await response.json();
      const quantity = regData.participants ? regData.participants.length : 1;
      const eventData = regData.event || {};

      // 應用新的日期格式化函式
      const formattedDate = formatEventDate(eventData.startDate, eventData.endDate);

      // 模擬金流組件所需的 groupedItems 格式
      const groupedItemsData = [{
        items: [{
          product: {
            name: eventData.title || '活動報名費',
            price: eventData.fee || 0
          },
          quantity: quantity
        }]
      }];

      return {
        registrationNo: regData.registrationNo,
        eventNo: regData.eventNo,
        title: eventData.title || '活動名稱未提供',
        unitPrice: eventData.fee || 0,
        quantity: quantity,
        totalAmount: regData.totalAmount || regData.finalAmount || 0,
        date: formattedDate, // 使用格式化後的日期
        location: eventData.location || '地點資訊未提供',
        image: eventData.image || 'https://images.pexels.com/photos/1761279/pexels-photo-1761279.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
        contactName: (regData.participants && regData.participants[0]) ? regData.participants[0].name : '未提供',
        groupedItems: groupedItemsData
      };
    } catch (error) {
      console.error("載入報名詳情失敗:", error.message);
      throw new Error(`無法載入訂單資訊: ${error.message}`);
    }
  },

  /**
   * 處理付款提交 (現場繳費或線上支付成功後的回傳)
   */
  async submitPayment(regNo, paymentMethod, transactionId = null, paymentDetails = null) {
    const url = `${this.baseUrl}/api/Payments/Submit`;
    const token = this.getAuthToken();
    const payload = {
      registrationNo: regNo,
      paymentMethod: paymentMethod,
      TransactionId: transactionId,
      PaymentDetails: paymentDetails,
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(payload)
    });

    if (response.status === 204 || response.status === 205) {
      return { success: true, message: '支付狀態更新成功，準備跳轉。', action: 'redirect_success' };
    }

    if (!response.ok) {
      let errorResult = {};
      try { errorResult = await response.json(); } catch (e) {
        console.error("嘗試解析 API 錯誤回應 JSON 失敗:", e);
      }
      throw new Error(errorResult.detail || errorResult.title || `支付提交失敗 (HTTP ${response.status})`);
    }

    try {
      await response.json(); // 嘗試解析 JSON，但如果後端返回空 (200 OK 沒內容) 則會失敗
      return { success: true, message: '提交成功並收到回應。', action: 'redirect_success' };
    } catch (e) {
      // 捕獲 JSON 解析失敗，但 HTTP 狀態碼是 OK 的情況
      console.warn("API 回應格式警告 (200 OK but bad body):", e);
      return { success: true, message: 'API 回應格式警告，但視為成功。', action: 'redirect_success' };
    }
  }
};

// --- 3. 狀態管理 ---
const eventDetails = ref({});
const isDataLoading = ref(true);
const loadingMessage = ref('載入訂單與活動詳情中...');
const currentStep = ref(2); // 報名流程步驟
const selectedPaymentMethod = ref('onsite'); // 預設選擇現場繳費
const isDetailCollapsed = ref(true); // 訂單明細摺疊狀態，預設展開以顯示更多資訊

const paymentMethods = ref([
  { id: 'online', name: '線上支付 (信用卡 / PayPal)', provider: '綠界科技 ECPay & PayPal', icon: 'fa-solid fa-wallet', category: '線上付款' },
  { id: 'onsite', name: '現場繳費', provider: '活動當天', icon: 'fa-solid fa-money-bill-wave', category: '線下付款' },
]);

// --- 4. 計算屬性 ---
const finalEventTitle = computed(() => eventDetails.value.title ? `${eventDetails.value.title}` : '活動確認與付款');
const totalAmount = computed(() => eventDetails.value.totalAmount || 0);
const isPayboxWrapperVisible = computed(() => selectedPaymentMethod.value === 'online');

// --- 5. 函數邏輯 ---

/**
 * 載入訂單初始資料
 */
const fetchInitialData = async () => {
  if (!registrationNo.value) {
    return;
  }

  isDataLoading.value = true;
  loadingMessage.value = '載入報名與活動資料中...';
  try {
    const data = await apiClient.fetchRegistrationDetails(registrationNo.value);
    if (!data) throw new Error('報名資料載入失敗');
    eventDetails.value = data;
  } catch (error) {
    alert(`資料載入失敗: ${error.message}，請聯絡客服。`);
    router.push({ name: 'home' });
  } finally {
    isDataLoading.value = false;
  }
};

/**
 * 處理來自 YCreditPayboxWrapper 的線上支付成功回調
 */
const handlePaymentSuccessFromPaypal = async (detail) => {
  isDataLoading.value = true;
  loadingMessage.value = '線上支付成功，正在更新訂單狀態...';

  const transactionId = detail?.orderID || detail?.id;
  if (!transactionId) {
    alert("線上支付成功，但缺少交易編號，請截圖聯絡客服。");
    isDataLoading.value = false;
    return;
  }

  try {
    const result = await apiClient.submitPayment(
      registrationNo.value,
      'online',
      transactionId,
      JSON.stringify(detail) // 將完整的 PayPal 細節 JSON 化後傳遞給後端 PaymentDetails
    );

    if (result.action === 'redirect_success') {
      // 這裡跳轉到 memberShows 可能有誤，應該是 registration-success
      router.push({ name: 'registration-success', params: { no: registrationNo.value } });
    }
  } catch (error) {
    console.error("線上繳費狀態更新錯誤:", error.message);
    alert(`線上繳費狀態更新發生錯誤: ${error.message}，請聯絡本館客服。`);
  } finally {
    isDataLoading.value = false;
  }
};


/**
 * 處理付款提交 (僅處理 'onsite' 選項)
 */
const handlePaymentSubmit = async () => {
  if (totalAmount.value === 0) {
    alert('訂單金額為零，無需支付。將自動確認報名。');
    // 零元訂單，直接導向成功頁面
    router.push({ name: 'registration-success', params: { no: registrationNo.value } });
    return;
  }

  // 線上支付：提示使用者點擊金流元件按鈕
  if (selectedPaymentMethod.value === 'online') {
    alert('請點擊您選擇的線上金流服務商提供的按鈕來完成付款。');
    return;
  }

  // 處理現場繳費 (onsite)
  if (selectedPaymentMethod.value === 'onsite') {
    isDataLoading.value = true;
    loadingMessage.value = '處理現場繳費提交中...';

    try {
      // 現場繳費，不傳遞 transactionId 或 paymentDetails
      const result = await apiClient.submitPayment(registrationNo.value, selectedPaymentMethod.value);

      if (result.action === 'redirect_success') {
        router.push({ name: 'registration-success', params: { no: registrationNo.value } });
      }
    } catch (error) {
      console.error("現場繳費提交錯誤:", error.message);
      alert(`現場繳費提交發生錯誤: ${error.message}，請聯絡本館客服。`);
    } finally {
      isDataLoading.value = false;
    }
  }
};

// --- 6. 生命週期鉤子 ---
onMounted(async () => {
  window.scrollTo({ top: 0, behavior: "auto" });
  if (registrationNo.value) {
    await fetchInitialData();
  } else {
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

    <div class="container registration-main-content">
      <div class="steps-container">

        <div :class="['step', { completed: currentStep > 1 }]">
          <div class="step-circle">1</div>
          <div class="step-label">報名資料填寫 <i class="fa-regular fa-pen-to-square"></i></div>
        </div>

        <div class="step-line" :class="{ completed: currentStep > 1 }"></div>

        <div :class="['step', { active: currentStep === 2 }, { completed: currentStep > 2 }]">
          <div class="step-circle">2</div>
          <div class="step-label">確認與付款 <i class="fa-solid fa-credit-card"></i></div>
        </div>

        <div class="step-line" :class="{ completed: currentStep > 2 }"></div>

        <div :class="['step', { active: currentStep === 3 }, { completed: currentStep > 3 }]">
          <div class="step-circle">3</div>
          <div class="step-label">報名成功 <i class="fa-solid fa-check"></i></div>
        </div>
      </div>

      <div v-if="registrationNo" class="main-content-layout">
        <div class="event-info-sidebar">
          <img :src="eventDetails.image" :alt="eventDetails.title || '活動圖片'" class="event-image" />
          <div class="event-details">
            <h4>{{ eventDetails.title || '載入中...' }}</h4>
            <p class="event-meta"><i class="fa-solid fa-location-dot" style="color: #ff5449;"></i> {{
              eventDetails.location }}</p>
            <p class="event-meta"><i class="fa-solid fa-clock" style="color: #958e98;"></i> {{ eventDetails.date }}</p>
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
              <h6><i class="fa-solid fa-circle-exclamation"></i> 退款規則</h6>
              <p>本活動由本館處理退款事宜，依退款規則辦理。如需申請退款請於「購買成功 24 小時後，並於活動票券有效開始日前 3 日」來電或來信，逾期恕不受理。</p>
            </div>
            <hr />
            <div class="refund-policy">
              <h6><i class="fa-solid fa-circle-exclamation"></i> 報名須知</h6>
              <p>請注意，你應該先報名完成一筆訂單後再報名下一筆。為保障消費者權益及杜絕非法囤票，同一使用者同時間只能報名一筆訂單，敬請理解與配合。</p>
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

              <div v-if="isPayboxWrapperVisible" class="credit-card-info-accordion">
                <div class="credit-card-content">
                  <h5>請選擇線上金流服務商：</h5>
                  <YCreditPayboxWrapper :totalAmount="totalAmount" :groupedItems="eventDetails.groupedItems || []"
                    :registrationNo="Number(registrationNo)" @payment-success="handlePaymentSuccessFromPaypal" />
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
              :disabled="isDataLoading || totalAmount === 0 || (selectedPaymentMethod === 'online' && totalAmount > 0)">
              <span v-if="selectedPaymentMethod === 'online'">請點擊上方金流按鈕</span>
              <span v-else-if="selectedPaymentMethod === 'onsite'">{{ isDataLoading ? '處理中...' : `確認並選擇現場繳費` }} <i
                  class="fa-solid fa-meteor" style="color: #ff5449;"></i></span>
              <span v-else>{{ isDataLoading ? '處理中...' : `確認並支付 NT$ ${totalAmount.toLocaleString()}` }}</span>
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
  background: rgba(107, 105, 105, 0.24);
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  font-size: 60px;
  font-weight: 500;
  text-align: center;
  letter-spacing: 20px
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

.registration-main-content {
  padding: 0 20px 20px;
  background-color: transparent
}

.steps-container {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 30px;
  border-radius: 8px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, .05)
}

.step {
  display: flex;
  align-items: center;
  position: relative;
  flex-shrink: 0;
  padding: 0 10px
}

.step-circle {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background-color: #ccc;
  display: flex;
  justify-content: center;
  align-items: center;
  font-weight: bold;
  z-index: 2;
  margin-right: 10px;
  flex-shrink: 0
}

.step.active .step-circle {
  background-color: #ffa500
}

.step.completed .step-circle {
  background-color: #733db1
}

.step-label {
  font-size: 16px;
  color: #ccc;
  font-weight: 500
}

.step.active .step-label {
  color: #ffa500
}

.step.completed .step-label {
  color: #733db1
}

.step.completed .step-label i {
  color: #733db1 !important
}

.step-line {
  flex-grow: 1;
  height: 2px;
  background-color: #ccc;
  margin: 0 10px
}

.step-line.completed {
  background-color: #733db1
}

.main-content-layout {
  display: flex;
  gap: 30px;
  margin-top: 30px;
  flex-direction: row
}

.event-info-sidebar {
  flex: 0 0 350px;
  background-color: white;
  border: 1px solid #e0e0e0;
  overflow: hidden;
  height: auto;
  box-shadow: 0 2px 4px rgba(0, 0, 0, .05)
}

.registration-form {
  flex: 1;
  background-color: white;
  padding: 30px;
  border: 1px solid #e0e0e0;
  box-shadow: 0 2px 4px rgba(0, 0, 0, .05)
}

.event-image {
  width: 100%;
  height: auto;
  object-fit: cover
}

.event-details {
  padding: 15px
}

.summary-section,
.refund-policy {
  padding: 3px
}

.refund-policy p {
  font-size: 12px;
  color: gray
}

.event-details h4 {
  margin-top: 0;
  color: #733db1
}

.refund-policy h6 {
  font-size: 16px;
  font-weight: bold;
  color: #333;
  margin-top: 10px
}

.event-meta {
  font-size: 14px;
  color: #666
}

hr {
  border: none;
  border-top: 1px solid #733db1;
  margin: 15px 0
}

.registration-form h2 {
  border-bottom: 1px solid #e0e0e0;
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

.btn-primary {
  padding: 10px 14px;
  background-color: #733db1;
  border: 2px solid #733db1;
  color: #fff;
  font-size: 16px;
  text-decoration: none;
  transition: all .2s;
  white-space: nowrap;
  transition: background-color .2s;
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold
}

.btn-secondary {
  padding: 10px 14px;
  background-color: #f0f0f0;
  border: 1px solid #ccc;
  color: #666;
  font-size: 16px;
  text-decoration: none;
  transition: all .2s;
  white-space: nowrap;
  transition: background-color .2s;
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold
}

.btn-primary:hover:not(:disabled) {
  background-color: #ffa500;
  border: 2px solid #ffa500;
  color: #333
}

.btn-primary:disabled {
  background-color: #AE97C7;
  cursor: not-allowed
}

.btn-secondary:hover {
  background-color: #e0e0e0
}

.accordion-item {
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  margin-bottom: 25px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, .05)
}

.accordion-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background-color: #f8f9fa;
  cursor: pointer;
  transition: background-color .2s
}

.accordion-header:hover {
  background-color: #f1f3f5
}

.accordion-header h3 {
  margin: 0;
  font-size: 18px;
  color: #333;
  display: flex;
  align-items: center
}

.accordion-header i {
  transition: transform .3s ease;
  color: #666
}

.accordion-item:not(.is-open) .accordion-header i {
  transform: rotate(180deg)
}

.accordion-content {
  transition: max-height .3s ease-in-out;
  max-height: 0;
  overflow: hidden;
  background-color: #fff
}

.accordion-item.is-open .accordion-content {
  max-height: 500px !important
}

.detail-content-inner {
  padding: 20px
}

.detail-hr {
  border: none;
  border-top: 1px dashed #e0e0e0;
  margin: 15px 0
}

.contact-info {
  text-align: right;
  font-size: 13px;
  color: #888;
  margin-top: 10px
}

.summary-item.detail-header {
  font-weight: bold;
  color: #555;
  border-bottom: 1px solid #eee;
  padding-bottom: 5px;
  margin-bottom: 10px
}

.alert-warning {
  padding: 10px;
  margin-bottom: 15px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  background-color: #fff3cd;
  border: 1px solid #ffeeba;
  color: #856404
}

.alert-success {
  padding: 10px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  background-color: #d4edda;
  border: 1px solid #c3e6cb;
  color: #155724
}

.payment-form h2 {
  color: #007bff
}

.payment-section {
  margin-top: 30px;
  border-top: 1px solid #eee;
  padding-top: 15px
}

.payment-options-list {
  display: flex;
  flex-direction: column;
  gap: 12px
}

.payment-option {
  cursor: pointer;
  border: 1px solid #ccc;
  border-radius: 8px;
  padding: 15px;
  transition: all .2s;
  background-color: #fff;
  display: flex;
  align-items: center
}

.payment-option:hover {
  border-color: #007bff;
  box-shadow: 0 0 5px rgba(0, 123, 255, .1)
}

.payment-option.selected {
  border: 2px solid #007bff;
  background-color: #e6f7ff
}

.radio-input {
  display: none
}

.radio-label {
  display: flex;
  align-items: center;
  cursor: pointer;
  width: 100%;
  margin-bottom: 0
}

.payment-icon {
  font-size: 22px;
  margin-right: 15px;
  width: 30px;
  text-align: center;
  color: #007bff
}

.option-details {
  display: flex;
  flex-direction: column
}

.option-name {
  font-weight: 600;
  color: #333;
  font-size: 16px
}

.provider-name {
  font-size: 12px;
  color: #888
}

.credit-card-info-accordion {
  margin: 5px 0 15px;
  background-color: #f7f7f7;
  border: 1px solid #eee;
  border-radius: 8px;
  overflow: hidden
}

.credit-card-content {
  padding: 15px;
  font-size: 14px
}

.credit-card-content h5 {
  font-size: 15px;
  color: #007bff;
  margin-top: 0;
  margin-bottom: 10px;
  font-weight: bold
}

.credit-card-content p {
  margin-bottom: 5px;
  line-height: 1.6;
  color: #555
}

.mt-2 {
  margin-top: .5rem !important
}

.mb-4 {
  margin-bottom: 1.5rem !important
}
</style>
