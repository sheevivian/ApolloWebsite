<template>
  <div class="nasa-apod text-center">
    <h4 class="mb-3">{{ title }}</h4>

    <div v-if="imageUrl">
      <img :src="imageUrl" alt="NASA APOD" class="img-fluid mb-3" />
    </div>

    <p v-if="explanation" class="text-muted">{{ explanation }}</p>
    <p v-else class="text-secondary">載入中...</p>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const title = ref('')
const explanation = ref('')
const imageUrl = ref('')

onMounted(async () => {
  const apiKey = 'qkaAOexd6SL29xrtxpazVhCcTfi6EBTD0SAt4gsP'
  const nasaUrl = `https://api.nasa.gov/planetary/apod?api_key=${apiKey}`

  const nasaRes = await fetch(nasaUrl)
  const nasaData = await nasaRes.json()

  title.value = nasaData.title
  imageUrl.value = nasaData.url
  explanation.value = nasaData.explanation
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
