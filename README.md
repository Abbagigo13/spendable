# Spendable

Spendable is a Solana wallet runway and spending-planning app for people who hold crypto but need to pay for real life.

> Turn your crypto wallet into a spending plan.

## What we are building

Most crypto wallets answer **what do I own?** Spendable answers the more useful question: **what can I safely afford, and which asset should I use?**

A user connects a Solana wallet, sets a monthly budget and adds upcoming expenses. Spendable combines wallet holdings with CoinGecko market data to estimate runway, compare assets by liquidity and volatility, explain unrealised PnL, and recommend a practical spending order. When the user is ready to pay, the app can create a Solana payment request without taking custody of funds.

Spendable is not an exchange, an investment adviser or an auto-trading bot. It is a read-only decision layer that helps a person understand the consequences of spending or selling a particular asset.

## The problem

Crypto portfolio screens are built around balances, charts and token prices. They rarely answer the everyday questions that matter to a crypto-paid worker, freelancer or stablecoin user:

- Can my wallet cover rent and groceries this month?
- How many days of expenses does my current balance represent?
- Should I spend USDC, sell SOL or touch a less liquid token?
- What happens to my runway if SOL drops 20%?
- Will selling this asset realise a large loss or create avoidable slippage?

The information exists, but it is fragmented across wallet apps, market-data sites and spreadsheets. A user has to interpret it alone.

## The solution

Spendable translates wallet and market data into a clear next action:

1. Connect a Solana wallet.
2. Set monthly spending and add expenses.
3. Read holdings and market data.
4. Calculate runway and compare spending options.
5. Explain the recommendation and its evidence.
6. Create an optional Solana payment request.

The product leads with the recommendation and keeps the supporting data visible. Every recommendation shows its assumptions, timestamp and data sources.

## Who it is for

The first users are:

- freelancers and contractors paid in SOL or stablecoins;
- crypto-native workers budgeting household expenses;
- people who hold several Solana assets but do not know which one is practical to sell;
- users who want a simple wallet health check without opening a trading terminal.

The product is deliberately not aimed at professional traders. Traders need execution tools and deep market analytics. Spendable is for people making a spending decision.

## Core MVP

- Solana wallet connection with read-only analysis.
- Wallet holdings and fiat portfolio value.
- Monthly budget and one-off or recurring expenses.
- Days-of-runway calculation.
- Spend-order ranking using liquidity, volatility, value and unrealised PnL.
- What-if scenario for price or budget changes.
- Data freshness and transparent recommendation reasons.
- Solana payment-request flow or wallet hand-off.
- CoinGecko attribution wherever CoinGecko data is shown.

## Product principles

- **Answer first.** Show what the user should consider doing before showing charts.
- **Explain every recommendation.** No unexplained risk score.
- **Read-only by default.** Never request a private key or seed phrase.
- **Real data only.** Do not fabricate balances, prices or liquidity.
- **Beginner-readable.** Replace jargon with plain explanations.
- **Progressive disclosure.** Keep the main view calm and place technical detail behind expandable sections.

## Technology direction

- TypeScript and React/Next.js.
- Solana wallet adapter and Solana Pay-compatible payment hand-off.
- Server-side CoinGecko API integration.
- Solana RPC for wallet and transaction data where needed.
- A small calculation layer for runway, spend order and scenarios.
- Responsive web UI with mobile-first interaction patterns.

## Quick start

```bash
npm install
cp .env.example .env.local
npm run dev
```

See [docs/Setup.md](docs/Setup.md) for the full setup guide. The product and technical decisions are documented in the files below.

## Hosting on Vercel

Spendable is Vercel-ready: the Vite frontend builds to `dist`, and the CoinGecko and Solana endpoints run as small Node.js Functions under `api/`. Import the public repository into Vercel, set `COINGECKO_API_KEY` and optionally `SOLANA_RPC_URL` in the deployment environment, then deploy. See [docs/Setup.md](docs/Setup.md#vercel-deployment) for the route checks and secret boundary.

## Current build status

The current build includes a polished responsive landing page, a runway overview at `/app`, an explainable spend-order view at `/app/spend-order`, live CoinGecko market prices and a read-only Phantom-compatible Solana connection. The connected snapshot resolves supported SOL, USDC, JUP and BONK holdings into live EUR portfolio value and calculates wallet-aware runway from the €1,200 monthly budget. The runway chart deducts the saved expense schedule over time and supports a selectable base or SOL -20% scenario. The expense planner starts empty: users add one-time or monthly expenses, which persist in versioned browser storage on their device. Unknown token mints remain explicitly unpriced. Disconnected states do not fabricate wallet balances, portfolio values, runway estimates or planned expenses. Transaction signing is not implemented.

## Documentation map

- [Product requirements](docs/PRD.md)
- [Design system and UX](docs/DESIGN.md)
- [Architecture](docs/ARCHITECTURE.md)
- [API reference](docs/API.md)
- [Agent and contributor guide](docs/AGENTS.md)
- [Project implementation](docs/Project%20Implementation.md)
- [Setup](docs/Setup.md)
- [Feature development](docs/Feature%20Development.md)
- [Authentication and security](docs/Authentication%20%26%20Security.md)
- [MCP connection](docs/MCP%20Connection.md)
- [Integrations](docs/Integrations.md)
- [Testing and QA](docs/Testing%20%26%20QA.md)
- [Debugging](docs/Debugging.md)

## Hackathon alignment

Spendable uses CoinGecko as a core product dependency for prices, historical data, liquidity and market context. It uses Solana through wallet connection, Solana wallet data and an optional payment flow. The experience is designed for a clear three-minute demo: connect a wallet, set a budget, see runway, compare assets, run a scenario and create a payment request.

CoinGecko API keys must remain server-side and must never be committed. This project should include an `.env.example`, a public GitHub repository, a live demo, screenshots and a short demo video before submission.

## Disclaimer

Spendable provides calculations and educational information, not financial, tax or investment advice. Market data can be delayed or incomplete. The user remains responsible for reviewing every transaction in their wallet before signing.
