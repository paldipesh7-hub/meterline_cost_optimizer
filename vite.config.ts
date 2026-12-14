
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: '/meterline_cost_optimizer/',
  plugins: [react(), tailwindcss()],
})
