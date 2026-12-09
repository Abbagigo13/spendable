import { handleCoinGeckoRequest } from '../../../server/coingecko.mjs'

export default async function coinGeckoPrices(request, response) {
  if (response && typeof response.setHeader === 'function') {
    await handleCoinGeckoRequest(request, response)
    return
  }

  const result = { statusCode: 200, headers: {}, body: '' }
  const nodeResponse = {
    setHeader(name, value) { result.headers[name] = value },
    end(body) { result.body = body },
    get statusCode() { return result.statusCode },
    set statusCode(value) { result.statusCode = value },
  }
  await handleCoinGeckoRequest(request, nodeResponse)
  return new Response(result.body, { status: result.statusCode, headers: result.headers })
}
