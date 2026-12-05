# AGENTS.md — js-fundamentals

All project architecture, test/playground harness details, authoring patterns, current repo context, and 7+ YOE interview documentation standards have been organized into **[skills.md](./skills.md)** and **`.agents/`**:

- **Entrypoint & Commands:** [skills.md](./skills.md)
- **Architecture (`NodeNext` library vs. Vite playground):** [.agents/architecture/architecture.md](./.agents/architecture/architecture.md)
- **Playground & Vitest Harness:** [.agents/harness/harness.md](./.agents/harness/harness.md)
- **Authoring Patterns & Inventory:** [.agents/patterns/patterns.md](./.agents/patterns/patterns.md)
- **Current Repo Context & Known Issues:** [.agents/context/context.md](./.agents/context/context.md)
- **7+ YOE Interview Documentation Standard:** [.agents/interview/interview-practice.md](./.agents/interview/interview-practice.md)
- **Workspace Skill:** [.agents/skills/js-fundamentals/SKILL.md](./.agents/skills/js-fundamentals/SKILL.md)

## Always-On Guardrails

1. Use `.js` extensions on all relative imports inside `src/` (including `*.test.ts` and `*.demo.ts`).
2. Keep `src/<group>/<name>.ts` free of top-level side effects; put runnable examples in `<name>.demo.ts`.
3. Export both named symbols and `default`; document JS/TS terminology using the 7+ YOE standard.
4. Keep `IMPL` and `IMPL_RAW` glob arrays literally duplicated in `playground/registry.ts`.
