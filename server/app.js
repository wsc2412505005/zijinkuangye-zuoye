const path = require('path')
const express = require('express')
const db = require('./db')
const store = require('./store')

const app = express()
const WEB_DIR = process.env.WEB_DIR || path.join(__dirname, '..', 'dist')

app.disable('x-powered-by')
app.use(express.json())

// 数据库懒初始化：本地/ECS 只执行一次，Serverless 每个容器执行一次
app.use(async (req, res, next) => {
  try {
    await db.init()
    next()
  } catch (error) {
    next(error)
  }
})

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    docs: db.countDocs(),
    engine: 'sqlite',
    time: new Date().toISOString(),
    store: store.probe()
  })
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

// 新增文献入库（写接口）
app.post('/api/docs', async (req, res, next) => {
  const { title } = req.body || {}

  if (typeof title !== 'string' || !title.trim()) {
    return res.status(400).json({ message: 'title 为必填项' })
  }
  if (title.trim().length > 120) {
    return res.status(400).json({ message: 'title 长度不能超过 120 个字符' })
  }

  try {
    const doc = await db.createDoc(req.body)
    res.status(201).json(doc)
  } catch (error) {
    next(error)
  }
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

app.delete('/api/docs/:id', async (req, res, next) => {
  const id = parseInt(req.params.id, 10)
  if (!Number.isFinite(id)) {
    return res.status(400).json({ message: '文档 ID 无效' })
  }

  try {
    const removed = await db.deleteDoc(id)
    if (!removed) return res.status(404).json({ message: '文档不存在' })
    res.json({ message: '删除成功', id })
  } catch (error) {
    next(error)
  }
})

app.use('/api', (req, res) => {
  res.status(404).json({ message: '接口不存在' })
})

app.use((error, req, res, next) => {
  // 请求体解析失败等客户端错误由 body-parser 带上 status
  if (error.status && error.status < 500) {
    return res.status(error.status).json({ message: '请求体格式错误，请提交合法 JSON' })
  }
  console.error('[api] error:', error)
  res.status(500).json({ message: '服务器内部错误' })
})

// 单服务模式：托管前端静态资源并支持 SPA 回退（ECS 由 Nginx 处理，不受影响）
app.use(express.static(WEB_DIR))
app.get('*', (req, res) => {
  res.sendFile(path.join(WEB_DIR, 'index.html'))
})

module.exports = app
