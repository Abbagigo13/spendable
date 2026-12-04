# Design

## 1. Design direction

Spendable should feel like a calm personal-finance utility, not a speculative trading terminal. Use warm neutrals, a restrained green accent, clear typography and editorial illustrations of ordinary expenses. Avoid neon, coin mascots, noisy gradients and unexplained Web3 jargon.

## 2. Visual tokens

```text
Canvas:       #F7F7F3
Surface:      #FFFFFF
Text:         #17201D
Muted:        #68736E
Border:       #DDE3DE
Primary:      #226B55
Primary dark: #164A3B
Positive:     #2F8F68
Warning:      #B87824
Danger:       #B94B42
```

Use a readable sans-serif for UI text and tabular numerals for balances. A restrained serif may be used for the landing-page headline only.

## 3. Information architecture

### Public pages

- `/` — landing page
- `/how-it-works` — product workflow
- `/features` — feature overview
- `/docs` — documentation hub
- `/docs/api` — API reference

### App pages

- `/app` — overview
- `/app/expenses` — budget and expenses
- `/app/spend-order` — ranked assets
- `/app/scenarios` — what-if analysis
- `/app/activity` — wallet activity
- `/app/settings` — preferences and connected wallet

## 4. Landing page

The hero should lead with: **Turn your crypto wallet into a spending plan.** Show a real product preview containing runway, budget and next recommended action. Follow with the problem, four-step workflow, feature sections, transparent-data section and final connect-wallet CTA.

## 5. Dashboard layout

Desktop uses a left navigation and a wide content area. Mobile uses a bottom navigation with Overview, Expenses, Spend and More.

The overview order is:

1. Runway summary.
2. Recommended next action.
3. Monthly budget and covered amount.
4. Scenario shortcut.
5. Asset list.
6. Data freshness.

The runway card is the visual anchor. The recommendation card must include an action, reasons and a link to supporting details.

## 6. Key components

- `RunwayCard` — days, budget basis and scenario delta.
- `RecommendationCard` — action, reasons, confidence and freshness.
- `AssetCard` — value, liquidity, volatility, PnL and next action.
- `ExpenseForm` — amount, currency, category and date.
- `ScenarioControl` — one assumption at a time.
- `DataFreshness` — timestamp and stale state.
- `WalletButton` — connect, connected, wrong network and disconnect states.
- `PaymentRequestModal` — amount, asset, recipient, expiry and hand-off.

## 7. States

Every data-driven screen needs loading, empty, error, stale and success states. Loading states should use layout-matched skeletons. Errors should explain what failed and provide retry or last-known-data options. Preview mode must be visibly labelled so sample data cannot be mistaken for wallet data.

## 8. Mobile rules

Do not squeeze desktop tables onto mobile. Convert assets into cards, use bottom sheets for forms, keep primary actions reachable with one hand and preserve visible data freshness. Charts may scroll horizontally only when the data cannot be simplified.

## 9. Accessibility

- Keyboard-accessible controls and visible focus states.
- Colour is never the only risk indicator.
- Minimum readable contrast for text and states.
- Labels for every form control.
- Reduced-motion support for transitions.
- Screen-reader text for wallet and payment status.
