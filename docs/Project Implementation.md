# Project Implementation

## Implementation strategy

Build the smallest complete vertical slice first. The first milestone should connect a wallet or load preview data, fetch a normalised snapshot, calculate runway and render one recommendation. Do not begin with a large design system or every possible integration.

## Milestones

### Milestone 1 — foundation

- Initialise the app and TypeScript configuration.
- Add environment validation.
- Create the page shell, navigation and responsive tokens.
- Add preview-mode fixtures.

### Milestone 2 — wallet and data

- Add Solana wallet adapter.
- Validate public wallet addresses.
- Implement CoinGecko and Solana service clients.
- Add normalised `WalletSnapshot` types.
- Add freshness and attribution metadata.

### Milestone 3 — product logic

- Implement budget persistence.
- Implement runway calculation.
- Implement spend-order heuristic.
- Implement scenario calculation.
- Write unit tests for every pure calculation.

### Milestone 4 — payment hand-off

- Build payment-request form.
- Validate recipient, amount and asset.
- Return a reviewable Solana payload.
- Require explicit wallet approval before signing.

### Milestone 5 — polish and submission

- Add empty, loading, error and stale states.
- Test mobile layouts.
- Add README screenshots and demo script.
- Deploy a public demo.
- Record a three-minute walkthrough.

## Suggested repository structure

```text
app/
  api/
  app/
  docs/
components/
lib/
  coingecko/
  solana/
  domain/
  validation/
public/
tests/
README.md
.env.example
```

## Definition of done

A feature is done when it works in preview mode and with a real public wallet, has clear loading/error states, is responsive, has tests for meaningful logic, has no secret leakage and is documented well enough for a judge to run it.
