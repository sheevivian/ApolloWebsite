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
      console.error("解析 localStorage 'user' 失敗:", e);
      return null;
    }
  },
  async fetchUserProfile() {
    const user = this.getStoredUser();
    const token = this.getAuthToken();
    if (!user || !token) {
      return null;
    }
    // 修正：嘗試所有可能的鍵名，確保取得非空值作為字串
    const memberId = user.No || user.no || user.MemberNo || user.memberNo || null;

    if (!memberId || String(memberId).trim() === '') {
      console.warn("localStorage 中 'user' 物件缺少 member ID 欄位 (No, no, MemberNo, memberNo)");
      return null;
    }

    return {
      memberId: String(memberId), // 保持為 string 讀取
      name: user.Name || user.name || '',
      phone: user.Phone || user.phone || '',
      email: user.Email || user.email || ''
    };
  },
  async fetchEventDetails(eventNo) {
    const baseUrl = 'https://localhost:7231';
    const url = `${baseUrl}/api/Events/${eventNo}`;
    try {
      const response = await fetch(url);
      if (!response.ok) {
        if (response.status === 404) throw new Error(`活動編號 ${eventNo} 不存在。`);
        throw new Error(`載入活動資料失敗 (HTTP ${response.status})`);
      }
      const result = await response.json();
      const eventData = result.event || result['@event'];
      if (!eventData) {
        console.error("API 返回的 JSON 結構錯誤:", result);
        throw new Error('活動資料格式錯誤：未找到活動屬性');
      }
      const startDate = eventData.startDate ? new Date(eventData.startDate) : null;
      const endDate = eventData.endDate ? new Date(eventData.endDate) : null;
      let formattedDate = '日期資訊未提供';
      if (startDate && !isNaN(startDate) && endDate && !isNaN(endDate)) {
        formattedDate = `${startDate.toLocaleDateString()} ${startDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${endDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
      }
      return {
        eventNo: eventData.no,
        title: eventData.title,
        unitPrice: eventData.fee,
        date: formattedDate,
        location: eventData.location,
        image: eventData.image || 'https://images.pexels.com/photos/1761279/pexels-photo-1761279.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2',
      };
    } catch (error) {
      console.error("載入活動資料失敗:", error.message);
      throw new Error(`無法載入活動資訊: ${error.message}`);
    }
  },
  async submitRegistration(data) {
    const baseUrl = 'https://localhost:7231';
    const url = `${baseUrl}/api/Registrations`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.getAuthToken()}`
      },
      // 傳送包裹了 dto 的 payload
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      const errorResult = await response.json();
      console.error("報名 API 錯誤詳情:", errorResult);

      const validationErrors = errorResult.errors
        ? Object.values(errorResult.errors).flat().join('; ')
        : null;

      throw new Error(validationErrors || errorResult.detail || errorResult.title || '報名提交失敗');
    }

    const result = await response.json();
    return { success: true, registrationNo: result.registrationNo, status: 'PENDING_PAYMENT' };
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
const isLoggedIn = computed(() => !!currentUser.value && !!currentUser.value.memberId);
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

// ------------------- 核心功能: 載入並設定會員資料 -------------------
const setMemberData = async () => {
  const memberData = await apiClient.fetchUserProfile();
  if (memberData && memberData.memberId) {
    currentUser.value = memberData;
    contactPerson.value.name = memberData.name;
    contactPerson.value.phone = memberData.phone;
    contactPerson.value.email = memberData.email;
    initializeAttendees();
    return true;
  }
  currentUser.value = null;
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

    if (i === 0 && member && member.memberId) {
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
    if (data.success && data.token) {
      const u = data.user;

      const normalizedUser = {
        No: u.No || u.no, // 確保這裡取到會員編號
        Account: u.Account || u.account,
        Email: u.Email || u.email,
        Name: u.Name || u.name,
        Phone: u.Phone || u.phone,
        Provider: u.Provider || u.provider,
        Address: u.Address || u.address
      };

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(normalizedUser));

      const loggedIn = await setMemberData();

      if (loggedIn) {
        isLoginModalVisible.value = false;
        alert(`登入成功！已為您自動填寫資料。`);

        // 🌟 Header 更新: 嘗試通知 Header 狀態更新（如果 Header 依賴 localStorage）
        if (typeof window !== 'undefined' && window.dispatchEvent) {
          window.dispatchEvent(new Event('storage'));
        }

      } else {
        alert('登入成功，但會員資料載入失敗 (無 memberId)。請聯絡客服。');
        isLoginModalVisible.value = false;
      }
    } else {
      alert('登入失敗：' + (data.message || '帳號或密碼錯誤'));
    }
  } catch (err) {
    console.error(err);
    alert('登入過程中發生錯誤，請檢查網路。');
  } finally {
    isLoginLoading.value = false;
  }
};

const validateForm = () => {
  if (!isLoggedIn.value) {
    alert('請先登入會員以進行報名。');
    isLoginModalVisible.value = true;
    return false;
  }
  if (!isAgreePolicy.value) {
    alert('請閱讀並同意購票條款。');
    return false;
  }
  let isValid = true;
  const requiredFields = ['name', 'phone', 'email'];

  // 驗證聯絡人
  for (const field of requiredFields) {
    if (!contactPerson.value[field]) {
      alert(`聯絡人資料 [${field}] 不可為空！`);
      isValid = false;
      break;
    }
  }
  if (!isValid) return false;

  // 驗證參加人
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
  loadingMessage.value = '提交報名資料中...';

  // 取得 GUID 格式的會員編號
  const applicantUserGuid = currentUser.value?.memberId;
  const rawEventNo = eventDetails.value?.eventNo;

  if (!applicantUserGuid || String(applicantUserGuid).trim() === '') {
    alert('會員資料 (memberId) 遺失或格式錯誤，請重新登入後再試。');
    isDataLoading.value = false;
    return;
  }
  if (!rawEventNo) {
    alert('活動編號遺失，請重新整理頁面。');
    isDataLoading.value = false;
    return;
  }

  // EventNo (活動編號) 仍然轉為 int (因為 DTO 裡它是 int)
  const eventNoInt = parseInt(String(rawEventNo), 10);
  if (isNaN(eventNoInt)) {
    alert('活動編號格式錯誤，請聯絡客服。');
    isDataLoading.value = false;
    return;
  }

  // ⭐️ 核心修正：正確處理 participants 的 UsersNo 欄位
  const registrationData = {
    // 傳遞 GUID 格式的會員編號給主報名 DTO
    applicantUsersNo: applicantUserGuid,
    // 傳遞數字格式的活動編號
    eventNo: eventNoInt,
    contactEmail: contactPerson.value.email, // 聯絡人 Email

    // 參加人資料映射
    participants: attendees.value.map((att, index) => {

      const participantPayload = {
        name: att.name,
        phone: att.phone,
        email: att.email,
        // 其他參加人資訊如果需要，也可以在這裡添加
      };

      // 只有第一個參加者 (index === 0) 傳送他的 GUID 會員編號
      if (index === 0) {
        // 傳送 string 型別的 UsersNo (GUID)
        // 因為您確定登入會員就是第一個參加者，這裡直接賦值
        participantPayload.UsersNo = applicantUserGuid;
      }
      // 其他參加者 (index > 0) 不傳送 UsersNo 屬性，
      // 讓後端 C# 接收時，該屬性為 null，並能成功存入允許 NULL 的資料庫欄位

      return participantPayload;
    })
  };

  // 傳送裸露的 DTO 內容
  const payload = registrationData;

  console.log("Final Payload Sent (No Wrapper, Corrected UsersNo):", JSON.stringify(payload));

  try {
    const result = await apiClient.submitRegistration(payload);

    if (result.success && result.registrationNo) {
      alert('報名成功，即將導向確認與付款頁面。');
      router.push({
        name: 'registration-pay',
        params: { No: result.registrationNo }
      });
    } else {
      alert('報名提交失敗，請重新報名。');
    }
  } catch (error) {
    // 使用 error.message 顯示後端傳回的具體錯誤，或預設錯誤訊息
    console.error("提交錯誤:", error.message);
    alert(`報名發生錯誤: ${error.message}，請聯絡本館客服。`);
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
          <div class="step-label">報名資料填寫 <i class="fa-regular fa-pen-to-square" style="color: #74C0FC;"></i></div>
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
      <div class="main-content-layout">
        <div class="event-info-sidebar">
          <img :src="eventDetails.image" alt="活動圖片" class="event-image" />
          <div class="event-details">
            <h4>{{ eventDetails.title || '載入中...' }}</h4>
            <p class="event-meta">{{ eventDetails.date }}</p>
            <p class="event-meta">{{ eventDetails.location }}</p>
            <hr />
            <div class="summary-section">
              <h4>報名資訊</h4>
              <div class="summary-item"><label for="quantity-select">人數（最多５名）：</label><select id="quantity-select"
                  v-model.number="quantity" :disabled="isDataLoading">
                  <option v-for="n in eventCountOptions" :key="n" :value="n">{{ n }}</option>
                </select></div>
              <div class="summary-item total"><span>活動費用（名）：</span><span>NT$ {{ (eventDetails.unitPrice ||
                0).toLocaleString() }}</span></div>
              <div class="summary-item total-amount"><span>費用總計</span><span class="price">NT$
                  {{ totalAmount.toLocaleString() }}</span></div>
            </div>
            <hr />
            <div class="refund-policy">
              <h3>📄 購票須知</h3>
              <p>1. 此活動票券一旦售出，恕不接受退票。</p>
              <p>2. 詳細活動規定請參閱官方頁面。</p>
            </div>
            <div class="refund-policy">
              <h4>📄 購票須知</h4>
              <p>1. 此活動票券一旦售出，恕不接受退票。</p>
              <p>2. 詳細活動規定請參閱官方頁面。</p>
            </div>
          </div>
        </div>
        <div class="registration-form">
          <h2>{{ currentStep }}. 報名資料填寫</h2>
          <div v-if="!isLoggedIn" class="alert-warning">⚠️ 目前為未登入狀態，請先完成登入。</div>
          <div v-else class="alert-success">✅ 會員登入成功。資料已自動填寫。</div>
          <div class="form-section">
            <h4>聯絡人資訊</h4>
            <div class="form-group"><label>* 姓名</label><input type="text" v-model="contactPerson.name"
                placeholder="請輸入姓名" required :readonly="isLoggedIn" /></div>
            <div class="form-group"><label>* 行動電話</label><input type="tel" v-model="contactPerson.phone"
                placeholder="請輸入手機號碼" required :readonly="isLoggedIn" /></div>
            <div class="form-group"><label>* 電子郵件</label><input type="email" v-model="contactPerson.email"
                placeholder="請輸入Email" required :readonly="isLoggedIn" /></div>
          </div>
          <div class="form-section attendee-section" v-for="(attendee, index) in attendees" :key="index">
            <h4>參加者 {{ index + 1 }} 資訊 ({{ attendee.relation }})</h4>
            <div class="form-group"><label>* 姓名</label><input type="text" v-model="attendee.name" placeholder="請輸入參加者姓名"
                required /></div>
            <div class="form-group"><label>* 行動電話</label><input type="tel" v-model="attendee.phone"
                placeholder="請輸入手機號碼" required /></div>
            <div class="form-group"><label>* 電子郵件</label><input type="email" v-model="attendee.email"
                placeholder="請輸入Email" required /></div>
          </div>
          <div class="form-section">
            <h5>如有任何其他需求，請聯絡本館，將有專人為您回覆</h5>
            <p>☎️ 來電 (03)453-3013 #202</p>
            <p>📧 或寄信至 apollotw2025@gmail.com</p>
            <div class="checkbox-group required-agree"><input type="checkbox" id="agree-policy" v-model="isAgreePolicy"
                required /><label for="agree-policy">我已閱讀並同意 阿波羅天文館活動報名暨使用須知及退票規則 條款
              </label></div>
          </div>
          <div class="form-navigation"><button class="btn-secondary" @click="router.go(-1)">返回活動詳情</button><button
              class="btn-primary" @click="handleSubmit" :disabled="isDataLoading || !isAgreePolicy || !isLoggedIn">{{
                isDataLoading ? '提交中...' : '下一步 (確認)' }}</button></div>
        </div>
      </div>
    </div>
    <div v-if="isLoginModalVisible" class="login-modal-overlay">
      <div class="login-modal-card"><button class="modal-close-btn" @click="isLoginModalVisible = false">×</button>
        <h2 class="mb-4">會員登入</h2>
        <form class="login-form" @submit.prevent="handleInAppLogin"><input type="text" placeholder="帳號或 Email"
            v-model="modalAccount" required /><input type="password" placeholder="密碼" v-model="modalPassword"
            required /><button type="submit" class="login-btn" :disabled="isLoginLoading">{{ isLoginLoading ? '登入中...' :
              '登入' }}</button></form>
        <p class="mt-3">還沒有帳號嗎？<RouterLink to="/login" class="register-link">立即註冊</RouterLink>
        </p>
        <div class="divider"><small>登入即表示您同意本服務的隱私權政策。</small></div>
        <p class="mt-2 text-muted"><small>如需社群登入，請 <RouterLink to="/login" class="register-link">前往登入頁</RouterLink>
            。</small></p>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 樣式部分保持不變 */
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
  margin-top: 30px
}

.event-info-sidebar {
  flex: 0 0 350px;
  background-color: white;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  overflow: hidden;
  height: auto;
  box-shadow: 0 2px 4px rgba(0, 0, 0, .05)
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

.event-details h3 {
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

.registration-form {
  flex: 1;
  background-color: white;
  padding: 30px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, .05)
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

.alert-warning,
.alert-success {
  padding: 10px;
  margin-bottom: 15px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500
}

.alert-warning {
  background-color: #fff3cd;
  border: 1px solid #ffeeba;
  color: #856404
}

.alert-success {
  background-color: #d4edda;
  border: 1px solid #c3e6cb;
  color: #155724
}

.form-section {
  margin-bottom: 40px
}

.form-group {
  margin-bottom: 15px
}

.form-group label {
  display: block;
  font-weight: 500;
  margin-bottom: 5px;
  color: #333
}

input[type="text"][readonly],
input[type="email"][readonly],
input[type="tel"][readonly] {
  background-color: #e9ecef;
  cursor: not-allowed;
  color: #6c757d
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
  font-size: 16px
}

textarea {
  height: 100px;
  resize: none;
  background-color: #f4f4f4
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  font-size: 15px
}

.summary-item select {
  width: 100px;
  padding: 5px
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

.checkbox-group {
  display: flex;
  align-items: flex-start;
  margin-top: 15px
}

.checkbox-group input[type="checkbox"] {
  width: auto;
  margin-right: 10px;
  margin-top: 4px
}

.required-agree {
  margin-top: 20px;
  padding: 15px;
  background-color: #fffbe9;
  border: 1px solid #fae69d;
  border-radius: 4px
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

.btn-primary:disabled {
  background-color: #a0c9ef;
  cursor: not-allowed
}

.btn-secondary {
  background-color: #f0f0f0;
  color: #666;
  border: 1px solid #ccc
}

.login-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, .7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2000
}

.login-modal-card {
  position: relative;
  background: white;
  border-radius: 12px;
  padding: 40px;
  width: 380px;
  text-align: center;
  box-shadow: 0 10px 30px rgba(0, 0, 0, .3)
}

.modal-close-btn {
  position: absolute;
  top: 15px;
  right: 15px;
  background: none;
  border: none;
  font-size: 24px;
  color: #999;
  cursor: pointer
}

.modal-close-btn:hover {
  color: #333
}

.login-modal-card h2 {
  color: #007bff;
  font-weight: bold
}

.login-modal-card input {
  width: 100%;
  padding: 10px 14px;
  margin-bottom: 15px;
  border: 1px solid #ccc;
  border-radius: 8px
}

.login-btn {
  width: 100%;
  padding: 10px;
  border: none;
  background: #007bff;
  color: white;
  border-radius: 8px;
  cursor: pointer;
  transition: background .3s
}

.login-btn:hover:not(:disabled) {
  background: #0056b3
}

.login-btn:disabled {
  opacity: .6;
  cursor: not-allowed
}

.register-link {
  color: #007bff;
  text-decoration: none;
  font-weight: bold
}

.divider {
  color: #999;
  font-size: 13px;
  margin-top: 15px
}

.login-modal-card p {
  margin: 0
}

.login-modal-card p small {
  display: block
}

.mt-3 {
  margin-top: 1rem !important
}

.mt-2 {
  margin-top: .5rem !important
}

.mb-4 {
  margin-bottom: 1.5rem !important
}
</style>
