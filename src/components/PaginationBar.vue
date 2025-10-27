<template>
  <nav class="d-flex justify-content-center my-4" aria-label="pagination">
    <ul class="pagination mb-0">
      <li class="page-item" :class="{ disabled: page<=1 }">
        <button class="page-link" @click="$emit('update:page', page-1)" :disabled="page<=1">«</button>
      </li>
      <li class="page-item disabled">
        <span class="page-link">{{ page }} / {{ totalPages }}</span>
      </li>
      <li class="page-item" :class="{ disabled: page>=totalPages }">
        <button class="page-link" @click="$emit('update:page', page+1)" :disabled="page>=totalPages">»</button>
      </li>
    </ul>
  </nav>
</template>

<script setup>
defineProps({
  page: { type: Number, required: true },
  totalPages: { type: Number, required: true }
})
defineEmits(['update:page'])
</script>
