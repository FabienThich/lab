import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: './lab', // relative paths so dist/ works on any static host
  plugins: [react(), tailwindcss()],
})
