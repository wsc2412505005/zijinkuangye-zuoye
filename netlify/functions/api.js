import serverless from 'serverless-http'
import app from '../../server/app.js'

const invoke = serverless(app)

export const handler = (event, context) => {
  // Netlify 重写后原始路径形如 /api/health，这里兜底补全前缀，保证 Express 路由命中
  const originalPath = event.rawPath || event.path || '/'
  if (!originalPath.startsWith('/api')) {
    event.rawPath = `/api${originalPath}`
    if (event.path) event.path = `/api${originalPath}`
  }
  return invoke(event, context)
}
