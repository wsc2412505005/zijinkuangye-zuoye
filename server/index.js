const app = require('./app')
const db = require('./db')

const PORT = process.env.PORT || 3000
const HOST = process.env.HOST || '0.0.0.0'

db.init()
  .then(() => {
    app.listen(PORT, HOST, () => {
      console.log(`[api] listening on http://${HOST}:${PORT}, ${db.countDocs()} docs (sqlite)`)
    })
  })
  .catch((error) => {
    console.error('[api] database init failed:', error)
    process.exit(1)
  })
