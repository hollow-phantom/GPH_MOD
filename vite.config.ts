import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/apps/gph_mod',
  server: {
    host: true,       // ← 重要
    port: 5173,
    strictPort: true
  }
})
