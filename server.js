import { createApp } from './api.js'
const port = Number(process.env.PORT || 4532)
createApp().listen(port, '127.0.0.1', () =>
  console.log(`Kalasetu: http://127.0.0.1:${port}`),
)
