# Handoff

_Last updated: 2026-12-25, playground can build from a Learning release._

## Now

- 2026-12-25, plan-review fixes (same branch): CI has a `learning-release` job that fetches the release once (retries network errors, timeouts and 408/429/5xx) and hands the same file to `verify`, `vitals` and `deploy`; the API rebuilds with `workflow_dispatch` (input `learning`) instead of `repository_dispatch`, so its token needs only Actions write. Builds switch to releases with their own variable `LEARNING_USE_RELEASE`, so the code report (also run on rebuilds now) can flow and items can be reviewed before release 1. `gate.mjs check` fails when `docs/TRACKER.md` has no status rows (the rows stay in git after the switch-over: they decide which tests block). The shell renders notes through `shell/markdown.ts`, which shows raw HTML as text and drops script links. `pnpm consistency` passes.
- 2026-12-25 (branch `feat/learning-release-loader`): the playground can build from a Learning release ([ADR-0005](../adr/0005-playground-builds-from-a-learning-release.md)). Shell copied from DSA; `api.ts` uses `virtual:learning-docs` instead of the `.md` files when a release is present. CI: `deploy` fetches the release when `LEARNING_API_URL` is set and runs on the API's rebuild; new `learning-code-report` job posts per-unit test status with a GitHub OIDC token. Parity with the files: 41/41 units, every note and problem match. Entry chunk +1.2 kB gzip in release mode only.
- 2026-12-23: `pnpm` 12.30.1. Settings moved to `pnpm-workspace.yaml` (pnpm 12 ignores the `pnpm` field in `package.json`): `dompurify` override, blocked build scripts, `pmOnFail: ignore` to keep the lockfile one document for GitHub. Lockfile unchanged. LAB is on it too and the CONVENTIONS table is updated, so `pnpm consistency` passes.
- 2026-12-23: `vitals` in CI audits the playground and changed visualizers only; `vitals-weekly.yml` audits all (ADR-0003 amendment). The weekly schedule starts once it is on `main`.
- 2026-12-22: `lighthouserc.cjs` aggregates with `median`, not `median-run`; one slow run no longer fails `vitals` (JS main page measured TBT 276, 6, 1 ms and was judged on 276).
- 2026-12-22: the `.js` import rule now reads the TypeScript syntax tree (revisit at TypeScript 7). `vite`, `@types/node`, `@types/react` match DSA. `ci.yml` pnpm action label corrected. TypeScript 7 PR on hold.
- Guardrails phase 1 (2026-12-22, on `develop`): `pnpm check` now fails a relative import in `src/` without `.js` (`scripts/check-agents.local.mjs`). `ci.yml` has a non-blocking `consistency` job (cross-repo check, siblings at `develop`). Shared `check-agents.mjs` ignores links inside inline code.
- Brand icons (2026-12-21): `playground/public/` serves the same favicon set as rohangautam.dev and `/lab/` (copied from `frontend-architecture-lab/shared/brand/`, ADR-0009 there); linked in `playground/index.html` instead of the old inline placeholder. Do not edit them here; `pnpm consistency` in LAB checks the bytes.
- Shared playground shell ([ADR-0004](../adr/0004-shared-playground-shell.md)): `playground/shell/` is a byte-identical copy of the DSA shell; change it there first. Sections Overview, Code (editable Monaco), Run (demo cases on edited code), Tests (in-browser harness, plus the live Vitest report in dev), Approach, Visualizer. `App.tsx`, `api.ts` and `fsPlugin.ts` are the adapter. 226/226 tests pass in the harness.
- WS7: TRACKER has a shared Decisions index (sibling ADR links); AGENTS.md follows the shared skeleton; new skills `start-topic` and `save-context`; `check-agents.mjs` is identical to the other repos (repo-specific part in `check-agents.local.mjs`); jsdom bumped to ^31.0.1 to match LAB. Cross-repo check: `pnpm consistency` in `frontend-architecture-lab`.
- WS2 done: topics migrated with `git mv` to `src/<group>/<name>/` (`<name>.ts`, `.test.ts`, `.demo.ts`); all `src/__tests__/*` moved beside their topics; `debounce` and `debounceFlush` are separate folders; `promiseAllDemo` has a test. `docs/TRACKER.md` lists all 35 topics as `done`; `scripts/gate.mjs` (check, typecheck, test) blocks only on `done`.
- Scripts: `build` = playground into `dist-site/`; `build:lib` = tsc into `dist/`, not in `verify` (nothing consumes `dist/`). `test` and `typecheck` go through the gate.
- Units come from the file listing (`src/<group>/<name>/`); `registry.ts`, `introspect.ts` and `doc.ts` are gone. Topic ids are unchanged (`core/throttle`); old `#/<id>/problem` and `output` hashes redirect.
- Vitest 5 UI needs its token: the dev Tests tab says so when `/__vitest__/` returns 403.
- WS1 alignment: Vite 8, Vitest 5, plugin-react 6 ([docs/CONVENTIONS.md](../CONVENTIONS.md)). `vite.config.ts` flattens `index.html` in `writeBundle`.
- Static playground at `/js/` ([ADR-0002](../adr/0002-deploy-playground-at-js-path.md)), vitals budgets ([ADR-0003](../adr/0003-web-vitals-budgets.md)), CI jobs `verify`, `vitals`, `deploy`.
- `main` needs a PR and green `verify`; `develop` blocks force-push and deletion.
- Shared shadcn/ui library (docs/CONVENTIONS.md, "UI library"): UI files are copied in and kept byte-identical; `pnpm consistency` in frontend-architecture-lab checks them. Add a component in one repo, then copy it to the other two.

## Next

1. WS3: add `approach.md` (and visualizers) per topic folder.
2. Link `/js/` from the lab hub (Phase C of the setup plan).

## Waiting on the user

- Learning switch-over, once the API is deployed and the import applied: set `LEARNING_API_URL` in the stage and production GitHub Environments so pushes report test status; run CI by hand (Actions, CI, Run workflow) or push to send a first report; review the imported items in the admin panel; publish release 1; then set `LEARNING_USE_RELEASE` to `true` and run CI by hand. Optional `LEARNING_OIDC_AUDIENCE` if the API uses a non-default audience. Without `LEARNING_API_URL` CI skips the code report; without `LEARNING_USE_RELEASE` it builds from `docs/`.
- Review and merge `feat/learning-release-loader` (with the sibling branches in `data-structure-and-algorithm`, `frontend-architecture-lab` and `rohan-fullstack-lab`; `pnpm consistency` passes with all four).
- Merge order: the three `feat/learning-release-loader` branches together. Until the sibling checkouts in `~/work` have them, local `pnpm check` (so pre-push) fails on the new sibling ADR links; CI is unaffected.

## Assumptions made

- A multi-note folder shows one Approach tab with the notes joined (release mode).
- Group renames in the admin panel are not shown: the sidebar uses group keys.
- Draft items are not in a release, so their code shows under the folder name with no status.
- An admin edit to a problem statement can diverge from the leading comment in the Code tab.
- The fetch and code-report scripts are tested with `node:test` (`pnpm test` runs them first), because the gate's Vitest run covers only `src/`.
- All 35 topics start as `done` because each has passing tests; flip any to `wip` if its quality is not interview-ready.
- No budget was loosened: Monaco loads only on the Code tab, so the strict TBT and score budgets hold (LCP 1670 ms, was 766).
- The existing Cloudflare token scope (Workers Scripts, zone Workers Routes) is reused; the user decides.

## Suggested commit

`feat(playground): build from a Learning release when CI has one`
