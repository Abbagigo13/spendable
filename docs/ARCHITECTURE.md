# Architecture

## 1. Architectural goals

The architecture prioritises a small secure surface area, server-side API-key protection, explainable calculations and a clear separation between market data, wallet data and presentation.

## 2. System overview

```text
Browser
  ├── React/Next.js UI
  ├── Solana wallet adapter
  └── Scenario and form state
          │
          ▼
Application server
  ├── Wallet data service
  ├── CoinGecko data service
  ├── Normalisation layer
  ├── Runway calculator
  ├── Spend-order calculator
  └── Payment-request builder
          │                 │
          ▼                 ▼
     CoinGecko API       Solana RPC
                              │
                              ▼
                    Wallet and transaction data
```

## 3. Application layers

### Presentation

Responsive pages and components. The presentation layer should never contain CoinGecko secrets or duplicate financial calculations.

### API routes

Server-side routes validate input, call upstream services, normalise responses and return a stable app-specific schema.

### Data services

CoinGecko and Solana clients are isolated behind interfaces so the UI does not depend on upstream response shapes.

### Domain calculations

Pure functions calculate portfolio value, daily budget, runway, scenario deltas and spend-order explanations. Pure functions are easy to test with fixtures.

## 4. Data flow

1. The wallet adapter supplies a public Solana address.
2. The server validates the address and fetches supported holdings.
3. CoinGecko supplies price, historical, liquidity and market context.
4. The normalisation layer converts upstream data to internal types.
5. The calculation layer produces runway and recommendations.
6. The UI renders values with freshness and attribution metadata.
7. Payment requests are built for user review; the wallet signs only after explicit approval.

## 5. Domain model

```ts
 type WalletSnapshot = {
   address: string;
   network: 'solana';
   assets: AssetPosition[];
   fetchedAt: string;
 };

 type AssetPosition = {
   mint: string;
   symbol: string;
   quantity: number;
   fiatValue: number;
   liquidityUsd?: number;
   volatility30d?: number;
   unrealisedPnlUsd?: number;
   source: 'coingecko' | 'solana' | 'combined';
 };
```

## 6. Calculation assumptions

- Daily budget equals monthly budget divided by 30.4375 unless the user chooses another method.
- Runway is supported portfolio value divided by daily budget.
- Unsupported, unpriced or clearly illiquid assets are excluded from spendable value and shown separately.
- Spend order is a transparent heuristic, not a trading signal.
- Scenario outputs are estimates and must be labelled as such.

## 7. Caching and freshness

Use short server-side caching for expensive market-data requests. Return `fetchedAt` and `staleAt` to the client. Never hide stale data. Cache keys must include network, wallet address and relevant parameters.

## 8. Deployment

The app deploys as a server-capable Node runtime using the project Dockerfile. CoinGecko API calls run in the server-side route under `/api/coingecko/prices`, and environment variables belong in the host secret manager. Preview mode may use static fixtures, but production wallet data must come from live services.

## 9. Failure boundaries

If CoinGecko is unavailable, show the last successful snapshot if available and disable new recommendations. If wallet data is unavailable, preserve the user's budget locally and explain the retry state. Payment-request creation must fail closed and never guess an amount or recipient.
