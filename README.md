# Spendable

**Turn your Solana wallet into a spending plan.**

Spendable is a read-only web app for people who hold crypto but have to pay for real life. Most wallets answer "what do I own?" Spendable answers "how long will it last, and which asset should I use first?"

- **Live app:** https://spendable-self.vercel.app
- **Demo video:** [ADD YOUR VIDEO LINK HERE]
- **Built for:** the Superteam Earn bounty *Long Tail: Consumer Apps with CoinGecko Data*

## Screenshots

| Overview | Spend order |
| --- | --- |
| ![Overview](docs/screenshots/overview.png) | ![Spend order](docs/screenshots/spend-order.png) |
| **Expenses** | **Scenarios** |
| ![Expenses](docs/screenshots/expenses.png) | ![Scenarios](docs/screenshots/scenarios.png) |

## What it does

1. **Connect a wallet (read-only).** Phantom gives Spendable your public address only. It never asks for a seed phrase or private key and never requests a signature.
2. **Read real holdings.** A server route reads your SOL balance and SPL token accounts from Solana RPC.
3. **Price them with CoinGecko.** Supported holdings are valued in EUR with live CoinGecko prices.
4. **Set a monthly budget and add expenses.** One-time or monthly expenses are saved in your browser only.
5. **See your runway.** Wallet value is spent down by your daily budget and your scheduled expenses, and the app shows how many days that lasts, including a "what if SOL falls 20%" scenario.
6. **Get a spend order.** Your holdings are ranked by what is sensible to use first, with a plain-language reason built from live market data.

Nothing is simulated. When no wallet is connected, the app shows empty states instead of made-up balances.

## How CoinGecko is used

CoinGecko is the source of every price and market signal in the app.

- **Endpoint:** `/simple/price`, called from our own server route `GET /api/coingecko/prices`. The browser never talks to CoinGecko directly, so the API key stays server-side.
- **Data used:** current EUR price, 24h price change and 24h trading volume for each asset.
- **Portfolio value and runway:** token balances from the wallet are multiplied by live CoinGecko prices.
- **Spend-order ranking:** liquidity comes from 24h trading volume (very high at €1B+, high at €100M+, medium at €10M+). Volatility comes from the 24h price change (stablecoins are checked against their peg). Stablecoins rank first, then higher liquidity and lower volatility. The reason text for each asset quotes the real numbers.
- **Live market board:** a watchlist of crypto and tokenized-stock assets priced from CoinGecko, kept separate from the wallet valuation.
- **Attribution:** "Powered by CoinGecko API" is shown with a link to CoinGecko wherever the data drives a decision.

## How Solana is used

- **Wallet connection:** Phantom-compatible, public address only.
- **Onchain data:** a server route calls Solana RPC (`getBalance` and `getTokenAccountsByOwner`) to read the real SOL balance and SPL token accounts.
- **Supported tokens:** SOL, USDC, JUP and BONK are mapped to CoinGecko IDs and valued. Any other token is counted as "unpriced" and excluded from totals rather than guessed.

## Tech stack

- React + TypeScript + Vite
- Node.js server routes (Vercel Functions under `api/`, plus a local Node server)
- CoinGecko API and Solana JSON-RPC

## Run it locally

```bash
git clone https://github.com/Abbagigo13/spendable.git
cd spendable
npm install
cp .env.example .env.local   # on Windows PowerShell: Copy-Item .env.example .env.local
```

Edit `.env.local` and set your CoinGecko API key, then:

```bash
npm run dev
```

Open the address Vite prints (usually http://localhost:5173) and go to `/app`.

### Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `COINGECKO_API_KEY` | Yes | CoinGecko API key. Server-side only, never sent to the browser. |
| `SOLANA_RPC_URL` | Recommended for production | Solana RPC endpoint. Defaults to the public mainnet endpoint, which is rate-limited and often blocked from cloud hosts. Use a Helius, QuickNode or similar URL when deploying. |

Note: when running `npm run dev`, only `COINGECKO_API_KEY` is read from `.env.local`. `SOLANA_RPC_URL` is read from the environment when deployed (for example on Vercel).

### Useful commands

```bash
npm run check   # type-check
npm run build   # production build
```

## Deploy on Vercel

Import the repository, set `COINGECKO_API_KEY` and `SOLANA_RPC_URL` in the project's environment variables, and deploy. See [docs/Setup.md](docs/Setup.md) for details.

## Privacy and safety

- Read-only: no signing, no custody, no private keys.
- Expenses and the monthly budget stay in your browser's local storage.
- Spendable provides calculations and educational information, not financial, tax or investment advice. Market data can be delayed or incomplete.

## Current limitations

- Only SOL, USDC, JUP and BONK are valued. Other tokens appear as unpriced.
- Runway and ranking use 24h change and 24h volume, not long-term price history or profit and loss.
- Spendable does not create payments or sign transactions yet.
- Prices are in EUR only.

## Roadmap

- Price any Solana token by its mint address using CoinGecko's onchain token data.
- Create a Solana Pay request for a planned expense.
- Add historical price data to the volatility score.

## More documentation

Product, design, architecture and API notes are in the [docs](docs) folder.