// /src/store.js
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useCheckoutStore = defineStore('checkout', () => {
  // === 狀態區 ===
  const selectedItems = ref([])        // 勾選的商品或票券
  const discount = ref(0)              // 優惠金額
  const amountPayable = ref(0)         // 應付金額
  const couponName = ref(null)         // 優惠券名稱
  const shippingFee = ref(0)           // 運費
  const totalAmount = ref(0)           // 總金額（含折扣與運費）
  const orderItems = ref([])           // 訂單明細
  const recipientInfo = ref({          // 收件人資訊
    name: '', tel: '', address: '', note: ''
  })

  // ✅ 新增：後端回傳的訂單編號
  const orderNo = ref('')

  // === Setter 方法區 ===
  function setSelectedItems(items) { selectedItems.value = items }
  function setDiscount(v) { discount.value = v }
  function setAmountPayable(v) { amountPayable.value = v }
  function setOrderItems(items) { orderItems.value = items }
  function setRecipientInfo(info) { recipientInfo.value = info }
  function setCouponName(name) { couponName.value = name }
  function setShippingFee(fee) { shippingFee.value = fee }
  function setTotalAmount(v) { totalAmount.value = v }

  // ✅ 新增：設定訂單編號（修復 Checkout.vue 報錯）
  function setOrderNo(no) {
    orderNo.value = no
    console.log('✅ [Pinia] 已記錄訂單編號:', no)
  }

  // ✅ 清除優惠券資訊
  function clearCoupon() {
    discount.value = 0
    couponName.value = null
  }

  // === 回傳給外部使用 ===
  return {
    // 狀態（state）
    selectedItems,
    discount,
    amountPayable,
    orderItems,
    recipientInfo,
    couponName,
    shippingFee,
    totalAmount,
    orderNo, // ✅ 新增

    // 方法（actions）
    setOrderItems,
    setSelectedItems,
    setDiscount,
    setAmountPayable,
    clearCoupon,
    setRecipientInfo,
    setCouponName,
    setShippingFee,
    setTotalAmount,
    setOrderNo // ✅ 新增
  }
})
