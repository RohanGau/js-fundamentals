# JavaScript Fundamentals

Production-grade implementations of core JavaScript concepts, polyfills, and interview-ready patterns -- all in TypeScript with tests.

Live playground: https://rohangautam.dev/js/ (stage: https://stage.rohangautam.dev/js/). The live site shows the source, demo and test files; run `pnpm dev` locally for live test results.

## Setup

```bash
pnpm install
```

## Usage

### Write code, test it

```bash
pnpm test              # run all tests once
pnpm test:watch    # re-run tests on every file save
```

### Practice in the browser

```bash
pnpm dev           # Vite playground on :3000 + Vitest UI on :51204
```

One tab is the whole loop. The page **auto-discovers everything under `src/`** -- create a
file, hit save, and it appears in the sidebar with no registration anywhere. For each topic
you get four tabs:

| Tab         | Source                                                                      |
| ----------- | --------------------------------------------------------------------------- |
| **Problem** | the leading `/** … */` block and any trailing `//` notes in the file itself |
| **Code**    | the file's source                                                           |
| **Output**  | its `.demo.ts` sidecar, or an auto-generated form over its exports          |
| **Tests**   | live pass/fail from the real Vitest run, plus the full Vitest UI            |

Vite compiles TypeScript on the fly, so there is **no build step** -- edit `src/`, save, and
the page re-runs the demo. `pnpm serve` starts the app alone, without the test runner.

### Other commands

```bash
pnpm typecheck     # type-check both projects (library + playground/demos/tests)
pnpm verify        # check + typecheck + test + build
pnpm build         # static playground into dist-site/ (base /js/)
pnpm build:lib     # compile src/ to dist/ (library build; not in verify, nothing consumes it)
pnpm preview       # build, then serve http://localhost:8789/js/
pnpm vitals        # after build: Lighthouse Core Web Vitals budgets
pnpm clean         # remove dist/ and dist-site/
pnpm test:ui       # Vitest UI alone, without the playground
pnpm dev:app       # playground alone, without the test runner
```

## Project Structure

```
src/                       # the library -- `pnpm build:lib` compiles it to dist/
├── polyfills/             # arrayMap, arrayFilter, arrayReduce, classNames,
│   └── flatten/           #   flatten, promiseAll, promiseAny: one folder per topic
│       ├── flatten.ts         #   implementation
│       ├── flatten.test.ts    #   tests
│       └── flatten.demo.ts    #   runnable examples for the Output tab (optional)
├── core/                  # debounce, throttle, curry, deepClone, deepEqual, ...
├── patterns/              # EventEmitter, lru, singleton, ...
└── index.ts               # barrel export

docs/TRACKER.md            # one row per topic folder: done or wip

playground/                # dev-only React app; never built or deployed
├── registry.ts            # import.meta.glob auto-discovery -- the core of it
├── demo.ts                # the .demo.ts contract + the case runner
├── inspect.ts             # value renderer (handles cycles, Map/Set, Symbols)
├── doc.ts                 # pulls the problem statement out of source comments
├── introspect.ts          # the no-demo fallback: exports -> a runnable form
├── testReport.ts          # reads Vitest's JSON report for per-topic badges
└── App.tsx                # sidebar + tabs
```

## How to Add a New Topic

Only step 1 is required. The page updates live after each step -- no restart.

**1. The implementation** -- this alone makes the topic appear in the sidebar.

```bash
mkdir src/core/myTopic && touch src/core/myTopic/myTopic.ts   # or src/polyfills/, src/patterns/
```

With no demo yet, the Output tab introspects your exports and gives you a form plus a
free-form expression box, so a brand-new file is immediately runnable.

**2. A problem statement** -- just write comments. A leading `/** … */` block becomes the
Problem tab; trailing `//` lines are rendered as markdown, so long-form notes with headings
and fenced code work.

**3. Curated examples** (optional):

```bash
touch src/core/myTopic/myTopic.demo.ts
```

```ts
import { defineDemo } from '@pg/demo';
import { myTopic } from './myTopic.js';

export default defineDemo({
  cases: [
    { label: 'the basic case', run: () => myTopic(1, 2) },

    // ctx.log/wait/elapsed build a t=-stamped timeline -- this is how the
    // debounce and throttle demos show *when* things fire, not just how often.
    {
      label: 'timing',
      async run({ log, wait }) {
        log('start');
        await wait(50);
      },
    },

    // expected throws render as a pass, not a failure
    { label: 'rejects bad input', throws: true, run: () => myTopic(null) },
  ],
});
```

**4. Tests:**

```bash
touch src/core/myTopic/myTopic.test.ts
```

Named `<topic>.test.ts` beside the topic, it binds automatically and drives its sidebar badge.
Then add a row to `docs/TRACKER.md` (`wip` until the tests pass, then `done`).

## What's Covered

| Category              | Topics                                                    |
| --------------------- | --------------------------------------------------------- |
| **Array Polyfills**   | `map`, `filter`, `reduce`                                 |
| **Promise Polyfills** | `Promise.all`, `Promise.any`                              |
| **Utilities**         | `classNames`, `flatten`                                   |
| **Core Patterns**     | `debounce`, `throttle`, `curry`, `deepClone`, `deepEqual` |
| **Advanced**          | generators, data merge                                    |

Every topic above has a `.demo.ts` sidecar and a test suite.

## Tech

- TypeScript (strict mode), ESM modules
- Vite + React for the playground (dev-only; no build step, never deployed)
- Vitest for testing, with its UI proxied into the playground
- The library itself (`src/`, what ships to `dist/`) has **zero runtime dependencies**

## License

ISC
