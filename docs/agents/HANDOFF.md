# Handoff

_Last updated: 2026-12-20, WS7 cross-repo docs, skills parity and consistency check._

## Now

- WS7: TRACKER has a shared Decisions index (sibling ADR links); AGENTS.md follows the shared skeleton; new skills `start-topic` and `save-context`; `check-agents.mjs` is identical to the other repos (repo-specific part in `check-agents.local.mjs`); jsdom bumped to ^31.0.1 to match LAB. Cross-repo check: `pnpm consistency` in `frontend-architecture-lab`.
- WS2 done (uncommitted): topics migrated with `git mv` to `src/<group>/<name>/` (`<name>.ts`, `.test.ts`, `.demo.ts`); all `src/__tests__/*` moved beside their topics; `debounce` and `debounceFlush` are separate folders; `promiseAllDemo` has a test. `docs/TRACKER.md` lists all 35 topics as `done`; `scripts/gate.mjs` (check, typecheck, test) blocks only on `done`.
- Scripts: `build` = playground into `dist-site/`; `build:lib` = tsc into `dist/`, not in `verify` (nothing consumes `dist/`). `test` and `typecheck` go through the gate.
- `playground/registry.ts` builds a topic only from `/src/<group>/<name>/<name>.ts`; topic ids are unchanged (`core/throttle`). Globs still literal and duplicated.
- WS1 alignment: Vite 8, Vitest 5, plugin-react 6 ([docs/CONVENTIONS.md](../CONVENTIONS.md)). `vite.config.ts` flattens `index.html` in `writeBundle`.
- Static playground at `/js/` ([ADR-0002](../adr/0002-deploy-playground-at-js-path.md)), vitals budgets ([ADR-0003](../adr/0003-web-vitals-budgets.md)), CI jobs `verify`, `vitals`, `deploy`.
- `main` needs a PR and green `verify`; `develop` blocks force-push and deletion.
- Shared shadcn/ui library (docs/CONVENTIONS.md, "UI library"): UI files are copied in and kept byte-identical; `pnpm consistency` in frontend-architecture-lab checks them. Add a component in one repo, then copy it to the other two.

## Next

1. WS3: add `approach.md` (and visualizers) per topic folder.
2. After the first push: check the run (jobs `verify`, `vitals`, then `deploy`) and https://stage.rohangautam.dev/js/.
3. PR `develop` → `main` for production.
4. Then link `/js/` from the lab hub (Phase C of the setup plan).

## Waiting on the user

- `CLOUDFLARE_API_TOKEN` is set in both Environments.
- Merge the `develop` → `main` PR.

## Assumptions made

- All 35 topics start as `done` because each has passing tests; flip any to `wip` if its quality is not interview-ready.
- No budget was loosened: there is no Monaco, so the strict TBT and score budgets hold.
- The existing Cloudflare token scope (Workers Scripts, zone Workers Routes) is reused; the user decides.

## Suggested commit

`refactor: topic folders, tracker gate, build/build:lib rename`
