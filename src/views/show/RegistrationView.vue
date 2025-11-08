<script setup>
import BreadCrumb from "../../components/BreadCrumb.vue";
import { ref, computed, watch, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import Swal from 'sweetalert2';

const router = useRouter();
const route = useRoute();
const eventNo = route.params.no || '123';

const formatEventDate = (startDateStr, endDateStr) => {
  const startDate = startDateStr ? new Date(startDateStr) : null;
  const endDate = endDateStr ? new Date(endDateStr) : null;

  if (!startDate || isNaN(startDate)) {
    return '日期資訊未提供';
  }
  if (!endDate || isNaN(endDate) || endDate <= startDate) {
    return startDate.toLocaleDateString() + ' ' + startDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  const timeOptions = { hour: '2-digit', minute: '2-digit' };
  const startTime = startDate.toLocaleTimeString([], timeOptions);
  const endTime = endDate.toLocaleTimeString([], timeOptions);

  // 檢查是否為同一天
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
    const memberId = user.No || user.no || user.MemberNo || user.memberNo || null;

    if (!memberId || String(memberId).trim() === '') {
      console.warn("localStorage 中 'user' 物件缺少 member ID 欄位 (No, no, MemberNo, memberNo)");
      return null;
    }

    return {
      memberId: String(memberId),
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

      const formattedDate = formatEventDate(eventData.startDate, eventData.endDate);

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
const quantity = ref(1); // 初始值會在 onMounted 後被 fetchInitialData 調整
const eventCountOptions = [1, 2, 3, 4, 5];
const contactPerson = ref({ name: '', phone: '', email: '', age: '' });
const attendees = ref([]);
const isAgreePolicy = ref(false);
const isLoginModalVisible = ref(false);
const modalAccount = ref('');
const modalPassword = ref('');
const isLoginLoading = ref(false);

// 🎯 示範資料
const demoData = {
  // 未登入時使用的聯絡人資料
  unloggedContact: {
    name: '王小明',
    phone: '0912345678',
    email: 'wang.xiaoming@demo.com',
  },
  // 未登入時使用的參加人 1 資料 (會覆蓋)
  unloggedAttendee1: {
    name: '林小星',
    phone: '0922888999',
    email: 'lin.star@demo.com'
  },
  // 參加人 2 資料 (始終覆蓋)
  attendee2: {
    name: '陳小空',
    phone: '0933777666',
    email: 'chen.space@demo.com'
  }
};

/**
 * 🎯 一鍵填入示範資料
 */
const fillDemoData = () => {
  // 1. 設定報名人數為 2
  quantity.value = 2; // 這會觸發 watch(quantity) -> initializeAttendees，確保 attendees 有 2 個元素

  // 2. 聯絡人資料：若未登入則覆蓋
  if (!isLoggedIn.value) {
    contactPerson.value.name = demoData.unloggedContact.name;
    contactPerson.value.phone = demoData.unloggedContact.phone;
    contactPerson.value.email = demoData.unloggedContact.email;
  }

  // 3. 填入參加人資料

  // 參加人 1 (attendees[0]) 的處理邏輯:
  if (attendees.value.length >= 1) {
    if (!isLoggedIn.value) {
      // 未登入狀態：參加人 1 用示範資料
      attendees.value[0].name = demoData.unloggedAttendee1.name;
      attendees.value[0].phone = demoData.unloggedAttendee1.phone;
      attendees.value[0].email = demoData.unloggedAttendee1.email;
    }
    // 已登入狀態：參加人 1 保持為會員資料 (initializeAttendees 已經處理過了，這裡不做任何變動)
  }

  // 參加人 2 (attendees[1]) 的處理邏輯: 始終覆蓋
  if (attendees.value.length >= 2) {
    attendees.value[1].name = demoData.attendee2.name;
    attendees.value[1].phone = demoData.attendee2.phone;
    attendees.value[1].email = demoData.attendee2.email;
  }

  // 4. 同意條款
  isAgreePolicy.value = true;
};


const finalEventTitle = computed(() => eventDetails.value.title ? `${eventDetails.value.title}` : '活動報名');
const totalAmount = computed(() => quantity.value * (eventDetails.value.unitPrice || 0));


const isSubmitDisabled = computed(() => {

  return isDataLoading.value || !isAgreePolicy.value || !isLoggedIn.value;
});

const isDisabledDueToPolicy = computed(() => {

  return !isDataLoading.value && isLoggedIn.value && !isAgreePolicy.value;
});

const setMemberData = async () => {
  const memberData = await apiClient.fetchUserProfile();
  if (memberData && memberData.memberId) {
    currentUser.value = memberData;
    // 登入成功時，聯絡人資料會自動帶入會員資料，且為唯讀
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

    // 🎯 確保初始人數為 2
    if (quantity.value !== 2) {
      quantity.value = 2;
    } else {
      initializeAttendees();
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
      // 參加人 1 且已登入：使用會員資料
      attendees.value.push({
        name: member.name,
        phone: member.phone,
        email: member.email,
        relation: '參加人 1',
      });
    } else {
      // 參加人 1 未登入 或 參加人 > 1：使用舊資料或空值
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

      // 步驟 1: 將登入資訊寫入 localStorage
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(normalizedUser));

      // 步驟 2: 更新當前頁面資料 (RegistrationView)
      const loggedIn = await setMemberData();

      if (loggedIn) {
        isLoginModalVisible.value = false;
        Swal.fire({
          position: "top-end",
          icon: "success",
          title: "登入成功！",
          text: "已為您自動帶入會員資料",
          showConfirmButton: false,
          timer: 1500
        });

        window.location.reload();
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
      };

      if (index === 0) {
        participantPayload.UsersNo = applicantUserGuid;
      }

      return participantPayload;
    })
  };

  // 傳送裸露的 DTO 內容
  const payload = registrationData;

  console.log("Final Payload Sent (No Wrapper, Corrected UsersNo):", JSON.stringify(payload));

  try {
    const result = await apiClient.submitRegistration(payload);

    if (result.success && result.registrationNo) {
      router.push({
        name: 'registration-pay',
        params: { No: result.registrationNo }
      });
    } else {
      alert('報名提交失敗，請重新報名。');
    }
  } catch (error) {
    // 顯示後端傳回的具體錯誤，或預設錯誤訊息
    console.error("提交錯誤:", error.message);
    alert(`報名發生錯誤: ${error.message}，請聯絡本館客服。`);
  } finally {
    isDataLoading.value = false;
  }
};

onMounted(async () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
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
    <div class="container registration-main-content">
      <div class="steps-container">
        <div :class="['step', { active: currentStep === 1 }, { completed: currentStep > 1 }]">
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
      <div class="main-content-layout">
        <div class="event-info-sidebar"><img :src="eventDetails.image" alt="活動圖片" class="event-image" />
          <div class="event-details">
            <h4>{{ eventDetails.title || '載入中...' }}</h4>
            <p class="event-meta"><i class="fa-solid fa-location-dot" style="color: #ff5449;"></i> {{
              eventDetails.location }}</p>
            <p class="event-meta"><i class="fa-solid fa-clock" style="color: #958e98;"></i> {{ eventDetails.date }}</p>
            <hr>
            <div class="summary-section">
              <h4>報名資訊</h4>
              <div class="summary-item total"><span>每人費用</span><span>NT $ {{ (eventDetails.unitPrice ||
                0).toLocaleString() }}</span></div>
              <div class="summary-item"><label for="quantity-select">報名人數（最多５名）</label><select id="quantity-select"
                  v-model.number="quantity" :disabled="isDataLoading">
                  <option v-for="n in eventCountOptions" :key="n" :value="n">{{ n }}</option>
                </select></div>
              <div class="summary-item total-amount"><span>總計</span><span class="price">NT $ {{
                totalAmount.toLocaleString() }}</span></div>
            </div>
            <hr>
            <div class="refund-policy">
              <h6><i class="fa-solid fa-circle-exclamation"></i> 退款規則</h6>
              <p>本活動由本館處理退款事宜，依退款規則辦理。如需申請退款請於「購買成功 24 小時後，並於活動票券有效開始日前 3 日」來電或來信，逾期恕不受理。</p>
            </div>
            <hr>
            <div class="refund-policy">
              <h6><i class="fa-solid fa-circle-exclamation"></i> 報名須知</h6>
              <p>請注意，你應該先報名完成一筆訂單後再報名下一筆。為保障消費者權益及杜絕非法囤票，同一使用者同時間只能報名一筆訂單，敬請理解與配合。</p>
            </div>
          </div>
        </div>
        <div class="registration-form">
          <h2>{{ currentStep }}. 報名資料填寫</h2>
          <p>報名資料僅用於本館安排活動，活動票券相關資訊將同步寄至聯絡人及參加人信箱</p>

          <button class="btn-secondary" @click="fillDemoData" style="width: 100%; margin-bottom: 20px; padding: 10px;">
            <i class="fa-solid fa-wand-magic-sparkles"></i> 一鍵寫入示範資料 (人數: 2)
          </button>
          <div v-if="!isLoggedIn" class="alert-warning">⚠️ 目前為未登入狀態，請先完成登入。</div>
          <div v-else class="alert-success">✅ 會員已登入，預設聯絡人資料為此會員。星際旅伴歡迎登艙！</div>
          <div class="form-section">
            <h4><i class="fa-brands fa-space-awesome"></i> 聯絡人資訊</h4>
            <div class="form-group"><label>姓名</label><input type="text" v-model="contactPerson.name" placeholder="請輸入姓名"
                required :readonly="isLoggedIn" /></div>
            <div class="form-group"><label>行動電話</label><input type="tel" v-model="contactPerson.phone"
                placeholder="請輸入手機號碼" required :readonly="isLoggedIn" /></div>
            <div class="form-group"><label>電子郵件</label><input type="email" v-model="contactPerson.email"
                placeholder="請輸入Email" required :readonly="isLoggedIn" /></div>
          </div>
          <div class="form-section attendee-section" v-for="(attendee, index) in attendees" :key="index">
            <h4><i class="fa-solid fa-user-astronaut"></i> {{ attendee.relation }} 資料</h4>
            <div class="form-group"><label>*姓名</label><input type="text" v-model="attendee.name" placeholder="請輸入參加人姓名"
                required /></div>
            <div class="form-group"><label>*行動電話</label><input type="tel" v-model="attendee.phone" placeholder="請輸入手機號碼"
                required /></div>
            <div class="form-group"><label>*電子郵件</label><input type="email" v-model="attendee.email"
                placeholder="請輸入 Email" required /></div>
          </div>
          <div class="form-section">
            <h5><i class="fa-regular fa-face-smile" style="color: #FFD43B;"></i> 如有任何其他需求，請聯絡本館，將有專人為您回覆</h5>
            <div class="checkbox-group required-agree"><input type="checkbox" id="agree-policy" v-model="isAgreePolicy"
                required /><label for="agree-policy">我已閱讀並同意阿波羅天文館活動報名須知及退票規則條款</label></div>
          </div>
          <div class="form-navigation">
            <button class="btn-secondary" @click="router.go(-1)">
              <i class="fa-solid fa-hand-point-left"></i> 返回活動詳情
            </button>

            <div :class="['btn-wrapper', { 'tooltip-active': isDisabledDueToPolicy }]">
              <button class="btn-primary" @click="handleSubmit" :disabled="isSubmitDisabled">
                {{ isDataLoading ? '正在報名中...' : '下一步' }}
                <i class="fa-solid fa-meteor" style="color: #ff5449;"></i>
              </button>
              <span v-if="isDisabledDueToPolicy" class="tooltip-text">
                請勾選同意條款
              </span>
            </div>
          </div>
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
        <p class="mt-3">還沒有帳號嗎？<RouterLink to="/register" class="register-link">立即註冊</RouterLink>
        </p>
        <p class="mt-3">
          <RouterLink to="/forgot-password" class="forgot-link">忘記密碼？</RouterLink>
        </p>
        <div class="divider">或使用社群帳號登入</div>
        <div class="social-login"><button class="google-btn" @click="router.push('/login')"><i
              class="fab fa-google"></i> Google</button><button class="line-btn" @click="router.push('/login')"><i
              class="fab fa-line"></i> LINE</button></div>
        <div class="privacy-hint mt-4"><small>登入即表示您同意本服務的<a href="https://apollo.tw/privacy"
              target="_blank">隱私權政策</a>，並授權我們從 LINE 取得您的基本資料（包含名稱與 Email）。</small></div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 樣式部分保持不變 */
/* ... (樣式部分與您提供的程式碼一致) ... */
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
  letter-spacing: 20px;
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
  padding: 0px 20px;
  padding-bottom: 20px;
  background-color: transparent;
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
  padding: 0 10px;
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
  flex-shrink: 0;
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
  color: #733db1;
}

.step-line {
  flex-grow: 1;
  height: 2px;
  background-color: #ccc;
  margin: 0 10px;
}

.step-line.completed {
  background-color: #733db1;
  color: #733db1 !important;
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
  /* border-radius: 8px; */
  overflow: hidden;
  height: auto;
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
  padding: 3px;
}

.summary-section h4 {
  border-left: 1px yellow;
}

.refund-policy p {
  font-size: 12px;
  color: gray;
}

.event-details h3 {
  margin-top: 0;
  color: #333
}

.event-details h4 {
  margin-top: 0;
  color: #733db1
}

.event-details hr {
  color: black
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

.registration-form {
  flex: 1;
  background-color: white;
  padding: 30px;
  border: 1px solid #e0e0e0;
  /* border-radius: 8px; */
  box-shadow: 0 2px 4px rgba(0, 0, 0, .05)
}

.registration-form h2 {
  border-bottom: 1px solid #e0e0e0;
  padding-bottom: 15px;
}

.registration-form h4 {
  /* margin-top: 30px; */
  margin-bottom: 15px;
  font-size: 20px;
  color: #733db1
}

.registration-form p {
  font-size: 12px;
  color: gray;
  text-align: right;
}

.alert-warning,
.alert-success {
  padding: 10px;
  margin-bottom: 15px;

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
  margin-bottom: 30px
}

.form-section h5 {
  text-align: center;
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
  background-color: whitesmoke;
}

.required-agree .checked {
  border: 1px solid #D4EBFF;
}

.form-navigation {
  display: flex;
  justify-content: flex-end;
  gap: 15px;
  padding-top: 30px;
  border-top: 1px solid #eee;
}

/* 🎯 新增的 Tooltip 相關樣式 */
.btn-wrapper {
  position: relative;
  display: inline-block;
}

.tooltip-text {
  visibility: hidden;
  width: 120px;
  background-color: #555;
  color: #fff;
  text-align: center;
  border-radius: 6px;
  padding: 5px 0;
  position: absolute;
  z-index: 10;
  bottom: 125%;
  /* 放在按鈕上方 */
  left: 50%;
  margin-left: -60px;
  /* 寬度的一半 (120px / 2) */
  opacity: 0;
  transition: opacity 0.3s;
  font-size: 12px;
}

.tooltip-text::after {
  content: "";
  position: absolute;
  top: 100%;
  left: 50%;
  margin-left: -5px;
  border-width: 5px;
  border-style: solid;
  border-color: #555 transparent transparent transparent;
}

/* Tooltip 顯示條件 */
.btn-wrapper.tooltip-active:hover .tooltip-text {
  visibility: visible;
  opacity: 1;
}

/* 🎯 結束 Tooltip 相關樣式 */


.btn-primary {
  padding: 10px 14px;
  background-color: #733db1;
  border: 2px solid #733db1;
  color: #fff;
  font-size: 16px;
  text-decoration: none;
  transition: all 0.2s;
  white-space: nowrap;
  transition: background-color .2s
}

.btn-secondary {
  padding: 10px 14px;
  background-color: #f0f0f0;
  border: 1px solid #ccc;
  color: #666;
  font-size: 16px;
  text-decoration: none;
  transition: all 0.2s;
  white-space: nowrap;
  transition: background-color .2s
}

.btn-primary:hover:not(:disabled) {
  background-color: #ffa500;
  border: 2px solid #ffa500;
  color: #333;
}

.btn-primary:disabled {
  background-color: #AE97C7;
  cursor: not-allowed
}

.login-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, .8);
  /* 使用較深的背景，讓卡片更突出 */
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2000;
}

.login-modal-card {
  position: relative;
  background: rgba(255, 255, 255, 1);
  border-radius: 16px;
  padding: 40px;
  width: 380px;
  text-align: center;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.4);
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
  color: #733db1;
  font-weight: bold;
}

.login-modal-card input {
  width: 100%;
  padding: 12px 14px;
  /* 略微加大輸入框 (LoginView style) */
  margin-bottom: 15px;
  border: 1px solid #ddd;
  /* 調整邊框顏色 (LoginView style) */
  border-radius: 8px;
  /* 增加圓角 (LoginView style) */
}

.login-btn {
  width: 100%;
  padding: 12px;
  /* 略微加大按鈕 (LoginView style) */
  border: none;
  background: #733DB1;
  /* 按鈕顏色 (LoginView style) */
  color: white;
  border-radius: 8px;
  /* 增加圓角 (LoginView style) */
  cursor: pointer;
  transition: background 0.3s;
}

.login-btn:hover:not(:disabled) {
  background: #5c2f8f;
  /* Hover 顏色 (LoginView style) */
}

.login-btn:disabled {
  opacity: .6;
  cursor: not-allowed
}

.register-link {
  color: #733DB1;
  /* 連結顏色 (LoginView style) */
  text-decoration: none;
  font-weight: bold
}

.register-link:hover {
  text-decoration: underline;
}

.forgot-link {
  color: #733DB1;
  text-decoration: none;
  font-weight: bold;
  font-size: 14px;
}

.divider {
  margin: 20px 0;
  color: #666;
  font-size: 14px;
}

.social-login {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}

.google-btn,
.line-btn {
  flex: 1;
  border: none;
  border-radius: 8px;
  padding: 10px;
  color: white;
  cursor: pointer;
  transition: opacity 0.3s;
  font-size: 14px;
}

.google-btn {
  background: #db4437;
}

.line-btn {
  background: #06C755;
}

.google-btn:hover,
.line-btn:hover {
  opacity: 0.8;
}

.privacy-hint {
  margin-top: 20px;
  font-size: 12px;
  color: #666;
}

.privacy-hint a {
  color: #733DB1;
  text-decoration: underline;
}

.mt-3 {
  margin-top: 1rem !important
}

.mt-4 {
  margin-top: 1.5rem !important
}

.mt-2 {
  margin-top: .5rem !important
}

.mb-4 {
  margin-bottom: 1.5rem !important
}
</style>
