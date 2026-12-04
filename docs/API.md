# API Reference

The API is an internal application API. It protects upstream credentials, normalises data and gives the UI stable response shapes.

## Conventions

- Base path: `/api`
- Content type: `application/json`
- Wallet addresses are public identifiers, not authentication credentials.
- All responses that contain market data include `fetchedAt` and `sources`.
- Never return upstream API keys or raw secrets.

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

Returns the portfolio runway based on supported assets and budget.

```json
{
  "currency": "EUR",
  "supportedValue": 2430.8,
  "monthlyBudget": 1200,
  "dailyBudget": 39.42,
  "runwayDays": 61.66,
  "excludedAssets": [],
  "assumptions": ["monthly budget divided by 30.4375"],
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
