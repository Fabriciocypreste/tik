
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: "/",
  server: {
    port: 3000,
    host: true,
    strictPort: false
  },
  build: {
    target: 'es2015',
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          router: ['react-router-dom'],
          supabase: ['@supabase/supabase-js'],
          player: ['react-player', 'hls.js']
        }
      }
    },
    commonjsOptions: {
      include: [/node_modules/]
    },
    sourcemap: true
  },
  optimizeDeps: {
    include: ['react-dnd', 'react-dnd-html5-backend', 'source-map', 'hls.js', 'react-player']
  },
  define: {
    global: 'globalThis',
    __BASE_PATH__: '""'
  }
})
