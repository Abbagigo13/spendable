import { handleCoinGeckoRequest } from '../../../server/coingecko.mjs'

export default async function coinGeckoPrices(request, response) {
  await handleCoinGeckoRequest(request, response)
}
