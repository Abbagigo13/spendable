const DEFAULT_RPC_URL = 'https://api.mainnet-beta.solana.com'
const TOKEN_PROGRAM_ID = 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA'
const CACHE_TTL_MS = 15_000
const cache = new Map()

const SUPPORTED_TOKENS = {
  EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v: { symbol: 'USDC', name: 'USD Coin', coingeckoId: 'usd-coin' },
  JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN: { symbol: 'JUP', name: 'Jupiter', coingeckoId: 'jupiter-exchange-solana' },
  DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263: { symbol: 'BONK', name: 'Bonk', coingeckoId: 'bonk' },
}

class SolanaError extends Error {
  constructor(status, code, message, retryable = false) {
    super(message)
    this.status = status
    this.code = code
    this.retryable = retryable
  }
}

function sendJson(response, status, body, headers = {}) {
  response.statusCode = status
  response.setHeader('Content-Type', 'application/json; charset=utf-8')
  response.setHeader('X-Content-Type-Options', 'nosniff')
  Object.entries(headers).forEach(([name, value]) => response.setHeader(name, value))
  response.end(JSON.stringify(body))
}

function sendError(response, error) {
  const apiError = error instanceof SolanaError
    ? error
    : new SolanaError(502, 'SOLANA_RPC_UNAVAILABLE', 'Wallet data could not be refreshed.', true)

  sendJson(response, apiError.status, {
    error: {
      code: apiError.code,
      message: apiError.message,
      retryable: apiError.retryable,
    },
  }, { 'Cache-Control': 'no-store' })
}

function isValidAddress(address) {
  return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address)
}

function getRpcUrl() {
  return process.env.SOLANA_RPC_URL?.trim() || DEFAULT_RPC_URL
}

function getNetwork(rpcUrl) {
  if (rpcUrl.includes('devnet')) return 'devnet'
  if (rpcUrl.includes('testnet')) return 'testnet'
  return 'mainnet-beta'
}

async function rpcRequest(method, params) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 8_000)
  try {
    const response = await fetch(getRpcUrl(), {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: Date.now(), method, params }),
      signal: controller.signal,
    })

    if (!response.ok) {
      console.error(`[spendable] Solana RPC ${method} failed with HTTP ${response.status}`)
      throw new SolanaError(502, 'SOLANA_RPC_UNAVAILABLE', 'Wallet data could not be refreshed.', true)
    }

    const payload = await response.json()
    if (payload.error) {
      console.error(`[spendable] Solana RPC ${method} returned an error: ${JSON.stringify(payload.error)}`)
      throw new SolanaError(502, 'SOLANA_RPC_UNAVAILABLE', 'Wallet data could not be refreshed.', true)
    }
    return payload.result
  } catch (error) {
    if (error instanceof SolanaError) throw error
    console.error(`[spendable] Solana RPC ${method} threw: ${error?.message || error}`)
    throw new SolanaError(502, 'SOLANA_RPC_UNAVAILABLE', 'Wallet data could not be refreshed.', true)
  } finally {
    clearTimeout(timeout)
  }
}

async function getWalletSnapshot(address) {
  const [balance, tokenAccounts] = await Promise.all([
    rpcRequest('getBalance', [address, { commitment: 'confirmed' }]),
    rpcRequest('getTokenAccountsByOwner', [address, { programId: TOKEN_PROGRAM_ID }, { encoding: 'jsonParsed', commitment: 'confirmed' }]),
  ])

  const tokenMap = new Map()
  ;(tokenAccounts?.value || []).forEach(account => {
    const parsed = account?.account?.data?.parsed?.info
    const amount = parsed?.tokenAmount
    if (!parsed?.mint || !amount || amount.uiAmountString === null) return
    const metadata = SUPPORTED_TOKENS[parsed.mint] || null
    const current = tokenMap.get(parsed.mint)
    const quantity = Number(amount.uiAmountString)
    const rawQuantity = BigInt(amount.amount || '0')
    tokenMap.set(parsed.mint, {
      mint: parsed.mint,
      symbol: metadata?.symbol || null,
      name: metadata?.name || null,
      coingeckoId: metadata?.coingeckoId || null,
      supported: Boolean(metadata),
      quantity: String((current?.quantityNumber || 0) + quantity),
      rawQuantity: String((current?.rawQuantityBigInt || 0n) + rawQuantity),
      decimals: amount.decimals,
      quantityNumber: (current?.quantityNumber || 0) + quantity,
      rawQuantityBigInt: (current?.rawQuantityBigInt || 0n) + rawQuantity,
    })
  })
  const tokens = [...tokenMap.values()].map(({ quantityNumber, rawQuantityBigInt, ...token }) => token)

  return {
    address,
    network: getNetwork(getRpcUrl()),
    sol: {
      symbol: 'SOL',
      name: 'Solana',
      coingeckoId: 'solana',
      supported: true,
      mint: 'native',
      quantity: Number(balance?.value || 0) / 1_000_000_000,
      lamports: Number(balance?.value || 0),
    },
    tokens,
    fetchedAt: new Date().toISOString(),
    sources: ['Solana RPC'],
  }
}

export async function handleSolanaWalletRequest(request, response, address) {
  if (request.method !== 'GET') {
    sendJson(response, 405, { error: { code: 'METHOD_NOT_ALLOWED', message: 'Only GET is supported for this endpoint.', retryable: false } }, { Allow: 'GET', 'Cache-Control': 'no-store' })
    return
  }

  try {
    if (!isValidAddress(address)) {
      throw new SolanaError(400, 'INVALID_ADDRESS', 'The wallet address is invalid.')
    }

    const cached = cache.get(address)
    if (cached && cached.expiresAt > Date.now()) {
      sendJson(response, 200, { ...cached.body, cached: true }, { 'Cache-Control': 'private, max-age=15' })
      return
    }

    const body = await getWalletSnapshot(address)
    cache.set(address, { body, expiresAt: Date.now() + CACHE_TTL_MS })
    sendJson(response, 200, { ...body, cached: false }, { 'Cache-Control': 'private, max-age=15' })
  } catch (error) {
    sendError(response, error)
  }
}