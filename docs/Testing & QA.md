# Testing & QA

## Quality goals

The core flow must be trustworthy, explainable and runnable from a clean checkout. Test calculations independently from upstream APIs and test failure states intentionally.

## Unit tests

Cover pure functions for:

- monthly-to-daily budget conversion;
- portfolio value aggregation;
- runway calculation;
- unsupported and illiquid asset exclusion;
- spend-order ranking;
- scenario deltas;
- amount and address validation.

Use fixed fixtures and avoid live network calls in unit tests.

## Integration tests

Mock CoinGecko and Solana service responses. Verify that routes:

- validate input;
- normalise upstream data;
- include freshness and sources;
- return stable error codes;
- never expose secrets;
- fail closed for invalid payment requests.

## End-to-end tests

Test the main journey in preview mode:

1. Open the app.
2. Set a budget.
3. Add an expense.
4. See runway.
5. Open spend order.
6. Change a scenario.
7. Create a payment request.

Run a wallet-connected smoke test on devnet when a test wallet is available.

## UI and responsive QA

Check mobile widths, keyboard navigation, focus states, reduced motion, readable contrast, long token names, large values, missing logos and slow network states. Confirm that tables become cards rather than overflowing the viewport.

## Data QA

- Verify CoinGecko attribution.
- Verify timestamps update after refresh.
- Compare a small set of values with the provider response.
- Confirm unsupported assets are not silently treated as spendable.
- Confirm sample data is labelled as preview data.

## Security QA

Search the repository and build output for API keys, private keys and seed phrases. Test malformed addresses, negative amounts, huge amounts, wrong networks and invalid recipients.

## Submission QA

Before submitting, verify the public demo URL, public repository, three-minute video, README, `.env.example`, screenshots, setup steps and sections describing CoinGecko and Solana usage.
