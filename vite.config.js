import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/starstar/', // GitHub Pages 子路徑（repo 名稱）
})
