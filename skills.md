# js-fundamentals — LLM & Developer Skills Hub

Central onboarding, architecture, harness, and senior-interview practice guide for **js-fundamentals** (`TypeScript` + `Vitest` + zero-config `Vite + React` playground).

> Any LLM or engineer starting work in this repository can read this file first, then open only the specific sub-guide needed for the task.

---

## Quick Commands

| Command                       | What it does                                                                                            |
| ----------------------------- | ------------------------------------------------------------------------------------------------------- |
| `pnpm test`                   | Run Vitest through `scripts/gate.mjs` (`src/**/*.test.ts`)                                              |
| `pnpm test:watch`             | Run Vitest in watch mode                                                                                |
| `pnpm typecheck`              | Gate: type-check both `tsconfig.json` (library) and `playground/tsconfig.json` (playground/demos/tests) |
| `pnpm build`                  | Build the static playground into `dist-site/` (base `/js/`); part of `verify`                           |
| `pnpm build:lib`              | Compile `src/` library to `dist/` (excludes `*.test.ts`, `*.demo.ts`); not part of `verify`             |
| `pnpm dev`                    | Start Vite playground (`:3000`) + Vitest UI (`:51204`, writes `playground/.vitest-report.json`)         |
| `pnpm serve` / `pnpm dev:app` | Start Vite playground alone                                                                             |
| `pnpm test:ui`                | Start Vitest UI alone                                                                                   |
| `pnpm clean`                  | Remove `dist/`                                                                                          |

---

## Knowledge & Skill Subfolders

| Folder                 | File                                                                                 | Purpose                                                                                             |
| ---------------------- | ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| **Architecture**       | [.agents/architecture/architecture.md](./.agents/architecture/architecture.md)       | Dual `tsconfig` setup, `NodeNext` `.js` import rule, library vs. playground boundary, `dist/` build |
| **Harness**            | [.agents/harness/harness.md](./.agents/harness/harness.md)                           | `import.meta.glob` auto-discovery, 4-tab Playground pipeline, Vitest JSON report & proxy            |
| **Patterns**           | [.agents/patterns/patterns.md](./.agents/patterns/patterns.md)                       | How to author topics, `.demo.ts` sidecars, Vitest tests, barrel exports, current topic inventory    |
| **Context**            | [.agents/context/context.md](./.agents/context/context.md)                           | Current repo status, known issues/cleanup items, and available Antigravity environment skills       |
| **Interview Practice** | [.agents/interview/interview-practice.md](./.agents/interview/interview-practice.md) | 7+ YOE documentation standard (`What it is` / `How to explain it`, JS runtime + TS internals)       |

Antigravity workspace skill entrypoint (progressive disclosure): [.agents/skills/js-fundamentals/SKILL.md](./.agents/skills/js-fundamentals/SKILL.md).

---

## Non-Negotiable Repo Guardrails

1. **Zero runtime dependencies** in `src/` (what ships to `dist/`).
2. **Explicit `.js` extensions** on all relative imports inside `src/` (including `*.test.ts` and `*.demo.ts`) because `tsconfig.json` uses `"module": "NodeNext"`.
3. **No top-level side effects** in `src/<group>/<name>/<name>.ts` — both Vitest and the browser playground import implementation modules directly. Put runnable examples in `src/<group>/<name>/<name>.demo.ts`.
4. **Named + `default` exports** in implementation files, and re-export public library symbols from `src/index.ts`.
5. **Keep glob arrays duplicated** literally in `playground/registry.ts` (`IMPL` and `IMPL_RAW`) so Vite's static analyzer discovers topics.
6. **Document for 7+ YOE interviews** — every implementation should explain _why_ its JS runtime mechanics and TS types are written that way.
