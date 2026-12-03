// Serverless 环境下数据库文件系统只读，写入需要通过 Netlify Blobs 持久化
const { getStore } = require('@netlify/blobs')

const STORE_NAME = 'mining-compliance'
const DB_KEY = 'compliance.db'

let store = null
let storeError = null

function inServerless() {
  return Boolean(process.env.NETLIFY) || Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME)
}

function blobStore() {
  if (store) return store
  if (storeError) return null
  try {
    const siteID = process.env.NETLIFY_SITE_ID || process.env.SITE_ID
    const token = process.env.NETLIFY_BLOBS_TOKEN || process.env.NETLIFY_AUTH_TOKEN
    store = siteID && token ? getStore({ name: STORE_NAME, siteID, token }) : getStore(STORE_NAME)
    return store
  } catch (error) {
    storeError = error.message
    console.warn('[store] unavailable:', error.message)
    return null
  }
}

async function loadDb() {
  const client = blobStore()
  if (!client) return null
  try {
    const encoded = await client.get(DB_KEY)
    if (!encoded) return null
    return Buffer.from(encoded, 'base64')
  } catch (error) {
    storeError = error.message
    console.warn('[store] load failed:', error.message)
    return null
  }
}

async function saveDb(bytes) {
  const client = blobStore()
  if (!client) return false
  try {
    await client.set(DB_KEY, Buffer.from(bytes).toString('base64'))
    storeError = null
    return true
  } catch (error) {
    storeError = error.message
    console.warn('[store] save failed:', error.message)
    return false
  }
}

function probe() {
  return {
    serverless: inServerless(),
    available: Boolean(blobStore()),
    hasSiteId: Boolean(process.env.NETLIFY_SITE_ID || process.env.SITE_ID),
    hasToken: Boolean(process.env.NETLIFY_BLOBS_TOKEN || process.env.NETLIFY_AUTH_TOKEN),
    error: storeError
  }
}

module.exports = { loadDb, saveDb, inServerless, probe }
