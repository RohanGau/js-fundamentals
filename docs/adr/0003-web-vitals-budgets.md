# 0003. Core Web Vitals budgets gate the /js deploy

- Status: accepted
- Date: 2026-12-15

## Context

`/js/` should meet Core Web Vitals, like `/dsa/` (its ADR-0003) and the lab. The playground is a small React app with no editor, so it is light.

Drivers: regressions caught before deploy; numbers, not claims; CI time.

## Options

1. **Do nothing.** No signal until users feel it.
2. **Warn-only Lighthouse.** Warnings get ignored.
3. **Blocking Lighthouse CI budgets (chosen).**

## Decision

Option 3. `pnpm vitals` (`lighthouserc.cjs`, `@lhci/cli` 0.17.0) serves `dist-site/` with `wrangler dev` on port 4700 (production `_headers`), runs Lighthouse mobile 3 times and asserts the median of `http://localhost:4700/js/`.

- Blocking: LCP ≤ 2500 ms, CLS ≤ 0.1, TBT ≤ 200 ms, performance ≥ 0.9, accessibility ≥ 0.95.
- Warning: FCP ≤ 1800 ms, best practices ≥ 0.9, SEO ≥ 0.9, DOM size.
- Unlike `/dsa/`, no budget is loosened: there is no Monaco, so the strict TBT and performance budgets hold.
- CI job `vitals` runs beside `verify`; `deploy` needs both. It is not in git hooks (it needs Chrome and takes minutes).

## Evidence

Local `wrangler dev`, Lighthouse mobile defaults, median of 3, 2026-12-15, first measurement (no earlier baseline).

| Metric         | Median |
| -------------- | ------ |
| Performance    | 1.00   |
| LCP (ms)       | 766    |
| FCP (ms)       | 766    |
| TBT (ms)       | 0      |
| CLS            | 0      |
| Accessibility  | 1.00   |
| Best practices | 1.00   |
| SEO            | 1.00   |

## Consequences

- If the playground later loads a heavy editor, the performance score will fail first. Record any loosened budget here with the reason.
- Reverse: delete the `vitals` job and `lighthouserc.cjs`.

## Amendment, 2026-12-23: audit what changed

`vitals` took 4.5 to 9.5 minutes, most of it on visualizers that had not changed.

- CI audits the playground and the visualizers changed since `VITALS_BASE` ([lighthouserc.cjs](../../lighthouserc.cjs)). A change to the build or server config audits every page, as does a failed diff.
- [vitals-weekly.yml](../../.github/workflows/vitals-weekly.yml) audits every page each Monday and on demand.
- Budgets and the 3 runs per page are unchanged. `pnpm vitals` locally still audits every page.
- Trade-off: a regression from a tool upgrade that only affects an unchanged visualizer is found by the weekly run, not before deploy.
