// 建議在專案根目錄 `.env` 設定 VITE_API_BASE，如：VITE_API_BASE=https://localhost:7240/api
import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || '/api',
  timeout: 15000,
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    console.error('API Error:', err?.response || err?.message)
    throw err
  }
)

export default api
