# Spendable Landing Page TODO

## Responsive landing page and visual identity

- [x] Build a responsive landing page with a calm personal-finance visual identity rather than a speculative crypto aesthetic.
- [x] Add responsive navigation, mobile layouts, accessible interactions, hover states and clear calls to action.
- [x] Deliver the main dashboard as a follow-on product surface with a clearly labelled preview state.

## Hero, problem, solution and audience

- [x] Add a hero section explaining how Spendable turns a crypto wallet into a practical spending plan.
- [x] Add a problem section describing the gap between wallet balances and everyday spending decisions.
- [x] Add solution and audience sections explaining who Spendable is for and how it helps crypto-paid workers and multi-asset Solana holders.

## Workflow and features

- [x] Add a step-by-step How It Works section covering wallet connection, budgeting, market-data analysis, runway calculation and spending recommendations.
- [x] Add a Core Features section covering wallet runway, spending order, expense planning, what-if scenarios, transparent recommendations and Solana payment hand-off.

## Trust and documentation

- [x] Add a trust and safety section explaining read-only wallet analysis, data freshness, CoinGecko attribution, no custody and user-controlled transaction signing.
- [x] Add a documentation section linking to the product, design, architecture, API, setup, security, integrations, testing and debugging guides.

## Verification

- [x] Verify the page through the managed Preview at desktop and mobile widths.
- [x] Run lint/build checks and resolve actionable diagnostics.
- [x] Commit and push the landing-page implementation to `origin/main`.

# Spendable Dashboard TODO

## Runway overview

- [x] Build `/app` as a responsive dashboard overview with a calm, decision-first layout.
- [x] Add clearly labelled demo-wallet state, data freshness, estimated runway, wallet value and monthly budget metrics.
- [x] Add the projected-balance runway chart with 30-day, 60-day and 90-day range controls.
- [x] Add the recommended next action, planned-expense preview and spend-order preview.

## Spend-order view

- [x] Build `/app/spend-order` with a recommendation summary and ranked asset cards.
- [x] Show each asset's value, wallet share, liquidity, volatility, recommendation and plain-language reason.
- [x] Add working asset filters for all assets and stable-only assets.

## Dashboard boundaries and verification

- [x] Keep wallet connection, live wallet data and transaction signing explicitly deferred; the dashboard continues to use labelled preview data while the server-side market-data route is integrated.
- [x] Verify `/app` and `/app/spend-order` at desktop and mobile widths.
- [x] Run type/build checks and push the dashboard milestone to `origin/main`.

## Server-side CoinGecko route

- [x] Enable the server capability and add a production Node runtime without exposing secrets to the browser.
- [x] Add `GET /api/coingecko/prices` with validated CoinGecko IDs/currencies, short server-side caching, timeout handling and stable application errors.
- [x] Document the route schema, secret boundary and CoinGecko attribution requirements.
- [x] Connect the runway and spend-order dashboard to live CoinGecko API responses while retaining demo wallet balances until the Solana wallet data service is available.
- [ ] Add read-only Solana wallet connection and replace preview holdings with live wallet data.
