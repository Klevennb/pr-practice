# Cloudflare Pages Deployment Plan

## Goal

Deploy PR Review Practice as a public static site on Cloudflare Pages with zero
recurring cost. Use the free `pages.dev` address and preserve the app's
client-only, local-first architecture.

Production URL: <https://pr-practice.pages.dev>

Zero recurring cost is a hard constraint. If a free-plan limit is reached,
deployments wait or are reduced rather than moving to a paid plan.

## Architecture

- Host the Vite output in `dist` as static assets.
- Use Cloudflare Pages Free with no Pages Functions, Workers, or Cloudflare
  storage products.
- Keep Challenge content in the application bundle.
- Keep Tutorial state, Guide Reading State, Active Reviews, Review Results,
  settings, and Personal Progress in browser IndexedDB.
- Use React Router's browser routes. Cloudflare Pages serves `index.html` for
  unmatched paths when no top-level `404.html` exists.
- Use the generated `<project-name>.pages.dev` address at launch.

Static asset requests on Cloudflare Pages are free and unlimited. The Free plan
currently allows 500 builds per month, one concurrent build, 20-minute build
timeouts, 20,000 files per site, and individual assets up to 25 MiB. Recheck
Cloudflare's published limits before changing deployment behavior.

## Source-Controlled Configuration

The repository owns:

- `.nvmrc`: Node.js 22 for local and hosted builds
- `npm run deploy:build`: lint, unit tests, type-checking, and production build
- `public/_headers`: baseline browser security headers
- This document: dashboard setup, release checks, rollback rules, and limits

Cloudflare dashboard settings cannot all be represented in the repository.
Record any dashboard change in this document in the same pull request whenever
possible.

## One-Time Cloudflare Setup

1. Create or sign in to a Cloudflare account on the Free plan.
2. Open **Workers & Pages** and create a Pages application.
3. Choose **Import an existing Git repository**.
4. Connect the GitHub repository `Klevennb/pr-practice`.
5. Configure the project:

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Build command | `npm run deploy:build` |
| Build output directory | `dist` |
| Root directory | `/` |
| Environment variable | `NODE_VERSION=22` |

6. Do not configure Pages Functions, Workers, KV, D1, R2, Durable Objects, or
   paid analytics.
7. Keep the generated `pages.dev` domain. Do not purchase or attach a custom
   domain for the initial release.
8. Allow production indexing. Cloudflare automatically marks preview
   deployments as `noindex`.

## Branch Deployment Controls

- Deploy `main` to production.
- Disable automatic preview deployments for non-production branches.
- Create a manual preview deployment when a pull request needs a hosted URL.
- Do not add deploy hooks that can create unbounded builds.

Cloudflare Pages controls previews by branch and cannot distinguish a pull
request commit from an ordinary branch push. Automatic previews are therefore
disabled to protect the Free plan's monthly build allowance. A manual Wrangler
deployment can still target a non-production branch on demand.

## Build Gate

Cloudflare runs:

```bash
npm run deploy:build
```

The command must run, in order:

1. ESLint
2. Vitest
3. TypeScript and Vite production build

Playwright is excluded from the Cloudflare build because browser installation
adds significant build time. Run `npm run test:e2e` locally or in a separate
free CI workflow before merging deployment-sensitive changes.

## Initial Deployment

1. Run the complete local verification suite:

   ```bash
   npm run lint
   npm test
   npm run build
   npm run test:e2e
   ```

2. Push the deployment configuration to a pull request.
3. Verify the Cloudflare preview deployment.
4. Merge to `main`.
5. Confirm the production deployment succeeds.
6. Confirm <https://pr-practice.pages.dev> serves the new deployment.

## Production Smoke Test

Run this checklist against the deployed `pages.dev` origin:

1. Open the home page in a fresh private browser window.
2. Open `/guide/security/sql-injection` directly and refresh it.
3. Start a Practice Review, add a Finding, and refresh the page.
4. Confirm the Active Review resumes with its saved state.
5. Submit the Practice Review and open its Review Result.
6. Refresh the Review Result and confirm it remains available.
7. Change Tutorial and Guide Reading State, then refresh.
8. Confirm static assets, including Monaco Editor, load without console errors.
9. Confirm unknown routes return the application and redirect to the dashboard.
10. Confirm response headers include the rules from `public/_headers`.

## Release Rules

- Every release must preserve existing IndexedDB data.
- Dexie schema changes require additive migrations and migration tests.
- A release must not require Learners to clear browser storage.
- Challenge corrections that affect grading require a new Challenge Version.
- No deployment may silently introduce a paid Cloudflare product.
- Check the Cloudflare dashboard after deployment for failed or duplicate
  builds.

## Rollback

Cloudflare Pages supports rolling production back to a previous deployment.
Before rollback:

1. Identify whether the release changed the IndexedDB schema.
2. Confirm the previous application version can read the upgraded database.
3. Prefer a forward fix when an older deployment cannot safely read current
   browser data.
4. After rollback, repeat the production smoke test.

Static asset rollback does not roll back IndexedDB data stored in each
Learner's browser.

## Cost Guardrails

- Remain on Cloudflare Pages Free.
- Use static asset hosting only.
- Do not attach a billing-required service.
- Do not upgrade automatically when a limit is reached.
- If builds approach 500 per month, reduce preview builds or wait for the
  monthly allowance to reset.
- Review Cloudflare pricing and limits before enabling any new platform
  feature.

## References

- [Cloudflare Pages Vite guide](https://developers.cloudflare.com/pages/framework-guides/deploy-a-vite3-project/)
- [Cloudflare Pages limits](https://developers.cloudflare.com/pages/platform/limits/)
- [Cloudflare Pages pricing](https://developers.cloudflare.com/pages/functions/pricing/)
- [Cloudflare Pages SPA behavior](https://developers.cloudflare.com/pages/configuration/serving-pages/)
