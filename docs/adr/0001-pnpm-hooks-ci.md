# 0001. pnpm, hooks and CI

- Status: accepted
- Date: 2026-12-15

## Context

The repo used npm and had no formatter, hooks, CI or agent memory. On 2026-12-15 its `main` branch failed `pnpm test` and `pnpm build`: a test imported a moved module, and `debounce` had no named export and a timer bug. Nothing caught it.

Drivers: one setup across the four repos in `~/work`; catch breakage before it lands; keep the existing `.agents/` guides.

## Options

1. **Do nothing.** Breakage stays invisible.
2. **CI only.** Catches it after the push.
3. **Copy the DSA setup (chosen).** Hooks plus CI, same gate in both.

## Decision

Option 3, adapted:

- pnpm 10.14.0 (`packageManager`), Node 24 (`.nvmrc`), `engines.node >=22.19.0`. The lockfile was regenerated with `pnpm install`.
- Prettier with the DSA `.prettierrc`, applied once in its own commit.
- husky and lint-staged: pre-commit formats staged files and runs `scripts/check-agents.mjs` when docs change; commit-msg enforces conventional commits; pre-push runs `pnpm verify`.
- `pnpm verify` = `check` (Prettier and agent docs) + `typecheck` + `test` + `build` + `build:site`.
- GitHub Actions only, job `verify` on push to `develop` and `main` and on pull requests. No GitLab CI (user's choice).
- Branches: `develop` is the working branch. `main` needs a pull request and a green `verify`, admins included. Neither branch allows force-push or deletion.
- No TRACKER: this repo has no solved/wip status, so the agent docs check does not require one.

## Consequences

- A broken test or build blocks the push, not just the PR.
- Pre-push takes a few seconds; the suite is small.
- Reverse: remove `.husky/` and the `prepare` script; CI still gates `main`.
