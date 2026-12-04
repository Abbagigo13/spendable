# Authentication & Security

## Security posture

Spendable is read-only by default. A connected wallet provides a public address for analysis. The app must never request, store or transmit a seed phrase, private key or wallet password.

## Wallet authentication

Wallet connection is user-authorised through the Solana wallet adapter. If ownership proof is later required, use a nonce-based message-signing flow with a clear human-readable message. Never ask a user to sign an opaque message.

## API secrets

CoinGecko API keys are server-side only. Store them in environment variables or a managed secret store. Reject production builds if required secrets are missing. Rotate leaked keys immediately and invalidate them with the provider.

## Input validation

Validate wallet addresses, numeric amounts, currency codes, token identifiers and recipient addresses at the API boundary. Enforce finite positive amounts and sensible upper bounds. Never trust client-calculated totals for payment construction.

## Payment safety

- Show recipient, asset, amount, network and memo before signing.
- Never auto-sign or auto-submit a transaction.
- Do not modify a user-provided recipient silently.
- Fail closed when a quote, asset or liquidity check is stale.
- Use devnet for development and demos where possible.

## Privacy

Do not collect private wallet information. If analytics are added, do not log full addresses by default. Redact wallet addresses and tokens from server logs where they are not needed for debugging.

## Threats and controls

- **API-key leakage:** server-only secrets, secret scanning and `.gitignore`.
- **Address injection:** strict Solana public-key parsing.
- **Replay or forged auth:** nonce and expiry for signed-message auth.
- **Malicious payment recipient:** explicit review screen and no silent substitution.
- **Stale market data:** timestamps, stale banners and disabled risky actions.
- **Upstream manipulation or missing data:** show source and exclude unsupported assets.
- **XSS:** escape user-entered expense labels and use framework defaults.
- **Abuse and rate limits:** server throttling, caching and bounded query parameters.

## Security checklist

Before submission, confirm that the repository contains no real keys, wallet secrets, fabricated data or production credentials. Test the app with an untrusted wallet address and a failed upstream response.
