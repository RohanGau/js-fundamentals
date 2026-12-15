// Web Vitals gate (docs/adr/0003). Lighthouse mobile defaults (simulated slow 4G, 4x CPU), median
// of 3 runs, served by `wrangler dev` from the built dist-site/ with the production _headers.
// Run `pnpm build:site` first. TBT stands in for INP because a lab run has no real user input.
const PORT = 4700;
const base = `http://localhost:${PORT}/js/`;

function budgets({ tbt = 200, performance = 0.9, score = 'error' } = {}) {
  const median = { aggregationMethod: 'median-run' };
  return {
    'largest-contentful-paint': ['error', { maxNumericValue: 2500, ...median }],
    'cumulative-layout-shift': ['error', { maxNumericValue: 0.1, ...median }],
    'total-blocking-time': ['error', { maxNumericValue: tbt, ...median }],
    'first-contentful-paint': ['warn', { maxNumericValue: 1800, ...median }],
    'categories:performance': [score, { minScore: performance, ...median }],
    'categories:accessibility': ['error', { minScore: 0.95 }],
    'categories:best-practices': ['warn', { minScore: 0.9 }],
    'categories:seo': ['warn', { minScore: 0.9 }],
    'dom-size-insight': ['warn', { maxNumericValue: 800 }],
  };
}

module.exports = {
  ci: {
    collect: {
      startServerCommand: `pnpm exec wrangler dev --port ${PORT} --inspector-port ${PORT + 1000}`,
      startServerReadyPattern: 'Ready on',
      startServerReadyTimeout: 60000,
      url: [base],
      numberOfRuns: 3,
      settings: { chromeFlags: '--no-sandbox' },
    },
    assert: {
      assertions: budgets(),
    },
    upload: { target: 'filesystem', outputDir: './reports/vitals' },
  },
};
