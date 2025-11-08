<template>
  <div class="member-layout">
    <MemberSidebar />

    <div class="member-content flex-grow-1">
      <div class="container-fluid p-4">
        <div class="welcome-card p-4 mb-4 rounded shadow-sm">
          <h4>
            <i class="fi fi-rr-ticket me-2"></i>
            銀河通行證
          </h4>
          <p class="text-light mb-0">
            探索宇宙的旅程，從第一張票開始
          </p>
        </div>

        <div>
          <div v-if="myTickets && myTickets.length > 0">
            <div>
              <h5 class="mb-2" style="margin-bottom: 0.4rem;">
                我的票匣
              </h5>
              <hr style="margin-top: 0.4rem; margin-bottom: 1rem;">
              <div class="d-flex">
                <RouterLink v-for="exihibi in myTickets" :key="exihibi.exihibiNo" :to="`/ticket/${exihibi.exihibiNo}`"
                  class="pass-box d-flex text-decoration-none text-black mb-5">
                  <div class="pass-circle-left"></div>
                  <div class="pass-circle-right"></div>
                  <div class="pass-box-img">
                    <img :src="getFullImageUrl(exihibi.exihibiImgUrl)" :alt="exihibi.exihibiName">
                  </div>
                  <div class="pass-box-info p-3" style="z-index: 3;">
                    <div class="d-flex justify-content-between align-items-start">
                      <div v-if="exihibi.exihibiCateName" class="rounded-pill fw-bold ticket-cateTag" :class="{
                        'bg-primary text-white': exihibi.exihibiCateNo === 'TICPER',
                        'bg-warning text-white': exihibi.exihibiCateNo === 'TICPLA',
                        'bg-danger text-white': exihibi.exihibiCateNo === 'TICSPE',
                        'bg-success text-white': exihibi.exihibiCateNo === 'TICCOA',
                        'bg-info text-white': exihibi.exihibiCateNo === 'TICTHE',
                      }">
                        {{ exihibi.exihibiCateName }}
                      </div>

                      <div class="dropdown" @click.prevent.stop>
                        <button class="btn btn-sm btn-outline-secondary p-1 ms-2 calendar-btn" type="button"
                          :id="'ticketCalendarDropdown' + exihibi.exihibiNo" data-bs-toggle="dropdown"
                          aria-expanded="false" title="加入行事曆">
                          <i class="fa-solid fa-calendar-plus" style="font-size: 14px;"></i>
                        </button>
                        <ul class="dropdown-menu dropdown-menu-end"
                          :aria-labelledby="'ticketCalendarDropdown' + exihibi.exihibiNo">
                          <li>
                            <a class="dropdown-item" target="_blank"
                              :href="addToCalendarUrl('google', 'ticket', exihibi)">
                              <i class="fab fa-google me-2"></i>Google 日曆
                            </a>
                          </li>
                          <li>
                            <a class="dropdown-item" target="_blank"
                              :href="addToCalendarUrl('outlook', 'ticket', exihibi)">
                              <i class="fab fa-windows me-2"></i>Outlook / Office 365
                            </a>
                          </li>
                        </ul>
                      </div>
                    </div>

                    <div class="text-limit-2 mt-2" style="font-size: 20px; font-weight: bold;">
                      {{ exihibi.exihibiName }}
                    </div>
                    <div class="p-0 mt-2" style="font-size: 16px;">
                      <i class="fa-solid fa-clock"
                        style="font-size: 14px; margin-right:3px; width: 18px; height: 18px"></i>
                      {{ formatDateYDMW(exihibi.ticketDate) }}
                    </div>
                    <div class="p-0" style="font-size: 16px;">
                      <i class="fa-solid fa-location-dot" style="margin-right:3px; width: 18px; height: 18px"></i>
                      {{ exihibi.exihibiLocation }}
                    </div>
                  </div>
                </RouterLink>
              </div>
            </div>
          </div>

          <div v-if="myRegistrations && myRegistrations.length > 0">
            <div>
              <h5 class="mb-2" style="margin-bottom: 0.4rem;">
                我的報名活動
              </h5>
              <hr style="margin-top: 0.4rem; margin-bottom: 1rem;">
              <div class="d-flex flex-wrap">
                <div v-for="reg in myRegistrations" :key="reg.registrationNo"
                  class="pass-box d-flex text-decoration-none text-black mb-5 me-4 cursor-pointer"
                  @click="openTicketModal(reg)">
                  <div class="pass-circle-left"></div>
                  <div class="pass-circle-right"></div>

                  <div
                    class="pass-box-img bg-secondary bg-opacity-25 d-flex align-items-center justify-content-center text-center">
                    <img v-if="reg.eventImageUrl" :src="getFullImageUrl(reg.eventImageUrl)" alt="活動圖片">
                    <i v-else class="fa-solid fa-calendar-star fa-2x text-white-50"></i>
                  </div>

                  <div class="pass-box-info p-3" style="z-index: 3;">

                    <div class="d-flex justify-content-between align-items-start">
                      <div class="rounded-pill fw-bold ticket-cateTag" :class="{
                        'bg-success text-white': reg.status === '報名成功' || reg.status === '已付款',
                        'bg-warning text-dark': reg.status === '待付款',
                        'bg-danger text-white': reg.status === '已取消',
                      }">
                        {{ reg.status }}
                      </div>

                      <div class="dropdown" @click.prevent.stop>
                        <button class="btn btn-sm btn-outline-secondary p-1 ms-2 calendar-btn" type="button"
                          :id="'regCalendarDropdown' + reg.registrationNo" data-bs-toggle="dropdown"
                          aria-expanded="false" title="加入行事曆">
                          <i class="fa-solid fa-calendar-plus" style="font-size: 14px;"></i>
                        </button>
                        <ul class="dropdown-menu dropdown-menu-end"
                          :aria-labelledby="'regCalendarDropdown' + reg.registrationNo">
                          <li>
                            <a class="dropdown-item" target="_blank"
                              :href="addToCalendarUrl('google', 'registration', reg)">
                              <i class="fab fa-google me-2"></i>Google 日曆
                            </a>
                          </li>
                          <li>
                            <a class="dropdown-item" target="_blank"
                              :href="addToCalendarUrl('outlook', 'registration', reg)">
                              <i class="fab fa-windows me-2"></i>Outlook / Office 365
                            </a>
                          </li>
                        </ul>
                      </div>
                    </div>

                    <div class="text-limit-2 mt-2" style="font-size: 20px; font-weight: bold;">
                      {{ reg.eventName }}
                    </div>

                    <div class="p-0 mt-2" style="font-size: 16px;">
                      <i class="fa-solid fa-clock"
                        style="font-size: 14px; margin-right:3px; width: 18px; height: 18px"></i>
                      {{ formatDateYDMW(reg.eventTime) }}
                    </div>

                    <div class="p-0" style="font-size: 16px;">
                      <i class="fa-solid fa-users" style="margin-right:3px; width: 18px; height: 18px"></i>
                      共 {{ reg.participants ? reg.participants.length : 0 }} 位參加
                      <span class="ms-3">
                        NT$ {{ reg.totalAmount?.toLocaleString() || 'N/A' }}
                      </span>
                    </div>

                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showTicketModal" class="modal-overlay" @click.self="closeTicketModal">
      <div class="modal-content-ticket p-4 rounded shadow-lg bg-white">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h4 class="mb-0">{{ selectedRegistration?.eventName || '活動憑證' }} - 入場憑證</h4>
          <button type="button" class="btn-close" @click="closeTicketModal"></button>
        </div>

        <div class="ticket-display-area p-3 border rounded overflow-auto">

          <div v-if="ticketContent.htmlContent" v-html="ticketContent.htmlContent" class="email-html-content">
          </div>
          <div v-else class="text-center text-muted p-5">
            <p>憑證詳細內容正在生成中...</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { RouterLink } from 'vue-router';

// ================= 登入狀態與基礎配置 =================
const currentUser = ref(null);
const isLoggedIn = ref(false);
const baseAddress = 'https://localhost:7231';
const myTickets = ref([]);
const myRegistrations = ref([]);

// ================= Modal 狀態與 QR Code =================
const defaultQrCodePath = '/img/251008160139.jpg';

const showTicketModal = ref(false);
const selectedRegistration = ref(null);

const ticketContent = ref({
  htmlContent: '',
});

// ================= 圖片路徑處理函式=================
const getFullImageUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  const base = baseAddress.endsWith('/') ? baseAddress.slice(0, -1) : baseAddress;
  const path = url.startsWith('/') ? url.slice(1) : url;

  return `${base}/${path}`;
};


// ================= 加入行事曆核心邏輯=================


const formatCalendarTime = (date) => {
  if (!date) return '';
  const d = new Date(date);
  if (isNaN(d)) return '';

  return d.toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');
};

const addToCalendarUrl = (service, type, item) => {
  let name = '';
  let description = '';
  let location = '阿波羅天文館';
  let startTime;
  let endTime;

  if (type === 'ticket') {
    name = `【票匣】${item.exihibiName}`;
    description = `票券編號: ${item.ticketNo || item.exihibiNo}\n\n請準時入場。`;
    location = item.exihibiLocation || location;
    startTime = new Date(item.ticketDate || item.exihibiTime);
    endTime = new Date(startTime.getTime() + 2 * 60 * 60 * 1000);
  } else if (type === 'registration') {
    name = `【報名】${item.eventName}`;
    description = `報名編號: ${item.registrationNo}\n\n請準時出席。`;
    location = item.eventLocation || location;
    startTime = new Date(item.eventTime);
    endTime = new Date(item.eventEndTime || startTime.getTime() + 2 * 60 * 60 * 1000);
  }

  if (isNaN(startTime.getTime())) {
    return '#';
  }

  const startStr = formatCalendarTime(startTime);
  const endStr = formatCalendarTime(endTime);

  const encodedName = encodeURIComponent(name);
  const encodedDescription = encodeURIComponent(description);
  const encodedLocation = encodeURIComponent(location);

  if (service === 'google') {
    return `https://www.google.com/calendar/render?action=TEMPLATE&text=${encodedName}&dates=${startStr}/${endStr}&details=${encodedDescription}&location=${encodedLocation}`;
  } else if (service === 'outlook') {
    return `https://outlook.live.com/calendar/0/action/compose?allday=false&body=${encodedDescription}&enddt=${endStr}&location=${encodedLocation}&path=/calendar/view/month&startdt=${startStr}&subject=${encodedName}`;
  }

  return '#';
};

// ================= API 獲取方法=================

const fetchMyTickets = async () => {
  try {
    const token = localStorage.getItem('token');
    if (!token) return console.log('Ticket API skipped: No Token.');

    const headers = { "Content-Type": "application/json" };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const userNo = currentUser.value?.No;
    if (!userNo) return console.log('Ticket API skipped: User No not available.');

    const response = await fetch(`${baseAddress}/api/Order/GetTicOrdersByUserNo/${userNo}`);
    if (!response.ok) throw new Error(`Ticket API 取得失敗: ${response.status}`);
    const data = await response.json();
    myTickets.value = data;
  } catch (error) {
    console.error('取得我的票匣失敗:', error);
  }
};

const fetchMyRegistrations = async () => {
  try {
    const token = localStorage.getItem('token');
    if (!token) return console.log('Registration API skipped: No Token.');

    const headers = {
      "Content-Type": "application/json",
      'Authorization': `Bearer ${token}`
    };

    const response = await fetch(`${baseAddress}/api/Registrations/my-events`, { headers });

    if (response.status === 401) {
      console.error('身份驗證失敗，請引導重新登入。');
      return;
    }
    if (!response.ok) throw new Error(`Registration API 取得失敗: ${response.status}`);

    const data = await response.json();

    myRegistrations.value = data.data || data;
  } catch (error) {
    console.error('取得我的報名活動失敗:', error);
  }
};


// ================= 郵件樣式生成與 Modal 操作 =================

const generateMailLikeHtmlContent = (registration) => {
  const eventName = registration.eventName || '未知活動';
  const registrationNo = registration.registrationNo || 'N/A';
  const userName = currentUser.value?.Name;
  const greeting = userName ? `${userName} 您好` : '親愛的會員 您好';

  const dateObj = new Date(registration.eventTime);
  const formattedDate = dateObj.getFullYear() + '-' +
    String(dateObj.getMonth() + 1).padStart(2, '0') + '-' +
    String(dateObj.getDate()).padStart(2, '0');
  const formattedTime = String(dateObj.getHours()).padStart(2, '0') + ':' +
    String(dateObj.getMinutes()).padStart(2, '0');
  const eventTimeStr = `${formattedDate} ${formattedTime}`;

  const customerServicePhone = '(02) 1234-5678';
  const customerServiceEmail = 'service@apollo.com';

  return `
        <!DOCTYPE html>
        <html lang="zh-Hant">
        <body style="margin:0;padding:0;background:#f3f4f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Noto Sans TC','PingFang TC','Microsoft JhengHei',Arial,sans-serif;color:#111827;">

          <div style="display:none;font-size:1px;color:#f3f4f6;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;">
            您已成功報名「${eventName}」（內含入場 QR Code）
          </div>

          <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
            <tr>
              <td align="center" style="padding:24px">

                <table role="presentation" cellpadding="0" cellspacing="0" width="600" style="max-width:600px;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb;">

                  <tr>
                    <td style="background:#0b0c1c;background-image:linear-gradient(135deg,#0b0c1c,#1a1b2c);padding:28px 28px 22px 28px;text-align:center;color:#ffffff;">
                      <div style="font-size:14px;letter-spacing:2px;opacity:.85">Apollo Astronomical Museum</div>
                      <div style="font-size:24px;font-weight:800;margin-top:4px">報名成功 ✦ 登艙確認</div>
                    </td>
                  </tr>

                  <tr>
                    <td style="padding:24px 28px 8px 28px">
                      <p style="margin:0 0 12px 0;font-size:16px;">${greeting}：</p>
                      <p style="margin:0 0 12px 0;font-size:16px;line-height:1.7">
                        歡迎加入我們的宇宙探險旅程！
                      </p>
                    <p style="margin:0 0 12px 0;font-size:16px;line-height:1.7">
                        很高興通知您，您已成功報名本次活動：
                        <strong style="color:#2B4C8C">${eventName}</strong>，報名編號為<strong style="color:#2B4C8C">${registrationNo}</strong>。
                      </p>
                    </td>
                  </tr>

                  <tr>
                    <td style="padding:0 28px 8px 28px">
                      <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border:1px solid #e5e7eb;border-radius:10px;background:#f9fafb">
                        <tr>
                          <td style="padding:16px 16px 6px 16px;font-weight:700;color:#111827;">活動詳情</td>
                        </tr>
                        <tr>
                          <td style="padding:0 16px 16px 16px">
                            <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="font-size:14px;color:#374151">
                              <tr>
                                <td style="padding:6px 0;width:86px;color:#6b7280">活動時間</td>
                                <td style="padding:6px 0;">${eventTimeStr}</td>
                              </tr>
                              <tr>
                                <td style="padding:6px 0;color:#6b7280">報到方式</td>
                                <td style="padding:6px 0;">請於報到時出示下方 QR Code，以便完成入場手續。</td>
                              </tr>
                            </table>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>

                  <tr>
                    <td style="padding:16px 28px 8px 28px;text-align:center">
                      <div style="font-size:14px;color:#6b7280;margin-bottom:6px">入場 QR Code</div>
                      <img alt="QR Code" src="${defaultQrCodePath}" width="220"
                            style="display:block;margin:0 auto;border:8px solid #f3f4f6;border-radius:12px;max-width:240px;height:auto;" />
                      <div style="font-size:12px;color:#9ca3af;margin-top:8px">此為固定展示圖，實際報到仍需現場核對。</div>
                    </td>
                  </tr>

                  <tr>
                    <td style="padding:16px 28px 0 28px">
                      <table role="presentation" cellpadding="0" cellspacing="0" width="100%"
                            style="border:1px solid #e5e7eb;border-radius:10px;background:#fff7ed">
                        <tr>
                          <td style="padding:12px 16px;font-size:14px;line-height:1.7;color:#9a3412;">
                            <strong style="display:inline-block;margin-right:.25rem;">退費提醒：</strong>
                            如需取消，請來電
                            <a href="tel:${customerServicePhone}" style="color:#b45309;text-decoration:none;">${customerServicePhone}</a>
                            或來信
                            <a href="mailto:${customerServiceEmail}" style="color:#b45309;text-decoration:none;">${customerServiceEmail}</a>，
                            我們將盡速為您辦理訂金退還。<br>
                            <span style="color:#7c2d12;font-size:12px;">為加速處理作業，來電／來信請提供「報名編號 ${registrationNo}」與姓名。</span>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>

                  <tr>
                    <td style="padding:12px 28px">
                      <hr style="border:none;border-top:1px solid #e5e7eb;margin:0">
                    </td>
                  </tr>

                  <tr>
                    <td style="padding:16px 28px 24px 28px">
                      <p style="margin:0 0 10px 0;font-size:15px;line-height:1.7">
                        期待與您相見，一同探索浩瀚宇宙的奧祕。
                      </p>
                        <p style="margin:0 0 10px 0;font-size:15px;line-height:1.7">
                        若您臨時不克出席，也別急 —— 宇宙很大，下一班太空船永遠在路上。
                      </p>
                      <p style="margin:0 0 10px 0;font-size:15px;line-height:1.7">
                        祝 順心如意，星辰大海！
                      </p>
                      <p style="margin:0;color:#111827;font-weight:700">阿波羅天文館</p>
                    </td>
                  </tr>

                </table>

                <div style="font-size:12px;color:#9ca3af;margin-top:12px;">此為系統信件，請勿直接回覆。</div>

              </td>
            </tr>
          </table>
        </body>
        </html>
    `;
};


const openTicketModal = (registration) => {
  selectedRegistration.value = registration;

  const htmlContent = generateMailLikeHtmlContent(
    registration
  );

  ticketContent.value = {
    htmlContent: htmlContent,
  };

  showTicketModal.value = true;
}

const closeTicketModal = () => {
  showTicketModal.value = false;
  selectedRegistration.value = null;
  ticketContent.value = { htmlContent: '' };
}

// ================= 通用函式=================

function formatDateYDMW(DateStr) {
  if (!DateStr) return '';
  const d = new Date(DateStr);
  const days = ['日', '一', '二', '三', '四', '五', '六'];
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')} (${days[d.getDay()]})`;
}

onMounted(() => {
  window.scrollTo({ top: 0, behavior: "smooth" });

  const token = localStorage.getItem('token');
  const userData = localStorage.getItem('user');

  if (token && userData) {
    currentUser.value = JSON.parse(userData);
    isLoggedIn.value = true;
  } else {
    currentUser.value = null;
    isLoggedIn.value = false;
  }

  const topbar = document.querySelector('.topbar');
  if (topbar) topbar.classList.add('member-topbar');


  if (isLoggedIn.value) {
    fetchMyTickets();
    fetchMyRegistrations();
  }


  if (typeof window.bootstrap !== 'undefined' && window.bootstrap.Dropdown) {
    // 這裡通常不需要手動初始化，但為保險起見，可以確保 Bootstrap JS 被正確載入
  }
})

onBeforeUnmount(() => {
  const topbar = document.querySelector('.topbar')
  if (topbar) topbar.classList.remove('member-topbar')
})
</script>

<style scoped>

.cursor-pointer {
  cursor: pointer;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding-top: 5vh;
  z-index: 1050;
}

.modal-content-ticket {
  width: 100%;
  max-width: 750px;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
}

.ticket-display-area {
  background-color: #ffffff;
  border: 1px dashed #ddd;
  max-height: calc(90vh - 100px);
  overflow-y: auto;
}

.email-html-content :deep(img) {
  max-width: 100%;
  height: auto;
}

.email-html-content :deep(table) {
  border-collapse: collapse;
}

.email-html-content :deep(th),
.email-html-content :deep(td) {
  padding: 0;
  border: none;
  text-align: left;
}

.member-layout {
  display: flex;
  background: #f8f9fa;
  min-height: 100vh;
}

.member-content {
  flex: 1;
  padding: 2rem;
  padding-top: 1px;
}

.welcome-card {
  background: linear-gradient(10deg, #733db1, #D4EBFF);
  color: white;
  border-radius: 16px;
}

.pass-box {
  position: relative;
  width: 480px;
  height: 200px;
  margin-right: 30px;
  background-color: #F4EBF6;
  border-radius: 30px;
  overflow: hidden;
  z-index: 1;
  transition: transform 0.3s ease;
}

.pass-box:hover {
  transform: scale(1.02);
}

.pass-circle-left {
  position: absolute;
  top: 75px;
  left: -25px;
  width: 50px;
  height: 50px;
  background-color: #f8f9fa;
  border-radius: 50%;
  z-index: 5;
}

.pass-circle-right {
  position: absolute;
  top: 75px;
  right: -25px;
  width: 50px;
  height: 50px;
  background-color: #f8f9fa;
  border-radius: 50%;
  z-index: 5;
}

.pass-box-img {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 200px;
  height: 200px;
  overflow: hidden;
}

.pass-box-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.pass-box .pass-box-img::after {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100px;
  background: linear-gradient(to bottom, rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0));
  pointer-events: none;
  z-index: 1;
}

.pass-box .pass-box-img::before {
  content: "";
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 100px;
  background: linear-gradient(to bottom, rgba(0, 0, 0, 0), rgba(0, 0, 0, 0.3));
  pointer-events: none;
  z-index: 1;
  transition: transform 0.3 ease;
}

.pass-box-info {
  width: 255px;
}

.ticket-cateTag {
  width: fit-content;
  font-size: 14px;
  height: fit-content;
  padding: 3px 8px;
  z-index: 2;
}

.text-limit-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: calc(1.2em * 2);
  line-height: 1.2em;
}

.ticQuan {
  background-color: #FF5449;
  padding-top: 2px;
  padding-left: 6px;
  padding-right: 6px;
  margin-left: 3px;
  color: #FFFFFF;
}

:deep(.topbar.member-topbar) {
  position: fixed !important;
  background: #733db1 !important;
  color: white !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.calendar-btn {
  position: relative;
  z-index: 5;
  border: none;
  background-color: transparent;
  color: #6c757d;
}

.calendar-btn:hover {
  color: #495057;
  background-color: #e9ecef;
}

.dropdown-menu {
  z-index: 1060;
}
</style>
