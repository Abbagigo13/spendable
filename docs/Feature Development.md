# Feature Development

## Feature workflow

1. State the user problem in one sentence.
2. Define the smallest end-to-end flow.
3. Update the PRD if the scope changes.
4. Define domain types and API contracts.
5. Implement pure calculations first.
6. Add service integration behind an interface.
7. Build the UI states.
8. Add tests and mobile checks.
9. Update docs and the demo path.

## Example: adding a new scenario

- Problem: users want to understand how a price change affects runway.
- Input: one asset and one percentage change.
- Domain output: baseline value, scenario value, baseline runway and scenario runway.
- UI: a control, a result delta and a short explanation.
- Safety: label it as an estimate and do not imply a forecast.

## Data-driven UI contract

Every feature that displays external data must specify:

- source;
- fetched timestamp;
- stale behaviour;
- loading state;
- empty state;
- error state;
- retry behaviour;
- attribution text.

## Product language

Prefer “estimated runway” over “guaranteed coverage,” “market data” over “truth,” and “recommended spending order” over “best trade.” Avoid language that implies financial advice or certainty.

## Scope discipline

Do not add an AI chat layer unless it solves a demonstrated user problem. Do not add swaps, custody or multi-chain support to the MVP unless the core flow is already complete and tested.
