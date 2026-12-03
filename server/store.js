// Serverless 环境下数据库文件系统只读，写入需要通过对象存储持久化
const { getStore } = require('@netlify/blobs')

const STORE_NAME = 'mining-compliance'
const DB_KEY = 'compliance.db'

function inServerless() {
  return Boolean(process.env.NETLIFY) || Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME)
}

let store = null

function blobStore() {
  if (!inServerless()) return null
  if (!store) {
    try {
      store = getStore(STORE_NAME)
    } catch (error) {
      console.warn('[store] unavailable:', error.message)
      return null
    }
  }
  return store
}

async function loadDb() {
  const client = blobStore()
  if (!client) return null
  try {
    const encoded = await client.get(DB_KEY)
    if (!encoded) return null
    return Buffer.from(encoded, 'base64')
  } catch (error) {
    console.warn('[store] load failed:', error.message)
    return null
  }
}

async function saveDb(bytes) {
  const client = blobStore()
  if (!client) return false
  try {
    await client.set(DB_KEY, Buffer.from(bytes).toString('base64'))
    return true
  } catch (error) {
    console.warn('[store] save failed:', error.message)
    return false
  }
}

module.exports = { loadDb, saveDb, inServerless }
