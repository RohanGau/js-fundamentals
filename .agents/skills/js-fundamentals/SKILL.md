---
name: js-fundamentals-practice
description: >-
  Guides development, testing, playground authoring, and 7+ YOE interview
  terminology documentation in the js-fundamentals TypeScript repository.
  Use when adding or reviewing topics under src/, writing Vitest tests or
  .demo.ts sidecars, or auditing the playground harness.
---

# js-fundamentals Workspace Skill

Load only the specific reference doc needed for the current task:

- **Repo hub & commands:** [skills.md](../../../skills.md)
- **Architecture & dual tsconfig rules:** [architecture.md](../../architecture/architecture.md)
- **Playground & Vitest harness:** [harness.md](../../harness/harness.md)
- **Adding topics, demos & tests:** [patterns.md](../../patterns/patterns.md)
- **Current status & open cleanup items:** [context.md](../../context/context.md)
- **7+ YOE interview documentation standard:** [interview-practice.md](../../interview/interview-practice.md)

## Quick Workflow

1. Read [patterns.md](../../patterns/patterns.md) before creating or editing a topic.
2. Follow [interview-practice.md](../../interview/interview-practice.md) when writing JSDoc, inline terminology notes, or trailing `//` markdown.
3. Verify changes with `npm test`, `npm run check`, and `npm run build` (noting any known baseline issues in [context.md](../../context/context.md)).
