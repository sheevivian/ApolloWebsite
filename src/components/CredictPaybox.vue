<template>
  <div class="paybox">
    <h5 style="font-weight: bold; color: black;">選擇付款方式</h5>
    <hr style="border: 3px solid; width: 500px;" />

    <div class="payway-options">
      <button :class="['pay-option-btn', { disabled }]" :disabled="disabled" @click="payOnSite" aria-label="現場付費"
        type="button" style="background-color: #007bff; margin-bottom: 20px;">
        <span class="text-wrap">
          <i class="fa-solid fa-store" style="font-size: 24px;"></i>
          <span class="zh">現場付費/面交</span>
        </span>
      </button>

      <div id="paypal-button-container" style="margin-bottom: 20px;"></div>

      <button :class="['ecpay-btn', { disabled }]" :disabled="disabled" @click="payEcpaySafe" aria-label="以綠界付款 (ECPay)"
        type="button">
        <span class="text-wrap">
          <img src="https://www.ecpay.com.tw/Content/themes/service/SearchIntegration/images/ecpay_logo.svg"
            alt="ECPay Logo" width="100px" />
        </span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";
import Swal from "sweetalert2";

// 假設這是您的訂單編號或報名編號
const props = defineProps({
  orderNo: { type: [Number, String], required: true }, // 新增 orderNo prop
  totalAmount: { type: Number, required: true },
  groupedItems: { type: Array, required: true }
});

const paypalLoaded = ref(false);
const disabled = ref(false);
const router = useRouter();
const baseUrl = "https://localhost:7231"; // 定義基礎 API URL

// --- 核心功能：現場付費 ---
const payOnSite = async () => {
  // 現場付費邏輯: 呼叫 API 將訂單狀態設為 PENDING_ONSITE 或類似狀態
  if (!confirm(`您確定選擇現場付費嗎？您的訂單/報名 #${props.orderNo} 將會被保留，請在指定時間內完成付款。`)) {
    return;
  }

  disabled.value = true;
  try {
    // 假設有一個 API 用於將訂單狀態更新為「待現場收款」
    const url = `${baseUrl}/api/Registrations/${props.orderNo}/mark-onsite-pending`;

    await axios.post(url, {
      PaymentMethod: "OnSite"
    });

    Swal.fire({
      icon: "success",
      title: "現場付費已記錄",
      text: `訂單 #${props.orderNo} 已成功建立，請前往指定地點完成付款。`,
      confirmButtonText: "查看訂單"
    }).then(() => {
      // 導向訂單成功或詳情頁
      router.push(`/registration-success/${props.orderNo}`);
    });

  } catch (err) {
    console.error("現場付費 API 失敗:", err);
    Swal.fire({
      icon: "error",
      title: "訂單建立失敗",
      text: err.response?.data?.message || err.message + '，請聯繫客服。'
    });
  } finally {
    disabled.value = false;
  }
};

// --- 初始化 PayPal ---
onMounted(() => {
  const script = document.createElement("script");
  // 為了防止重複載入，先檢查 script 是否存在
  if (document.getElementById('paypal-sdk-script')) {
    paypalLoaded.value = true;
    initPayPal();
    return;
  }

  script.id = 'paypal-sdk-script';
  script.src =
    "https://www.paypal.com/sdk/js?client-id=AcQMbzIh6dDRU5TRXg1VswzY3xrxHPnRRRwZAJXT1_fobGzJJsHoaQDQiz6b6pYobKj5xKGApqDtLCij&currency=TWD";
  script.onload = () => {
    paypalLoaded.value = true;
    initPayPal();
  };
  document.body.appendChild(script);
});

function initPayPal() {
  if (!paypalLoaded.value || typeof paypal === 'undefined') return;

  disabled.value = false; // 確保在 PayPal 載入後取消禁用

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
      // 在 PayPal 交易成功後，呼叫後端 API 更新訂單狀態為 PAID
      return actions.order.capture().then(async (details) => {
        try {
          await axios.post(`${baseUrl}/api/Registrations/${props.orderNo}/mark-paid`, {
            PaymentMethod: "PayPal",
            TransactionId: details.id
          });
          Swal.fire({
            icon: "success",
            title: "交易完成",
            text: `付款人: ${details.payer.name.given_name}。訂單已確認。`
          });
          router.push(`/registration-success/${props.orderNo}`); // 跳轉到成功頁
        } catch (err) {
          Swal.fire({
            icon: "error",
            title: "付款成功，但訂單狀態更新失敗",
            text: `交易已完成，但更新後端狀態時發生錯誤。請聯繫客服並提供 PayPal 交易ID: ${details.id}`
          });
          console.error("PayPal 交易成功後端處理失敗:", err);
        }
      });
    },
    onCancel: (data) => {
      Swal.fire('已取消', '付款已取消，您可以重新選擇付款方式。', 'info');
    },
    onError: (err) => {
      console.error(err);
      Swal.fire('付款錯誤', 'PayPal 付款發生錯誤，請稍後再試。', 'error');
    }
  }).render("#paypal-button-container");
}

// --- ECPay ---
const payEcpaySafe = async () => {
  disabled.value = true;
  try {
    const items = props.groupedItems.flatMap((category) =>
      category.items.map((item) => ({
        Name: item.product?.name || item.ticket?.name || '報名項目',
        Quantity: item.quantity,
        Price: item.product?.price || item.ticket?.price || props.totalAmount / item.quantity // 確保價格存在
      }))
    );

    const total = props.totalAmount;

    // 呼叫後端 API 取得綠界 CheckOutParams
    const { data } = await axios.post(
      `${baseUrl}/api/ECPay/CheckoutParamsSafe`,
      { TotalAmount: total, Items: items, OrderNo: props.orderNo } // 將 OrderNo 傳給後端
    );

    // 建立並提交表單到綠界金流頁面
    const form = document.createElement("form");
    form.method = "post";
    // 注意：這裡使用 payment-stage.ecpay.com.tw，如果是正式環境需替換為 payment.ecpay.com.tw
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
.paybox {
  color: #7f26ae;
  margin: 0 auto;
  width: 500px;
  /* 為了排版好看，我將寬度放大 */
  margin-top: 25px;
  padding: 20px;
  border-radius: 10px;
  /* 移除 margin-right: 80%; 以居中或標準排版 */
}

.payway-options {
  display: flex;
  flex-direction: column;
  /* 垂直堆疊 */
  align-items: center;
  /* 置中 */
  gap: 10px;
}

/* 新增一般付款選項按鈕樣式 */
.pay-option-btn {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  padding: 10px 16px;
  border-radius: 8px;
  border: none;
  cursor: pointer;
  color: white;
  font-weight: 700;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transition: transform .08s ease, box-shadow .12s ease, opacity .12s;
  user-select: none;
  width: 100%;
  /* 佔滿父元素寬度 */
  max-width: 300px;
  /* 限制最大寬度 */
}

.pay-option-btn:not(.disabled):hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15);
}

.pay-option-btn .zh {
  font-size: 18px;
}

/* PayPal 按鈕的寬度可能需要調整，它會根據 #paypal-button-container 的寬度自動適應 */
#paypal-button-container {
  width: 100%;
  max-width: 300px;
  /* 限制 PayPal 容器寬度 */
}

/* 綠界按鈕樣式調整 */
.ecpay-btn {
  /* 調整 ecpay-btn 樣式使其與其他按鈕風格一致 */
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  max-width: 300px;
  /* 限制最大寬度 */
  border-radius: 8px;
  /* 圓角與其他按鈕一致 */
}

.ecpay-btn .text-wrap {
  margin-left: 0;
}


/* Disabled */
.pay-option-btn.disabled,
.pay-option-btn:disabled,
.ecpay-btn.disabled,
.ecpay-btn:disabled {
  cursor: not-allowed;
  opacity: 0.6;
  transform: none;
  box-shadow: none;
}

/* 其他樣式保持不變 */
</style>
