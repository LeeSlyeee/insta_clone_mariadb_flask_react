import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/auth': { target: 'http://127.0.0.1:5001', changeOrigin: true },
      '/posts': { target: 'http://127.0.0.1:5001', changeOrigin: true },
      '/users': { target: 'http://127.0.0.1:5001', changeOrigin: true },
      '/interactions': { target: 'http://127.0.0.1:5001', changeOrigin: true },
      '/notifications': { target: 'http://127.0.0.1:5001', changeOrigin: true },
      '/static': { target: 'http://127.0.0.1:5001', changeOrigin: true },
      '/search': { target: 'http://127.0.0.1:5001', changeOrigin: true },
    }
  }
})
