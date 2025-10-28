import axios from 'axios'

const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE ?? 'https://localhost:7231/api',
  timeout: 10000,
})

http.interceptors.response.use(
  (res) => res,
  (err) => {
    console.error('[API Error]', err?.response || err?.message)
    throw err
  }
)

export default http
