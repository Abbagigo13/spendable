import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { handleCoinGeckoRequest } from './coingecko.mjs'
import { handleSolanaWalletRequest } from './solana.mjs'

const projectRoot = resolve(fileURLToPath(new URL('..', import.meta.url)))
const distRoot = resolve(projectRoot, 'dist')
const port = Number(process.env.PORT || 3000)

const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
}

function sendText(response, status, message) {
  response.statusCode = status
  response.setHeader('Content-Type', 'text/plain; charset=utf-8')
  response.setHeader('X-Content-Type-Options', 'nosniff')
  response.end(message)
}

async function serveStatic(request, response) {
  if (!['GET', 'HEAD'].includes(request.method || '')) {
    sendText(response, 405, 'Method Not Allowed')
    return
  }

  let pathname
  try {
    pathname = decodeURIComponent(new URL(request.url || '/', 'http://spendable.local').pathname)
  } catch {
    sendText(response, 400, 'Bad Request')
    return
  }

  const requestedPath = pathname === '/' ? '/index.html' : pathname
  const candidate = resolve(distRoot, `.${requestedPath}`)
  const relativeCandidate = relative(distRoot, candidate)
  if (relativeCandidate.startsWith('..') || relativeCandidate.includes('..' + '\\') || relativeCandidate.includes('../')) {
    sendText(response, 400, 'Bad Request')
    return
  }

  let filePath = candidate
  try {
    const fileInfo = await stat(filePath)
    if (!fileInfo.isFile()) throw new Error('Not a file')
  } catch {
    if (extname(pathname)) {
      sendText(response, 404, 'Not Found')
      return
    }
    filePath = join(distRoot, 'index.html')
  }

  try {
    const contents = await readFile(filePath)
    response.statusCode = 200
    response.setHeader('Content-Type', contentTypes[extname(filePath)] || 'application/octet-stream')
    response.setHeader('X-Content-Type-Options', 'nosniff')
    response.setHeader('Cache-Control', extname(filePath) === '.html' ? 'no-cache' : 'public, max-age=31536000, immutable')
    if (request.method === 'HEAD') response.end()
    else response.end(contents)
  } catch {
    sendText(response, 500, 'Unable to serve the application')
  }
}

const server = createServer(async (request, response) => {
  const pathname = new URL(request.url || '/', 'http://spendable.local').pathname
  response.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')

  if (pathname === '/health') {
    sendText(response, 200, 'ok')
    return
  }

  if (pathname === '/api/coingecko/prices') {
    await handleCoinGeckoRequest(request, response)
    return
  }

  const walletMatch = pathname.match(/^\/api\/solana\/wallet\/([^/]+)$/)
  if (walletMatch) {
    await handleSolanaWalletRequest(request, response, decodeURIComponent(walletMatch[1]))
    return
  }

  await serveStatic(request, response)
})

server.listen(port, '0.0.0.0', () => {
  console.log(`Spendable server listening on 0.0.0.0:${port}`)
})
