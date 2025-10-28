<template>
  <div class="page">
    <div class="page__container">
      <BreadCrumb class="page__breadcrumb" />
      <h2 class="title">活動報名</h2>

      <div v-if="!event" class="loading">載入中…</div>

      <div v-else class="reg">
        <header class="reg__header">
          <h4 class="reg__event">{{ event.title }}</h4>
          <p class="reg__meta">🗓️ {{ fmt(event.startDate) }}<span v-if="event.endDate"> – {{ fmt(event.endDate)
              }}</span></p>
        </header>

        <form class="form" @submit.prevent="submit">
          <fieldset class="fieldset">
            <legend class="fieldset__legend">聯絡人</legend>
            <div class="form-row">
              <label class="label">姓名</label>
              <input v-model.trim="form.applicant.name" class="input form-control" required>
            </div>
            <div class="form-row">
              <label class="label">Email</label>
              <input v-model.trim="form.applicant.email" type="email" class="input form-control" required>
            </div>
            <div class="form-row">
              <label class="label">電話</label>
              <input v-model.trim="form.applicant.phone" class="input form-control" required>
            </div>
          </fieldset>

          <fieldset class="fieldset">
            <legend class="fieldset__legend">參加人員</legend>

            <div v-for="(p, i) in form.participants" :key="i" class="participant">
              <div class="form-row">
                <label class="label">姓名</label>
                <input v-model.trim="p.name" class="input form-control" required>
              </div>
              <div class="form-row">
                <label class="label">Email（可選）</label>
                <input v-model.trim="p.email" type="email" class="input form-control">
              </div>
              <button v-if="form.participants.length > 1" type="button" class="btn btn-outline-light participant__remove"
                @click="remove(i)">
                移除
              </button>
            </div>

            <button type="button" class="btn btn-outline-light btn--sm" @click="add">＋ 新增參加人</button>
          </fieldset>

          <div class="actions">
            <button class="btn btn-light" type="submit" :disabled="loading">
              {{ loading ? '送出中…' : '下一步：前往結帳' }}
            </button>
            <RouterLink :to="`/events/${event.no}`" class="btn btn-outline-light">返回活動</RouterLink>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import dayjs from 'dayjs'
import BreadCrumb from '../../components/BreadCrumb.vue'
import { getEvent } from '../../api/events'
import { createRegistration } from '../../api/registrations'

const route = useRoute(); const router = useRouter()
const event = ref(null); const loading = ref(false)
const fmt = d => dayjs(d).format('YYYY/MM/DD')

const form = reactive({
  applicant: { name: '', email: '', phone: '' },
  participants: [{ name: '', email: '' }]
})

const add = () => form.participants.push({ name: '', email: '' })
const remove = i => form.participants.splice(i, 1)

async function submit() {
  loading.value = true
  try {
    const result = await createRegistration(route.params.no, form)
    if (result?.paymentUrl) {
      window.location.href = result.paymentUrl
    } else if (result?.paymentSessionId) {
      router.push({ name: 'checkout', query: { sid: result.paymentSessionId } })
    } else {
      alert('已建立報名單，但缺少付款連結，請稍後再試或聯絡客服。')
    }
  } finally { loading.value = false }
}

onMounted(async () => { event.value = await getEvent(route.params.no) })
</script>

<style scoped>
.page {
  color: #fff;
}

.page__container {
  width: min(880px, 92%);
  margin: 24px auto 56px;
}

.page__breadcrumb {
  margin-bottom: 12px;
}

.title {
  margin: 0 0 12px;
  font-size: 28px;
  font-weight: 700;
}

.loading {
  padding: 24px 0;
  opacity: .8;
}

/* 活動資訊 */
.reg__header {
  margin-bottom: 8px;
}

.reg__event {
  margin: 0 0 4px;
  font-size: 22px;
  font-weight: 700;
}

.reg__meta {
  margin: 0;
  opacity: .9;
}

/* 表單 */
.form {
  display: grid;
  gap: 16px;
}

.fieldset {
  border: 1px solid rgba(255, 255, 255, .2);
  border-radius: 12px;
  padding: 16px;
}

.fieldset__legend {
  padding: 0 8px;
  font-weight: 600;
}

.form-row {
  display: grid;
  gap: 6px;
  margin-bottom: 10px;
}

.label {
  font-size: 14px;
  opacity: .9;
}

.input {
  background: rgba(255, 255, 255, .04);
  color: #fff;
}

.participant {
  position: relative;
  padding: 12px;
  border-radius: 10px;
  background: rgba(255, 255, 255, .03);
  margin-bottom: 10px;
}

.participant__remove {
  position: absolute;
  right: 12px;
  top: 12px;
}

.btn--sm {
  padding: 4px 10px;
  font-size: 14px;
}

.actions {
  display: flex;
  gap: 10px;
}
</style>
