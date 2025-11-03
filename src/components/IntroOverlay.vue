<template>
  <transition name="fade">
    <div v-if="show" class="intro-overlay">
      <div class="intro-logo">
        <!-- 第一行文字 + 光標 -->
        <p class="typing-text">
          {{ displayedLine1 }}
          <span
            class="cursor"
            v-if="typingLine1 && showCursor"
          ></span>
        </p>
        <!-- 第二行文字 + 光標 -->
        <p class="typing-text-2">
          {{ displayedLine2 }}
          <span
            class="cursor"
            v-if="typingLine2 && showCursor"
          ></span>
        </p>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const show = ref(true)           // overlay 顯示
const typingLine1 = ref(true)
const typingLine2 = ref(false)

const line1 = 'APOLLO'
const line2 = 'Astronomical Museum'
const displayedLine1 = ref('')
const displayedLine2 = ref('')
const showCursor = ref(true)

onMounted(() => {
  const hasPlayed = sessionStorage.getItem('introPlayed')

  if (!hasPlayed) {
    // 首次進入該分頁，播放動畫
    sessionStorage.setItem('introPlayed', 'true')
    showCursor.value = true

    const typingSpeed = 100

    let index1 = 0
    const typeLine1 = () => {
      if (index1 < line1.length) {
        displayedLine1.value += line1[index1]
        index1++
        setTimeout(typeLine1, typingSpeed)
      } else {
        typingLine1.value = false
        typingLine2.value = true

        let index2 = 0
        const typeLine2 = () => {
          if (index2 < line2.length) {
            displayedLine2.value += line2[index2]
            index2++
            setTimeout(typeLine2, typingSpeed)
          } else {
            setTimeout(() => { show.value = false }, 1000)
          }
        }
        typeLine2()
      }
    }
    typeLine1()
  } else {
    displayedLine1.value = line1
    displayedLine2.value = line2
    typingLine1.value = false
    typingLine2.value = false
    showCursor.value = false // 光標完全不顯示
    show.value = false
  }
})
</script>

<style scoped>
.intro-overlay {
  position: fixed;
  inset: 0;
  background: radial-gradient(circle at center, #080808, #000);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
}

.intro-logo {
  text-align: center;
  color: #fff;
}

.typing-text {
  font-family: 'Rubik 80s Fade', sans-serif;
  font-size: 80px;
  letter-spacing: 0.2em;
  color: #fff;
  white-space: nowrap;
  overflow: hidden;
  line-height: 1;
}

.typing-text-2{
  font-family: 'Rubik 80s Fade', sans-serif;
  font-size: 50px;
  letter-spacing: 0.1em;
  color: #fff;
  white-space: nowrap;
  overflow: hidden;
}

/* 獨立光標 */
.cursor {
  display: inline-block;
  width: 3px;
  height: 1em;
  background: #fff;
  margin-left: 1px;
  animation: blink 1s step-start infinite;
}

/* 光標閃爍 */
@keyframes blink {
  0%, 50%, 100% { opacity: 1; }
  25%, 75% { opacity: 0; }
}

/* Vue 內建 transition */
.fade-enter-active, .fade-leave-active {
  transition: opacity 1s, transform 1s;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
  transform: translateY(-50px); /* 往上移 50px */
}
</style>
