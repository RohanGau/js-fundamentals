# Standing answers

Answers to questions already asked. Agents: check here before asking; add a line whenever the user answers a new one.

## People and places

- Owner: Rohan Kumar, GitHub `RohanGau`, domain `rohangautam.dev`. Repos side by side in `~/work`.
- Setup mirrors `data-structure-and-algorithm` (hooks, CI, agent docs).

## Toolchain

- Node 24 (`.nvmrc`), pnpm 10.14.0 (`packageManager`), ESM, TypeScript strict. npm is no longer used.
- Tests: Vitest. Formatting: Prettier with `.prettierrc` only.

## Ways of working

- The user writes the topics. Agents add tooling, tests and docs, and give hints when asked.
- Do not skip or delete failing tests to make gates green.
- CI: GitHub Actions only. **No GitLab CI** in this repo.
- Branches: `develop` is the working branch; `main` only via pull request with green `verify`.
- Commits: conventional commits. Agents commit or push only when asked.

## Deploy

- Public playground at `rohangautam.dev/js/` (stage `stage.rohangautam.dev/js/`), deployed by CI per branch ([ADR-0002](../adr/0002-deploy-playground-at-js-path.md)).
- The static site hides the Vitest UI and live report; it shows a message to run `pnpm dev` ([ADR-0002](../adr/0002-deploy-playground-at-js-path.md)).
- Web Vitals: blocking Lighthouse budgets gate the deploy ([ADR-0003](../adr/0003-web-vitals-budgets.md)).
- Cloudflare secrets: GitHub Environments `stage` and `production`. The user sets `CLOUDFLARE_API_TOKEN`; agents never handle it.
