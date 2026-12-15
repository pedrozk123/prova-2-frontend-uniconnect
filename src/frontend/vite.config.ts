import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

const pages = [
  'index',
  'login',
  'register',
  'users',
  'profile',
  'photo',
  'addresses',
  'courses',
  'enrollments',
  'search',
  'chat',
]

const input = Object.fromEntries(
  pages.map((page) => [
    page,
    fileURLToPath(
      new URL(
        `./resources/${page}.html`,
        import.meta.url,
      ),
    ),
  ]),
)

const proxyTarget =
  process.env.VITE_PROXY_TARGET ||
  'http://localhost:8080'

export default defineConfig({
  root: 'resources',

  plugins: [react()],

  build: {
    outDir: '../public',
    emptyOutDir: true,

    rollupOptions: {
      input,
    },
  },

  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,

    watch: {
      usePolling: true,
    },

    proxy: {
      '/api': {
        target: proxyTarget,
        changeOrigin: true,
      },

      '/socket.io': {
        target: proxyTarget,
        changeOrigin: true,
        ws: true,
      },
    },
  },
})