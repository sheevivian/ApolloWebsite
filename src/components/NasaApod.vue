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

      <button class="next-btn mt-2" @click="loadHubbleImage" :disabled="loadingNext">
        <span v-if="loadingNext">載入中...</span>
        <span v-else>🔁 換一張星象</span>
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
const CACHE_KEY = 'space_apod_cache'

// 🧠 輔助方法：重試 fetch
async function fetchWithRetry(url, retries = 3, timeoutMs = 8000) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), timeoutMs)
    try {
      const res = await fetch(url, { signal: controller.signal })
      if (!res.ok) throw new Error(`HTTP 錯誤: ${res.status}`)
      const data = await res.json()
      clearTimeout(timeout)
      return data
    } catch (err) {
      clearTimeout(timeout)
      console.warn(`⚠️ 第 ${attempt} 次嘗試失敗：`, err.message)
      if (attempt === retries) throw err
      await new Promise(r => setTimeout(r, 1500))
    }
  }
}
  // 🖼️ 檢查圖片是否有效
function checkImage(url) {
  return new Promise(resolve => {
    const img = new Image()
    img.onload = () => {
      if (img.width < 100 || img.height < 100) resolve(false)
      else resolve(true)
    }
    img.onerror = () => resolve(false)
    img.src = url
  })
}

// 🎨 顯示影像資料
function displayData(data) {
  title.value = data.title
  imageUrl.value = data.url
  description.value = data.description
  targetName.value = data.target
  obsTime.value = data.obsTime
  officialUrl.value = data.official
  lastUpdate.value = data.date || new Date().toISOString()
  localStorage.setItem(CACHE_KEY, JSON.stringify(data))
}

// 💾 快取回復
function loadFromCache() {
  const cached = localStorage.getItem(CACHE_KEY)
  if (!cached) return false
  try {
    const data = JSON.parse(cached)
    Object.assign({ title, imageUrl, description, targetName, obsTime, officialUrl, lastUpdate }, data)
    errorMsg.value = '顯示上次成功載入的影像（快取模式）🌙'
    return true
  } catch {
    return false
  }
}

// 🔁 主功能：載入哈伯影像
async function loadHubbleImage(attempt = 1) {
  if (attempt === 1) {
    loadingNext.value = true
    if (!loading.value) errorMsg.value = ''
  }

  try {
    const hubbleList = await fetchWithRetry('https://localhost:7231/api/Space/Hubble')
    const listArray = Array.isArray(hubbleList) ? hubbleList : (hubbleList.data || [])

    const filtered = listArray.filter(i => i && i["Dataset"] && i["Start Time"])
    if (filtered.length === 0) throw new Error('資料中沒有可用的觀測紀錄')

    const random = filtered[Math.floor(Math.random() * filtered.length)]
    const obsId = random["Dataset"].trim()
    const target = random["Target Name"] || '未知天體'
    const obsTimeVal = random["Start Time"] || '未知'

    const imgUrl = `https://hla.stsci.edu/cgi-bin/fitscut.cgi?red=${obsId}&size=512&format=jpeg`
    const isValid = await checkImage(imgUrl)

    if (!isValid && attempt < 5) {
      console.warn(`❌ 圖片無效，嘗試下一張（第 ${attempt + 1} 次）`)
      return loadHubbleImage(attempt + 1)
    }

    displayData({
      title: 'Hubble 觀測影像',
      target: target,
      obsTime: obsTimeVal,
      description: `這是哈伯望遠鏡在觀測「${target}」時拍攝的真實影像，展現宇宙的壯麗景象。`,
      date: new Date().toISOString(),
      url: imgUrl,
      official: `https://hla.stsci.edu/cgi-bin/display?dataset=${obsId}`
    })
  } catch (err) {
    console.error('Hubble 代理失敗：', err)
    if (!loadFromCache()) {
      errorMsg.value = '無法載入星象資料，請稍後再試 🌙'
    }
  } finally {
    loading.value = false
    loadingNext.value = false
  }
}

onMounted(() => loadHubbleImage())
</script>

<style scoped>
/* 🌙 外層卡片 */
.daily-apod-card {
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px) saturate(180%);
  border-radius: 20px;
  box-shadow: 0 8px 18px rgba(115, 61, 177, 0.08);
  padding: 24px 32px;
  transition: all 0.3s ease;
}

/* 標題列 */
.apod-header {
  display: flex;
  align-items: center;
  color: #733DB1;
  font-weight: 600;
  margin-bottom: 16px;
}

.apod-header h3 {
  margin: 0;
  font-size: 20px;
  letter-spacing: 0.5px;
}

/* 主要卡片 */
.apod-card {
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
  padding: 28px 24px;
  text-align: center;
  transition: all 0.3s ease;
}

.loading-spinner {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 320px;
  color: #733DB1;
  background: #faf9fc;
  border-radius: 16px;
}

.loading-spinner p {
  margin-top: 12px;
  font-size: 15px;
  color: #7a7182;
}

.image-container img {
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(115, 61, 177, 0.15);
  max-width: 100%;
  transition: transform 0.3s ease;
}
.image-container img:hover {
  transform: scale(1.02);
}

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

.next-btn {
  background-color: #733DB1;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 25px;
  cursor: pointer;
  font-weight: 500;
  font-size: 14px;
  transition: all 0.3s ease;
}
.next-btn:hover {
  background-color: #AE97C7;
  transform: scale(1.05);
}
.next-btn:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
