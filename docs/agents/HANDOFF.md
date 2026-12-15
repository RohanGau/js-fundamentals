# Handoff

_Last updated: 2026-12-15, base setup (pnpm, Prettier, hooks, agent docs, CI)._

## Now

- Switched npm to pnpm 10.14.0 (Node 24), added Prettier, husky, lint-staged, conventional commits.
- Fixed `debounce`: the timer restarts on each call, `wait` defaults to 0, named export added.
- Agent docs follow the DSA layout; the existing `.agents/` guides are kept.

## Next

1. Static playground at `/js/`, Worker, Web Vitals gate, deploy jobs (Phase B of the setup plan).
2. ADRs 0001 to 0003.

## Waiting on the user

- Set `CLOUDFLARE_API_TOKEN` in the `stage` and `production` Environments before the first deploy.

## Assumptions made

- No `docs/TRACKER.md`: there is no solved/wip status in this repo.

## Suggested commit

`docs(agents): handoff, preferences and glossary`
