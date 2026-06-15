# PR Review Practice

PR Review Practice is a local-first training application for improving pull
request review skills. It provides curated, synthetic pull requests where you
can identify issues, write findings, use optional hints, and receive
deterministic feedback.

All application data stays in the browser. The project does not require an
account, backend service, or GitHub connection.

## Features

- Optional, resumable tutorial for learning the review workflow
- Curated pull request challenges across multiple technologies
- Side-by-side diff and full-file views powered by Monaco Editor
- Findings for correctness, security, performance, reliability, and
  maintainability issues
- Optional reviewer notes and progressive hints
- Deferred validation to preserve deliberate review practice
- Deterministic scoring and detailed post-review feedback
- Dashboard and review history for tracking personal progress
- Searchable Issue Guide with examples, self-checks, and bookmarks
- Local persistence using IndexedDB

## Getting Started

### Prerequisites

- Node.js 20 or later
- npm

### Install and Run

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in a browser.

To create and preview a production build:

```bash
npm run build
npm run preview
```

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and create a production build |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |
| `npm test` | Run the Vitest test suite once |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run test:e2e` | Build the app and run Playwright workflows |

Install the Playwright Chromium browser before running end-to-end tests for
the first time:

```bash
npx playwright install chromium
```

## Review Workflow

1. Choose a challenge and review its repository, branch, and changed files.
2. Select the issue categories that are in scope.
3. Inspect the diff or switch to the full-file view for more context.
4. Record findings and optional notes. Hints are available when needed.
5. Submit the review to receive a score and issue-by-issue feedback.
6. Continue to another challenge or revisit completed reviews in history.

Only one review can be active at a time. An active review can be resumed or
abandoned from the challenge setup screen.

### Scoring

Each seeded issue has an equal share of 100 points:

```text
issue value = 100 / number of seeded issues
score = confirmed issues * issue value
      - incorrect findings * (issue value / 2)
      - hint levels used * 2
```

Scores are clamped between 0 and 100 and assigned a letter grade:

| Grade | Score |
| --- | --- |
| A | 90-100 |
| B | 80-89 |
| C | 70-79 |
| D | 60-69 |
| F | Below 60 |

## Technology

- React 19 and TypeScript
- Vite
- React Router
- Tailwind CSS
- Monaco Editor
- Dexie and IndexedDB
- Zod
- TanStack Query
- Vitest, React Testing Library, and Playwright

The application is intentionally client-only and uses bundled, versioned
content. Challenges, reviews, tutorial progress, guide activity, and settings
are stored locally in the browser.

## Project Structure

```text
src/
  app/          Application shell, routes, and providers
  components/   Shared interface components
  content/      Curated challenges, tutorial, and guide content
  domain/       Domain models, validation, and grading rules
  features/     Feature-specific pages and components
  persistence/  IndexedDB database and repositories
  test/         Shared test setup and helpers
e2e/            Playwright end-to-end workflows
docs/           Implementation plan and architecture decisions
design/         Design references and prototypes
prompts/        Product and design prompts
scripts/        Project automation
```

## Adding Content

The primary content files are:

- `src/content/challenges.ts` for practice challenges
- `src/content/guide-examples.ts` for Issue Guide examples
- `src/content/tutorial-content.ts` for tutorial material

Content is validated with Zod schemas in `src/domain/`. Keep challenge IDs and
versions stable after release because completed reviews refer to that identity.
Publish corrections that affect challenge behavior as a new challenge version.

Run the following checks after changing content:

```bash
npm run lint
npm test
npm run build
npm run test:e2e
```

## Local Data

Data is persisted in the browser's IndexedDB database. Clearing site data or
deleting the `pr-review-practice` database from browser developer tools resets
reviews, progress, bookmarks, and settings.

Because the app is local-first, browser data is not synchronized between
devices or browser profiles.

## Deployment

The production deployment target is Cloudflare Pages Free using the generated
`pages.dev` domain. The app is deployed as static assets and does not use Pages
Functions, Workers, cloud storage, or other paid services.

Production: <https://pr-practice.pages.dev>

Cloudflare builds the project with:

```bash
npm run deploy:build
```

See the [Cloudflare Pages deployment plan](docs/CLOUDFLARE_PAGES_DEPLOYMENT.md)
for dashboard configuration, branch controls, release checks, rollback rules,
and zero-cost guardrails.

## Documentation

- [Product context](CONTEXT.md)
- [Implementation plan](docs/IMPLEMENTATION_PLAN.md)
- [Client-only local-first ADR](docs/adr/0001-client-only-local-first-mvp.md)
- [Free Cloudflare Pages hosting ADR](docs/adr/0002-free-static-cloudflare-pages-hosting.md)
