import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { createApi, gemini } from './api.js'

// Keep credentials on the server. Only API requests go to Express.
function storyApi(server) {
  const env = loadEnv(server.config.mode, server.config.envDir, 'GEMINI_')
  const api = createApi((data) => gemini(data, env))
  server.middlewares.use((req, res, next) => {
    if (!/^\/api(?:\/|\?|$)/.test(req.url)) return next()
    if (
      req.headers.origin &&
      !['http://' + req.headers.host, 'https://' + req.headers.host].includes(
        req.headers.origin,
      )
    ) {
      res.statusCode = 403
      res.end()
      return
    }
    api(req, res, next)
  })
}
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'kalasetu-story',
      configureServer: storyApi,
      configurePreviewServer: storyApi,
    },
  ],
})
