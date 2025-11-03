<template>
  <div class="paybox">
    <h5 style="font-weight: bold; color: black;">選擇付款方式</h5>
    <hr style="border: 3px solid; width: 500px;" />
    <div id="paypal-button-container"></div>

    <button
      :class="['ecpay-btn', { disabled }]"
      :disabled="disabled"
      @click="payEcpaySafe"
      aria-label="以綠界付款 (ECPay)"
      type="button"
    >
      <span class="text-wrap">
        <img
          src="https://www.ecpay.com.tw/Content/themes/service/SearchIntegration/images/ecpay_logo.svg"
          alt=""
          width="100px"
        />
      </span>
    </button>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";
import Swal from "sweetalert2";

// props 或外部傳入的金額與商品
const props = defineProps({
  totalAmount: { type: Number, required: true },
  groupedItems: { type: Array, required: true }
});

const paypalLoaded = ref(false);
const disabled = ref(false);
const router = useRouter();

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
      return actions.order.capture().then((details) => {
        alert(`交易完成，付款人: ${details.payer.name.given_name}`);
        router.push("/shop/paydone");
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

// ECPay
const payEcpaySafe = async () => {
  disabled.value = true;
  try {
    const items = props.groupedItems.flatMap((category) =>
      category.items.map((item) => ({
        Name: item.product?.name || item.ticket?.name,
        Quantity: item.quantity,
        Price: item.product?.price || item.ticket?.price
      }))
    );

    const total = props.totalAmount;

    const { data } = await axios.post(
      "https://localhost:7231/api/ECPay/CheckoutParamsSafe",
      { TotalAmount: total, Items: items }
    );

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
.paybox{

  color: #7f26ae;

 margin: 0 auto;
width: 200px;
 margin-top: 25px;
 padding: 20px;
  border-radius: 10px;
 margin-right: 80%;

}
.payway{
  display: flex;
  justify-content: center;
  gap: 40px;

}

.ecpay-btn {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 10px 16px;
  border-radius: 2px;
  border: none;
  cursor: pointer;
  background: linear-gradient(90deg, #c7ddd0 0%, #02913b 100%);
  color: white;
  font-weight: 700;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.12);
  transition: transform .08s ease, box-shadow .12s ease, opacity .12s;
  user-select: none;
  width: 200px;
}

/* Disabled */
.ecpay-btn.disabled,
.ecpay-btn:disabled {
  cursor: not-allowed;
  opacity: 0.6;
  transform: none;
  box-shadow: none;
}

/* Logo area */
.logo-wrap {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  border-radius: 6px;
  background: rgba(255,255,255,0.06);
  padding: 2px;
}

/* 文字 */
.text-wrap {
  display: flex;
  flex-direction: column;
  line-height: 1;
  text-align: left;
  margin-left: 2px;
}

.text-wrap .zh {
  font-size: 14px;
  letter-spacing: 0.4px;
}
.text-wrap .en {
  font-size: 11px;
  opacity: .92;
  font-weight: 600;
  margin-top: -2px;
}

/* Hover / Active */
.ecpay-btn:not(.disabled):hover {
  transform: translateY(-2px);
  scale: 1.02;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.18);
}
.ecpay-btn:not(.disabled):active {
  transform: translateY(0);
  box-shadow: 0 6px 12px rgba(0,0,0,0.12);
}
</style>
