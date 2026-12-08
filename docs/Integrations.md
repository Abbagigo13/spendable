# Integrations

## CoinGecko

CoinGecko is a core product dependency. Spendable exposes `GET /api/coingecko/prices` as a server-side boundary for supported token prices. It validates the requested IDs and currencies, normalises the response, caches successful responses briefly and never sends `COINGECKO_API_KEY` to the browser. Development uses the same handler through Vite middleware; production runs it in the Node server container. Use the route for runway and spend-order features, attribute CoinGecko wherever its data is displayed and respect plan limits, caching and terms.

## Solana wallet

Spendable supports an optional read-only Phantom-compatible connection. The browser requests only a public wallet address through the provider's `connect()` method; Spendable never requests seed phrases, private keys, signatures or transaction approval. Disconnecting clears the address and snapshot locally, and account changes refresh the read-only snapshot.

## Solana RPC

Use RPC for public wallet data that is not supplied by the market-data provider. `GET /api/solana/wallet/:address` validates the address, aggregates token accounts by mint and annotates supported USDC, JUP and BONK mints with CoinGecko IDs. The dashboard combines those quantities with live EUR prices to calculate a supported portfolio total. Unknown mints remain visible as unpriced and are excluded from the total; runway calculations are still preview-only.

## Solana payment flow

The payment feature should create a reviewable payment request or wallet hand-off. The user reviews and signs in their wallet. Spendable does not custody funds, store signing material or submit an unreviewed transaction.

## Currency conversion

The product may display the user’s preferred fiat currency. Currency conversion should use an explicit source and timestamp. If a conversion is unavailable, show the base currency and explain the fallback.

## Local storage

Budget, preferences and draft expenses may be stored locally for the MVP. Do not store private wallet material. If server persistence is added later, define retention and deletion behaviour first.

## Attribution and links

Add CoinGecko attribution near market-data values and in the documentation. Add links to the relevant source or market page where required by the attribution guide. Keep attribution visible on mobile.

### Expense planner persistence

The dashboard stores the active expense list in browser `localStorage` under the versioned key `spendable.expenses.v1`. Each record contains only planning fields: label, amount, due-day offset, asset, tone and `once` or `monthly` recurrence. Monthly records are expanded at 30-day intervals for runway horizons; the browser list remains the source of truth for the current device. Wallet addresses, provider objects, seed phrases, private keys and signing material are never written to this key. Clearing site data removes the planner; a future server-backed planner must define retention and deletion behavior before launch.
