const path = require('path')
const express = require('express')
const db = require('./db')

const app = express()
const PORT = process.env.PORT || 3000
const HOST = process.env.HOST || '0.0.0.0'
const WEB_DIR = process.env.WEB_DIR || path.join(__dirname, '..', 'dist')

app.disable('x-powered-by')
app.use(express.json())

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', docs: db.countDocs(), engine: 'sqlite', time: new Date().toISOString() })
})

app.get('/api/meta', (req, res) => {
  res.json({
    total: db.countDocs(),
    sourceTypes: db.distinctValues('sourceType'),
    categories: db.distinctValues('category'),
    regions: db.distinctValues('region'),
    stages: db.distinctValues('businessStage')
  })
})

app.get('/api/overview', (req, res) => {
  const total = db.countDocs()
  const risk = db.riskCounts()

  res.json({
    total,
    keywords: db.keywordTotal(),
    sources: db.distinctValues('sourceType').length,
    categories: db.distinctValues('category').length,
    regions: db.distinctValues('region').length,
    high: risk['高'],
    medium: risk['中'],
    low: risk['低'],
    highRatio: total ? Math.round(((risk['高'] + risk['中']) / total) * 100) : 0
  })
})

app.get('/api/keywords', (req, res) => {
  const limit = Math.min(parseInt(req.query.limit, 10) || 300, 1000)
  res.json({ total: db.keywordTotal(), list: db.keywordCounts(limit) })
})

app.get('/api/docs', (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1)
  const pageSize = Math.min(Math.max(parseInt(req.query.pageSize, 10) || 20, 1), 1000)
  const { search, sourceType, riskLevel, category, region, sort } = req.query

  const { total, list } = db.listDocs({ page, pageSize, search, sourceType, riskLevel, category, region, sort })

  res.json({ total, page, pageSize, list })
})

app.get('/api/docs/:id', (req, res) => {
  const id = parseInt(req.params.id, 10)
  if (!Number.isFinite(id)) {
    return res.status(400).json({ message: '文档 ID 无效' })
  }
  const doc = db.getDoc(id)
  if (!doc) {
    return res.status(404).json({ message: '文档不存在' })
  }
  res.json(doc)
})

app.use('/api', (req, res) => {
  res.status(404).json({ message: '接口不存在' })
})

// 静态资源与前端路由回退（Render 等单服务部署时使用；Nginx 环境下由 Nginx 处理）
app.use(express.static(WEB_DIR))
app.get('*', (req, res) => {
  res.sendFile(path.join(WEB_DIR, 'index.html'))
})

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
