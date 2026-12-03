const fs = require('fs')
const path = require('path')
const initSqlJs = require('sql.js/dist/sql-wasm-inline.js')
const store = require('./store')

const DB_FILE = path.join(__dirname, 'data', 'compliance.db')
const BUNDLE_FILE = path.join(__dirname, 'data', 'compliance.db.b64.js')
const SEED_FILE = path.join(__dirname, 'data', 'complianceDocs.json')

const COLUMNS = [
  'id',
  'title',
  'sourceType',
  'riskLevel',
  'category',
  'region',
  'businessStage',
  'publishDate',
  'summary',
  'excerpt',
  'analysis',
  'sourceName',
  'sourceUrl'
]

const SORTABLE = new Set(['sourceType', 'riskLevel', 'category', 'region', 'businessStage'])
const RISK_ORDER = `CASE riskLevel WHEN '高' THEN 0 WHEN '中' THEN 1 ELSE 2 END`

let db = null

function all(sql, params = []) {
  const stmt = db.prepare(sql)
  stmt.bind(params)
  const rows = []
  while (stmt.step()) rows.push(stmt.getAsObject())
  stmt.free()
  return rows
}

function first(sql, params = []) {
  return all(sql, params)[0] || null
}

async function persist() {
  const bytes = Buffer.from(db.export())
  try {
    fs.writeFileSync(DB_FILE, bytes)
  } catch (error) {
    // Serverless 环境为只读文件系统，改由对象存储持久化
    if (!store.inServerless()) console.warn('[db] persist skipped:', error.message)
  }
  await store.saveDb(bytes)
}

function createSchema() {
  db.run(`
    CREATE TABLE docs (
      id INTEGER PRIMARY KEY,
      title TEXT NOT NULL,
      sourceType TEXT,
      riskLevel TEXT,
      category TEXT,
      region TEXT,
      businessStage TEXT,
      publishDate TEXT,
      summary TEXT,
      excerpt TEXT,
      analysis TEXT,
      sourceName TEXT,
      sourceUrl TEXT
    )
  `)
  db.run('CREATE TABLE doc_keywords (doc_id INTEGER NOT NULL, keyword TEXT NOT NULL)')
  db.run('CREATE INDEX idx_docs_publish ON docs (publishDate)')
  db.run('CREATE INDEX idx_docs_risk ON docs (riskLevel)')
  db.run('CREATE INDEX idx_keywords_name ON doc_keywords (keyword)')
}

async function seed() {
  const docs = JSON.parse(fs.readFileSync(SEED_FILE, 'utf8'))
  const placeholders = COLUMNS.map(() => '?').join(', ')
  const insertDoc = db.prepare(`INSERT INTO docs (${COLUMNS.join(', ')}) VALUES (${placeholders})`)
  const insertKeyword = db.prepare('INSERT INTO doc_keywords (doc_id, keyword) VALUES (?, ?)')

  db.run('BEGIN')
  try {
    docs.forEach((doc) => {
      insertDoc.run(COLUMNS.map((column) => doc[column] ?? null))
      ;(doc.keywords || []).forEach((keyword) => insertKeyword.run([doc.id, keyword]))
    })
    db.run('COMMIT')
  } catch (error) {
    db.run('ROLLBACK')
    throw error
  } finally {
    insertDoc.free()
    insertKeyword.free()
  }
  await persist()
  console.log(`[db] seeded ${docs.length} docs from complianceDocs.json`)
}

function attachKeywords(rows) {
  if (rows.length === 0) return rows
  const ids = rows.map((row) => row.id)
  const marks = ids.map(() => '?').join(', ')
  const keywordRows = all(
    `SELECT doc_id, keyword FROM doc_keywords WHERE doc_id IN (${marks})`,
    ids
  )
  const grouped = new Map()
  keywordRows.forEach(({ doc_id: docId, keyword }) => {
    if (!grouped.has(docId)) grouped.set(docId, [])
    grouped.get(docId).push(keyword)
  })
  return rows.map((row) => ({ ...row, keywords: grouped.get(row.id) || [] }))
}

let embeddedDb = null
try {
  // 静态引用，确保 Serverless 打包时把内嵌数据库一起打进函数
  embeddedDb = require('./data/compliance.db.b64.js')
} catch (error) {
  embeddedDb = null
}

function databaseBytes() {
  // 本地/ECS 优先读取已落盘的数据库（含新增数据），Serverless 下文件只读，回退到内嵌快照
  if (fs.existsSync(DB_FILE)) {
    return fs.readFileSync(DB_FILE)
  }
  if (embeddedDb) {
    return Buffer.from(embeddedDb.replace(/\s+/g, ''), 'base64')
  }
  return null
}

let readyPromise = null

function init() {
  if (readyPromise) return readyPromise

  readyPromise = initSqlJs().then(async (SQL) => {
    // 优先加载对象存储中的最新快照（含线上写入的数据），其次才是内置库
    const remoteBytes = await store.loadDb()
    const bytes = remoteBytes || databaseBytes()

    if (bytes) {
      db = new SQL.Database(bytes)
      const count = first('SELECT COUNT(*) AS total FROM docs')
      if (!count || !count.total) {
        createSchema()
        await seed()
      }
      console.log(`[db] loaded ${count ? count.total : 0} docs (sqlite)`)
    } else {
      db = new SQL.Database()
      createSchema()
      await seed()
    }

    return db
  })

  return readyPromise
}

function countDocs() {
  return first('SELECT COUNT(*) AS total FROM docs').total
}

function distinctValues(column) {
  if (!SORTABLE.has(column)) return []
  return all(`SELECT DISTINCT ${column} AS value FROM docs WHERE ${column} IS NOT NULL ORDER BY value`).map(
    (row) => row.value
  )
}

function riskCounts() {
  const rows = all('SELECT riskLevel, COUNT(*) AS total FROM docs GROUP BY riskLevel')
  const counts = { 高: 0, 中: 0, 低: 0 }
  rows.forEach(({ riskLevel, total }) => {
    if (riskLevel in counts) counts[riskLevel] = total
  })
  return counts
}

function keywordCounts(limit = 1000) {
  return all(
    `SELECT keyword AS name, COUNT(*) AS count
       FROM doc_keywords
      GROUP BY keyword
      ORDER BY count DESC, name ASC
      LIMIT ?`,
    [limit]
  )
}

function keywordTotal() {
  return first('SELECT COUNT(DISTINCT keyword) AS total FROM doc_keywords').total
}

function listDocs({ page = 1, pageSize = 20, search, sourceType, riskLevel, category, region, sort } = {}) {
  const where = []
  const params = []

  if (search) {
    const like = `%${String(search).trim().toLowerCase()}%`
    where.push(`(
      LOWER(title) LIKE ? OR LOWER(summary) LIKE ? OR LOWER(sourceName) LIKE ?
      OR EXISTS (SELECT 1 FROM doc_keywords k WHERE k.doc_id = docs.id AND LOWER(k.keyword) LIKE ?)
    )`)
    params.push(like, like, like, like)
  }
  if (sourceType) {
    where.push('sourceType = ?')
    params.push(sourceType)
  }
  if (riskLevel) {
    where.push('riskLevel = ?')
    params.push(riskLevel)
  }
  if (category) {
    where.push('category = ?')
    params.push(category)
  }
  if (region) {
    where.push('region = ?')
    params.push(region)
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : ''
  const orderSql = sort === 'risk' ? `ORDER BY ${RISK_ORDER}, publishDate DESC` : 'ORDER BY publishDate DESC'

  const total = first(`SELECT COUNT(*) AS total FROM docs ${whereSql}`, params).total
  const offset = (page - 1) * pageSize
  const rows = all(
    `SELECT ${COLUMNS.join(', ')} FROM docs ${whereSql} ${orderSql} LIMIT ? OFFSET ?`,
    params.concat([pageSize, offset])
  )

  return { total, list: attachKeywords(rows) }
}

function getDoc(id) {
  const row = first(`SELECT ${COLUMNS.join(', ')} FROM docs WHERE id = ?`, [id])
  if (!row) return null
  return attachKeywords([row])[0]
}

const RISK_LEVELS = ['高', '中', '低']

async function createDoc(payload = {}) {
  const text = (value, fallback = '') => {
    if (typeof value !== 'string') return fallback
    const trimmed = value.trim()
    return trimmed || fallback
  }

  const nextIdRow = first('SELECT COALESCE(MAX(id), 0) + 1 AS next FROM docs')
  const row = {
    id: nextIdRow ? nextIdRow.next : 1,
    title: text(payload.title),
    sourceType: text(payload.sourceType, '政策文件'),
    riskLevel: RISK_LEVELS.includes(payload.riskLevel) ? payload.riskLevel : '低',
    category: text(payload.category, '合规管理'),
    region: text(payload.region, '海南自贸港'),
    businessStage: text(payload.businessStage, '总部布局'),
    publishDate: text(payload.publishDate, new Date().toISOString().slice(0, 10)),
    summary: text(payload.summary),
    excerpt: text(payload.excerpt),
    analysis: text(payload.analysis),
    sourceName: text(payload.sourceName, '用户提交'),
    sourceUrl: text(payload.sourceUrl)
  }

  db.run('BEGIN')
  try {
    const insertDoc = db.prepare(
      `INSERT INTO docs (${COLUMNS.join(', ')}) VALUES (${COLUMNS.map(() => '?').join(', ')})`
    )
    insertDoc.run(COLUMNS.map((column) => row[column] ?? null))
    insertDoc.free()

    const keywords = Array.isArray(payload.keywords)
      ? payload.keywords
          .filter((keyword) => typeof keyword === 'string' && keyword.trim())
          .map((keyword) => keyword.trim())
          .slice(0, 20)
      : []

    if (keywords.length) {
      const insertKeyword = db.prepare('INSERT INTO doc_keywords (doc_id, keyword) VALUES (?, ?)')
      keywords.forEach((keyword) => insertKeyword.run([row.id, keyword]))
      insertKeyword.free()
    }

    db.run('COMMIT')
  } catch (error) {
    db.run('ROLLBACK')
    throw error
  }

  await persist()
  return getDoc(row.id)
}

async function deleteDoc(id) {
  const exists = first('SELECT id FROM docs WHERE id = ?', [id])
  if (!exists) return false

  db.run('BEGIN')
  try {
    db.run('DELETE FROM doc_keywords WHERE doc_id = ?', [id])
    db.run('DELETE FROM docs WHERE id = ?', [id])
    db.run('COMMIT')
  } catch (error) {
    db.run('ROLLBACK')
    throw error
  }

  await persist()
  return true
}

module.exports = {
  init,
  countDocs,
  distinctValues,
  riskCounts,
  keywordCounts,
  keywordTotal,
  listDocs,
  getDoc,
  createDoc,
  deleteDoc
}
