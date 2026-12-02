import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))

const CLEAN_ROUTES = ['/admin', '/reception', '/booking', '/register', '/privacy']

function cleanRouteMiddleware() {
  return {
    name: 'skinclue-clean-routes',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = req.url?.split('?')[0]
        if (url && CLEAN_ROUTES.includes(url)) {
          req.url = req.url.replace(url, `${url}/index.html`)
        }
        next()
      })
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        const url = req.url?.split('?')[0]
        if (url && CLEAN_ROUTES.includes(url)) {
          req.url = req.url.replace(url, `${url}/index.html`)
        }
        next()
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), cleanRouteMiddleware()],
  base: '/',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    assetsDir: 'admin/assets',
    rollupOptions: {
      input: {
        admin: resolve(__dirname, 'admin/index.html'),
        reception: resolve(__dirname, 'reception/index.html'),
      },
    },
  },
})
