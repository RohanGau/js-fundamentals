# AGENTS.md

Instructions for any coding agent (Copilot, Claude Code, Codex, Cursor, Gemini) working in this repo. This file is the single source of truth; `CLAUDE.md` only imports it. Humans start at [README.md](README.md).

## What this repo is

Rohan's pure JavaScript and TypeScript fundamentals: core utilities, polyfills and interview patterns, each with Vitest tests and a demo. A Vite + React playground shows every topic in the browser. The goal is **learning**, so the user writes the solutions.

- Ecosystem: one of four repos in `~/work` (`rohan-fullstack-lab` = production, `frontend-architecture-lab` = frontend labs, `data-structure-and-algorithm` = DSA, this = pure JS).
- Entrypoint, commands and sub-guides: [skills.md](skills.md).

## Session protocol (do this every time)

**Start:** read, in order: [docs/agents/HANDOFF.md](docs/agents/HANDOFF.md), then [docs/agents/PREFERENCES.md](docs/agents/PREFERENCES.md).

**End:** update HANDOFF (under 60 lines: Now, Next, Waiting on the user, Assumptions, Suggested commit).

## Decide, don't ask

Default to acting. If something is ambiguous, check PREFERENCES and the ADRs; if still open, pick the smallest reversible option, note it under **Assumptions** in HANDOFF, and continue. Ask only for destructive actions, secrets or money. Record every answer in PREFERENCES.

## Always-on guardrails

1. Use `.js` extensions on all relative imports inside `src/` (including `*.test.ts` and `*.demo.ts`).
2. Keep `src/<group>/<name>.ts` free of top-level side effects; put runnable examples in `<name>.demo.ts`.
3. Export both named symbols and `default`; document JS/TS terminology using the 7+ YOE standard.
4. Keep `IMPL` and `IMPL_RAW` glob arrays literally duplicated in `playground/registry.ts`.

## Layout

```
src/<group>/<name>.ts         # the implementation; also .demo.ts and .test.ts beside it
src/__tests__/                # older tests that are not yet colocated
playground/                   # Vite + React playground (import.meta.glob auto-discovery)
.agents/                      # architecture, harness, patterns, context, interview guides, skills
docs/agents/                  # memory: HANDOFF, PREFERENCES, GLOSSARY
docs/adr/                     # decisions about tooling
scripts/                      # check-agents.mjs, check-commit-msg.mjs
```

## Commands

```bash
pnpm install
pnpm dev             # playground on :3000 + Vitest UI on :51204
pnpm test            # vitest run
pnpm typecheck       # library tsconfig + playground tsconfig
pnpm check           # prettier --check + agent docs check
pnpm build           # tsc library build into dist/
pnpm verify          # check + typecheck + test + build (what pre-push and CI run)
pnpm format          # prettier --write
```

## Quality gates

- Hooks: pre-commit = Prettier on staged files + agent docs check; commit-msg = conventional commits; pre-push = `pnpm verify`.
- CI: GitHub Actions `verify` job on push to `develop`/`main` and on pull requests. No GitLab.
- Branches: work on `develop`; `main` only through a pull request with green `verify`.
- Never skip or delete failing tests to make a gate green.

## Skills in this repo

| Skill                                                      | Use when                                                           |
| ---------------------------------------------------------- | ------------------------------------------------------------------ |
| [js-fundamentals](.agents/skills/js-fundamentals/SKILL.md) | Adding or reviewing topics, tests, demos or the playground harness |

## Writing style

Short sentences, concrete nouns, numbers over adjectives. Relative links. No em-dashes.
