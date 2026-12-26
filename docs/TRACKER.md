# Topic tracker

Every folder `src/<group>/<topic>/` that holds `.ts` files is one row. `scripts/gate.mjs` reads the **Status** column ([ADR-0001](adr/0001-pnpm-hooks-ci.md)):

- `done`: must have tests, typecheck and pass them in hooks and CI.
- `wip`: tests and typecheck run as a report only and never block a commit, push or CI.

A folder missing from this table counts as `wip` and `pnpm check` warns about it. Flip a row to `done` when its tests pass and `pnpm typecheck` shows no errors for it. A topic folder holds `<name>.ts`, `<name>.test.ts` and `<name>.demo.ts`; the folder name equals the file name.

| Topic                   | Folder                             | Status | Notes                                                   |
| ----------------------- | ---------------------------------- | ------ | ------------------------------------------------------- |
| compose                 | `src/core/compose`                 | done   |                                                         |
| cssChain                | `src/core/cssChain`                | done   |                                                         |
| curry                   | `src/core/curry`                   | done   |                                                         |
| dataMerge               | `src/core/dataMerge`               | done   |                                                         |
| debounce                | `src/core/debounce`                | done   |                                                         |
| debounceFlush           | `src/core/debounceFlush`           | done   |                                                         |
| deepClone               | `src/core/deepClone`               | done   |                                                         |
| deepEqual               | `src/core/deepEqual`               | done   |                                                         |
| deepFreeze              | `src/core/deepFreeze`              | done   |                                                         |
| eventLoopOrder          | `src/core/eventLoopOrder`          | done   |                                                         |
| excludeItems            | `src/core/excludeItems`            | done   |                                                         |
| fetchWithTimeout        | `src/core/fetchWithTimeout`        | done   |                                                         |
| generatorExamples       | `src/core/generatorExamples`       | done   |                                                         |
| immutableUpdate         | `src/core/immutableUpdate`         | done   |                                                         |
| memoize                 | `src/core/memoize`                 | done   |                                                         |
| partial                 | `src/core/partial`                 | done   |                                                         |
| promiseAllDemo          | `src/core/promiseAllDemo`          | done   |                                                         |
| retry                   | `src/core/retry`                   | done   |                                                         |
| throttle                | `src/core/throttle`                | done   |                                                         |
| timers                  | `src/core/timers`                  | done   |                                                         |
| arrayFilter             | `src/polyfills/arrayFilter`        | done   |                                                         |
| arrayMap                | `src/polyfills/arrayMap`           | done   |                                                         |
| arrayReduce             | `src/polyfills/arrayReduce`        | done   |                                                         |
| classNames              | `src/polyfills/classNames`         | done   |                                                         |
| flatten                 | `src/polyfills/flatten`            | done   |                                                         |
| promiseAll              | `src/polyfills/promiseAll`         | done   |                                                         |
| promiseAny              | `src/polyfills/promiseAny`         | done   |                                                         |
| AsynTaskQueue           | `src/patterns/AsynTaskQueue`       | done   |                                                         |
| EventEmitter            | `src/patterns/EventEmitter`        | done   |                                                         |
| decorator               | `src/patterns/decorator`           | done   |                                                         |
| factory                 | `src/patterns/factory`             | done   |                                                         |
| lru                     | `src/patterns/lru`                 | done   |                                                         |
| modulePattern           | `src/patterns/modulePattern`       | done   |                                                         |
| objectCreation          | `src/patterns/objectCreation`      | done   |                                                         |
| singleton               | `src/patterns/singleton`           | done   |                                                         |
| throttleLeadingTrailing | `src/core/throttleLeadingTrailing` | wip    | WS4 from javascript/throttling.js                       |
| curryAdvanced           | `src/core/curryAdvanced`           | wip    | WS4 from javascript/Currying.js                         |
| memoizeVariadic         | `src/core/memoizeVariadic`         | wip    | WS4 from javascript/memoize.js                          |
| poll                    | `src/core/poll`                    | wip    | WS4 from javascript/polling.html                        |
| cloneRegExp             | `src/core/cloneRegExp`             | wip    | WS4 from javascript/regularExpressionClone.js           |
| formValidation          | `src/core/formValidation`          | wip    | WS4 from machine-coding-question 02-signup-form-vanilla |

## Decisions (shared index)

Each repo keeps its own ADR numbering (no renumbering). Same decisions, one link per repo (the playground shell has no LAB entry: the lab has no playground); this repo's links are relative, the others are GitHub URLs. `scripts/check-agents.mjs` checks that every ADR here is indexed and that sibling links resolve when the sibling is checked out. `frontend-architecture-lab/scripts/check-consistency.mjs` checks the shared files across all three.

- Tooling: [js-fundamentals ADR-0001](adr/0001-pnpm-hooks-ci.md), [data-structure-and-algorithm ADR-0001](https://github.com/RohanGau/data-structure-and-algorithm/blob/main/docs/adr/0001-tooling-and-solved-wip-gates.md), [frontend-architecture-lab ADR-0003](https://github.com/RohanGau/frontend-architecture-lab/blob/main/docs/adr/0003-git-hooks-and-ci.md)
- Deploy: [js-fundamentals ADR-0002](adr/0002-deploy-playground-at-js-path.md), [data-structure-and-algorithm ADR-0002](https://github.com/RohanGau/data-structure-and-algorithm/blob/main/docs/adr/0002-deploy-playground-at-dsa-path.md), [frontend-architecture-lab ADR-0006](https://github.com/RohanGau/frontend-architecture-lab/blob/main/docs/adr/0006-deploy-from-ci-by-branch.md)
- Web Vitals: [js-fundamentals ADR-0003](adr/0003-web-vitals-budgets.md), [data-structure-and-algorithm ADR-0003](https://github.com/RohanGau/data-structure-and-algorithm/blob/main/docs/adr/0003-web-vitals-budgets.md), [frontend-architecture-lab ADR-0007](https://github.com/RohanGau/frontend-architecture-lab/blob/main/docs/adr/0007-web-vitals-budgets-gate-every-lab.md)
- Playground shell: [js-fundamentals ADR-0004](adr/0004-shared-playground-shell.md), [data-structure-and-algorithm ADR-0004](https://github.com/RohanGau/data-structure-and-algorithm/blob/main/docs/adr/0004-shared-playground-shell.md)
- Learning releases: [js-fundamentals ADR-0005](adr/0005-playground-builds-from-a-learning-release.md), [data-structure-and-algorithm ADR-0005](https://github.com/RohanGau/data-structure-and-algorithm/blob/main/docs/adr/0005-playground-builds-from-a-learning-release.md), [frontend-architecture-lab ADR-0011](https://github.com/RohanGau/frontend-architecture-lab/blob/main/docs/adr/0011-topic-pages-can-build-from-a-learning-release.md)
