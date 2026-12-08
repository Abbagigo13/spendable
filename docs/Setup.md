# Setup

## Prerequisites

- Node.js LTS.
- npm, pnpm or the package manager selected by the repository.
- A Solana wallet browser extension for live wallet testing.
- A CoinGecko API key with permitted hackathon access.
- A Solana RPC endpoint, if the chosen provider requires one.

## Install

```bash
git clone <repository-url>
cd spendable
npm install
cp .env.example .env.local
```

## Environment variables

```bash
COINGECKO_API_KEY=
SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
NEXT_PUBLIC_SOLANA_NETWORK=mainnet-beta
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

`COINGECKO_API_KEY` is consumed only by the Node server and must never use a `VITE_` or other browser-exposed prefix. The browser calls `/api/coingecko/prices` on the same origin.

For live read-only wallet testing, install the Phantom browser extension. Spendable asks Phantom only for a public address and fetches SOL and SPL balances through the server. It does not handle seed phrases, private keys or transaction signing. Use a devnet RPC URL and `NEXT_PUBLIC_SOLANA_NETWORK=devnet` when testing with non-production funds.

## Run locally

```bash
npm run dev
```

Open `http://localhost:3000`. The local Vite middleware loads `COINGECKO_API_KEY` from `.env.local` for server-side requests, while preview mode remains available without a wallet.

Test the route directly with:

```bash
curl "http://localhost:3000/api/coingecko/prices?ids=solana,usd-coin&vs_currencies=usd,eur"
```

## Test modes

- **Preview mode:** static, clearly labelled sample data.
- **Devnet mode:** wallet connection and payment-flow testing without mainnet funds.
- **Live read-only mode:** real public-wallet analysis with live market data.

Never use a real private key in environment variables or test fixtures.

## Quality commands

```bash
npm run check
npm run build
```

## Deployment checklist

- Configure secrets in the host secret manager.
- Enable the server capability and deploy the committed `Dockerfile`.
- Set the production app URL.
- Verify server-side CoinGecko requests.
- Test wallet connection on the deployed origin.
- Confirm attribution and freshness labels.
- Verify no `.env` file or API key appears in the build output.

## Vercel deployment

Spendable can run on Vercel without a large server. The Vite client is built to `dist`, while the secure API surface is deployed as Node.js Vercel Functions under `api/`. The functions reuse `server/coingecko.mjs` and `server/solana.mjs`; `server/index.mjs` remains the local and container entrypoint.

Import the public GitHub repository into Vercel with `npm run build` as the build command and `dist` as the output directory, or run `npx vercel` from the repository root. Add `COINGECKO_API_KEY` and, if using a dedicated provider, `SOLANA_RPC_URL` to the Production and Preview environments. Environment-variable changes apply only to new deployments, so redeploy after adding or rotating a key.

After deployment, test `/`, `/app`, `/app/spend-order`, `/api/coingecko/prices?ids=solana,usd-coin&vs_currencies=eur` and `/api/solana/wallet/<public-address>`. The Vercel SPA rewrite keeps dashboard deep links working on refresh. Never put `COINGECKO_API_KEY` behind a `VITE_` prefix or commit its value.
