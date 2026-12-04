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
SOLANA_RPC_URL=https://api.devnet.solana.com
NEXT_PUBLIC_SOLANA_NETWORK=devnet
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Only variables prefixed with `NEXT_PUBLIC_` may be exposed to the browser. Never place `COINGECKO_API_KEY` in a public variable.

## Run locally

```bash
npm run dev
```

Open `http://localhost:3000`. Preview mode should be available without a wallet so the main product can be evaluated before credentials are configured.

## Test modes

- **Preview mode:** static, clearly labelled sample data.
- **Devnet mode:** wallet connection and payment-flow testing without mainnet funds.
- **Live read-only mode:** real public-wallet analysis with live market data.

Never use a real private key in environment variables or test fixtures.

## Quality commands

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Deployment checklist

- Configure secrets in the host secret manager.
- Set the production app URL.
- Verify server-side CoinGecko requests.
- Test wallet connection on the deployed origin.
- Confirm attribution and freshness labels.
- Verify no `.env` file or API key appears in the build output.
