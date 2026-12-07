import { request } from './index'

// 文献接口：全部走 Node.js 后端 /api/docs，数据来自 SQLite 数据库
export const documentApi = {
  list(params = {}) {
    return request.get('/docs', params)
  },

  get(id) {
    return request.get(`/docs/${id}`)
  },

  create(data) {
    return request.post('/docs', data)
  },

  remove(id) {
    return request.delete(`/docs/${id}`)
  }
}
