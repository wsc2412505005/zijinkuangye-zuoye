import docs from '../data/complianceDocs.json'

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api'

// 记录首屏数据来源，页面上用于展示"后端接口 / 内置快照"
export const dataSource = {
  mode: 'bundled',
  count: docs.length,
  apiBase: API_BASE
}

/**
 * 首屏渲染前从后端拉取文献数据，写入共享数据模块。
 * 接口不可用时保留内置快照，保证页面始终可用。
 */
export async function loadDocsFromApi() {
  try {
    const response = await fetch(`${API_BASE}/docs?pageSize=1000`)
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const payload = await response.json()
    const list = Array.isArray(payload) ? payload : payload.list
    if (Array.isArray(list) && list.length) {
      docs.splice(0, docs.length, ...list)
      dataSource.mode = 'api'
      dataSource.count = list.length
      return { source: 'api', count: list.length }
    }
    return { source: 'bundled', count: docs.length }
  } catch (error) {
    console.warn('[api] 文档接口不可用，使用内置数据：', error.message)
    dataSource.mode = 'bundled'
    dataSource.count = docs.length
    return { source: 'bundled', count: docs.length }
  }
}

/**
 * 写操作后重新拉取列表，保持前端与数据库一致。
 */
export async function refreshDocsFromApi() {
  const response = await fetch(`${API_BASE}/docs?pageSize=1000`)
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const payload = await response.json()
  const list = Array.isArray(payload) ? payload : payload.list
  if (Array.isArray(list)) {
    docs.splice(0, docs.length, ...list)
    dataSource.mode = 'api'
    dataSource.count = list.length
  }
  return list || []
}
