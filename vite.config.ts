import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// The site is hosted at fabienthich.ca/lab (GitHub Pages, repo "lab"), so the build serves its files from /lab/.
// The dev server stays at http://localhost:5173/ for convenience.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/lab/' : '/',
  plugins: [react(), tailwindcss()],
}))
