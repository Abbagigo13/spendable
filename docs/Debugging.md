# Debugging

## Debugging order

1. Reproduce in preview mode.
2. Check browser and server logs separately.
3. Inspect the normalised internal response, not only the upstream response.
4. Check timestamps, network and wallet address.
5. Retry with a known fixture.
6. Confirm whether the issue is UI, calculation, provider, RPC or wallet signing.

## Common issues

### CoinGecko request fails

Check server-side environment variables, endpoint availability, plan access, request parameters and rate limits. Do not move the API key to the browser as a shortcut. Show last-known data only if it is timestamped and clearly labelled.

### Wallet will not connect

Check browser extension availability, selected network, allowed origin and wallet-adapter errors. The app should still load in preview mode.

### Runway is zero

Check that monthly budget is positive, fiat conversion exists and at least one supported asset has a price. Show excluded assets and the reason instead of silently returning zero.

### Asset is missing

Confirm the public address, chain/network, token identifier mapping and provider coverage. Unsupported assets must be shown as unsupported, not silently discarded.

### Payment request fails

Validate recipient, amount, asset, network and quote freshness. Never retry a potentially changed payment payload without showing the user the updated details.

### Stale data persists

Inspect cache keys and invalidation. Confirm the UI receives `fetchedAt` and `staleAt`, and that the browser is not serving an old response from a service worker.

## Logging rules

Log error codes, route names, latency and upstream status. Avoid logging full wallet addresses, user-entered financial notes, API keys, request headers or payment secrets. Use a short redacted identifier when correlation is necessary.

## Useful diagnostics

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

For a provider issue, save a redacted request shape and response status. For a calculation issue, save the smallest fixture that reproduces the wrong result and add it as a regression test.
