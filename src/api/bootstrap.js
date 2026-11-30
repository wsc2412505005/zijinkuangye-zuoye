import docs from '../data/complianceDocs.json'

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api'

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
      return { source: 'api', count: list.length }
    }
    return { source: 'bundled', count: docs.length }
  } catch (error) {
    console.warn('[api] 文档接口不可用，使用内置数据：', error.message)
    return { source: 'bundled', count: docs.length }
  }
}
