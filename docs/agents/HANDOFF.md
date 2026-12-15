# Handoff

_Last updated: 2026-12-15, `/js/` playground, Worker, Web Vitals gate and deploy jobs added._

## Now

- Base setup done: pnpm, Prettier, hooks, agent docs, CI ([ADR-0001](../adr/0001-pnpm-hooks-ci.md)).
- Static playground builds to `dist-site/` with base `/js/` ([ADR-0002](../adr/0002-deploy-playground-at-js-path.md)). Worker `js` / `js-stage` in `wrangler.toml`.
- `pnpm vitals` passes: LCP 766 ms, CLS 0, TBT 0, all scores 1.00 ([ADR-0003](../adr/0003-web-vitals-budgets.md)).
- CI jobs `verify`, `vitals`, `deploy`. GitHub Environments `stage` (develop) and `production` (main) exist with `CLOUDFLARE_ACCOUNT_ID`.
- `main` needs a PR and green `verify`; `develop` blocks force-push and deletion.
- The static site shows the test source files and "Run `pnpm dev` locally for live tests" instead of the Vitest UI. The Evaluate box is dev-only because the CSP blocks `new Function`. A build-time test report is the alternative if wanted.

## Next

1. After the first push: check the run (jobs `verify`, `vitals`, then `deploy`) and https://stage.rohangautam.dev/js/.
2. PR `develop` → `main` for production.
3. Then link `/js/` from the lab hub (Phase C of the setup plan).

## Waiting on the user

- `CLOUDFLARE_API_TOKEN` is set in both Environments.
- Merge the `develop` → `main` PR.

## Assumptions made

- No `docs/TRACKER.md`: there is no solved/wip status here.
- No budget was loosened: there is no Monaco, so the strict TBT and score budgets hold.
- The existing Cloudflare token scope (Workers Scripts, zone Workers Routes) is reused; the user decides.

## Suggested commit

`docs(adr): pnpm, deploy at /js/ and Web Vitals decisions`
