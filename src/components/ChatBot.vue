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

        <button class="close-btn" @click="toggleChat">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>

      <!-- 🔹 訊息區 -->
      <div class="chatbot-messages" ref="chatBox">
        <div v-for="(msg, i) in messages" :key="i" :class="['msg', msg.from]">
          <div class="bubble">{{ msg.text }}</div>
        </div>
      </div>

      <!-- 🔹 右下角三個懸浮按鈕 -->
      <div class="chatbot-actions">
        <button class="action-btn" @click="inputUser">
          <i class="fa-solid fa-wand-sparkles"></i>
        </button>
        <button class="action-btn" @click="inputOpen">
          <i class="fa-solid fa-wand-sparkles"></i>
        </button>
        <button class="action-btn" @click="inputError">
          <i class="fa-solid fa-wand-sparkles"></i>
        </button>
      </div>

      <!-- 🔹 輸入區 -->
      <div class="chatbot-input">
        <input
          v-model="userInput"
          @keyup.enter="sendMessage"
          placeholder="輸入您的問題..."
        />
        <button @click="sendMessage" style="width: 70px;">
          <i class="fa-brands fa-space-awesome fs-5" style="color: #ffa500;"></i>
        </button>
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
const chatbotContainer = ref(null)

//一鍵輸入
function inputUser(){
  userInput.value = "如何加入會員？"
}

//一鍵輸入
function inputOpen(){
  userInput.value = "請問天文館的開館時間？"
}

//一鍵輸入
function inputError(){
  userInput.value = "怎麼當全端工程師？"
}

// === 開關聊天 ===
const toggleChat = () => {
  isOpen.value = !isOpen.value
  nextTick(scrollToBottom)
}

// === 滾動到底 ===
const scrollToBottom = () => {
  if (chatBox.value) {
    chatBox.value.scrollTop = chatBox.value.scrollHeight
  }
}

// === 傳送訊息 ===
const sendMessage = async () => {
  const text = userInput.value.trim()
  if (!text) return
  messages.value.push({ from: 'user', text })
  userInput.value = ''
  try {
    const res = await axios.post('https://localhost:7231/api/chat', { keyword: text })
    setTimeout(() => {
      messages.value.push({ from: 'bot', text: res.data.reply })
      nextTick(scrollToBottom)
    }, 1000)
  } catch (err) {
    console.log(err)
    messages.value.push({ from: 'bot', text: '伺服器錯誤，請稍後再試。' })
  }
  nextTick(scrollToBottom)
}

// === 右下角三個按鈕功能 ===
const clearMessages = () => {
  messages.value = [{ from: 'bot', text: '對話已清除，請問需要什麼協助呢？' }]
}
const openSettings = () => {
  alert('⚙️ 這裡可以開啟設定面板')
}
const minimizeChat = () => {
  alert('➖ 這裡可以加上最小化或縮起效果')
}

// === 點擊外部關閉 ===
const handleClickOutside = (event) => {
  if (isOpen.value && chatbotContainer.value && !chatbotContainer.value.contains(event.target)) {
    isOpen.value = false
  }
}
onMounted(() => document.addEventListener('mousedown', handleClickOutside))
onUnmounted(() => document.removeEventListener('mousedown', handleClickOutside))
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
.chatbot-toggle:hover { background: #9450e0; }

/* === 聊天視窗 === */
.chatbot-window {
  width: 400px;
  height: 500px;
  background: transparent;
  border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.3);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
}

/* === 標題區 === */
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

/* === 訊息區 === */
.chatbot-messages {
  flex: 1;
  padding: 10px;
  overflow-y: auto;
  scrollbar-width:none;
  background: #fdfdfd;
}

/* === 泡泡樣式 === */
.msg { margin: 5px 0; display: flex; }
.msg.user { justify-content: flex-end; }
.msg.bot { justify-content: flex-start; }

.bubble {
  max-width: 70%;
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

/* === 輸入區 === */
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

/* === 右下角三個懸浮按鈕 === */
.chatbot-actions {
  position: absolute;
  bottom: 50px; /* 剛好在輸入框上方 */
  right: 10px;
  display: flex;
  gap: 3px;
}

.action-btn {
  width: 35px;
  height: 35px;
  border-radius: 50%;
  border: none;
  background-color: transparent;
  color: rgb(187, 187, 187);
  font-size: 20px;
  cursor: pointer;
}
.action-btn:hover {
  background: #a3a3a323;
  transform: scale(1.1);
}

.close-btn {
  font-size: 20px;
  background-color: transparent;
  border: none;
  color: #ebebebd3;
}
.close-btn:hover { color: #FFFFFF; }
</style>
