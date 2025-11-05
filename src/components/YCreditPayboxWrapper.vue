<template>
  <div>
    <CreditPaybox
      v-if="isMounted"
      :total-amount="totalAmount"
      :grouped-items="groupedItems"
      :registration-no="registrationNo"
      v-bind="$attrs"
    />
    <div v-else class="text-center p-4">
      <i class="fas fa-spinner fa-spin"></i> 正在載入金流元件...
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
// 假設組員的檔案路徑為 ./CreditPaybox.vue
import CreditPaybox from './CredictPaybox.vue';

// 由於 CreditPaybox 需要 props，我們必須將它們傳遞下去
defineProps({
    totalAmount: { type: Number, required: true },
    groupedItems: { type: Array, required: true },
    registrationNo: { type: [Number, String], required: true }
});

// 聲明 $attrs 以便傳遞任何非 prop 屬性（例如 class 或 style）
defineOptions({
  inheritAttrs: false // 避免 $attrs 自動綁定到根元素
});

const isMounted = ref(false);

onMounted(() => {
    isMounted.value = true;
});
</script>

<style scoped>
.text-center {
    text-align: center;
}
.p-4 {
    padding: 1.5rem;
}
.fa-spin {
    margin-right: 5px;
}
</style>
