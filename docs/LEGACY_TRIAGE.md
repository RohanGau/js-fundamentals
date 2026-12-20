# Legacy triage (WS4)

Inventory of `~/work/javascript/` (38 files) and `~/work/machine-coding-question/`. Nothing in either legacy repo was changed or deleted. Discards are recommendations; the user decides.

Marks: `duplicate-of <topic>`, `already-ported`, `new-topic` (migrated as `wip`), `discard-candidate`.

## `javascript/`

| File                          | Mark                                 | Reason                                                                                                      |
| ----------------------------- | ------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| areDeeplyEqual.js             | duplicate-of deepEqual               | Buggy draft (`typeof x !== null`, always falls through to false); `deepEqual` is the fixed one.             |
| arrayFlat.js                  | duplicate-of flatten                 | Only `Array.prototype.flat` console demos; `flatten` covers depth and holes.                                |
| chaining.js                   | already-ported (cssChain)            | Syntax-broken stub of the `$(el).css()` chain.                                                              |
| cloneArray.js                 | discard-candidate                    | Lists shallow-copy idioms (slice, spread, concat); the shallow vs deep point lives in deepClone.            |
| composeAndPope.js             | duplicate-of compose                 | pipe/compose by reduce and loop; `compose` exports both.                                                    |
| composition.js                | duplicate-of compose                 | Unfinished `pipe` with unreachable code.                                                                    |
| createObject.js               | already-ported (objectCreation)      |                                                                                                             |
| Currying.js                   | new-topic -> curryAdvanced (+ curry) | Basic curry exists; placeholder, until-empty and sum-chain variants ported, bugs fixed.                     |
| Debounce.js                   | duplicate-of debounce                | Plus long explanatory comments that belong in approach.md (WS3).                                            |
| decoratorPattern.js           | already-ported (decorator)           |                                                                                                             |
| deepClone.js                  | duplicate-of deepClone               | Early draft (arrays returned by reference).                                                                 |
| DeepCloneObject.js            | duplicate-of deepClone               | Circular refs handled; `deepClone` is the hardened version.                                                 |
| deepFreeze.js                 | already-ported (deepFreeze)          |                                                                                                             |
| eventBubblingAndCapturing.js  | discard-candidate                    | DOM-only HTML page, no testable util; belongs in a browser/DOM notes topic if wanted.                       |
| eventEmitter.js               | already-ported (EventEmitter)        |                                                                                                             |
| excludeItemsProblem.js        | already-ported (excludeItems)        |                                                                                                             |
| factoryPattern.js             | already-ported (factory)             |                                                                                                             |
| functionComposition.js        | duplicate-of compose                 | Same reduceRight compose, plus a usage example.                                                             |
| generator.js                  | duplicate-of generatorExamples       | next/yield\*/Symbol.iterator demos.                                                                         |
| higherOrderFunction.js        | discard-candidate                    | A hand-rolled `map`; covered by arrayMap.                                                                   |
| HttpCall.js                   | already-ported (fetchWithTimeout)    | Rest is XHR/jQuery boilerplate that does not run.                                                           |
| Immutable.js                  | already-ported (immutableUpdate)     |                                                                                                             |
| LRU.js                        | already-ported (lru)                 |                                                                                                             |
| memoize.js                    | new-topic -> memoizeVariadic         | Existing `memoize` is single-arg; variadic/resolver/falsy-safe version ported.                              |
| modulePattern.js              | already-ported (modulePattern)       |                                                                                                             |
| movingText.html               | discard-candidate                    | CSS marquee animation; not a JS util.                                                                       |
| Object.js                     | discard-candidate                    | Console notes on keys, `in`, copying; no reusable util. Mine for a notes page if wanted.                    |
| objectFreeze.js               | duplicate-of deepFreeze              | `Object.freeze` semantics demo (strict-mode errors); shallow freeze point can go in deepFreeze approach.md. |
| partialApplication.js         | already-ported (partial)             |                                                                                                             |
| polling.html                  | new-topic -> poll                    | Interval polling with start/stop; ported as an abortable async `poll`.                                      |
| prototype.js                  | discard-candidate                    | Prototype-chain console notes and a `Function.prototype.bind` overwrite; covered by objectCreation.         |
| regularExpressionClone.js     | new-topic -> cloneRegExp             | Small, testable; the HTML wrapper dropped.                                                                  |
| retry.js                      | already-ported (retry)               |                                                                                                             |
| setInterval.js                | already-ported (timers)              | Mostly commented experiments.                                                                               |
| singleton.js                  | already-ported (singleton)           |                                                                                                             |
| textBlink.html                | discard-candidate                    | CSS animation demo.                                                                                         |
| throttling.js                 | new-topic -> throttleLeadingTrailing | Basic throttle exists; leading/trailing/cancel version ported (trailing-edge bug fixed).                    |
| trickyPromiseAndSetTimeout.js | already-ported (eventLoopOrder)      | Extra puzzles could become cases in eventLoopOrder later (not edited: existing topic).                      |

## `machine-coding-question/`

React + Vite workspace of 4 UI challenges plus a CLI launcher. Almost all is UI, so out of scope for testable TS utils.

| Item                                                                         | Mark                                    | Reason                                                                                                                                                                                             |
| ---------------------------------------------------------------------------- | --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| challenges/02-signup-form-vanilla/src/validation.js                          | new-topic -> formValidation             | Pure validators; ported, typed and hardened.                                                                                                                                                       |
| challenges/01-counter, 02-signup-form (React), 03-job-board, 04-autocomplete | out of scope (UI)                       | React components. Keep in `machine-coding-question`; a real machine-coding home would be `frontend-architecture-lab`. 04-autocomplete App.tsx is a 12-line stub (no debounce/cache logic to port). |
| launcher/, scripts/, README.md, configs, node_modules                        | discard-candidate (for js-fundamentals) | Tooling for that workspace only; nothing to migrate.                                                                                                                                               |

## Summary

38 JS files: 5 new-topic, 16 already-ported, 10 duplicates, 7 discard-candidates. machine-coding-question: 1 new-topic (validation.js), the rest UI and out of scope.

## Migrated as `wip` (WS2 layout, test + demo, bugs fixed)

`throttleLeadingTrailing`, `curryAdvanced`, `memoizeVariadic`, `poll`, `cloneRegExp`, `formValidation` (all `src/core/`, rows appended to [TRACKER.md](TRACKER.md), exports appended to `src/index.ts`). Flip to `done` after review and approach notes.

## Needs a user decision

Delete or archive the discard-candidates above, and the duplicates once you are happy `js-fundamentals` supersedes them. Whole legacy repos can be archived once decided.
