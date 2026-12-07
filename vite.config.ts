import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { handleCoinGeckoRequest, type SpendableRequest, type SpendableResponse } from './server/coingecko.mjs'
import { handleSolanaWalletRequest, type SolanaRequest, type SolanaResponse } from './server/solana.mjs'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')
  const nodeProcess = (globalThis as typeof globalThis & {
    process?: { env: Record<string, string | undefined> }
  }).process

  if (nodeProcess?.env && !nodeProcess.env.COINGECKO_API_KEY && env.COINGECKO_API_KEY) {
    nodeProcess.env.COINGECKO_API_KEY = env.COINGECKO_API_KEY
  }

  return {
    plugins: [
      react(),
      {
        name: 'spendable-coingecko-dev-api',
        configureServer(server) {
          server.middlewares.use(async (request, response, next) => {
            const pathname = new URL((request as { url?: string }).url || '/', 'http://spendable.local').pathname
            const walletMatch = pathname.match(/^\/api\/solana\/wallet\/([^/]+)$/)
            if (pathname !== '/api/coingecko/prices' && !walletMatch) {
              next()
              return
            }
            if (walletMatch) {
              await handleSolanaWalletRequest(request as unknown as SolanaRequest, response as unknown as SolanaResponse, decodeURIComponent(walletMatch[1]))
              return
            }
            await handleCoinGeckoRequest(request as unknown as SpendableRequest, response as unknown as SpendableResponse)
          })
        },
      },
    ],
    server: {
      allowedHosts: true,
    },
  }
})
