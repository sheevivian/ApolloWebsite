<template>
  <div class="astronomy-dashboard">
    <h2 class="dashboard-title">🌌 即時天文資訊</h2>

    <div class="info-grid">
      <!-- 🌅 日出日落 -->
      <div class="info-card sunset-card">
        <div class="card-icon">🌅</div>
        <h3>日出日落</h3>
        <div v-if="loading.sun" class="loading">載入中...</div>
        <div v-else-if="sunData" class="card-content">
          <p><strong>日出:</strong> {{ formatTime(sunData.sunrise) }}</p>
          <p><strong>日落:</strong> {{ formatTime(sunData.sunset) }}</p>
          <p><strong>日照時長:</strong> {{ sunData.dayLength }} 秒</p>
        </div>
        <p v-else class="error">{{ errors.sun }}</p>
      </div>

      <!-- 🛸 ISS 位置 -->
      <div class="info-card iss-card">
        <div class="card-icon">🛸</div>
        <h3>國際太空站</h3>
        <div v-if="loading.iss" class="loading">載入中...</div>
        <div v-else-if="issData" class="card-content">
          <p><strong>緯度:</strong> {{ issData.latitude.toFixed(2) }}°</p>
          <p><strong>經度:</strong> {{ issData.longitude.toFixed(2) }}°</p>
          <p class="update-time">{{ formatTime(issData.dateTime) }} 更新</p>
        </div>
        <p v-else class="error">{{ errors.iss }}</p>
      </div>

      <!-- 👨‍🚀 太空人 -->
      <div class="info-card astronaut-card">
        <div class="card-icon">👨‍🚀</div>
        <h3>太空人</h3>
        <div v-if="loading.astronauts" class="loading">載入中...</div>
        <div v-else-if="astronautData" class="card-content">
          <p class="highlight">目前有 {{ astronautData.number }} 人在太空</p>
          <div class="astronaut-list">
            <div v-for="(person, idx) in astronautData.astronauts.slice(0, 3)" :key="idx" class="astronaut-item">
              <span>{{ person.name }}</span>
              <span class="craft">{{ person.craft }}</span>
            </div>
          </div>
          <p v-if="astronautData.astronauts.length > 3" class="more">
            +{{ astronautData.astronauts.length - 3 }} 位
          </p>
        </div>
        <p v-else class="error">{{ errors.astronauts }}</p>
      </div>

      <!-- 🌙 月相 -->
      <div class="info-card moon-card">
        <div class="card-icon">🌙</div>
        <h3>月相</h3>
        <div v-if="loading.moon" class="loading">載入中...</div>
        <div v-else-if="moonData" class="card-content">
          <p class="moon-phase">{{ moonData.phaseName }}</p>
          <p><strong>月相進度:</strong> {{ moonData.phasePercentage }}</p>
          <p class="date">{{ moonData.date }}</p>
        </div>
        <p v-else class="error">{{ errors.moon }}</p>
      </div>
    </div>

    <!-- 🪐 行星資訊 -->
    <div class="planets-section">
      <h3 class="section-title">🪐 太陽系行星</h3>
      <div v-if="loading.planets" class="loading">載入行星資訊中...</div>
      <div v-else-if="planetData" class="planets-grid">
        <div v-for="planet in planetData.planets" :key="planet.name" class="planet-card">
          <div class="planet-name">{{ getPlanetEmoji(planet.name) }} {{ planet.chineseName }}</div>
          <div class="planet-info">
            <p><strong>半徑:</strong> {{ planet.meanRadius.toLocaleString() }} km</p>
            <p><strong>衛星:</strong> {{ planet.moons }} 顆</p>
          </div>
        </div>
      </div>
      <p v-else class="error">{{ errors.planets }}</p>
    </div>

    <!-- 刷新按鈕 -->
    <div class="actions">
      <button @click="refreshAll" :disabled="refreshing" class="refresh-btn">
        <span v-if="refreshing">🔄 更新中...</span>
        <span v-else>🔄 刷新全部資料</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const loading = ref({
  sun: true,
  iss: true,
  astronauts: true,
  moon: true,
  planets: true
})

const errors = ref({
  sun: '',
  iss: '',
  astronauts: '',
  moon: '',
  planets: ''
})

const sunData = ref(null)
const issData = ref(null)
const astronautData = ref(null)
const moonData = ref(null)
const planetData = ref(null)
const refreshing = ref(false)

const API_BASE = 'https://localhost:7231/api/Astronomy'

async function fetchSunriseSunset() {
  loading.value.sun = true
  try {
    const res = await fetch(`${API_BASE}/SunriseSunset`)
    if (!res.ok) throw new Error('API 錯誤')
    sunData.value = await res.json()
  } catch (err) {
    errors.value.sun = '無法取得日出日落資訊'
    console.error('日出日落錯誤:', err)
  } finally {
    loading.value.sun = false
  }
}

async function fetchISSLocation() {
  loading.value.iss = true
  try {
    const res = await fetch(`${API_BASE}/ISSLocation`)
    if (!res.ok) throw new Error('API 錯誤')
    issData.value = await res.json()
  } catch (err) {
    errors.value.iss = '無法取得 ISS 位置'
    console.error('ISS 錯誤:', err)
  } finally {
    loading.value.iss = false
  }
}

async function fetchAstronauts() {
  loading.value.astronauts = true
  try {
    const res = await fetch(`${API_BASE}/Astronauts`)
    if (!res.ok) throw new Error('API 錯誤')
    astronautData.value = await res.json()
  } catch (err) {
    errors.value.astronauts = '無法取得太空人資訊'
    console.error('太空人錯誤:', err)
  } finally {
    loading.value.astronauts = false
  }
}

async function fetchMoonPhase() {
  loading.value.moon = true
  try {
    const res = await fetch(`${API_BASE}/MoonPhase`)
    if (!res.ok) throw new Error('API 錯誤')
    moonData.value = await res.json()
  } catch (err) {
    errors.value.moon = '無法取得月相資訊'
    console.error('月相錯誤:', err)
  } finally {
    loading.value.moon = false
  }
}

async function fetchPlanets() {
  loading.value.planets = true
  try {
    const res = await fetch(`${API_BASE}/Planets`)
    if (!res.ok) throw new Error('API 錯誤')
    planetData.value = await res.json()
  } catch (err) {
    errors.value.planets = '無法取得行星資訊'
    console.error('行星錯誤:', err)
  } finally {
    loading.value.planets = false
  }
}

async function refreshAll() {
  refreshing.value = true
  await Promise.all([
    fetchSunriseSunset(),
    fetchISSLocation(),
    fetchAstronauts(),
    fetchMoonPhase(),
    fetchPlanets()
  ])
  refreshing.value = false
}

function formatTime(isoString) {
  if (!isoString) return '未知'
  const date = new Date(isoString)
  return date.toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' })
}

function getPlanetEmoji(name) {
  const emojis = {
    Mercury: '☿️',
    Venus: '♀️',
    Earth: '🌍',
    Mars: '♂️',
    Jupiter: '♃',
    Saturn: '♄',
    Uranus: '♅',
    Neptune: '♆'
  }
  return emojis[name] || '🪐'
}

onMounted(() => {
  refreshAll()
})
</script>

<style scoped>
.astronomy-dashboard {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
  font-family: 'Segoe UI', sans-serif;
}

.dashboard-title {
  text-align: center;
  font-size: 32px;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 30px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.info-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.info-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
}

.card-icon {
  font-size: 48px;
  text-align: center;
  margin-bottom: 12px;
}

.info-card h3 {
  text-align: center;
  font-size: 18px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 16px;
}

.card-content {
  font-size: 14px;
  line-height: 1.8;
  color: #555;
}

.card-content p {
  margin: 8px 0;
}

.highlight {
  font-size: 16px;
  font-weight: 600;
  color: #667eea;
  text-align: center;
  margin-bottom: 12px;
}

.astronaut-list {
  margin-top: 12px;
}

.astronaut-item {
  display: flex;
  justify-content: space-between;
  padding: 6px 0;
  border-bottom: 1px solid #f0f0f0;
  font-size: 13px;
}

.craft {
  color: #999;
  font-size: 12px;
}

.more {
  text-align: center;
  color: #999;
  font-size: 12px;
  margin-top: 8px;
}

.moon-phase {
  font-size: 24px;
  text-align: center;
  margin: 12px 0;
}

.update-time, .date {
  font-size: 12px;
  color: #999;
  text-align: center;
  margin-top: 8px;
}

.loading {
  text-align: center;
  color: #999;
  font-size: 14px;
  padding: 20px;
}

.error {
  text-align: center;
  color: #e74c3c;
  font-size: 13px;
  padding: 10px;
}

.planets-section {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.section-title {
  font-size: 24px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 20px;
  text-align: center;
}

.planets-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 16px;
}

.planet-card {
  background: linear-gradient(135deg, #667eea15, #764ba215);
  border-radius: 12px;
  padding: 16px;
  text-align: center;
  transition: transform 0.3s ease;
}

.planet-card:hover {
  transform: scale(1.05);
}

.planet-name {
  font-size: 18px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 12px;
}

.planet-info {
  font-size: 13px;
  color: #666;
  line-height: 1.6;
}

.actions {
  text-align: center;
  margin-top: 20px;
}

.refresh-btn {
  background: linear-gradient(90deg, #667eea, #764ba2);
  color: white;
  border: none;
  padding: 14px 32px;
  border-radius: 30px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.refresh-btn:hover:not(:disabled) {
  transform: scale(1.05);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
}

.refresh-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}
</style>
