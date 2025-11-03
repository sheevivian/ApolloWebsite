<template>
  <div class="nasa-apod text-center">
    <h4 class="mb-3">{{ title || '載入中...' }}</h4>

    <div v-if="imageUrl">
      <img :src="imageUrl" alt="NASA APOD" class="img-fluid mb-3" />
    </div>

    <!-- 日期與狀態 -->
    <p v-if="lastUpdate" class="text-secondary small mb-1">
      📅 最後更新：{{ lastUpdate }}
    </p>
    <p v-if="isOutdated" class="text-muted small">
      🚧 NASA 今日未更新，顯示最近的影像
    </p>

    <!-- 錯誤提示 -->
    <p v-if="errorMsg" class="text-danger small">{{ errorMsg }}</p>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const title = ref('')
const imageUrl = ref('')
const errorMsg = ref('')
const isOutdated = ref(false)
const lastUpdate = ref('')

onMounted(async () => {
  try {
    const apiKey = 'aXH4Zf5imI1x9wScHiHJGbucxsVLaSNipcMZDiJN'
    const nasaUrl = `https://api.nasa.gov/planetary/apod?api_key=${apiKey}`

    const res = await fetch(nasaUrl)
    if (!res.ok) throw new Error(`HTTP 錯誤: ${res.status}`)
    const data = await res.json()

    // 若今日是影片內容（非圖片）
    if (data.media_type !== 'image') {
      title.value = '今日是影片內容，暫無圖片'
      return
    }

    // 設定資料
    title.value = data.title
    imageUrl.value = data.url
    lastUpdate.value = data.date

    // 判斷是否為今日資料
    const today = new Date().toISOString().split('T')[0]
    if (data.date && data.date !== today) {
      isOutdated.value = true
      console.warn('NASA APOD 未更新，資料日期為：', data.date)
    }
  } catch (err) {
    console.error('❌ 取得 NASA 資料失敗:', err)
    errorMsg.value = '無法載入今日星象，請稍後再試 🌙'
  }
})
</script>

<style scoped>
.nasa-apod {
  max-width: 700px;
  margin: 0 auto;
}
img {
  border-radius: 10px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
  max-width: 100%;
}
</style>
