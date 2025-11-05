<template>
  <div class="apod-card">
    <!-- 載入中 -->
    <div v-if="loading" class="loading-spinner">
      <DotLottieVue
        src="https://lottie.host/460b4dfc-a29b-4ba1-86cf-eb302b843ba8/3Kc3pn2hln.lottie"
        style="height: 240px; width: 240px; margin-bottom: 12px;"
        autoplay
        loop
      />
      <p>正在載入哈伯望遠鏡影像資料...</p>
    </div>

    <!-- 成功載入 -->
    <div v-else>
      <h4 class="apod-title">Hubble 觀測影像</h4>

      <div v-if="imageUrl" class="image-container">
        <a :href="officialUrl" target="_blank">
          <img :src="imageUrl" alt="Hubble Image" />
        </a>
      </div>

      <div class="apod-info">
        <p>
          <strong>🔭 觀測目標：</strong>{{ targetName || '未知' }}
          <span class="divider">｜</span>
          <strong>🕓 觀測時間：</strong>{{ obsTime || '未知' }}
        </p>
        <p v-if="description" class="apod-desc">{{ description }}</p>
        <p v-if="lastUpdate" class="apod-date">📅 最後更新：{{ lastUpdate }}</p>
      </div>

      <p v-if="errorMsg" class="apod-error">{{ errorMsg }}</p>

      <!-- 🔁 換一張星象按鈕 -->
      <button class="next-btn mt-3" @click="loadHubbleImage" :disabled="loadingNext">
        <span v-if="loadingNext" class="loading-dots">
          載入中<span>.</span><span>.</span><span>.</span>
        </span>
        <span v-else>換一張星象</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { DotLottieVue } from '@lottiefiles/dotlottie-vue'

const title = ref('')
const imageUrl = ref('')
const description = ref('')
const targetName = ref('')
const obsTime = ref('')
const officialUrl = ref('')
const errorMsg = ref('')
const lastUpdate = ref('')
const loading = ref(true)
const loadingNext = ref(false)

// 主要功能
async function loadHubbleImage() {
  loadingNext.value = true
  try {
    const res = await fetch('https://localhost:7231/api/Space/Hubble')
    const data = await res.json()
    const list = Array.isArray(data) ? data : data.data || []
    const item = list[Math.floor(Math.random() * list.length)]
    const obsId = item["Dataset"]
    const target = item["Target Name"] || '未知'
    const obsTimeVal = item["Start Time"] || '未知'
    const imgUrl = `https://hla.stsci.edu/cgi-bin/fitscut.cgi?red=${obsId}&size=512&format=jpeg`

    imageUrl.value = imgUrl
    targetName.value = target
    obsTime.value = obsTimeVal
    description.value = `這是哈伯望遠鏡在觀測「${target}」時拍攝的真實影像。`
    lastUpdate.value = new Date().toISOString()
  } catch {
    errorMsg.value = '無法載入星象資料 🌙'
  } finally {
    loading.value = false
    loadingNext.value = false
  }
}

onMounted(() => loadHubbleImage())
</script>

<style scoped>
.apod-card {
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
  padding: 28px 24px;
  text-align: center;
  transition: all 0.3s ease;
}

/* 載入中 */
.loading-spinner {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 320px;
  color: #733DB1;
}
.loading-spinner p {
  margin-top: 12px;
  font-size: 15px;
  color: #7a7182;
}

/* 圖片 */
.image-container img {
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(115, 61, 177, 0.15);
  max-width: 100%;
  transition: transform 0.3s ease;
}
.image-container img:hover {
  transform: scale(1.02);
}

/* 內容 */
.apod-info {
  margin-top: 16px;
  color: #6f6a75;
  font-size: 14px;
}
.apod-desc {
  margin-top: 8px;
  color: #7b7482;
  font-size: 14px;
  line-height: 1.6;
}
.apod-date {
  font-size: 13px;
  color: #999;
  margin-top: 6px;
}

/* 按鈕樣式 */
.next-btn {
  background: linear-gradient(90deg, #733DB1, #AE97C7);
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 30px;
  cursor: pointer;
  font-weight: 500;
  font-size: 14px;
  transition: all 0.3s ease;
  box-shadow: 0 4px 10px rgba(115, 61, 177, 0.3);
}
.next-btn:hover {
  background: linear-gradient(90deg, #8d53d4, #c3a9e2);
  transform: scale(1.05);
  box-shadow: 0 6px 15px rgba(115, 61, 177, 0.4);
}
.next-btn:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

/* 點點動畫 */
.loading-dots span {
  display: inline-block;
  animation: blink 1.5s infinite;
}
.loading-dots span:nth-child(2) {
  animation-delay: 0.3s;
}
.loading-dots span:nth-child(3) {
  animation-delay: 0.6s;
}
@keyframes blink {
  0%, 80%, 100% { opacity: 0; }
  40% { opacity: 1; }
}
</style>
