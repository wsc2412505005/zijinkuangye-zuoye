import { request } from './index'

// 关键词接口：数据来自后端对 doc_keywords 表的聚合查询
export const keywordApi = {
  async getTopKeywords(params = {}) {
    const data = await request.get('/keywords', params)
    return Array.isArray(data.list) ? data.list : []
  }
}
