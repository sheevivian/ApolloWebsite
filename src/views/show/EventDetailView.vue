<template>
  <div class="page page--detail">
    <div class="page__container">
      <BreadCrumb class="page__breadcrumb" />

      <div v-if="!event" class="loading">載入中…</div>

      <div v-else class="layout">
        <main class="layout__main">
          <h2 class="title">{{ event.title }}</h2>
          <p class="meta">🗓️ {{ fmt(event.startDate) }}<span v-if="event.endDate"> – {{ fmt(event.endDate) }}</span>
          </p>
          <p class="meta" v-if="event.location">📍 {{ event.location }}</p>
          <img v-if="event.image" :src="event.image" class="cover" :alt="event.title" />

          <section class="section">
            <h5 class="section__title">活動說明</h5>
            <div class="section__content" v-html="safeHtml(event.descriptionHtml || event.desc)"></div>
          </section>

          <section class="section" v-if="event.noticeHtml">
            <h5 class="section__title">注意事項</h5>
            <div class="section__content" v-html="safeHtml(event.noticeHtml)"></div>
          </section>

          <div class="actions">
            <RouterLink :to="`/registration/${event.no}`" class="btn btn-light">我要報名</RouterLink>
            <button class="btn btn-outline-light" @click="share">分享</button>
          </div>
        </main>

        <aside class="layout__side">
          <h5 class="side__title">你也可能喜歡</h5>
          <div class="side__list">
            <div v-for="r in related" :key="r.no" class="side__item">
              <EventCard :item="r" />
            </div>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import dayjs from 'dayjs'
import DOMPurify from 'dompurify'
import BreadCrumb from '../../components/BreadCrumb.vue'
import EventCard from '../../components/events/EventCard.vue'
import { getEvent, listRelatedEvents } from '../../api/events'

const route = useRoute()
const event = ref(null)
const related = ref([])

const fmt = d => dayjs(d).format('YYYY/MM/DD')
const safeHtml = html => DOMPurify.sanitize(html ?? '')

async function share() {
  const url = location.href
  if (navigator.share) { await navigator.share({ title: event.value.title, url }) }
  else { await navigator.clipboard.writeText(url); alert('已複製分享連結！') }
}

onMounted(async () => {
  const no = route.params.no
  event.value = await getEvent(no)
  try { related.value = await listRelatedEvents(no, 6) } catch { related.value = [] }
})
</script>

<style scoped>
.page {
  color: #fff;
}

.page__container {
  width: min(1100px, 92%);
  margin: 24px auto 56px;
}

.page__breadcrumb {
  margin-bottom: 12px;
}

.loading {
  padding: 24px 0;
  opacity: .8;
}

.layout {
  display: grid;
  grid-template-columns: 1fr;
  gap: 28px;
}

@media (min-width: 992px) {
  .layout {
    grid-template-columns: 2fr 1fr;
  }
}

.title {
  margin: 0 0 6px;
  font-size: 32px;
  font-weight: 700;
}

.meta {
  margin: 2px 0;
  opacity: .9;
}

.cover {
  width: 100%;
  height: auto;
  border-radius: 12px;
  margin: 12px 0 18px;
}

.section {
  margin: 18px 0;
}

.section__title {
  margin: 0 0 8px;
  font-size: 18px;
  font-weight: 600;
}

.section__content :deep(p) {
  margin: 0 0 10px;
  line-height: 1.8;
}

.actions {
  display: flex;
  gap: 10px;
  margin-top: 8px;
}

.side__title {
  margin: 4px 0 10px;
  font-weight: 600;
}

.side__list {
  display: grid;
  gap: 14px;
}

.side__item {}
</style>
