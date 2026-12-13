const COINGECKO_API_BASE = 'https://api.coingecko.com/api/v3'
const CACHE_TTL_MS = 30_000
const MAX_IDS = 100
const MAX_CURRENCIES = 8

const cache = new Map()

class ApiError extends Error {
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
  const apiError = error instanceof ApiError
    ? error
    : new ApiError(502, 'UPSTREAM_UNAVAILABLE', 'Market data could not be refreshed.', true)

  sendJson(response, apiError.status, {
    error: {
      code: apiError.code,
      message: apiError.message,
      retryable: apiError.retryable,
    },
  }, { 'Cache-Control': 'no-store' })
}

function parseList(value, name, pattern, limit) {
  if (!value) {
    throw new ApiError(400, 'MISSING_PARAMETER', `${name} is required.`)
  }

  const values = [...new Set(value.split(',').map((item) => item.trim().toLowerCase()).filter(Boolean))]
  if (values.length === 0 || values.length > limit || values.some((item) => !pattern.test(item))) {
    throw new ApiError(400, 'INVALID_PARAMETER', `${name} contains an invalid value.`)
  }
  return values
}

function parseRequest(url) {
  const parsed = new URL(url, 'http://spendable.local')
  const ids = parseList(parsed.searchParams.get('ids'), 'ids', /^[a-z0-9]+(?:-[a-z0-9]+)*$/, MAX_IDS)
  const vsCurrencies = parseList(parsed.searchParams.get('vs_currencies') || 'usd', 'vs_currencies', /^[a-z]{2,10}$/, MAX_CURRENCIES)
  return { ids, vsCurrencies }
}

function getApiKey() {
  const apiKey = process.env.COINGECKO_API_KEY?.trim()
  if (!apiKey) {
    throw new ApiError(503, 'COINGECKO_NOT_CONFIGURED', 'Market data is temporarily unavailable.', true)
  }
  return apiKey
}

async function fetchCoinGecko(ids, vsCurrencies) {
  const query = new URLSearchParams({
    ids: ids.join(','),
    vs_currencies: vsCurrencies.join(','),
    include_24hr_change: 'true',
    include_24hr_vol: 'true',
    include_last_updated_at: 'true',
  })
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 8_000)

  try {
    const apiKey = getApiKey()
    const authAttempts = [
      { baseUrl: COINGECKO_API_BASE, header: 'x-cg-demo-api-key' },
      { baseUrl: 'https://pro-api.coingecko.com/api/v3', header: 'x-cg-pro-api-key' },
    ]
    let upstream
    let upstreamMessage = ''

    for (const [index, attempt] of authAttempts.entries()) {
      upstream = await fetch(`${attempt.baseUrl}/simple/price?${query}`, {
        headers: {
          Accept: 'application/json',
          [attempt.header]: apiKey,
        },
        signal: controller.signal,
      })

      if (upstream.ok) break

      upstreamMessage = ''
      try {
        const failure = await upstream.clone().json()
        upstreamMessage = typeof failure?.status?.error_message === 'string' ? failure.status.error_message : ''
      } catch {
        upstreamMessage = ''
      }

      const authenticationMismatch = [401, 403].includes(upstream.status)
        || (attempt.header === 'x-cg-demo-api-key' && /pro api key.*root url/i.test(upstreamMessage))
      if (index === authAttempts.length - 1 || !authenticationMismatch) break
    }

    if (!upstream || !upstream.ok) {
      console.error(`[spendable] CoinGecko request failed with status ${upstream?.status ?? 'unknown'}${upstreamMessage ? `: ${upstreamMessage}` : ''}`)
      throw new ApiError(502, 'UPSTREAM_UNAVAILABLE', 'Market data could not be refreshed.', true)
    }

    const payload = await upstream.json()
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      throw new ApiError(502, 'UPSTREAM_UNAVAILABLE', 'Market data returned an invalid response.', true)
    }

    return payload
  } catch (error) {
    if (error instanceof ApiError) throw error
    throw new ApiError(502, 'UPSTREAM_UNAVAILABLE', 'Market data could not be refreshed.', true)
  } finally {
    clearTimeout(timeout)
  }
}

function normalisePriceResponse(payload, ids, vsCurrencies) {
  const fetchedAt = new Date().toISOString()
  const prices = ids.map((id) => {
    const source = payload[id] && typeof payload[id] === 'object' ? payload[id] : {}
    const values = Object.fromEntries(vsCurrencies.map((currency) => [currency, typeof source[currency] === 'number' ? source[currency] : null]))
    const changes = Object.fromEntries(vsCurrencies.map((currency) => {
      const key = `${currency}_24h_change`
      return [currency, typeof source[key] === 'number' ? source[key] : null]
    }))

    const volumes = Object.fromEntries(vsCurrencies.map((currency) => {
      const key = `${currency}_24h_vol`
      return [currency, typeof source[key] === 'number' ? source[key] : null]
    }))

    return {
      id,
      prices: values,
      change24h: changes,
      volume24h: volumes,
      lastUpdatedAt: typeof source.last_updated_at === 'number'
        ? new Date(source.last_updated_at * 1_000).toISOString()
        : null,
    }
  })

  return {
    data: prices,
    fetchedAt,
    staleAt: new Date(Date.now() + CACHE_TTL_MS).toISOString(),
    sources: ['CoinGecko'],
  }
}

export async function handleCoinGeckoRequest(request, response) {
  if (request.method !== 'GET') {
    sendJson(response, 405, {
      error: {
        code: 'METHOD_NOT_ALLOWED',
        message: 'Only GET is supported for this endpoint.',
        retryable: false,
      },
    }, { Allow: 'GET', 'Cache-Control': 'no-store' })
    return
  }

  try {
    const { ids, vsCurrencies } = parseRequest(request.url || '/')
    const cacheKey = `${ids.join(',')}|${vsCurrencies.join(',')}`
    const cached = cache.get(cacheKey)

    if (cached && cached.expiresAt > Date.now()) {
      sendJson(response, 200, { ...cached.body, cached: true }, {
        'Cache-Control': 'public, max-age=30, stale-while-revalidate=60',
      })
      return
    }

    const payload = await fetchCoinGecko(ids, vsCurrencies)
    const body = normalisePriceResponse(payload, ids, vsCurrencies)
    cache.set(cacheKey, { body, expiresAt: Date.now() + CACHE_TTL_MS })

    sendJson(response, 200, { ...body, cached: false }, {
      'Cache-Control': 'public, max-age=30, stale-while-revalidate=60',
    })
  } catch (error) {
    sendError(response, error)
  }
}