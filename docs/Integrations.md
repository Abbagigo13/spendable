# Integrations

## CoinGecko

CoinGecko is a core product dependency. Use it for supported token prices, historical market context, liquidity and other approved endpoints needed by the runway and spend-order features. Normalise upstream responses before they reach the UI. Attribute CoinGecko wherever its data is displayed and respect plan limits, caching and terms.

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
