# Glossary

Terms with a repo-specific meaning.

- **Topic**: one implementation under `src/<group>/<name>.ts` with its `.demo.ts` and `.test.ts`.
- **Demo**: a `<name>.demo.ts` sidecar that the playground runs in the Output tab.
- **IMPL / IMPL_RAW**: the two glob arrays in `playground/registry.ts`. They must stay literally duplicated.
- **Playground**: the Vite + React app in `playground/` that auto-discovers topics with `import.meta.glob`.
- **7+ YOE standard**: the interview-grade terminology notes described in `.agents/interview/interview-practice.md`.
