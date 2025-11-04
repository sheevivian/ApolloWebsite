<script setup>
import BreadCrumb from "../../components/BreadCrumb.vue";
import { ref, computed, watch, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter();
const route = useRoute();
const eventNo = route.params.no || '123';

const apiClient = {
  getAuthToken: () => localStorage.getItem('token'),
  getStoredUser: () => {
    try {
      const userStr = localStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    } catch (e) {
      return null;
    }
  },

  async fetchUserProfile() {
    const user = this.getStoredUser();
    const token = this.getAuthToken();

    if (!user || !token) {
      return null;
    }

    return {
      memberId: user.No,
      name: user.Name,
      phone: user.Phone,
      email: user.Email
    };
  },

  async fetchEventDetails(eventNo) {
    return {
      eventNo: eventNo,
      title: '【遠離台北，插畫家帶路】來去動物園 (最終版本)',
      unitPrice: 500,
      date: '2025.11.08 (六) 13:00 - 15:00',
      location: '臺北市立動物園 (文山區新光路二段30號)',
      image: 'https://images.pexels.com/photos/1761279/pexels-photo-1761279.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
    };
  },

  async submitRegistration(data) {
    await new Promise(resolve => setTimeout(resolve, 1000));
    const mockRegistrationNo = `R${Date.now()}`;
    return { success: true, registrationNo: mockRegistrationNo, status: 'PENDING_PAYMENT' };
  },

  async callLoginApi(account, password) {
    const url = 'https://localhost:7231/api/Auth/Login';
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ Account: account, Password: password })
    });
    return await res.json();
  }
};

const currentUser = ref(null);
const isLoggedIn = computed(() => !!currentUser.value);
const eventDetails = ref({});
const isDataLoading = ref(true);
const loadingMessage = ref('載入活動及會員資料中...');
const currentStep = ref(1);

const quantity = ref(1);
const eventCountOptions = [1, 2, 3, 4, 5];
const contactPerson = ref({ name: '', phone: '', email: '', age: '' });
const attendees = ref([]);
const isAgreePolicy = ref(false);

const isLoginModalVisible = ref(false);
const modalAccount = ref('');
const modalPassword = ref('');
const isLoginLoading = ref(false);

const finalEventTitle = computed(() => eventDetails.value.title ? `${eventDetails.value.title} - 報名` : '活動報名');
const totalAmount = computed(() => quantity.value * (eventDetails.value.unitPrice || 0));

const setMemberData = async () => {
  const memberData = await apiClient.fetchUserProfile();
  if (memberData) {
    currentUser.value = memberData;
    contactPerson.value.name = memberData.name;
    contactPerson.value.phone = memberData.phone;
    contactPerson.value.email = memberData.email;
    initializeAttendees();
    return true;
  }
  return false;
}

const fetchInitialData = async () => {
  isDataLoading.value = true;
  loadingMessage.value = '載入活動及會員資料中...';
  try {
    const eventData = await apiClient.fetchEventDetails(eventNo);
    if (!eventData) throw new Error('活動資料載入失敗');
    eventDetails.value = eventData;

    const loggedIn = await setMemberData();

    if (!loggedIn) {
      isLoginModalVisible.value = true;
    }

  } catch (error) {
    alert(`資料載入失敗: ${error.message}，請稍後再試。`);
  } finally {
    isDataLoading.value = false;
  }
};

const initializeAttendees = () => {
  const member = currentUser.value;
  const currentAttendees = attendees.value;
  attendees.value = [];

  for (let i = 0; i < quantity.value; i++) {
    const savedAttendee = currentAttendees[i];
    if (i === 0 && member) {
      attendees.value.push({
        name: member.name,
        phone: member.phone,
        email: member.email,
        relation: '聯絡人本人',
      });
    } else {
      attendees.value.push({
        name: savedAttendee?.name || '',
        phone: savedAttendee?.phone || '',
        email: savedAttendee?.email || '',
        relation: `參加者 ${i + 1}`,
      });
    }
  }
};
watch(quantity, initializeAttendees, { immediate: true });


const handleInAppLogin = async () => {
  if (!modalAccount.value || !modalPassword.value) {
    alert('請輸入帳號與密碼');
    return;
  }

  isLoginLoading.value = true;

  try {
    const data = await apiClient.callLoginApi(modalAccount.value, modalPassword.value);

    if (data.success) {
      const u = data.user;
      const normalizedUser = {
        No: u.No || u.no,
        Account: u.Account || u.account,
        Email: u.Email || u.email,
        Name: u.Name || u.name,
        Phone: u.Phone || u.phone,
        Provider: u.Provider || u.provider,
        Address: u.Address || u.address
      };

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(normalizedUser));

      await setMemberData();

      isLoginModalVisible.value = false;
      alert(`登入成功！已為您自動填寫資料。`);

    } else {
      alert('登入失敗：' + (data.message || '帳號或密碼錯誤'));
    }
  } catch (err) {
    alert('登入過程中發生錯誤，請檢查網路。');
  } finally {
    isLoginLoading.value = false;
  }
};


const validateForm = () => {
  if (!isLoggedIn.value) {
    isLoginModalVisible.value = true;
    return false;
  }

  if (!isAgreePolicy.value) {
    alert('請閱讀並同意購票條款。');
    return false;
  }

  let isValid = true;
  const requiredFields = ['name', 'phone', 'email'];

  for (const field of requiredFields) {
    if (!contactPerson.value[field]) {
      alert(`聯絡人資料 [${field}] 不可為空！`);
      isValid = false;
      break;
    }
  }
  if (!isValid) return false;

  for (let i = 0; i < attendees.value.length; i++) {
    for (const field of requiredFields) {
      if (!attendees.value[i][field]) {
        alert(`參加者 ${i + 1} 資料 [${field}] 不可為空！`);
        isValid = false;
        break;
      }
    }
    if (!isValid) return false;
  }

  return isValid;
};

const handleSubmit = async () => {
  if (!validateForm()) {
    return;
  }

  isDataLoading.value = true;
  loadingMessage.value = '報名資料提交中，請稍候...';

  const registrationData = {
    applicantUsersNo: currentUser.value.memberId,
    eventNo: eventDetails.value.eventNo,
    totalAmount: totalAmount.value,
    contactEmail: contactPerson.value.email,

    participants: attendees.value.map(att => ({
      name: att.name,
      phone: att.phone,
      email: att.email,
    }))
  };

  try {
    const result = await apiClient.submitRegistration(registrationData);

    if (result.success && result.registrationNo) {
      alert('報名成功，即將導向確認與付款頁面。');
      router.push({
        name: 'registration-pay',
        params: { No: result.registrationNo }
      });
    } else {
      alert('報名提交失敗，請重試。');
    }
  } catch (error) {
    alert(`報名發生錯誤: ${error.message}`);
  } finally {
    isDataLoading.value = false;
  }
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
        <p class="text-center m-0">活動報名</p>
      </div>
    </section>

    <div class="container text-white mt-2 mb-5">
      <BreadCrumb :lastTitle="finalEventTitle" />
    </div>

    <div class="main-content-container">

      <div class="steps-container">
        <div :class="['step', { active: currentStep === 1 }, { completed: currentStep > 1 }]">
          <div class="step-circle">1</div>
          <div class="step-label">報名資料填寫</div>
        </div>

        <div :class="['step', { active: currentStep === 2 }, { completed: currentStep > 2 }]">
          <div class="step-circle">2</div>
          <div class="step-label">確認與付款</div>
        </div>

        <div :class="['step', { active: currentStep === 3 }, { completed: currentStep > 3 }]">
          <div class="step-circle">3</div>
          <div class="step-label">報名成功!</div>
        </div>
      </div>

      <div class="main-content-layout">
        <div class="event-info-sidebar">
          <img :src="eventDetails.image" alt="活動圖片" class="event-image" />
          <div class="event-details">
            <h3>{{ eventDetails.title || '載入中...' }}</h3>
            <p class="event-meta">{{ eventDetails.date }}</p>
            <p class="event-meta">{{ eventDetails.location }}</p>
            <hr>

            <div class="summary-section">
              <h4>報名資訊</h4>
              <div class="summary-item">
                <label for="quantity-select">報名人數 (QTY):</label>
                <select id="quantity-select" v-model.number="quantity" :disabled="isDataLoading">
                  <option v-for="n in eventCountOptions" :key="n" :value="n">{{ n }}</option>
                </select>
              </div>
              <div class="summary-item total">
                <span>活動單價:</span>
                <span>NT$ {{ (eventDetails.unitPrice || 0).toLocaleString() }}</span>
              </div>
              <div class="summary-item total-amount">
                <span>總計金額:</span>
                <span class="price">NT$ {{ totalAmount.toLocaleString() }}</span>
              </div>
            </div>
            <hr>

            <div class="refund-policy">
              <h4>📄 購票須知</h4>
              <p>1. 此活動票券一旦售出，恕不接受退票。</p>
              <p>2. 詳細活動規定請參閱官方頁面。</p>
            </div>
          </div>
        </div>

        <div class="registration-form">
          <h2>{{ currentStep }}. 報名資料填寫</h2>

          <div v-if="!isLoggedIn" class="alert-warning">
            ⚠️ 目前為未登入狀態，請先完成登入。
          </div>
          <div v-else class="alert-success">
            ✅ 會員登入成功。資料已自動填寫。
          </div>


          <div class="form-section">
            <h3>聯絡人資訊 (會員資料預填)</h3>
            <div class="form-group">
              <label>* 姓名</label>
              <input type="text" v-model="contactPerson.name" placeholder="請輸入姓名" required :readonly="isLoggedIn" />
            </div>
            <div class="form-group">
              <label>* 電子郵件</label>
              <input type="email" v-model="contactPerson.email" placeholder="請輸入Email" required
                :readonly="isLoggedIn" />
            </div>
            <div class="form-group">
              <label>* 行動電話</label>
              <input type="tel" v-model="contactPerson.phone" placeholder="請輸入手機號碼" required :readonly="isLoggedIn" />
            </div>
            <div class="form-group">
              <label>年齡</label>
              <select v-model="contactPerson.age">
                <option value="">請選擇</option>
                <option value="20-30">20-30歲</option>
                <option value="30-40">30-40歲</option>
              </select>
            </div>
          </div>

          <div class="form-section attendee-section" v-for="(attendee, index) in attendees" :key="index">
            <h3>參加者 {{ index + 1 }} 資訊 ({{ attendee.relation }})</h3>
            <div class="form-group">
              <label>* 姓名</label>
              <input type="text" v-model="attendee.name" placeholder="請輸入參加者姓名" required />
            </div>
            <div class="form-group">
              <label>* 電子郵件</label>
              <input type="email" v-model="attendee.email" placeholder="請輸入Email" required />
            </div>
          </div>

          <div class="form-section">
            <h3>* 注意事項</h3>
            <textarea readonly>活動舉辦當週，我們會以報名時的email寄送活動通知...</textarea>

            <div class="checkbox-group">
              <input type="checkbox" id="follow-organizer" />
              <label for="follow-organizer">追蹤主辦單位，接收第一手活動上架通知</label>
            </div>

            <div class="checkbox-group required-agree">
              <input type="checkbox" id="agree-policy" v-model="isAgreePolicy" required />
              <label for="agree-policy">* 我已閱讀並同意 購票訂購使用須知、退票規則及購票須知 條款</label>
            </div>
          </div>

          <div class="form-navigation">
            <button class="btn-secondary" @click="router.go(-1)">返回活動詳情</button>
            <button class="btn-primary" @click="handleSubmit"
              :disabled="isDataLoading || !isAgreePolicy || !isLoggedIn">
              {{ isDataLoading ? '提交中...' : '下一步 (確認)' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="isLoginModalVisible" class="login-modal-overlay">
      <div class="login-modal-card">
        <button class="modal-close-btn" @click="isLoginModalVisible = false">×</button>
        <h2 class="mb-4">會員登入</h2>

        <form class="login-form" @submit.prevent="handleInAppLogin">
          <input type="text" placeholder="帳號或 Email" v-model="modalAccount" required />
          <input type="password" placeholder="密碼" v-model="modalPassword" required />

          <button type="submit" class="login-btn" :disabled="isLoginLoading">
            {{ isLoginLoading ? '登入中...' : '登入' }}
          </button>
        </form>

        <p class="mt-3">
          還沒有帳號嗎？
          <RouterLink to="/login" class="register-link">立即註冊</RouterLink>
        </p>

        <div class="divider">
          <small>登入即表示您同意本服務的隱私權政策。</small>
        </div>

        <p class="mt-2 text-muted">
          <small>如需社群登入，請 <RouterLink to="/login" class="register-link">前往登入頁</RouterLink>。</small>
        </p>

      </div>
    </div>

  </div>
</template>

<style scoped>
.registration-page {
  font-family: Arial, "Helvetica Neue", Helvetica, sans-serif;
  background-color: transparent;
}

.registration-hero {
  position: relative;
  width: 100%;
  height: 450px;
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
  font-size: 60px;
  font-weight: 500;
  text-align: center;
  letter-spacing: 20px;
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
  background-color: #ffffff;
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
  flex: 0 0 350px;
  background-color: white;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
  height: fit-content;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.event-image {
  width: 100%;
  height: 200px;
  object-fit: cover;
}

.event-details,
.summary-section,
.refund-policy {
  padding: 15px;
}

.event-details h3 {
  margin-top: 0;
  color: #333;
}

.event-meta {
  font-size: 14px;
  color: #666;
}

hr {
  border: none;
  border-top: 1px solid #eee;
  margin: 15px 0;
}

.registration-form {
  flex: 1;
  background-color: white;
  padding: 30px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.registration-form h2 {
  border-bottom: 2px solid #e0e0e0;
  padding-bottom: 15px;
  margin-bottom: 20px;
}

.registration-form h3 {
  margin-top: 30px;
  margin-bottom: 15px;
  color: #007bff;
}

.alert-warning,
.alert-success {
  padding: 10px;
  margin-bottom: 15px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
}

.alert-warning {
  background-color: #fff3cd;
  border: 1px solid #ffeeba;
  color: #856404;
}

.alert-success {
  background-color: #d4edda;
  border: 1px solid #c3e6cb;
  color: #155724;
}

.form-section {
  margin-bottom: 40px;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  font-weight: 500;
  margin-bottom: 5px;
  color: #333;
}

input[type="text"][readonly],
input[type="email"][readonly],
input[type="tel"][readonly] {
  background-color: #e9ecef;
  cursor: not-allowed;
  color: #6c757d;
}

input[type="text"],
input[type="email"],
input[type="tel"],
select,
textarea {
  width: 100%;
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
  box-sizing: border-box;
  font-size: 16px;
}

textarea {
  height: 100px;
  resize: none;
  background-color: #f4f4f4;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-size: 15px;
}

.summary-item select {
  width: 100px;
  padding: 5px;
}

.summary-item.total-amount {
  font-weight: bold;
  font-size: 18px;
  color: #d9534f;
  margin-top: 10px;
}

.summary-item.total-amount .price {
  font-size: 20px;
}

.checkbox-group {
  display: flex;
  align-items: flex-start;
  margin-top: 15px;
}

.checkbox-group input[type="checkbox"] {
  width: auto;
  margin-right: 10px;
  margin-top: 4px;
}

.required-agree {
  margin-top: 20px;
  padding: 15px;
  background-color: #fffbe9;
  border: 1px solid #fae69d;
  border-radius: 4px;
}

.form-navigation {
  display: flex;
  justify-content: flex-end;
  gap: 15px;
  padding-top: 30px;
  border-top: 1px solid #eee;
  margin-top: 30px;
}

.btn-primary,
.btn-secondary {
  padding: 10px 25px;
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

.btn-primary:disabled {
  background-color: #a0c9ef;
  cursor: not-allowed;
}

.btn-secondary {
  background-color: #f0f0f0;
  color: #666;
  border: 1px solid #ccc;
}

.login-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2000;
}

.login-modal-card {
  position: relative;
  background: white;
  border-radius: 12px;
  padding: 40px;
  width: 380px;
  text-align: center;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
}

.modal-close-btn {
  position: absolute;
  top: 15px;
  right: 15px;
  background: none;
  border: none;
  font-size: 24px;
  color: #999;
  cursor: pointer;
}

.modal-close-btn:hover {
  color: #333;
}

.login-modal-card h2 {
  color: #007bff;
  font-weight: bold;
}

.login-modal-card input {
  width: 100%;
  padding: 10px 14px;
  margin-bottom: 15px;
  border: 1px solid #ccc;
  border-radius: 8px;
}

.login-btn {
  width: 100%;
  padding: 10px;
  border: none;
  background: #007bff;
  color: white;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.3s;
}

.login-btn:hover:not(:disabled) {
  background: #0056b3;
}

.login-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.register-link {
  color: #007bff;
  text-decoration: none;
  font-weight: bold;
}

.divider {
  color: #999;
  font-size: 13px;
  margin-top: 15px;
}
</style>
