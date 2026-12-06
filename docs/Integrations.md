# Integrations

## CoinGecko

CoinGecko is a core product dependency. Spendable exposes `GET /api/coingecko/prices` as a server-side boundary for supported token prices. It validates the requested IDs and currencies, normalises the response, caches successful responses briefly and never sends `COINGECKO_API_KEY` to the browser. Development uses the same handler through Vite middleware; production runs it in the Node server container. Use the route for runway and spend-order features, attribute CoinGecko wherever its data is displayed and respect plan limits, caching and terms.

## Solana wallet

Use a maintained Solana wallet adapter. The browser receives a public wallet address after the user connects. The app should support preview mode and make network status visible.

## Solana RPC

Use RPC for public wallet and transaction data that is not supplied by the market-data provider. Keep RPC access behind a service module and handle rate limits and unavailable nodes gracefully.

## Solana payment flow

The payment feature should create a reviewable payment request or wallet hand-off. The user reviews and signs in their wallet. Spendable does not custody funds, store signing material or submit an unreviewed transaction.

## Currency conversion

The product may display the user’s preferred fiat currency. Currency conversion should use an explicit source and timestamp. If a conversion is unavailable, show the base currency and explain the fallback.

## Local storage

Budget, preferences and draft expenses may be stored locally for the MVP. Do not store private wallet material. If server persistence is added later, define retention and deletion behaviour first.

## Attribution and links

Add CoinGecko attribution near market-data values and in the documentation. Add links to the relevant source or market page where required by the attribution guide. Keep attribution visible on mobile.
