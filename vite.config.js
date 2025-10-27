import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), vueDevTools()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  // ← 注意：server 是和 resolve 同一層，不要放進 resolve 裡
  server: {
    proxy: {
      '/api': {
        // ⚠️ 改成「你的 ASP.NET Core 後端」位址，不要用 5173
        target: 'https://localhost:7231',
        changeOrigin: true,
        secure: false, 
      },
    },
  },
})
