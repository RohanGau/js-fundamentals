# Standing answers

Answers to questions already asked. Agents: check here before asking; add a line whenever the user answers a new one.

## People and places

- Owner: Rohan Kumar, GitHub `RohanGau`, domain `rohangautam.dev`. Repos side by side in `~/work`.
- Setup mirrors `data-structure-and-algorithm` (hooks, CI, agent docs, tracker gate).

## Toolchain

- Node 24 (`.nvmrc`), pnpm 12.30.1 (`packageManager`, settings in `pnpm-workspace.yaml`), ESM, TypeScript strict. npm is no longer used.
- Tests: Vitest. Formatting: Prettier with `.prettierrc` only.

## Layout and scripts

- One folder per topic: `src/<group>/<name>/<name>.ts` with `.test.ts` and `.demo.ts` beside it; folder name = file name (camelCase). `src/__tests__/` is gone.
- Tracker: `docs/TRACKER.md`, status `done` (blocks) or `wip` (reports only); a missing row counts as `wip`.
- Scripts: `build` = static playground (`dist-site/`); `build:lib` = tsc library into `dist/`, kept out of `verify`. Decision 2026-12-20: nothing in `~/work` consumes `dist/` or the package (`main`/`types`), so the library build is optional; it stays as a manual check, not a gate.
- `debounce` and `debounceFlush` are separate topic folders (each with its own test), not one folder with two files.

## Ways of working

- Cross-repo consistency: `pnpm consistency` in `frontend-architecture-lab` (`scripts/check-consistency.mjs`) diffs shared files across js-fundamentals, data-structure-and-algorithm and frontend-architecture-lab. Chosen 2026-12-20 as the smallest option: LAB already has the most tooling and there is no shared repo. Not in `verify`/CI (CI checks out one repo). `scripts/check-agents.mjs` is identical everywhere; repo-specific checks go in `scripts/check-agents.local.mjs`.
- The user writes the topics. Agents add tooling, tests and docs, and give hints when asked.
- Do not skip or delete failing tests to make gates green.
- CI: GitHub Actions only. **No GitLab CI** in this repo.
- Branches: `develop` is the working branch; `main` only via pull request with green `verify`.
- Commits: conventional commits. Agents commit or push only when asked.

## Deploy

- Public playground at `rohangautam.dev/js/` (stage `stage.rohangautam.dev/js/`), deployed by CI per branch ([ADR-0002](../adr/0002-deploy-playground-at-js-path.md)).
- The static site runs tests in the browser; the Vitest UI and live report stay dev-only ([ADR-0002](../adr/0002-deploy-playground-at-js-path.md)).
- Web Vitals: blocking Lighthouse budgets gate the deploy ([ADR-0003](../adr/0003-web-vitals-budgets.md)).
- Cloudflare secrets: GitHub Environments `stage` and `production`. The user sets `CLOUDFLARE_API_TOKEN`; agents never handle it.

## Playground UI (2026-12-20, [ADR-0004](../adr/0004-shared-playground-shell.md))

- Same UI and order in `/js/` and `/dsa/`: sidebar of units (group, then unit, with TRACKER status), then sections Overview, Code, Run, Tests, Approach, Visualizer.
- DSA sidebar is unit-first with a Units/Files toggle. JS code is editable in Monaco, like DSA.
- Shared by copy-in: byte-identical `shell/`, checked by `pnpm consistency`. DSA is the reference.
- Extras chosen: status badges, a top bar linking JS, DSA and Lab, a mobile drawer. Out of scope for now: Cmd+K search.
