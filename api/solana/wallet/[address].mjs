import { handleSolanaWalletRequest } from '../../../../server/solana.mjs'

export default async function solanaWallet(request, response) {
  const pathname = new URL(request.url || '/', 'https://spendable.local').pathname
  const address = decodeURIComponent(pathname.split('/').pop() || '')
  if (response && typeof response.setHeader === 'function') {
    await handleSolanaWalletRequest(request, response, address)
    return
  }

  const result = { statusCode: 200, headers: {}, body: '' }
  const nodeResponse = {
    setHeader(name, value) { result.headers[name] = value },
    end(body) { result.body = body },
    get statusCode() { return result.statusCode },
    set statusCode(value) { result.statusCode = value },
  }
  await handleSolanaWalletRequest(request, nodeResponse, address)
  return new Response(result.body, { status: result.statusCode, headers: result.headers })
}
