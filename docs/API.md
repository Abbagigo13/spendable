# API Reference

The API is an internal application API. It protects upstream credentials, normalises data and gives the UI stable response shapes.

## Conventions

- Base path: `/api`
- Content type: `application/json`
- Wallet addresses are public identifiers, not authentication credentials.
- All responses that contain market data include `fetchedAt` and `sources`.
- Never return upstream API keys or raw secrets.

## `GET /api/coingecko/prices`

Fetches a validated set of CoinGecko spot prices through the Spendable server. The browser calls this application route; the CoinGecko key remains server-side in `COINGECKO_API_KEY`.

Query parameters:

- `ids` — comma-separated CoinGecko IDs, for example `solana,usd-coin`.
- `vs_currencies` — comma-separated fiat or crypto currencies, defaulting to `usd`.

Example response:

```json
{
  "data": [
    {
      "id": "solana",
      "prices": { "eur": 182.4 },
      "change24h": { "eur": 2.1 },
      "lastUpdatedAt": "2026-12-06T08:00:00.000Z"
    }
  ],
  "fetchedAt": "2026-12-06T08:00:02.000Z",
  "staleAt": "2026-12-06T08:00:32.000Z",
  "sources": ["CoinGecko"],
  "cached": false
}
```

The route validates IDs and currencies, limits batch size, times out upstream requests after eight seconds and keeps a short server-side cache. It returns `COINGECKO_NOT_CONFIGURED`, `INVALID_PARAMETER` or `UPSTREAM_UNAVAILABLE` errors without exposing upstream response details or secrets.

## `GET /api/solana/wallet/:address`

Returns a read-only wallet snapshot from Solana RPC. The route validates the public address, fetches native SOL and parsed SPL token accounts, aggregates duplicate token accounts by mint, and annotates known assets with CoinGecko IDs. It never requests a signature or private wallet material.

```json
{
  "address": "<public-solana-address>",
  "network": "mainnet-beta",
  "sol": { "symbol": "SOL", "name": "Solana", "coingeckoId": "solana", "supported": true, "mint": "native", "quantity": 1.25, "lamports": 1250000000 },
  "tokens": [{ "mint": "<usdc-mint>", "symbol": "USDC", "name": "USD Coin", "coingeckoId": "usd-coin", "supported": true, "quantity": "20", "rawQuantity": "20000000", "decimals": 6 }],
  "fetchedAt": "2026-12-06T08:00:00.000Z",
  "sources": ["Solana RPC"]
}
```

`supported` identifies assets that can be matched to the dashboard's CoinGecko price request. Unknown SPL mints remain in the response with null metadata and are shown as unpriced rather than being assigned fabricated values.

## `GET /api/wallet/:address`

Returns a normalised wallet snapshot for the Solana network.

Example response:

```json
{
  "address": "<public-solana-address>",
  "network": "solana",
  "assets": [
    {
      "mint": "<mint-address>",
      "symbol": "SOL",
      "quantity": 2.4,
      "fiatValue": 386.4,
      "source": "combined"
    }
  ],
  "fetchedAt": "2026-12-04T18:00:00.000Z",
  "sources": ["CoinGecko", "Solana RPC"]
}
```

## `GET /api/runway/:address?monthlyBudget=1200&currency=EUR`

Returns the portfolio runway based on supported assets, budget and planned expenses. The dashboard projection starts from supported EUR value, subtracts the daily budget (monthly budget / 30.4375) and deducts each scheduled expense on its configured day. The scenario model can reduce the priced SOL portion by 20% before applying the same expense schedule.

```json
{
  "currency": "EUR",
  "supportedValue": 2430.8,
  "monthlyBudget": 1200,
  "dailyBudget": 39.42,
  "runwayDays": 61.66,
  "excludedAssets": [],
  "assumptions": ["monthly budget divided by 30.4375", "scheduled expenses deducted on their planned day", "SOL downside reduces SOL value by 20%"],
  "fetchedAt": "2026-12-04T18:00:00.000Z"
}
```

## `GET /api/spend-order/:address?monthlyBudget=1200&currency=EUR`

Returns a ranked list of assets with human-readable reasons.

```json
{
  "recommendations": [
    {
      "rank": 1,
      "symbol": "USDC",
      "action": "use-first",
      "reasons": ["high liquidity", "low price volatility"],
      "fiatValue": 900
    }
  ],
  "fetchedAt": "2026-12-04T18:00:00.000Z"
}
```

## `POST /api/scenarios`

Calculates a non-persistent scenario. The request must include a wallet snapshot or server-resolvable address and one supported assumption change.

```json
{
  "address": "<public-solana-address>",
  "monthlyBudget": 1200,
  "currency": "EUR",
  "priceChanges": { "SOL": -0.2 }
}
```

The response returns baseline runway, scenario runway, delta and assumptions.

## `POST /api/payment-request`

Builds a user-reviewable Solana payment request.

```json
{
  "recipient": "<recipient-public-address>",
  "amount": 350,
  "currency": "EUR",
  "asset": "USDC",
  "memo": "Rent"
}
```

The server validates the recipient and amount, resolves the quote if needed and returns a wallet hand-off payload. It must not sign or submit a transaction on behalf of the user.

## Errors

```json
{
  "error": {
    "code": "UPSTREAM_UNAVAILABLE",
    "message": "Market data could not be refreshed.",
    "retryable": true
  }
}
```

Common codes: `INVALID_ADDRESS`, `INVALID_AMOUNT`, `UNSUPPORTED_NETWORK`, `UPSTREAM_UNAVAILABLE`, `STALE_DATA`, `INSUFFICIENT_LIQUIDITY` and `PAYMENT_BUILD_FAILED`.

## Attribution

CoinGecko data must be attributed wherever it is displayed. The UI should show a concise attribution label and link according to the current CoinGecko attribution guide. Attribution is not a substitute for respecting API terms or rate limits.

## Expense planner storage

The MVP expense planner is client-side and does not expose a server persistence endpoint. The dashboard reads and writes `spendable.expenses.v1` in browser `localStorage`. A stored expense has `id`, `label`, `amountValue`, `date`, `offsetDays`, `asset`, `tone` and `recurrence`, where `recurrence` is `once` or `monthly`. Monthly expenses are expanded every 30 days when calculating a projection horizon. This storage contains planning data only; wallet provider objects, private keys, seed phrases and signing material are outside the storage boundary.
