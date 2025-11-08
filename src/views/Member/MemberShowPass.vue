<template>
  <div class="member-layout">
    <MemberSidebar />

    <div class="member-content flex-grow-1">
      <div class="container-fluid p-4">
        <div class="welcome-card p-4 mb-4 rounded shadow-sm">
          <h4>
            <i class="fi fi-sr-planet-ringed"></i>
            銀河通行證
          </h4>
          <p class="text-light mb-0">
            探索宇宙的旅程，從第一張票開始
          </p>
        </div>

        <div>
          <!-- 我的票匣 -->
          <div v-if="myTickets && myTickets.length > 0">
            <div>
              <h5 class="mb-2" style="margin-bottom: 0.4rem;">
                我的票匣
              </h5>
              <hr style="margin-top: 0.4rem; margin-bottom: 1rem;">
              <div class="d-flex flex-wrap">
                <div
                  v-for="exihibi in myTickets"
                  :key="exihibi.exihibiNo"
                  class="pass-box d-flex text-decoration-none text-black mb-5 me-4 cursor-pointer"
                  @click="openExhibiModal(exihibi)">
                  <div class="pass-circle-left"></div>
                  <div class="pass-circle-right"></div>
                  <div class="pass-box-img">
                    <img :src="exihibi.exihibiImgUrl" :alt="exihibi.Name">
                  </div>
                  <div class="pass-box-info p-3" style="z-index: 3;">
                    <div v-if="exihibi.exihibiCateName" class="rounded-pill fw-bold ticket-cateTag"
                      :class="{
                        'bg-primary text-white': exihibi.exihibiCateNo === 'TICPER',
                        'bg-warning text-white': exihibi.exihibiCateNo === 'TICPLA',
                        'bg-danger text-white': exihibi.exihibiCateNo === 'TICSPE',
                        'bg-success text-white': exihibi.exihibiCateNo === 'TICCOA',
                        'bg-info text-white': exihibi.exihibiCateNo === 'TICTHE',
                      }">
                      {{ exihibi.exihibiCateName }}
                    </div>
                    <div class="text-limit-2 mt-2" style="font-size: 20px; font-weight: bold;">
                      {{ exihibi.exihibiName }}
                    </div>
                    <div class="p-0 mt-2" style="font-size: 16px;">
                      <i class="fa-solid fa-clock" style="font-size: 14px; margin-right:3px; width: 18px; height: 18px"></i>
                      {{ formatDateYDMW(exihibi.ticketDate) }}
                    </div>
                    <div class="p-0" style="font-size: 16px;">
                      <i class="fa-solid fa-location-dot" style="margin-right:3px; width: 18px; height: 18px"></i>
                      {{ exihibi.exihibiLocation }}
                    </div>
                    <!-- <div class="d-flex" style="font-size: 20px;">
                      <div  v-for="ticket in exihibi.ticketsDto"
                            :key="ticket.ticketNo"
                            class="ms-auto ticQuan">
                        {{ ticket.ticketType }}{{ ticket.quantity }}張
                      </div>
                    </div> -->
                  </div>
                  <div  v-for="ticket in exihibi.ticketsDto"
                        :key="ticket.ticketNo"
                        class="d-flex justify-content-center align-items-center"
                        style="position: absolute; right: 0px; bottom: 0px;">
                    <div  class="d-flex justify-content-center align-items-center daysUntil">
                      <div style="margin-right: 2px; font-size: 16px;">倒數</div>
                      <div style="font-size: 22px;">{{ daysUntil(exihibi.ticketDate) }}</div>
                      <div style="margin-left: 2px; font-size: 16px;">天</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div v-if="showExhibiModal" class="modal-overlay" @click.self="closeExihibiModal">
      <div class="modal-content-ticket p-4 rounded shadow-lg bg-white">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h4 class="mb-0">{{ selectedExhibi.exihibiName}}</h4>
          <button type="button" class="btn-close" @click="closeExihibiModal"></button>
        </div>

          <!-- 我的報名活動 -->
          <div v-if="myRegistrations && myRegistrations.length > 0">
            <div>
              <h5 class="section-title">我的報名活動</h5>
              <hr class="divider-slim">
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

                  <div class="pass-box-info p-3">
                    <div class="d-flex justify-content-between align-items-start">
                      <div class="rounded-pill fw-bold ticket-cateTag" :class="{
                        'bg-success text-white': reg.status === '報名成功' || reg.status === '已付款',
                        'bg-warning text-dark': reg.status === '待付款',
                        'bg-danger text-white': reg.status === '已取消',
                      }">
                        {{ reg.status }}
                      </div>
                    </div>

                    <div class="text-limit-2 mt-2 title-20">
                      {{ reg.eventName }}
                    </div>

                    <div class="p-0 mt-2 info-16 d-flex align-items-center">
                      <i class="fa-solid fa-clock icon-18 fs-14 me-2"></i>
                      {{ formatDateYDMW(reg.eventTime) }}
                    </div>

                    <div class="p-0 mt-1 info-16 d-flex align-items-center">
                      <i class="fa-solid fa-users icon-18 me-2"></i>
                      參加人 {{ reg.participants ? reg.participants.length : 0 }} 位
                    </div>

                    <div class="p-0 mt-1 info-16 d-flex align-items-center">
                      <i class="fi fi-rr-usd-circle icon-18 me-2"></i>
                      NT$ {{ reg.totalAmount?.toLocaleString() || 'N/A' }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <!-- /我的報名活動 -->
        </div>
      </div>
    </div>

    <!-- 憑證 Modal -->
    <div v-if="showTicketModal" class="modal-overlay" @click.self="closeTicketModal">
      <div class="modal-content-ticket p-4 rounded shadow-lg bg-white">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h4 class="mb-0">{{ selectedRegistration?.eventName || '活動憑證' }} - 入場憑證</h4>
          <button type="button" class="btn-close" @click="closeTicketModal"></button>
        </div>

        <div class="ticket-display-area p-3 border rounded overflow-auto">
          <div v-if="ticketContent.htmlContent" v-html="ticketContent.htmlContent" class="email-html-content"></div>
          <div v-else class="text-center text-muted p-5">
            <p>憑證詳細內容正在生成中...</p>
          </div>
        </div>
      </div>
    </div>
    <!-- /Modal -->

    <!-- 李潔的 Modal -->
    <div v-if="showExhibiModal" class="modal-overlay" @click.self="closeExihibiModal">
      <div class="modal-content-ticket p-4 rounded shadow-lg bg-white">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h4 class="mb-0">{{ selectedExhibi.exihibiName}}</h4>
          <button type="button" class="btn-close" @click="closeExihibiModal"></button>
        </div>

        <div class="ticket-display-area p-3 border rounded overflow-auto">
          <div class="d-flex" >
            <div>
              <div><i class="fa-solid fa-clock" style="font-size:16px; width: 18px; height: 18px; margin-right: 3px;"></i>
                參觀日期：{{ formatDateYDMW(selectedExhibi.ticketDate)}}
              </div>
              <div><i class="fa-solid fa-location-dot" style="font-size:18px; width: 18px; height: 18px;margin-right: 3px"></i>
                場館地點：{{ selectedExhibi.exihibiLocation}}
              </div>
            </div>
            <!-- <div style="width: 300px; height: 300px; display: flex; justify-content: center; align-items: center;">
              <img :src="selectedExhibi.exihibiImgUrl" :alt="selectedExhibi.Name" style="width: 100%; height: 100%; object-fit: cover;">
            </div> -->
          </div>
          <hr />
          <div class="d-flex justify-content-between">
            <div>
              <div>訂單編號：<span>{{ selectedExhibi.orderNo }}</span></div>
              <hr />
              <div>訂單內容：</div>
              <ul>
                <li  v-for="ticket in selectedExhibi.ticketsDto"
                      :key="ticket.ticketNo">
                    {{ ticket.ticketType }}{{ ticket.quantity }}張
                </li>
              </ul>
            </div>
            <div class="d-flex justify-content-center align-items-center p-1"
                        style="width: 220px; height: 220px; background-color: #cccacc;">
              <canvas ref="qrcodeCanvas"></canvas>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>


</template>


<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick} from 'vue'
import QRCode from 'qrcode';

// ================= 登入狀態與基礎配置 =================
const currentUser = ref(null);
const isLoggedIn = ref(false);
const baseAddress = 'https://localhost:7231';
const myTickets = ref([]);
const myRegistrations = ref([]);

// ================= Modal 狀態與 QR Code =================
const defaultQrCodePath = '/img/qrcode.png';

const showTicketModal = ref(false);
const selectedRegistration = ref(null);

const ticketContent = ref({
  htmlContent: '',
});

/* 李潔的modal */
const showExhibiModal = ref(false);
const selectedExhibi = ref(null);
const qrcodeCanvas = ref(null);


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


// ================= API 獲取方法 =================


// ================= Modal 狀態與 QR Code =================
const showExhibiModal = ref(false);
const selectedExhibi = ref(null);
const qrcodeCanvas = ref(null);


// 取得我的票券資料API
const fetchMyTickets = async () => {
  try {
    const token = localStorage.getItem('token'); // 取得 Token
      if (!token) return alert('Token 遺失，請重新登入！');

    const headers = { "Content-Type": "application/json" };
      if (token) headers['Authorization'] = `Bearer ${token}`;

    const userNo = currentUser.value.No;
    console.log(userNo);

    const response = await fetch(`${ baseAddress }/api/Order/GetTicOrdersByUserNo/${ userNo }`);
    if (!response.ok) throw new Error(`Ticket API 取得失敗: ${response.status}`);
    const data = await response.json();
    console.log(data)
    myTickets.value = data; // 將資料存入 ref

  } catch (error) {
    console.error(error);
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

    console.log(myRegistrations.value)
  } catch (error) {
    console.error('取得我的報名活動失敗:', error);
  }
};


// ================= 郵件樣式生成與 Modal 操作=================

const generateMailLikeHtmlContent = (registration) => {
  const eventName = registration.eventName || '未知活動';
  const registrationNo = registration.registrationNo || 'N/A';
  const userName = currentUser.value?.Name;
  const greeting = userName ? `星際旅伴 ${userName} 您好` : '親愛的會員 您好';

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
                        <strong style="color:#2B4C8C">${eventName}</strong>，報名編號為 <strong style="color:#2B4C8C">${registrationNo}</strong>。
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
                      <div style="font-size:12px;color:#9ca3af;margin-top:8px">若無法顯示圖片，請攜帶此信件於現場協助核對。</div>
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

              </td>
            </tr>
          </table>
        </body>
        </html>
    `;
};
const openTicketModal = (registration) => {
  if (registration.status === '待付款') {
    return;
  }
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


/* 李潔的 */
// 開啟展覽票匣modal
const openExhibiModal = async  (exihibi) => {
  selectedExhibi.value = exihibi;
  showExhibiModal.value = true;

  // 等 Vue 渲染 modal 完畢後再生成 QR Code
  await nextTick();

  if (qrcodeCanvas.value && selectedExhibi.value.orderNo) {
    await QRCode.toCanvas(qrcodeCanvas.value, selectedExhibi.value.orderNo, { width: 200 });
  }
}
const closeExihibiModal = () => {
    if (qrcodeCanvas.value) {
    const ctx = qrcodeCanvas.value.getContext('2d');
    ctx.clearRect(0, 0, qrcodeCanvas.value.width, qrcodeCanvas.value.height);
  }

  selectedExhibi.value = null;
  showExhibiModal.value = false;
}


// ================= 通用函式=================

function formatDateYDMW(DateStr) {
  if (!DateStr) return '';
  const d = new Date(DateStr);
  const days = ['日', '一', '二', '三', '四', '五', '六'];
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')} (${days[d.getDay()]})`;
}

// 倒數幾天
function daysUntil(targetDate) {
  if (!targetDate) return null; // 沒日期就回傳 null

  const today = new Date();
  const target = new Date(targetDate);

  // 計算毫秒差距，轉成天數
  const diffTime = target.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  return diffDays;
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
/* 語意化/工具類對應原本的行內樣式 */
.section-title {
  margin-bottom: .4rem;
}

.divider-slim {
  margin-top: .4rem;
  margin-bottom: 1rem;
}

/* 文字尺寸 */
.title-20 {
  font-size: 20px;
  font-weight: bold;
}

.info-16 {
  font-size: 16px;

}

.fs-14 {
  font-size: 14px;
}

/* 圖示尺寸/間距（font-icon 需要 display 以落實寬高） */
.icon-18 {
  width: 18px;
  height: 18px;
  display: inline-block;
  line-height: 18px;
  text-align: center;
}

.me-3px {
  margin-right: 3px;
}

/* ====== 原有樣式====== */
.cursor-pointer {
  cursor: pointer;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, .6);
.member-layout {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding-top: 5vh;
  z-index: 1050;
}

/* 表頭 */
.welcome-card {
  background: linear-gradient(135deg, #733db1, #9b59d0);
  color: white;
  border-radius: 16px;
}

/* ===============================
   通行證樣式
   =================*/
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
  transition: transform .3s ease;
}

.pass-box:hover {
  transform: translateY(-3px);
}

.pass-circle-left,
.pass-circle-right {
  position: absolute;
  top: 75px;
  width: 50px;
  height: 50px;
  background-color: #f8f9fa;
  border-radius: 50%;
  z-index: 1000;
}

.pass-circle-left {
  left: -25px;
}
.pass-circle-right {
  right: -25px;
}

/* 通行證圖片區 */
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
  background: linear-gradient(to bottom, rgba(0, 0, 0, .3), rgba(0, 0, 0, 0));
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
  background: linear-gradient(to bottom, rgba(0, 0, 0, 0), rgba(0, 0, 0, .3));
  pointer-events: none;
  z-index: 1;
  transition: transform .3s ease;
}

.pass-box-info {
  width: 255px;
  z-index: 3;
}

/* 展覽內容物 */
.ticket-cateTag {
  width: fit-content;
  font-size: 14px;
  height: fit-content;
  padding: 3px 8px;
  z-index: 2;
}
/* 展覽內容物 */
.text-limit-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;   /* 顯示 2 行 */
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: calc(1.2em * 2); /* 固定高度為 2 行（依字體行高調整） */
  line-height: 1.2em;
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

.daysUntil {
  padding: 0px 15px;
  padding-right: 15px;
  color: #FFFFFF;
  font-weight: bold;
  background-color: #FF5449;
  border-top-left-radius: 30px;
  border-top-right-radius: 0px;
  border-bottom-left-radius: 0px;
  border-bottom-right-radius: 30px;
}

:deep(.topbar.member-topbar) {
  position: fixed !important;
  background: #733db1 !important;
  color: white !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, .1);
}
</style>
