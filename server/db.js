const fs = require('fs')
const path = require('path')
const initSqlJs = require('sql.js/dist/sql-wasm-inline.js')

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

function persist() {
  try {
    fs.writeFileSync(DB_FILE, Buffer.from(db.export()))
  } catch (error) {
    // Serverless 环境为只读文件系统，数据库已随包提供，无需落盘
    if (!process.env.VERCEL) console.warn('[db] persist skipped:', error.message)
  }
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

function seed() {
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
  persist()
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
  if (embeddedDb) {
    return Buffer.from(embeddedDb.replace(/\s+/g, ''), 'base64')
  }
  if (fs.existsSync(DB_FILE)) {
    return fs.readFileSync(DB_FILE)
  }
  return null
}

let readyPromise = null

function init() {
  if (readyPromise) return readyPromise

  readyPromise = initSqlJs().then((SQL) => {
    const bytes = databaseBytes()

    if (bytes) {
      db = new SQL.Database(bytes)
      const count = first('SELECT COUNT(*) AS total FROM docs')
      if (!count || !count.total) {
        createSchema()
        seed()
      }
      console.log(`[db] loaded ${count ? count.total : 0} docs (sqlite)`)
    } else {
      db = new SQL.Database()
      createSchema()
      seed()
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

module.exports = {
  init,
  countDocs,
  distinctValues,
  riskCounts,
  keywordCounts,
  keywordTotal,
  listDocs,
  getDoc
}
