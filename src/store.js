// stores/checkoutStore.js
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useCheckoutStore = defineStore('checkout', () => {
  const selectedItems = ref([])   // 存被選的商品
  const discount = ref(0)         // 優惠金額
  const amountPayable = ref(0)    // 應付金額

  function setSelectedItems(items) {
    selectedItems.value = items
  }

  function setDiscount(amount) {
    discount.value = amount
  }

  function setAmountPayable(amount) {
    amountPayable.value = amount
  }

  // 可選：若你希望在未達門檻時清空優惠券用
  function clearCoupon() {
    discount.value = 0
    amountPayable.value = 0
  }

  return {
    selectedItems,
    discount,
    amountPayable,
    setSelectedItems,
    setDiscount,
    setAmountPayable,
    clearCoupon
  }
})
