import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Two pages, one site: index.html is the 3D room, os.html is KΛDΣR OS.
// base './' lets the built site run from any static host (GitHub Pages, Netlify, Vercel).
// Public address of the live site, used by the link-preview and canonical tags in both pages (%VITE_SITE_URL%).
process.env.VITE_SITE_URL ??= 'https://www.kaderbmr.xyz'

export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1800,
    rollupOptions: {
      input: { main: 'index.html', os: 'os.html' },
    },
  },
})
