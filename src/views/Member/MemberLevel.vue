<template>
  <div class="level-page container py-5">
    <h2 class="text-center mb-4">🌌 會員等級制度</h2>

    <div class="level-cards row g-4">
      <div
        v-for="level in levels"
        :key="level.name"
        class="col-md-4"
      >
        <div class="level-card p-4 text-center rounded shadow-sm" :class="level.class">
          <h4 class="fw-bold mb-2">{{ level.name }}</h4>
          <p class="mb-3">{{ level.desc }}</p>
          <ul class="list-unstyled mb-0 text-start">
            <li v-for="(benefit, idx) in level.benefits" :key="idx">
              ✅ {{ benefit }}
            </li>
          </ul>
        </div>
      </div>
    </div>

    <div class="text-center mt-5">
      <RouterLink to="/member" class="btn btn-primary">
        <i class="fi fi-rr-left"></i> 返回會員中心
      </RouterLink>
    </div>
  </div>
</template>

<script setup>
const levels = [
  {
    name: '星塵會員',
    desc: '初次加入的會員等級，享有一般會員福利。',
    benefits: [
      '可收藏星象文章與活動',
      '收到最新天文資訊電子報',
    ],
    class: 'dust'
  },
  {
    name: '銀河會員',
    desc: '累積消費達 5,000 元即可升級！',
    benefits: [
      '享購票 95 折優惠',
      '會員專屬活動優先報名',
      '生日當月贈送星際禮物券'
    ],
    class: 'galaxy'
  },
  {
    name: '星耀會員',
    desc: '累積消費達 10,000 元即可升級！',
    benefits: [
      '享購票 9 折優惠',
      '每年免費入館乙次',
      '專屬星空導覽體驗券 1 張'
    ],
    class: 'shine'
  }
]
</script>

<style scoped>
.level-page {
  color: #2B4C8C;
}

.level-card {
  background: #fff;
  border-radius: 16px;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}
.level-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 6px 20px rgba(115, 61, 177, 0.15);
}

/* 三種等級樣式 */
.level-card.dust {
  border-color: #D4EBFF;
}
.level-card.galaxy {
  border-color: #AE97C7;
  background: linear-gradient(135deg, #ffffff, #f6f0ff);
}
.level-card.shine {
  border-color: #FFCE47;
  background: linear-gradient(135deg, #fffdf2, #fff6d9);
}
</style>
