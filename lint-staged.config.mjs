export default {
  // Prettier is the only formatter; fixes staged files and re-stages them.
  '*': 'prettier --write --ignore-unknown',
  // A function config runs the check once, without file arguments.
  '{AGENTS.md,CLAUDE.md,README.md,docs/**,.agents/**,scripts/**}': () =>
    'node scripts/check-agents.mjs',
};
