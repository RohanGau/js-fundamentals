---
name: start-topic
description: Adds a new JS/TS topic folder (stub, test, demo, approach note) and its TRACKER row as wip, or resumes a wip topic by running its tests and listing what fails. Use when the user names a utility, polyfill or pattern to add, says "next topic", or asks to continue one.
metadata:
  repo: js-fundamentals
---

# Start topic

## New topic

1. Pick the folder: `src/<group>/<name>/` where group is `core`, `patterns` or `polyfills` and `<name>` is camelCase. Folder name equals file name.
2. Create `<name>.ts` exporting the function or class with an empty body (`// TODO`), named plus `default` export, `.js` extensions on relative imports. Create `<name>.test.ts` (the examples first, then edge cases: empty input, one element, repeated calls, errors, `this` binding) and `<name>.demo.ts` (runnable examples, no top-level side effects in the topic file).
3. Create `approach.md` with the headings: What it is, How to explain it, Runtime mechanics, TypeScript choices, Complexity, Pitfalls, Follow-ups. Leave the body for the user.
4. Add a TRACKER row with status `wip`.
5. Run `pnpm check`. Do not write the implementation unless the user asks. Add a `visualizer.html` only when ordering or timing is the lesson.

## Resume a wip topic

1. Run `pnpm exec vitest run src/<group>/<name>` and `pnpm exec tsc --noEmit -p playground/tsconfig.json`; summarise failures for that folder only.
2. Offer a hint, not the fix.

## Mark done

When the folder's tests pass and the typecheck shows no errors in it, set the row to `done`, clear its Notes, and run `pnpm verify`. Then run `save-context`.
