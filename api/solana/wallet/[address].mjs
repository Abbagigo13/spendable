import { handleSolanaWalletRequest } from '../../../../server/solana.mjs'

export default async function solanaWallet(request, response) {
  const pathname = new URL(request.url || '/', 'https://spendable.local').pathname
  const address = decodeURIComponent(pathname.split('/').pop() || '')
  await handleSolanaWalletRequest(request, response, address)
}
