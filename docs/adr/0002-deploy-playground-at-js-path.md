# 0002. Deploy the playground at rohangautam.dev/js/

- Status: accepted
- Date: 2026-12-15

## Context

The playground only ran under `pnpm dev`. It is useful to share: read the source, run the demo, see the tests. Its live test panel needs the Vitest UI and a JSON report that only exist in dev.

Drivers: no server to run; the same branch-based CI deploy as `/dsa/` and the lab; a path on the main domain; the static site must not request dev-only URLs (a 404 on `/__vitest__` would hurt the best-practices score).

## Options

1. **Do nothing.** Local only.
2. **Static playground, tests shown as a message (chosen).** Smallest change.
3. **Static playground plus a test report generated at build time.** Live-looking badges, but a second build step to maintain.
4. **Subdomain** `js.rohangautam.dev`. One more DNS record and certificate; the other repos use paths.

## Decision

Option 2, at `rohangautam.dev/js/` (stage: `stage.rohangautam.dev/js/`).

- `vite build` (the `build` script; named `build:site` until 2026-12-20) writes `dist-site/` with `base: '/js/'`. The tsc library build is `build:lib` and keeps `dist/` (`"main": "dist/index.js"`), so the two never mix.
- The Vite root stays the repo root, because `registry.ts` globs `/src/**`, which resolves against the root. The build input is `playground/index.html`, and a small plugin emits it as `index.html`.
- Dev-only features are guarded by `import.meta.env.DEV`: the Vitest UI iframe and link, the `/__vitest__` probe, and the report polling in `testReport.ts`. The static site shows "Run `pnpm dev` locally for live tests". Source, demo and test viewers still work because they are bundled with `import.meta.glob`.
- Hosting: Worker `js` (`js-stage` for stage), static assets only, `[assets] base_path = "/js"` in `wrangler.toml`. Routes are exactly `rohangautam.dev/js` and `rohangautam.dev/js/*`. Before this, `https://rohangautam.dev/js/` answered 404 from Next, so there is no clash.
- Headers (`playground/public/_headers`): `default-src 'self'`, scripts from `'self'` and the Cloudflare Web Analytics beacon. No `'wasm-unsafe-eval'` and no `worker-src`: the playground needs neither (0 console or CSP errors in Chrome).
- CI: `verify` also runs `build`. Job `deploy` needs `verify` and `vitals`, runs on push only: `develop` deploys stage, `main` deploys production, then curls the URL. Secrets live in GitHub Environments `stage` (develop only) and `production` (main only). `CLOUDFLARE_ACCOUNT_ID` is set in both; the user sets `CLOUDFLARE_API_TOKEN`.

## Consequences

- The public site has no live test results. Changing that means option 3.
- Reverse: delete the `js` Workers and the `deploy` job; `pnpm dev` is unchanged.
