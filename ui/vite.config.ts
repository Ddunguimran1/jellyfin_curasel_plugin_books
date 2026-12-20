import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: './', // served under /LibraryView/ by the Jellyfin plugin
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  // Jellyfin is proxied so the WebGL carousel can use cover images without CORS
  server: { proxy: { '/jf': { target: 'http://localhost:8096', rewrite: (p: string) => p.replace(/^\/jf/, '') } } },
})
