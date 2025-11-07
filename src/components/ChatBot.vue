<template>
  <div class="chatbot-container" :class="{ open: isOpen }" ref="chatbotContainer">
    <!-- 🔹 聊天按鈕 -->
    <button class="chatbot-toggle" @click="toggleChat" v-if="!isOpen">
      <i class="fa-solid fa-comment-dots" style="color: #ffffff;"></i>
    </button>

    <!-- 🔹 聊天視窗 -->
    <div class="chatbot-window" v-if="isOpen">
      <div class="chatbot-header">
        <div>
          <i class="fa-solid fa-user-astronaut fs-5" style="color: #D4EBFF;"></i>
          航行小幫手
        </div>

        <button class="close-btn" @click="toggleChat"><i class="fa-solid fa-xmark"></i></button>
      </div>

      <div class="chatbot-messages" ref="chatBox">
        <div v-for="(msg, i) in messages" :key="i" :class="['msg', msg.from]">
          <div class="bubble">{{ msg.text }}</div>
        </div>
      </div>

      <div class="chatbot-input">
        <input
          v-model="userInput"
          @keyup.enter="sendMessage"
          placeholder="輸入您的問題..."
        />
        <button @click="sendMessage" style="width: 70px;"><i class="fa-brands fa-space-awesome fs-5" style="color: #ffa500;"></i></button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick, onMounted, onUnmounted } from 'vue'
import axios from 'axios'

const isOpen = ref(false)
const userInput = ref('')
const messages = ref([
  { from: 'bot', text: '您好～我是航行小幫手，請問需要什麼協助呢？' }
])
const chatBox = ref(null)

const toggleChat = () => {
  isOpen.value = !isOpen.value
  nextTick(scrollToBottom)
}

const scrollToBottom = () => {
  if (chatBox.value) {
    chatBox.value.scrollTop = chatBox.value.scrollHeight
  }
}

const sendMessage = async () => {
  const text = userInput.value.trim()
  if (!text) return

  // 顯示使用者訊息
  messages.value.push({ from: 'user', text })
  userInput.value = ''

  // 呼叫後端 API
  try {
    const res = await axios.post('https://localhost:7231/api/chat', {
      keyword: text
    })

    setTimeout(() => {
      messages.value.push({ from: 'bot', text: res.data.reply })
    }, 1000)

  } catch (err) {
    console.log(err)
    messages.value.push({ from: 'bot', text: '伺服器錯誤，請稍後再試。' })
  }

  nextTick(scrollToBottom)
}

const chatbotContainer = ref(null)

const handleClickOutside = (event) => {
  if (isOpen.value && chatbotContainer.value) {
    if (!chatbotContainer.value.contains(event.target)) {
      isOpen.value = false
    }
  }
}

onMounted(() => {
    document.addEventListener('mousedown', handleClickOutside)
})

onUnmounted(() => {
    document.removeEventListener('mousedown', handleClickOutside)
})
</script>

<style scoped>
.chatbot-container {
  position: fixed;
  bottom: 30px;
  left: 30px;
  z-index: 9999;
}

.chatbot-toggle {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: #733DB1;
  color: white;
  border: none;
  cursor: pointer;
  box-shadow: 0 4px 8px rgba(0,0,0,0.2);
  font-size: 24px;
  transition: all 0.3s;
}

.chatbot-toggle:hover {
  background: #9450e0;
}

/* 🔹 聊天視窗 */
.chatbot-window {
  width: 400px;
  height: 500px;
  background: transparent;
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.3);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* 🔹 標題區 */
.chatbot-header {
  background: #733DB1;
  color: white;
  padding: 10px 12px;
  font-size: 18px;
  font-weight: 600;
  letter-spacing: 2px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* 🔹 訊息區 */
.chatbot-messages {
  flex: 1;
  padding: 10px;
  overflow-y: auto;
  scrollbar-width:none;
  background: #fdfdfd;
}

/* 🔹 泡泡樣式 */
.msg { margin: 5px 0; display: flex; }
.msg.user { justify-content: flex-end; }
.msg.bot { justify-content: flex-start; }

.bubble {
  max-width: 75%;
  padding: 8px 12px;
  border-radius: 12px;
  line-height: 1.4;
  white-space: pre-wrap;
  text-align: justify;
}

.msg.user .bubble {
  background: #733DB1;
  color: white;
  border-bottom-right-radius: 0;
}
.msg.bot .bubble {
  background: #e0e0e0;
  color: #333;
  border-bottom-left-radius: 0;
}

/* 🔹 輸入區 */
.chatbot-input {
  display: flex;
  border-top: 1px solid #ddd;
}

.chatbot-input input {
  flex: 1;
  border: none;
  padding: 10px;
  outline: none;
}
.chatbot-input button {
  background: #733DB1;
  color: white;
  border: none;
  padding: 0 16px;
  cursor: pointer;
}
.chatbot-input button:hover { background: #9450e0; }

.close-btn{
  font-size: 20px;
  background-color: transparent;
  border: none;
  color: #ebebebd3
}

.close-btn:hover{
  color: #FFFFFF;
}
</style>
