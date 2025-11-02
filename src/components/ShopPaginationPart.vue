<template>
  <nav v-if="totalPages > 1" class="pagination-container mt-4">
    <ul class="pagination-list">
      <!-- 回到第一頁 -->
      <li :class="{ disabled: currentPage === 1 }">
        <button data-bs-toggle="tooltip" data-bs-placement="bottom" data-bs-title="最前頁" data-bs-trigger="hover" @click="emitChange(1)">&lt;&lt;</button>
      </li>

      <!-- 上一頁 -->
      <li :class="{ disabled: currentPage === 1 }">
        <button data-bs-toggle="tooltip" data-bs-placement="bottom" data-bs-title="上一頁" data-bs-trigger="hover" @click="emitChange(currentPage - 1)">&lt;</button>
      </li>

      <!-- 動態頁碼 -->
      <li
        v-for="page in displayedPages"
        :key="page"
        :class="{ active: currentPage === page, ellipsis: page === '...' }"
      >
        <button v-if="page !== '...'" @click="emitChange(page)">{{ page }}</button>
        <span v-else>{{ page }}</span>
      </li>

      <!-- 下一頁 -->
      <li :class="{ disabled: currentPage === totalPages }">
        <button data-bs-toggle="tooltip" data-bs-placement="bottom" data-bs-title="下一頁" data-bs-trigger="hover" @click="emitChange(currentPage + 1)">&gt;</button>
      </li>

      <!-- 最後一頁 -->
      <li :class="{ disabled: currentPage === totalPages }">
        <button data-bs-toggle="tooltip" data-bs-placement="bottom" data-bs-title="最後頁" data-bs-trigger="hover" @click="emitChange(totalPages)">&gt;&gt;</button>
      </li>
    </ul>
  </nav>
</template>

<script setup>
/* global bootstrap */
import { computed, watchEffect, nextTick, onMounted } from 'vue'

/* 接收父元件傳入的屬性 */
const props = defineProps({
  currentPage: { type: Number, required: true },
  totalPages: { type: Number, required: true }
})

/* 向父元件傳事件 */
const emit = defineEmits(['changePage'])

/* 計算要顯示的頁碼（含省略號） */
const displayedPages = computed(() => {
  const pages = []
  const maxVisible = 5
  const { currentPage, totalPages } = props

  if (totalPages <= maxVisible) {
    for (let i = 1; i <= totalPages; i++) pages.push(i)
  } else {
    if (currentPage <= 3) {
      pages.push(1, 2, 3, '...', totalPages)
    } else if (currentPage >= totalPages - 2) {
      pages.push(1, '...', totalPages - 2, totalPages - 1, totalPages)
    } else {
      pages.push('...',currentPage - 1, currentPage, currentPage + 1, '...')
    }
  }
  return pages
})

/* 點擊時發出 changePage 事件 */
function emitChange(page) {
  if (page < 1 || page > props.totalPages || page === '...') return
  emit('changePage', page)
}

/* 初始化 tooltip 的方法 */
function initTooltip() {
  // 先銷毀舊的 tooltip，避免重複
  document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(el => {
    if (el._tooltip) el._tooltip.dispose()
    el._tooltip = new bootstrap.Tooltip(el)
  })
}

onMounted(async () => {
  await nextTick() // 確保 DOM 渲染完成
  initTooltip()
})

// 監控 totalPages 或 DOM 變化
watchEffect(async () => {
  if (props.totalPages > 1) {
    await nextTick() // 等 v-if 將 DOM 渲染出來
    initTooltip()
  }
})

// 頁面初始載入時也初始化
initTooltip()
</script>

<style scoped>
.pagination-container {
  display: flex;
  justify-content: center;
}

.pagination-list {
  display: flex;
  gap: 10px;
  list-style: none;
  padding: 0;
}

.pagination-list li {
  display: flex;
  align-items: center;
}

.pagination-list button,
.pagination-list span {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 2.5px solid #5d259e;
  background: transparent;
  color: #5d259e;
  font-weight: bold;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.pagination-list button:hover {
  background-color: rgba(157, 122, 255, 0.397);
}

.pagination-list li.active button {
  border-color: #5d259e;
  background-color: #c1a8ff;
  color:#5d259e;
}

.pagination-list li.disabled button {
  opacity: 0.4;
  cursor: default;
}

.pagination-list li.ellipsis span {
  border: none;
  width: auto;
  color: #ccc;
  cursor: default;
}
</style>
