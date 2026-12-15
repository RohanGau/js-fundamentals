# Architecture — js-fundamentals

## Repository Layout

```text
js-fundamentals/
├── src/                         # Shippable library (compiled to dist/)
│   ├── core/                    # Core JS mechanics & patterns
│   ├── polyfills/               # Spec-aligned polyfills & utilities
│   ├── patterns/                # Concurrency & architectural patterns (e.g., AsynTaskQueue)
│   ├── __tests__/               # Vitest test suites (<Topic>.test.ts)
│   └── index.ts                 # Public library barrel export
├── playground/                  # Dev-only Vite + React 19 workbench (never built or deployed)
├── skills.md                    # Central skills & onboarding hub
├── .agents/                     # Modular repo guides & Antigravity workspace skill
├── tsconfig.json                # Library TypeScript program (NodeNext, emits dist/)
├── playground/tsconfig.json     # Playground, demos, & tests TypeScript program (bundler, noEmit)
└── vite.config.ts               # Vite dev server (:3000) + Vitest config + Vitest UI proxy (:51204)
```

---

## Dual TypeScript Programs

This repo intentionally maintains **two separate `tsconfig.json` files**:

### 1. Library Program (`tsconfig.json`)

- **Target & Module:** `ES2022`, `module: "NodeNext"`, `moduleResolution: "NodeNext"`, `strict: true`.
- **Output:** Emits JS, `.d.ts`, and `.js.map` to `dist/` (`rootDir: "src"`).
- **Excludes:** `dist`, `node_modules`, `src/**/*.test.ts`, `src/**/*.demo.ts`, `src/__tests__`.
- **Critical rule:** Because `NodeNext` enforces ESM resolution rules, **all relative imports in `src/` must include `.js`** (e.g. `import { promiseAll } from "../polyfills/promiseAll.js"`), even though the source file on disk is `.ts`.

### 2. Playground & Test Program (`playground/tsconfig.json`)

- **Why it lives inside `playground/`:** VS Code's `tsserver` walks up from `playground/App.tsx` and picks `playground/tsconfig.json` instead of the root `tsconfig.json` (which has no `jsx` option), while root `tsconfig.json` stays strict (`NodeNext`) to gate `npm run build`.
- **Settings:** `target: "ES2022"`, `module: "ESNext"`, `moduleResolution: "bundler"`, `jsx: "react-jsx"`, `allowImportingTsExtensions: true`, `noEmit: true`, `isolatedModules: true`, `strict: true`.
- **Types & Aliases:** `types: ["vite/client"]` (for `import.meta.glob` and `?raw`), `@pg/*` → `./playground/*`.
- **Includes:** `playground/**/*.ts`, `playground/**/*.tsx`, `../src/**/*.demo.ts`, `../src/**/*.test.ts`.

---

## Dependency Boundary

- **Library (`src/`):** **Zero runtime dependencies.** Every polyfill and pattern is implemented from scratch using standard ES2022 + Web/Node globals.
- **Dev Tooling (`devDependencies` only):** TypeScript, Vite, React 19, Vitest, `@vitest/ui`, `jsdom`, `marked`, `concurrently`.
