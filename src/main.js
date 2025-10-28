// src/main.js
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import axios from 'axios'

// 以 .env 檔控制；沒設就走 /api（交由 Vite proxy）
axios.defaults.baseURL = import.meta.env.VITE_API_BASE ?? '/api'
axios.defaults.timeout = 15000

createApp(App).use(router).mount('#app')

