<template>
  <div class="level-universe-page">
    <div class="stars-bg"></div>
    <div class="planets-decoration"></div>

    <div class="container py-5">
      <div class="level-card-wrapper mx-auto">
        <div class="text-center">
          <h2 class="cosmic-title">會員等級制度</h2>
          <p class="subtitle">探索屬於你的星際旅程 ✨</p>
        </div>
        <!-- 進度條 -->
        <ProgressBar :currentLevelName="currentLevelName" />
        <!-- ✨ 三張會員卡 -->
        <div class="row g-3 justify-content-center mb-3">
          <div v-for="level in levels" :key="level.name" class="col-lg-4 col-md-6 col-sm-10">
            <div
              class="member-card"
              :class="[level.class, { active: level.name === currentLevelName }]">
              <!-- 徽章圖標 -->
              <div class="card-badge">
                <span class="badge-icon">{{ level.icon }}</span>
              </div>

              <!-- 標題 -->
              <h3 class="card-title">{{ level.name }}</h3>

              <!-- 升級條件 -->
              <div class="card-requirement">
                <i class="fi fi-rr-rocket"></i>
                <span>{{ level.requirement }}</span>
              </div>

              <!-- 權益列表 -->
              <div class="benefits-section">
                <div class="benefits-title">會員專屬權益</div>
                <ul class="benefits">
                  <li v-for="(benefit, idx) in level.benefits" :key="idx">
                    <i class="fi fi-rr-check-circle"></i>
                    <span>{{ benefit }}</span>
                  </li>
                </ul>
              </div>

              <!-- Active 標記 -->
              <div v-if="level.name === currentLevelName" class="current-badge">
                <i class="fi fi-rr-star"></i> 目前等級
              </div>
            </div>
          </div>
        </div>

        <!-- 集點提示 -->
        <div class="line-info-card">
          <div class="line-info-icon">🎁</div>
          <div class="line-info-content">
            <h4>LINE 官方帳號集點好禮</h4>
            <p>集滿 10 點即可兌換「天文館周遊券」，探索更多宇宙奧秘！</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue"
import { useRouter } from "vue-router"
import ProgressBar from '../../components/ProgressBar.vue'

const router = useRouter()
const API_BASE = "https://localhost:7231/api"

const currentLevelName = ref("星塵會員")

const levels = [
  {
    name: "星塵會員",
    icon: "⭐",
    requirement: "註冊即可成為",
    benefits: [
      "參加活動累積 1 點",
      "收藏星象文章與活動",
      "訂閱天文資訊電子報"
    ],
    class: "dust",
  },
  {
    name: "銀河會員",
    icon: "🌟",
    requirement: "消費 200 元 + 參加 1 場活動",
    benefits: [
      "參加活動累積 2 點",
      "購票享 95 折優惠",
      "優先報名專屬活動",
      "生日贈送星際禮物券"
    ],
    class: "galaxy",
  },
  {
    name: "黑洞會員",
    icon: "💫",
    requirement: "消費 5000 元 + 參加 5 場活動",
    benefits: [
      "參加活動累積 2 點",
      "購票享 9 折優惠",
      "每年免費入館乙次",
      "生日神秘禮物驚喜"
    ],
    class: "blackhole",
  },
]

async function fetchMemberLevel() {
  try {
    const userData = localStorage.getItem("user")
    if (!userData) return router.push("/login")

    const user = JSON.parse(userData)
    const res = await fetch(`${API_BASE}/MemberLevel/user-level/${user.No}`)
    const result = await res.json()

    if (result.success && result.data?.memberLevel) {
      currentLevelName.value = result.data.memberLevel
    } else {
      currentLevelName.value = "星塵會員"
    }
  } catch (err) {
    console.error("❌ 無法取得會員等級:", err)
    currentLevelName.value = "星塵會員"
  }
}

onMounted(fetchMemberLevel)
</script>

<style scoped>
/* 🌌 背景 */
.level-universe-page {
  min-height: 100vh;
  height: 100vh;
  background: #FFFFFF;
  position: relative;
  color: #1e293b;
  overflow: hidden;
  display: flex;
  align-items: center;
  padding: 15px 0;
}

.level-card-wrapper {
  position: relative;
  z-index: 2;
  background: #FFFFFF;
  border: 1px solid #e2e8f0;
  border-radius: 24px;
  padding: 30px;
  box-shadow:
    0 10px 40px 0 rgba(0, 0, 0, 0.08),
    0 4px 16px 0 rgba(0, 0, 0, 0.04);
  max-width: 1200px; /* Ensure the max width is still present */
  margin: 0 auto;
  max-height: 92vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

/* 🌠 進度條樣式 */
.progress-section {
  width: 100%;  /* Ensure the progress bar section fills the container */
  margin: 0 auto;
  position: relative;
}

.progress-bar-container {
  position: relative;
  height: 12px;
  background: #e2e8f0;
  border-radius: 10px;
  width: 100%; /* Ensure the container fills 100% width */
}

.progress-bar-fill {
  height: 12px;
  background: linear-gradient(90deg, #667eea, #764ba2);
  border-radius: 10px;
  transition: width 1.8s ease-in-out;
}

.progress-dots {
  position: absolute;
  display: flex;
  justify-content: space-between;
  top: 0;
  width: 100%;
}

.progress-dot {
  width: 16px;
  height: 16px;
  background: white;
  border: 3px solid #e2e8f0;
  border-radius: 50%;
  transition: all 0.5s ease;
}

.progress-dot.active {
  background: #733DB1;
  box-shadow: 0 0 12px rgba(115, 61, 177, 0.5);
}

/* 🌠 會員卡片 */
.member-card {
  background: #ffffff;
  border: 2px solid #e2e8f0;
  border-radius: 18px;
  padding: 20px 18px;
  min-height: 360px;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
}

.member-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 32px rgba(115, 61, 177, 0.15);
  border-color: #cbd5e1;
}

.member-card.active {
  border-color: #733DB1;
  border-width: 3px;
  box-shadow: 0 12px 40px rgba(115, 61, 177, 0.25);
  transform: scale(1.05);
}

/* 徽章 */
.card-badge {
  width: 60px;
  height: 60px;
  background: linear-gradient(135deg, #f8fafc, #f1f5f9);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 10px;
  border: 2px solid #e2e8f0;
  transition: all 0.4s ease;
}

.member-card.active .card-badge {
  background: linear-gradient(135deg, #667eea, #764ba2);
  border-color: #733DB1;
  box-shadow: 0 8px 20px rgba(115, 61, 177, 0.3);
}

.badge-icon {
  font-size: 32px;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
}

/* 標題 */
.card-title {
  font-size: 22px;
  font-weight: 800;
  color: #1e293b;
  margin-bottom: 10px;
  letter-spacing: 0.5px;
}

/* 升級條件 */
.card-requirement {
  background: #f8fafc;
  border: 2px dashed #cbd5e1;
  border-radius: 12px;
  padding: 8px 16px;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  justify-content: center;
}

.card-requirement i {
  color: #733DB1;
  font-size: 18px;
}

.card-requirement span {
  font-size: 14px;
  font-weight: 600;
  color: #475569;
}

/* 權益區塊 */
.benefits-section {
  width: 100%;
  text-align: left;
  flex: 1;
}

.benefits-title {
  font-size: 14px;
  font-weight: 700;
  color: #475569;
  margin-bottom: 10px;
  text-align: center;
  letter-spacing: 0.3px;
}

.benefits {
  list-style: none;
  padding: 0;
  margin: 0;
}

.benefits li {
  margin-bottom: 8px;
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 13px;
  line-height: 1.4;
  color: #334155;
  font-weight: 500;
}

.benefits i {
  color: #733DB1;
  font-size: 15px;
  margin-top: 1px;
  flex-shrink: 0;
}

.benefits span {
  flex: 1;
}

/* 目前等級標記 */
.current-badge {
  position: absolute;
  top: 20px;
  right: 20px;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 6px;
  box-shadow: 0 4px 12px rgba(115, 61, 177, 0.3);
  animation: badge-pulse 2s infinite;
}

@keyframes badge-pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}

/* 💫 集點提示卡 */
.line-info-card {
  background: linear-gradient(135deg, #f8fafc, #f1f5f9);
  border: 2px solid #e2e8f0;
  border-radius: 14px;
  padding: 16px 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  max-width: 650px;
  margin: 15px auto 0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  flex-shrink: 0;
}

.line-info-icon {
  font-size: 36px;
  flex-shrink: 0;
}

.line-info-content {
  text-align: left;
  flex: 1;
}

.line-info-content h4 {
  font-size: 16px;
  font-weight: 700;
  color: #1e293b;
  margin-bottom: 4px;
}

.line-info-content p {
  font-size: 13px;
  color: #64748b;
  margin: 0;
  line-height: 1.4;
}
</style>
