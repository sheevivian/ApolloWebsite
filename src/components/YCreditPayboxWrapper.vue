<template>
  <div class="paybox-wrapper">
    <button :class="['ecpay-btn']" :disabled="disabled" @click="payEcpaySafe" aria-label="以綠界付款 (ECPay)" type="button">
      <div class="radio-label" style="pointer-events: none;">
        <i class="fa-solid fa-credit-card payment-icon"></i>
        <div class="option-details">
          <span class="option-name">綠界科技 ECPay (信用卡/ATM)</span>
          <small class="provider-name">點擊後將跳轉至綠界金流頁面</small>
        </div>
      </div>
    </button>

    <div id="paypal-button-container" class="paypal-container"></div>
  </div>
</template>

<script setup>
// 🎯 修正: 聲明 'paypal' 為全域變數，消除 ESLint 警告
/* global paypal */

import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";
import Swal from "sweetalert2";

// 假設 eventDetails 是從父組件傳入的活動訂單詳情
const props = defineProps({
  registrationNo: { type: Number, required: true },
  totalAmount: { type: Number, required: true },
  groupedItems: { type: Array, required: true }
});

const paypalLoaded = ref(false);
const disabled = ref(false);
const router = useRouter();

// 請務必將 'https://localhost:7231' 替換為您 ASP.NET Core 服務的實際基底 URL
const API_BASE_URL = 'https://localhost:7231';
// 🎯 修正: 使用您後端實際的付款狀態更新 API 路徑
const PAYMENT_UPDATE_URL_BASE = `${API_BASE_URL}/api/Payments/Registration`;


// 初始化 PayPal
onMounted(() => {
  const script = document.createElement("script");
  script.src =
    "https://www.paypal.com/sdk/js?client-id=AcQMbzIh6dDRU5TRXg1VswzY3xrxHPnRRRwZAJXT1_fobGzJJsHoaQDQiz6b6pYobKj5xKGApqDtLCij&currency=TWD";
  script.onload = () => {
    paypalLoaded.value = true;
    initPayPal();
  };
  document.body.appendChild(script);
});

function initPayPal() {
  if (!paypalLoaded.value) return;
  paypal.Buttons({
    createOrder: (data, actions) => {
      return actions.order.create({
        purchase_units: [
          {
            amount: { value: props.totalAmount.toFixed(2) }
          }
        ]
      });
    },
    onApprove: (data, actions) => {
      // 捕獲 PayPal 交易
      return actions.order.capture().then(async (details) => {
        const orderId = data.orderID;
        try {
          // 1. 構建正確的 API URL
          const PAYMENT_UPDATE_URL = `${PAYMENT_UPDATE_URL_BASE}/${props.registrationNo}`;

          console.log(`[PayPal] 交易完成，嘗試更新訂單狀態... URL: ${PAYMENT_UPDATE_URL}`);
          console.log(`[PayPal] 交易 ID: ${orderId}`);

          // 2. 構建 PaymentSubmitDto
          const paymentData = {
            // 必須提供 registrationNo 和 transactionId 給後端
            registrationNo: props.registrationNo,
            paymentMethod: "online",
            transactionId: orderId, // 將 PayPal Order ID 作為 TransactionId
            paymentDetails: JSON.stringify(details) // 可選，將詳細交易結果傳給後端記錄
          };

          // 3. 🎯 關鍵修正：呼叫後端 API，使用 PUT 方法
          const response = await axios.put(PAYMENT_UPDATE_URL, paymentData);

          // 4. 檢查後端是否成功 (204: No Content - 成功更新, 200: OK - 雖然 204 更好)
          if (response.status === 204 || response.status === 200) {
            console.log(`[PAYMENT SUCCESS] 後端狀態更新 API 調用成功。`);

            // 5. 提供成功回饋並跳轉
            Swal.fire({
              icon: "success",
              title: "報名成功！",
              text: "您的訂單狀態已更新為已付款，報名成功信件已寄至您的信箱。",
              footer: `交易編號: ${orderId}`
            }).then(() => {
              router.push("/registration-success");
            });

          } else {
            // 服務層返回非成功狀態碼 (例如 400 Bad Request, 404 Not Found)
            throw new Error(`API 返回非成功狀態碼: ${response.status}`);
          }

        } catch (error) {
          console.error("[PayPal API] 狀態更新失敗或網路錯誤:", error);

          let errorMessage = "請記錄您的 PayPal 交易編號，並聯繫客服以確認報名狀態。";
          // 嘗試從後端錯誤訊息中獲取更多細節 (例如 400 錯誤)
          if (error.response?.data?.message) {
            errorMessage = error.response.data.message;
          }

          // 顯示錯誤彈窗，提示使用者聯繫客服
          Swal.fire({
            icon: "warning",
            title: "交易成功，但訂單狀態更新失敗",
            text: errorMessage,
            footer: `交易編號: ${orderId}`
          });
        }
      });
    },
    onCancel: (data) => {
      alert("付款已取消");
    },
    onError: (err) => {
      console.error(err);
      alert("付款發生錯誤，請稍後再試");
    }
  }).render("#paypal-button-container");
}

// ECPay (保持不變)
const payEcpaySafe = async () => {
  disabled.value = true;
  try {
    const items = props.groupedItems.flatMap((category) =>
      category.items.map((item) => ({
        Name: item.product?.name || item.ticket?.name || "活動報名費",
        Quantity: item.quantity,
        Price: item.product?.price || item.ticket?.price || props.totalAmount / props.groupedItems.length
      }))
    );

    const total = props.totalAmount;

    // 🎯 確保 ECPay 的 URL 也使用了完整的路徑
    const ECPAY_CHECKOUT_URL = `${API_BASE_URL}/api/ECPay/CheckoutParamsSafe`;

    const { data } = await axios.post(ECPAY_CHECKOUT_URL, {
      TotalAmount: total,
      Items: items
    });

    const form = document.createElement("form");
    form.method = "post";
    form.action =
      "https://payment-stage.ecpay.com.tw/Cashier/AioCheckOut/V5";

    for (const key in data) {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = key;
      input.value = data[key];
      form.appendChild(input);
    }

    document.body.appendChild(form);
    form.submit();
  } catch (err) {
    console.error(err);
    Swal.fire({
      icon: "error",
      title: "取得付款參數失敗",
      text: err.response?.data?.message || err.message
    });
  } finally {
    disabled.value = false;
  }
};
</script>

<style scoped>
/* 樣式碼保持不變 */
.paybox-wrapper {
  margin-top: 5px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 10px 0;
}

.ecpay-btn {
  cursor: pointer;
  border: 2px solid #007bff;
  border-radius: 8px;
  padding: 0;
  background-color: #e6f7ff;
  transition: all 0.2s;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: flex-start;
}

.ecpay-btn:hover {
  background-color: #d0ecf8;
}

.radio-label {
  display: flex;
  align-items: center;
  width: 100%;
  padding: 15px;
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

.paypal-container {
  margin-top: 10px;
  border: 1px solid #ccc;
  border-radius: 8px;
  padding: 15px;
  background-color: #fff;
}

.ecpay-btn.disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.ecpay-btn img {
  display: none;
}
</style>
