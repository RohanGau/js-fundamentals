# AGENTS.md

Instructions for any coding agent (Copilot, Claude Code, Codex, Cursor, Gemini) working in this repo. This file is the single source of truth; `CLAUDE.md` only imports it. Humans start at [README.md](README.md).

## What this repo is

Rohan's pure JavaScript and TypeScript fundamentals: core utilities, polyfills and interview patterns, each with Vitest tests and a demo. A Vite + React playground shows, edits and runs every topic in the browser. The goal is **learning**, so the user writes the solutions.

- Ecosystem: one of four repos in `~/work`: [rohan-fullstack-lab](https://github.com/RohanGau/rohan-fullstack-lab) (production), [js-fundamentals](https://github.com/RohanGau/js-fundamentals) (pure JS, `rohangautam.dev/js/`), [data-structure-and-algorithm](https://github.com/RohanGau/data-structure-and-algorithm) (DSA, `rohangautam.dev/dsa/`), [frontend-architecture-lab](https://github.com/RohanGau/frontend-architecture-lab) (labs, `rohangautam.dev/lab/`). This repo is the pure JS reference. Shared ADR index: [docs/TRACKER.md](docs/TRACKER.md#decisions-shared-index).
- Topic list and status: [docs/TRACKER.md](docs/TRACKER.md).
- Entrypoint, commands and sub-guides: [skills.md](skills.md).

## Session protocol (do this every time)

**Start:** read, in order: [docs/agents/HANDOFF.md](docs/agents/HANDOFF.md), [docs/agents/PREFERENCES.md](docs/agents/PREFERENCES.md), [docs/TRACKER.md](docs/TRACKER.md).

**End:** run the `save-context` skill. If your harness has no skills, follow [.agents/skills/save-context/SKILL.md](.agents/skills/save-context/SKILL.md) by hand.

## Decide, don't ask

Default to acting. If something is ambiguous, check PREFERENCES and the ADRs; if still open, pick the smallest reversible option, note it under **Assumptions** in HANDOFF, and continue. Ask only for destructive actions, secrets or money. Record every answer in PREFERENCES.

## Layout

```
src/<group>/<name>/           # one topic: <name>.ts, <name>.test.ts, <name>.demo.ts, approach.md, optional visualizer.html
docs/TRACKER.md               # one row per topic folder, status done/wip (read by scripts/gate.mjs)
playground/                   # React playground: shared shell/ (copy of DSA) + adapter App.tsx, api.ts, fsPlugin.ts
.agents/                      # architecture, harness, patterns, context, interview guides, skills
docs/agents/                  # memory: HANDOFF, PREFERENCES, GLOSSARY
docs/adr/                     # decisions about tooling and deploy
scripts/                      # gate.mjs, check-agents.mjs, check-commit-msg.mjs
wrangler.toml                 # Workers js / js-stage serving dist-site/ at /js/ (ADR-0002)
```

## Commands

```bash
pnpm install
pnpm dev             # playground on :3000 + Vitest UI on :51204
pnpm test            # gate: vitest on done topics (blocking), wip topics (report only)
pnpm typecheck       # gate: library + playground tsconfig, narrowed to done topics
pnpm check           # prettier --check + tracker gate + agent docs check
pnpm build           # static playground into dist-site/ (base /js/)
pnpm build:lib       # tsc library build into dist/ (not part of verify; nothing consumes dist/)
pnpm preview         # build, then serve at http://localhost:8789/js/ (wrangler dev)
pnpm vitals          # after build: Lighthouse Core Web Vitals budgets (CI job)
pnpm verify          # check + typecheck + test + build (what pre-push and CI run)
pnpm format          # prettier --write
```

## Quality gates

- Hooks: pre-commit = Prettier on staged files + tracker gate + agent docs check; commit-msg = conventional commits; pre-push = `pnpm verify`.
- CI: GitHub Actions `verify` job on push to `develop`/`main` and on pull requests. No GitLab. Job `consistency` runs the cross-repo check ([docs/CONVENTIONS.md](docs/CONVENTIONS.md#consistency-check)); it is not required, but red means a shared change must be ported to the siblings.
- Enforced by `pnpm check` (`scripts/check-agents.local.mjs`): relative imports in `src/` end in `.js`.
- Branches: work on `develop`; `main` only through a pull request with green `verify`.
- Deploy ([ADR-0002](docs/adr/0002-deploy-playground-at-js-path.md)): job `deploy` after `verify` and `vitals`; `develop` → https://stage.rohangautam.dev/js/, `main` → https://rohangautam.dev/js/.
- Tracker: `done` topics block commit, push and CI; `wip` topics only report. A topic missing from the table counts as `wip`.
- Web Vitals ([ADR-0003](docs/adr/0003-web-vitals-budgets.md)): CI job `vitals` runs `pnpm vitals` on the playground and changed visualizers; `deploy` needs it. `vitals-weekly.yml` audits every page. Run `pnpm build && pnpm vitals` after changing what the playground loads.

## Non-negotiable rules

1. **The user writes the solutions.** Hints, tests, demos and approach notes are fine; do not write or replace a topic implementation unless asked.
2. Never skip or delete failing tests to make a gate green.
3. Never edit `playground/shell/`: it is a byte-identical copy of the DSA shell (ADR-0004). Change it there, then copy the folder.

## Coding standards

- Use `.js` extensions on all relative imports inside `src/` (including `*.test.ts` and `*.demo.ts`).
- One folder per topic: `src/<group>/<name>/<name>.ts` (folder name = file name). Keep it free of top-level side effects; put runnable examples in `<name>.demo.ts`.
- Export both named symbols and `default`; document JS/TS terminology using the 7+ YOE standard.
- TypeScript `strict`; Prettier (`.prettierrc`) is the only formatter.

## Skills in this repo

| Skill                                                      | Use when                                                           |
| ---------------------------------------------------------- | ------------------------------------------------------------------ |
| [js-fundamentals](.agents/skills/js-fundamentals/SKILL.md) | Adding or reviewing topics, tests, demos or the playground harness |
| [start-topic](.agents/skills/start-topic/SKILL.md)         | Adding a topic or resuming a `wip` one                             |
| [save-context](.agents/skills/save-context/SKILL.md)       | Ending a session or after marking a topic done                     |

## Writing style

Short sentences, concrete nouns, numbers over adjectives. No marketing words. Relative links for files in this repo. No em-dashes; use a comma, colon or a new sentence.
