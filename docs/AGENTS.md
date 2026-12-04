# Agents and Contributors

## Mission

Build a useful, explainable spending-planning product. Do not add features merely because they look impressive in a demo.

## Before changing code

1. Read the relevant product and architecture docs.
2. Identify whether the change affects calculations, wallet permissions, API keys or payment signing.
3. Add or update tests for changed domain logic.
4. Keep the public README accurate.

## Repository rules

- Never commit secrets, API keys, seed phrases or private keys.
- Never fabricate wallet or CoinGecko results.
- Do not request a private key or seed phrase from a user.
- Keep CoinGecko and Solana integrations behind service modules.
- Keep financial calculations pure and unit-tested.
- Add loading, empty, error, stale and success states for new data-driven UI.
- Preserve mobile usability.
- Use explicit types at API and domain boundaries.

## Code style

- TypeScript strict mode.
- Small functions with one responsibility.
- Descriptive names instead of clever abstractions.
- Validate external input at the boundary.
- Avoid putting business logic inside React components.
- Prefer accessible native controls where possible.

## Pull request checklist

- What user problem does this solve?
- Is CoinGecko or Solana usage meaningful and documented?
- Are errors and stale data handled?
- Are tests included?
- Does the mobile layout work?
- Are docs and `.env.example` updated?
