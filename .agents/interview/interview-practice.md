# Interview & Terminology Documentation Standard (7+ YOE)

## Goal

Every implementation file under `src/<group>/<name>.ts` serves two purposes:

1. **Production-quality TypeScript** (strict, clean, zero runtime dependencies, spec-aware).
2. **Senior Frontend Interview Readiness (7+ YOE)** — every function, TypeScript construct, and JavaScript runtime behavior should be documented cleanly enough to articulate out loud without hesitation.

---

The long-form explanation of each topic (what it is, interview pitch, runtime mechanics, TS choices, complexity, pitfalls, follow-ups) lives beside the code in `src/<group>/<name>/approach.md` and shows in the playground **Approach** tab. Time or ordering topics may also ship a dependency-free `visualizer.html`, copied to `dist-site/<group>/<name>/` by `vite build` and audited by `pnpm vitals`. Keep this guide as the agent-side checklist and put topic text in `approach.md`.

---

## Documentation Format (Playground-Compatible)

`playground/shell/doc.ts` parses comments directly from each implementation file for the **Overview** section, and the **Code** tab shows inline comments alongside the code:

1. **Leading JSDoc block (`/** ... */`):**
   - Problem statement, mental model, and core invariant (1–5 concise lines or structured sections).
2. **Inline terminology notes (`// What it is` + `// How to explain it`):**
   - Attach right next to non-trivial JS/TS constructs (see [src/core/debounce/debounce.ts](../../src/core/debounce/debounce.ts) as the reference style).
   - Explain _why_ this construct was chosen over weaker alternatives (`unknown` vs `any`, `TArgs extends unknown[]` vs `any[]`, `WeakMap` vs `Map`, `() => Promise<T>` thunk vs eager `Promise<T>`, `finally` slot release, `Object.is` vs `===`, etc.).
3. **Trailing `//` Markdown sections (optional for deep topics):**
   - Rendered as rich Markdown in the Playground **Problem** tab (see [src/core/deepEqual/deepEqual.ts](../../src/core/deepEqual/deepEqual.ts) and [src/core/deepClone/deepClone.ts](../../src/core/deepClone/deepClone.ts)).
   - Ideal for: edge cases, time/space complexity, memory model, and a 3-bullet interview recall cheat sheet.

---

## Checklist for Explaining Any Function at 7+ YOE Level

When documenting or reviewing a module, cover these 6 dimensions:

1. **Contract & TypeScript Design:** Generics, constraints, default type params, overloads/call signatures, narrowing/type guards, `readonly` / `private` vs ES `#private`.
2. **JS Runtime Mechanics:** Closures, `this` binding (`call`/`apply`), prototype chain, event loop (microtasks vs macrotasks), eager vs lazy evaluation.
3. **Invariants & Edge Cases:** Empty inputs, `null`/`undefined`, sparse arrays (`k in O`), `NaN`/`-0`, circular references, prototype pollution (`__proto__`), synchronous throws vs async rejections, invalid config (e.g. `concurrency <= 0`).
4. **Complexity:** Time and space complexity (e.g. `Array.shift()` $O(n)$ vs head-pointer/ring buffer $O(1)$).
5. **Memory & Resource Safety:** Timer cleanup (`clearTimeout`), `WeakMap` GC semantics, releasing concurrency slots in `finally`.
6. **Senior Trade-offs / Follow-ups:** What was intentionally kept simple vs how you would extend it in production (e.g. `AbortSignal`, returning `Promise<T>` from `queueTask`, `leading`/`trailing` options in `debounce`/`throttle`).
