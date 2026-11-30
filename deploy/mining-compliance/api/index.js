const fs = require('fs')
const path = require('path')
const express = require('express')

const app = express()
const PORT = process.env.PORT || 3000
const DATA_FILE = path.join(__dirname, 'data', 'complianceDocs.json')

app.disable('x-powered-by')
app.use(express.json())

function loadDocs() {
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'))
}

let docs = loadDocs()

function uniqueValues(key) {
  return Array.from(new Set(docs.map((item) => item[key]).filter(Boolean))).sort()
}

function keywordCounts() {
  const counter = new Map()
  docs.forEach((doc) => {
    ;(doc.keywords || []).forEach((keyword) => {
      counter.set(keyword, (counter.get(keyword) || 0) + 1)
    })
  })
  return Array.from(counter.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

const RISK_ORDER = { 高: 0, 中: 1, 低: 2 }

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', docs: docs.length, time: new Date().toISOString() })
})

app.get('/api/meta', (req, res) => {
  res.json({
    total: docs.length,
    sourceTypes: uniqueValues('sourceType'),
    categories: uniqueValues('category'),
    regions: uniqueValues('region'),
    stages: uniqueValues('businessStage')
  })
})

app.get('/api/overview', (req, res) => {
  const high = docs.filter((item) => item.riskLevel === '高').length
  const medium = docs.filter((item) => item.riskLevel === '中').length
  const low = docs.filter((item) => item.riskLevel === '低').length

  res.json({
    total: docs.length,
    keywords: keywordCounts().length,
    sources: uniqueValues('sourceType').length,
    categories: uniqueValues('category').length,
    regions: uniqueValues('region').length,
    high,
    medium,
    low,
    highRatio: Math.round(((high + medium) / docs.length) * 100)
  })
})

app.get('/api/keywords', (req, res) => {
  const limit = Math.min(parseInt(req.query.limit, 10) || 300, 1000)
  const list = keywordCounts()
  res.json({ total: list.length, list: list.slice(0, limit) })
})

app.get('/api/docs', (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1)
  const pageSize = Math.min(Math.max(parseInt(req.query.pageSize, 10) || 20, 1), 1000)
  const { search, sourceType, riskLevel, category, region, sort } = req.query

  let result = docs

  if (search) {
    const keyword = String(search).trim().toLowerCase()
    result = result.filter((item) =>
      [item.title, item.summary, item.sourceName]
        .concat(item.keywords || [])
        .join(' ')
        .toLowerCase()
        .includes(keyword)
    )
  }
  if (sourceType) result = result.filter((item) => item.sourceType === sourceType)
  if (riskLevel) result = result.filter((item) => item.riskLevel === riskLevel)
  if (category) result = result.filter((item) => item.category === category)
  if (region) result = result.filter((item) => item.region === region)

  if (sort === 'risk') {
    result = [...result].sort(
      (a, b) => (RISK_ORDER[a.riskLevel] ?? 9) - (RISK_ORDER[b.riskLevel] ?? 9)
    )
  } else {
    result = [...result].sort((a, b) =>
      String(b.publishDate).localeCompare(String(a.publishDate))
    )
  }

  const total = result.length
  const start = (page - 1) * pageSize

  res.json({
    total,
    page,
    pageSize,
    list: result.slice(start, start + pageSize)
  })
})

app.get('/api/docs/:id', (req, res) => {
  const id = parseInt(req.params.id, 10)
  const doc = docs.find((item) => item.id === id)
  if (!doc) {
    return res.status(404).json({ message: '文档不存在' })
  }
  res.json(doc)
})

// 前端路由由 Nginx 托管，这里只兜底 API 404
app.use('/api', (req, res) => {
  res.status(404).json({ message: '接口不存在' })
})

app.listen(PORT, '127.0.0.1', () => {
  console.log(`[api] listening on http://127.0.0.1:${PORT}, ${docs.length} docs loaded`)
})

// 数据文件变化时热重载（手动 touch 即可）
fs.watchFile(DATA_FILE, { interval: 2000 }, () => {
  try {
    docs = loadDocs()
    console.log(`[api] data reloaded, ${docs.length} docs`)
  } catch (error) {
    console.error('[api] data reload failed:', error.message)
  }
})
