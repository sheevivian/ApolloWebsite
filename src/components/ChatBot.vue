<template>
  <div class="chatbot-container" :class="{ open: isOpen }">
    <!-- 🔹 聊天按鈕 -->
    <button class="chatbot-toggle" @click="toggleChat">
      💬
    </button>

    <!-- 🔹 聊天視窗 -->
    <div class="chatbot-window" v-if="isOpen">
      <div class="chatbot-header">
        客服小幫手
        <button class="close-btn" @click="toggleChat">✖</button>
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
        <button @click="sendMessage">送出</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue'
import axios from 'axios'

const isOpen = ref(false)
const userInput = ref('')
const messages = ref([
  { from: 'bot', text: '您好～我是客服小幫手，請問需要什麼協助呢？' }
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
    const res = await axios.post('https://localhost:7133/api/chat/message', {
      content: text
    })

    // 顯示機器人回覆
    messages.value.push({ from: 'bot', text: res.data.reply })
  } catch (err) {
    messages.value.push({ from: 'bot', text: '伺服器錯誤，請稍後再試。' })
  }

  nextTick(scrollToBottom)
}
</script>

<style scoped>
/* 🔹 整體外層 */
.chatbot-container {
  position: fixed;
  bottom: 20px;
  left: 20px;
  z-index: 9999;
}

/* 🔹 圓形開啟按鈕 */
.chatbot-toggle {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: #007bff;
  color: white;
  border: none;
  cursor: pointer;
  box-shadow: 0 4px 8px rgba(0,0,0,0.2);
  font-size: 24px;
  transition: all 0.3s;
}
.chatbot-toggle:hover { background: #0056b3; }

/* 🔹 聊天視窗 */
.chatbot-window {
  width: 300px;
  height: 400px;
  background: #fff;
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.3);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* 🔹 標題區 */
.chatbot-header {
  background: #007bff;
  color: white;
  padding: 10px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* 🔹 訊息區 */
.chatbot-messages {
  flex: 1;
  padding: 10px;
  overflow-y: auto;
  background: #f5f5f5;
}

/* 🔹 泡泡樣式 */
.msg { margin: 5px 0; display: flex; }
.msg.user { justify-content: flex-end; }
.msg.bot { justify-content: flex-start; }

.bubble {
  max-width: 70%;
  padding: 8px 12px;
  border-radius: 12px;
  line-height: 1.4;
  white-space: pre-wrap;
}

.msg.user .bubble {
  background: #007bff;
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
  padding: 8px;
  outline: none;
}
.chatbot-input button {
  background: #007bff;
  color: white;
  border: none;
  padding: 0 16px;
  cursor: pointer;
}
.chatbot-input button:hover { background: #0056b3; }
</style>
