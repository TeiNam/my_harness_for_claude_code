---
name: e2e-testing
description: Use when writing or running Playwright tests, especially against shared environments or payment flows. Covers which environment a run may touch, waits and locators that keep tests stable, screenshot baselines for UI migrations, quarantine rules, and CI settings.
origin: harness
workloads: [core]
---

# E2E Testing

## Safety

E2E runs submit real forms. Run tests that move money or create real data only against staging or a sandbox account, and confirm the target environment (`BASE_URL`) with the user first. A `test.skip` on `NODE_ENV === 'production'` is a last guard, not the safeguard — it reads the test runner's environment, not the site's.

Looking at a page is not a test run: use `ego-browser`, then the Orca browser. Playwright is for running the suite.

## Stable tests

- **Locators**: `getByRole` and `getByLabel` first; `getByTestId` where text or roles change often. No CSS or XPath tied to layout.
- **Wait for a result, not for time or silence.** Web-first assertions (`await expect(locator).toBeVisible()`) retry on their own. `waitForTimeout` and `networkidle` are discouraged by Playwright itself.
- **Start waiting before the action that triggers the request**, or a fast response slips past:

  ```typescript
  const saved = page.waitForResponse((r) => r.url().includes('/api/orders') && r.request().method() === 'POST')
  await page.getByRole('button', { name: '저장' }).click()
  expect((await saved).status()).toBe(201)
  ```
- **`count()` and `textContent()` do not retry.** Use `toHaveCount` and `toHaveText`.
- Each test creates its own data and works when run alone or in parallel. Log in once in a setup project and reuse `storageState`.

## Flaky tests

1. Reproduce: `npx playwright test <file> --repeat-each=20`.
2. Read the trace before changing anything: `npx playwright show-trace <trace.zip>`.
3. If it can't be fixed now, quarantine it with a reason and an issue: `test.fixme(true, 'Flaky - #123')`. Never raise `retries` to hide it.

## Moving UI without changing how it looks

For a CSS or component-library migration, the old screen is the spec.

1. **Take the baseline from the old version, before the first change**: `npx playwright test --update-snapshots` on the base commit, one screenshot per state (default, hover, focus, error, empty, narrow). Commit it alone.
2. **Compare exactly**: `expect: { toHaveScreenshot: { threshold: 0, maxDiffPixels: 0, animations: 'disabled' } }`. The default `threshold` passes a small color change (checked on 1.66).
3. **From then on run `--update-snapshots=none`.** Never update the baseline, loosen the threshold, or edit the test to make a diff pass. If the baseline itself looks wrong, ask the user.
4. Migrate one component at a time, shared ones first. Any different pixel is a failure to explain.

Snapshots are per platform (`button-darwin.png`), so take and compare them on the same OS as CI.

## CI settings

```typescript
export default defineConfig({
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,          // a pass on retry is reported as flaky — treat it as a defect
  use: { baseURL: process.env.BASE_URL ?? 'http://localhost:3000', trace: 'on-first-retry', screenshot: 'only-on-failure' },
  webServer: process.env.BASE_URL ? undefined : { command: 'npm run dev', url: 'http://localhost:3000', reuseExistingServer: !process.env.CI },
})
```

Install browsers with `npx playwright install --with-deps`, and upload `playwright-report/` even when the job fails.

## Reporting a run

State the environment, totals (passed / failed / flaky / skipped), and for each failure: file:line, what was expected, the trace path, and whether the product or the test is wrong. Say which journeys were not covered.
