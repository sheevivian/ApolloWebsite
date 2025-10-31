<template>
  <div class="nasa-apod text-center">
    <h2>{{ title }}</h2>
    <img :src="imageUrl" alt="NASA APOD" v-if="imageUrl" class="img-fluid mb-3" />
    <p class="text-muted">{{ explanation }}</p>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const title = ref('')
const explanation = ref('')
const imageUrl = ref('')

onMounted(async () => {
  const apiKey = 'DEMO_KEY' // ⚠️ 可先用 DEMO_KEY 練習，之後再換成自己的
  const url = `https://api.nasa.gov/planetary/apod?api_key=${apiKey}`

  const res = await axios.get(url)
  title.value = res.data.title
  explanation.value = res.data.explanation
  imageUrl.value = res.data.url
})
</script>

<style scoped>
.nasa-apod {
  max-width: 700px;
  margin: 40px auto;
}
img {
  border-radius: 10px;
  box-shadow: 0 4px 10px rgba(0,0,0,0.3);
}
</style>
