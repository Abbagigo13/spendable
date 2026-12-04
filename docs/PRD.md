# Product Requirements Document

## 1. Product summary

Spendable is a read-only Solana wallet companion that turns holdings and market data into a practical spending plan. It estimates runway, ranks assets by spending suitability and lets users test simple financial scenarios.

## 2. Problem

Wallets display balances but do not translate those balances into household decisions. Users with crypto income or savings must manually combine wallet data, prices, liquidity and their own budget. This creates uncertainty and encourages poor decisions, such as selling an illiquid token or volatile asset when a more sensible asset is available.

## 3. Target users

### Primary user: crypto-paid worker

A freelancer or contractor receives SOL and USDC. They need to know whether their wallet covers the next month and which asset to use for rent.

### Secondary user: multi-asset Solana holder

A user holds SOL, stablecoins and smaller tokens. They want to understand which asset is most practical to spend without navigating a professional trading interface.

## 4. Goals

- Provide a useful answer within two minutes of wallet connection.
- Make runway understandable to a non-trader.
- Use CoinGecko data as a core part of the calculation and explanation.
- Use Solana meaningfully through wallet connection, on-chain holdings and payment hand-off.
- Keep the MVP functional end to end and easy for a judge to run.

## 5. Non-goals

- Custody of user funds.
- Automatic swaps or trading.
- Investment, tax or financial advice.
- Full accounting or tax filing.
- Support for every chain in the MVP.
- A social feed, token discovery page or generic AI chatbot.

## 6. MVP features

### Wallet connection

The user connects a supported Solana wallet. The app requests public-address access only. It must work in preview mode without a wallet using clearly labelled sample data.

### Portfolio overview

Show fiat value, supported assets, data freshness and the proportion of the monthly budget covered.

### Budget and expenses

The user enters a monthly budget and can add one-off expenses. Recurring expenses are optional for the first release.

### Runway

Runway is the number of days the supported portfolio can cover at the user's configured daily budget. The interface must show the formula and caveats.

### Spend order

Rank assets using available value, liquidity, volatility, unrealised PnL and concentration. The ranking must show reasons rather than a single opaque score.

### Scenarios

Allow the user to change one assumption, such as a token price move or monthly budget, and see the projected runway change.

### Payment request

Create a Solana payment request or wallet hand-off for a selected amount and asset. No transaction is signed automatically.

## 7. Core user stories

- As a crypto-paid worker, I want to see how many days my wallet can support my budget.
- As a wallet holder, I want to know which asset is most practical to spend.
- As a cautious user, I want to see the evidence behind a recommendation.
- As a user planning rent, I want to create a payment request without giving the app custody.
- As a judge, I want to run the project from the README using a test wallet or preview mode.

## 8. Success criteria

- A first-time user can reach a runway result in under three minutes.
- Every displayed market-data value has a source and refresh timestamp.
- A recommendation can be explained in one sentence and expanded for details.
- No private keys or API keys enter the client bundle.
- The primary flow works on a narrow mobile viewport.
- A fresh clone can start locally using `.env.example`.

## 9. Demo acceptance flow

1. Open Spendable in preview mode.
2. Connect a Solana wallet or load a demo address.
3. Set a monthly budget of €1,200.
4. Add a €900 rent expense.
5. Review runway and recommended spending order.
6. Run a 20% SOL-down scenario.
7. Create a payment request for the rent amount.
8. Explain CoinGecko and Solana usage from the README.
