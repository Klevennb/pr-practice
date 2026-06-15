# PR Review Practice Implementation Plan

## Goal

Deliver a desktop-first, local single-user MVP that lets a learner select a curated Challenge, configure its Review Scope, inspect a diff or full files, submit Findings, receive a grade and explanations, and revisit the immutable Review Result.

The first milestone is one complete vertical slice using one TypeScript Challenge. Breadth comes only after that workflow is proven.

## Product Boundaries

- Private Personal Progress only; no leaderboards, rankings, community comparisons, profiles, or social features.
- Curated synthetic Challenges only; no repository or GitHub imports.
- No accounts, backend, cloud sync, authoring UI, or mobile Review Lab.
- Notes are encouraged but optional and do not affect correctness.
- Findings are validated only after submission.
- Every graded Known Issue must involve changed code.
- Only one Active Review may exist at a time.

## Technical Foundation

- React and TypeScript SPA built with Vite
- React Router for navigation
- Tailwind CSS using tokens derived from `design/pr_master_design_system/DESIGN.md`
- Monaco Editor for read-only diff and full-file views
- Zod for versioned Challenge content validation
- Dexie and IndexedDB behind a persistence interface
- TanStack Query for persistence-facing server-state semantics
- Local reducers for Active Review interactions
- Vitest and React Testing Library for domain and component tests
- Playwright for critical user workflows

## Proposed Structure

```text
src/
  app/                  routing, providers, application shell
  domain/               framework-independent types and rules
    challenges/
    reviews/
    grading/
    progress/
  content/              versioned, validated Challenge data
  persistence/          interfaces, Dexie adapter, migrations
  features/
    challenge-catalog/
    review-setup/
    review-lab/
    feedback-report/
    review-history/
    dashboard/
    settings/
  components/           shared UI and design-system components
  test/                 shared fixtures and test helpers
e2e/
```

Dependencies point inward: features may use domain and persistence interfaces; domain code must not import React, Dexie, Monaco, or browser APIs.

## Core Data Model

### Challenge Content

A versioned Challenge contains:

- Stable Challenge ID and immutable version
- Title, summary, difficulty, and Technology tags
- Synthetic pull-request metadata
- Before and after content for each changed file
- Diff metadata sufficient to identify changed lines
- Known Issues with category, accepted changed-line range, explanation, expected correction, and three Hint levels

Zod validates every Challenge during development and application startup. Invalid content fails loudly rather than producing a partially usable exercise.

### Review State

An Active Review contains:

- Challenge ID and version
- Fixed Review Scope
- Findings with file, selected line range, category, optional note, and timestamps
- Hint levels used
- Current file and view preference
- Started and last-updated timestamps

A Review Result snapshots the submitted review, grade, matching outcome, explanations, and Challenge identity. Historical results are never recalculated from newer Challenge content.

## Grading Rules

For `N` in-scope Known Issues:

```text
issueValue = 100 / N
score =
  confirmedFindings * issueValue
  - incorrectFindings * (issueValue / 2)
  - hintLevelsUsed * 2
```

Clamp the numeric result to `0-100`, then assign:

- A: 90-100
- B: 80-89
- C: 70-79
- D: 60-69
- F: 0-59

Matching must be deterministic and one-to-one. A Known Issue can confirm at most one Finding, and a Finding can match at most one Known Issue. Matching requires both the Issue Category and an overlap with the accepted changed-line range.

## Phase 1: Foundation

1. Scaffold Vite, React, and TypeScript.
2. Configure routing, Tailwind tokens, linting, formatting, and test runners.
3. Define domain types for Challenges, Findings, reviews, results, hints, categories, and grades.
4. Define and test the Zod Challenge schema.
5. Create one representative TypeScript and React Challenge fixture.
6. Implement the grading engine test-first, including overlap, duplicate, penalty, hint, empty-scope, and rounding cases.
7. Define persistence interfaces and implement the first Dexie schema.

Exit condition: content validation, grading, and persistence work independently of the UI and have focused tests.

## Phase 2: First Vertical Slice

1. Build a minimal Challenge Catalog containing the fixture Challenge.
2. Build pre-review setup for the five Issue Categories.
3. Enforce non-empty, fixed Review Scope and the single Active Review rule.
4. Build the three-panel Review Lab:
   - file list
   - Monaco Diff View with optional File View
   - Findings, hints, and submission controls
5. Support changed-line range selection, category selection, optional notes, editing, and removal.
6. Keep correctness and Known Issue totals hidden before submission.
7. Persist and resume the Active Review.
8. Submit through the grading engine and atomically create an immutable Review Result.
9. Build the Feedback Report with confirmed, missed, and incorrect Findings plus authored explanations.
10. Build Review History and historical report detail.

Exit condition: a Playwright test completes catalog selection through historical report retrieval after a page reload.

## Phase 3: Product Completion

1. Add the Dashboard with Personal Progress and Recommended Challenge.
2. Add Catalog filtering by Technology, Challenge Difficulty, and Issue Category.
3. Add history search, filtering, sorting, and archiving.
4. Add preferred Technology settings.
5. Add abandonment and resume affordances.
6. Add tablet layouts for Catalog, reports, and history.
7. Add a clear desktop requirement for the Review Lab at narrow widths.
8. Replace mockup filler and social elements with private learning metrics.

## Phase 4: Content Expansion

1. Grow to 6-10 Challenges across TypeScript, React, and Node.js.
2. Cover all five Issue Categories at multiple difficulty levels.
3. Add content validation tests for unique IDs, valid changed-line ranges, complete hints, and category coverage.
4. Review every Challenge manually for unambiguous answer keys and useful explanations.
5. Add Next.js, GraphQL, SQL, and DynamoDB only after workflow feedback supports expansion.

## Verification Gates

- Domain tests exhaustively cover grading and matching.
- Persistence tests cover Active Review replacement, submission atomicity, archiving, and migrations.
- Component tests cover Review Scope locking, optional notes, progressive hints, and hidden validation.
- Playwright covers start, reload and resume, submit, grade, feedback, history, and archive.
- `npm run lint`, `npm run test`, `npm run build`, and Playwright pass before the MVP is considered complete.

## First Implementation Target

The first Challenge should be a small TypeScript and React pull request containing three in-scope Known Issues across separate categories and files. It must exercise multi-file navigation, diff and full-file context, overlapping line selection, all three Hint levels, one Incorrect Finding, and a complete Feedback Report.

## Tutorial And Issue Guide Expansion

### Goal

Add optional onboarding that teaches the real review workflow and an extensive searchable reference library that explains common code and change-level PR issues. Neither feature contributes to Personal Progress, Review History, grades, or Challenge recommendations.

### Tutorial

Build a dedicated tutorial route using reusable Review Lab interface components and a simplified tutorial-only pull request with one obvious Correctness issue.

The Tutorial must:

- Be optional but prominently recommended on the Dashboard until completed or skipped
- Track `not-started`, `in-progress`, `completed`, and `skipped` status locally
- Resume the saved step only while in progress
- Restart from step one when replayed after completion or skipping
- Provide persistent Exit and Skip actions
- Preserve the current step on Exit
- Remove the Dashboard recommendation on Skip
- Use a step-by-step overlay that highlights the current control and blocks unrelated actions
- Require switching between Diff View and File View
- Require revealing one Hint while explaining that hints reduce grades only in Practice Reviews
- Require selecting the intended changed line and choosing Correctness
- Encourage a Finding Note while allowing the Learner to continue without one explicitly
- Require submitting the Finding and opening its feedback explanation
- Mark completion only after all required workflow actions occur
- Allow replay from the Issue Guide

Tutorial state belongs in IndexedDB but remains separate from Active Reviews and Review Results.

### Issue Guide Content

Ship at least 30 Guide Examples, with at least six examples for each Issue Category:

- Correctness
- Security
- Performance
- Reliability
- Maintainability

Distribute examples across TypeScript, React, Node.js, SQL, GraphQL, and DynamoDB. Include code-level and change-level concerns such as missing tests, unsafe migrations, breaking API changes, insufficient observability, and risky rollout plans.

Each Guide Example must contain:

1. Stable ID, version, title, difficulty, Issue Category, Technologies, and symptom tags
2. Scenario and pull-request intent
3. Problematic snippet or change
4. Ungraded self-check prompt
5. Diagnosis
6. User or system impact
7. Review reasoning and warning signs
8. Example Finding Note
9. Example Correction
10. Assumptions, alternatives, and tradeoffs
11. Suggested tests
12. Related Guide Example IDs
13. Optional primary-source further-reading links

Example Corrections illustrate one valid approach rather than claiming to be canonical fixes.

### Issue Guide Experience

Add:

- A top-level Issue Guide navigation item
- A searchable guide catalog
- Filters for Issue Category, Technology, difficulty, and symptom
- Stable direct routes such as `/guide/security/sql-injection`
- Related-example links
- A self-check interaction that hides diagnosis and correction until the Learner answers or reveals them
- Local read and bookmark state
- A Continue Learning Dashboard section for bookmarks and recently viewed examples
- A Tutorial replay action

Guide Self-Check responses, bookmarks, read state, and recent views must not affect Personal Progress or Challenge recommendations.

### Content Architecture

Store Tutorial and Guide Example content as versioned TypeScript data validated with Zod, separate from Challenge data and React page components.

Validation must enforce:

- Unique IDs and versions
- Required instructional sections
- Supported Issue Categories and difficulties
- Non-empty Technology and symptom tags
- Valid related-example links
- Valid further-reading URLs
- At least 30 examples
- At least six examples in every Issue Category
- Coverage across TypeScript, React, Node.js, SQL, GraphQL, and DynamoDB

### Persistence

Extend the persistence interface and Dexie schema for:

- Tutorial status and current step
- Read Guide Example IDs
- Bookmarked Guide Example IDs
- Recently viewed Guide Example IDs with timestamps

Add an explicit IndexedDB schema migration and tests. Existing Active Reviews, Review Results, and settings must remain intact.

### Verification Gates

- Content validation tests cover IDs, links, required sections, minimum counts, category coverage, and Technology coverage
- Tutorial reducer tests cover every required step, Exit, Skip, resume, replay, and completion
- Persistence migration tests preserve existing data and store tutorial and guide state
- Component tests cover guide search, filters, bookmarks, read state, related links, and self-check reveals
- Playwright covers optional Tutorial completion, Tutorial skipping, Tutorial resume, guide direct URLs, bookmarking, and Dashboard Continue Learning
- Existing grading, review, history, lint, unit, build, and Playwright tests continue to pass
