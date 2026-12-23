# Handoff

_Last updated: 2026-12-23, vitals audits changed pages only.

## Now

- 2026-12-23: `pnpm` 12.30.1. Settings moved to `pnpm-workspace.yaml` (pnpm 12 ignores the `pnpm` field in `package.json`): `dompurify` override, blocked build scripts, `pmOnFail: ignore` to keep the lockfile one document for GitHub. Lockfile unchanged. CONVENTIONS table not yet updated (LAB still on 10.14.0).
- 2026-12-23: `vitals` in CI audits the playground and changed visualizers only; `vitals-weekly.yml` audits all (ADR-0003 amendment). The weekly schedule starts once it is on `main`.
- 2026-12-22: `lighthouserc.cjs` aggregates with `median`, not `median-run`; one slow run no longer fails `vitals` (JS main page measured TBT 276, 6, 1 ms and was judged on 276).
- 2026-12-22 (uncommitted): the `.js` import rule now reads the TypeScript syntax tree (revisit at TypeScript 7). `vite`, `@types/node`, `@types/react` match DSA. `ci.yml` pnpm action label corrected. LAB not yet bumped, so `consistency` stays red. TypeScript 7 PR on hold.
- Guardrails phase 1 (2026-12-22, on `develop`): `pnpm check` now fails a relative import in `src/` without `.js` (`scripts/check-agents.local.mjs`). `ci.yml` has a non-blocking `consistency` job (cross-repo check, siblings at `develop`). Shared `check-agents.mjs` ignores links inside inline code.
- Brand icons (2026-12-21): `playground/public/` serves the same favicon set as rohangautam.dev and `/lab/` (copied from `frontend-architecture-lab/shared/brand/`, ADR-0009 there); linked in `playground/index.html` instead of the old inline placeholder. Do not edit them here; `pnpm consistency` in LAB checks the bytes.
- Shared playground shell ([ADR-0004](../adr/0004-shared-playground-shell.md)): `playground/shell/` is a byte-identical copy of the DSA shell; change it there first. Sections Overview, Code (editable Monaco), Run (demo cases on edited code), Tests (in-browser harness, plus the live Vitest report in dev), Approach, Visualizer. `App.tsx`, `api.ts` and `fsPlugin.ts` are the adapter. 226/226 tests pass in the harness.
- WS7: TRACKER has a shared Decisions index (sibling ADR links); AGENTS.md follows the shared skeleton; new skills `start-topic` and `save-context`; `check-agents.mjs` is identical to the other repos (repo-specific part in `check-agents.local.mjs`); jsdom bumped to ^31.0.1 to match LAB. Cross-repo check: `pnpm consistency` in `frontend-architecture-lab`.
- WS2 done (uncommitted): topics migrated with `git mv` to `src/<group>/<name>/` (`<name>.ts`, `.test.ts`, `.demo.ts`); all `src/__tests__/*` moved beside their topics; `debounce` and `debounceFlush` are separate folders; `promiseAllDemo` has a test. `docs/TRACKER.md` lists all 35 topics as `done`; `scripts/gate.mjs` (check, typecheck, test) blocks only on `done`.
- Scripts: `build` = playground into `dist-site/`; `build:lib` = tsc into `dist/`, not in `verify` (nothing consumes `dist/`). `test` and `typecheck` go through the gate.
- Units come from the file listing (`src/<group>/<name>/`); `registry.ts`, `introspect.ts` and `doc.ts` are gone. Topic ids are unchanged (`core/throttle`); old `#/<id>/problem` and `output` hashes redirect.
- Vitest 5 UI needs its token: the dev Tests tab says so when `/__vitest__/` returns 403.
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
- No budget was loosened: Monaco loads only on the Code tab, so the strict TBT and score budgets hold (LCP 1670 ms, was 766).
- The existing Cloudflare token scope (Workers Scripts, zone Workers Routes) is reused; the user decides.

## Suggested commit

`chore(deps): move to pnpm 12`
