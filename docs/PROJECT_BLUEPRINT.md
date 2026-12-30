# FORM Life OS — Project Blueprint

**Version:** 3.0 planning baseline | **Date:** December 30, 2026 | **Owner:** Kevin Wilson L. Lee
**Decision:** Option B — Cloud-synchronized | **Status:** Proposed for implementation; no production infrastructure has been created.

## 1. Executive direction

FORM Life OS evolves the existing FORM / 2027 fitness journal into a private personal operating system. It brings together physical development, everyday finances and a practical weekly/monthly review. It should answer three questions: What am I doing today? Where is my money going? Am I making progress toward the goals I chose?

The first release is a single-person application with cloud synchronization across phone and computer. It uses a responsive Svelte frontend, Supabase Auth and PostgreSQL, and GitHub Pages for the static frontend. The app will support Philippine pesos, cash, bank accounts and e-wallets, without connecting to financial institutions. Real health and financial data will never be included in the repository, examples or public build.

**Success criteria:** retain all existing fitness features and records; log a purchase quickly on mobile; produce correct monthly financial summaries; show the same saved records on another signed-in device; protect one user's data from all other users; offer portable, validated backups and usable recovery paths.

**Product principles:** manual entry first; transparent calculations; privacy by default; separate health and finance records; useful links rather than pressure or moral judgments; responsive and accessible design; low maintenance; incrementally extend the application, not rewrite it.

### 1.1 Scope and decisions

| Decision        | Baseline                                                                                                                                                     |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Product         | FORM Life OS v3.0; retain FORM / 2027 as its fitness module                                                                                                  |
| Access          | Private, owner-only initially; per-user ownership in schema for future expansion                                                                             |
| Deployment      | GitHub Pages + separately provisioned Supabase project                                                                                                       |
| Locale          | English, PHP (₱), Asia/Manila time zone; Monday-start weeks                                                                                                  |
| Entry           | Manual transactions; no bank or GCash credentials, automatic scraping or payment initiation                                                                  |
| Synchronization | Cloud authoritative, online writes, device refresh/on-focus; no offline write queue in v3.0                                                                  |
| Authentication  | Email one-time code; signup disabled, verified owner provisioned by project admin; session held in memory                                                    |
| Cost            | Start within suitable free tiers if possible; verify actual quotas, SMTP delivery and backup requirements before launch. No guarantee of permanent zero cost |
| Implementation  | Preserve existing JavaScript/Svelte 5/Vite project; add modular services, SQL migrations and JSDoc types; defer blanket TypeScript/SvelteKit rewrite         |

The goal is accurate tracking, not automated medical, nutritional or investment recommendations. An explicit user decision will be required before paid services, multi-user sharing, a banking connection, or an authentication architecture change are introduced.

## 2. Existing system assessment and preservation contract

### 2.1 Verified baseline

Inspected `form-2027-svelte` and its existing archive `FORM_2027_Svelte_Edition.zip`. `package.json` reports v2.0.0, Svelte 5 (`^5.63.1`), Vite 8 (`^8.4.6`), Lucide Svelte and dependency-free Node tests. Existing build workflow runs Node 24, `npm ci`, `npm test`, `npm run build`, and deploys `dist/`. Vite relative base `./` and hash-based navigation already accommodate GitHub Pages project URLs. The original README recommends Node 24 LTS (or compatible Node 22.12+); use Node 24 consistently for the new project. Verified during planning: **14/14 tests pass; production build succeeds**. No production source changes were made.

| Existing feature | Preservation requirement                                                                                                                                                                                           |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Dashboard        | Daily routine, monthly and annual attendance, calendar, habits, nutrition overview, measurements                                                                                                                   |
| Workouts         | 156 planned M/W/F sessions, January 4–December 31, 2027; 12 in January; alternating A/B; 14 exercises total; log actual reps/time/load/RIR, editable 1–5 sets, notes/completion, alternatives and exercise history |
| Nutrition        | Optional energy/macronutrient targets, meal entries, Filipino meal examples, daily totals, unknown vs zero correctly represented                                                                                   |
| Progress         | Weight, waist, chest, shoulders, arms, thigh and calf measurements, notes, history and charts                                                                                                                      |
| Habits & review  | Daily checks, walk minutes, sleep hours, notes and weekly reflection fields                                                                                                                                        |
| Roadmap          | Six annual fitness phases, flexible progression and recovery guidance                                                                                                                                              |
| Settings         | Profile, dark/light theme, backups, accessible privacy and data controls                                                                                                                                           |
| Original data    | v1 JSON export and browser key `form-2027-journal-v1`                                                                                                                                                              |
| Responsive UI    | Retain existing style, mobile usability and stable fitness routes                                                                                                                                                  |

Preserve `src/lib/core.js` as the tested fitness domain layer, particularly `PLAN`, `WORKOUTS`, `PHASES`, `clean()`, totals and calendar logic. Existing `src/lib/store.js` implements a synchronous Svelte store and browser-local `change()` mutations; this is the principal cloud refactoring boundary. Existing `src/components` workouts, nutrition, progress, habits, roadmap and settings should be adapted, not discarded. The current app only accepts 2027 journal dates. Keep that constraint for migrated v1 fitness records; a multi-year trainer is a future enhancement. Finance can store legitimate dates outside 2027 and default its reports to a selected month/year. On the 2027 fitness calendar, keep date clamping; on Finance, never silently clamp real dates.

### 2.2 Personal fitness starting point

Personal fitness assessments are entered through the
authenticated user profile and must not be hardcoded
in the application or committed to the repository.

Preserve the existing full-body Workout A/B program,
recovery days, optional nutrition targets and flexible
progression guidance.

### 2.3 Source and history protection

- Maintain the original Svelte ZIP and the existing app unchanged as a rollback option. Export a private v1 backup from the old running app before migration.
- Create a clean Git baseline/tag `v2.0.0-fitness` after verifying repository history and working tree. Work in `feat/life-os-foundation` or a deliberately separate fork if the old deployed site must remain live untouched. Do not create a new project from scratch or change the existing Dulugan ng Bayan project.
- A production upgrade must not remove the original records or overwrite the old `localStorage` key. Never commit v1 or v3 backup files to GitHub.
- Keep hashes/routes compatible where possible; if changing navigation, map legacy route aliases. Validate old backups with a dedicated importer and retain a legacy export option for fitness-only records representable in v1.

## 3. Product requirements and acceptance criteria

Priority: **P0** required for a safe and usable release; **P1** planned enhancement before a mature v3 release; **P2** subsequent releases. P0/P1 scope is split into milestones; a milestone is not a promise of production readiness. Owner-only beta must satisfy the security gate in §10 before any private data is entered.

### 3.1 Platform, profile and dashboard

| ID     | Priority | Requirement / acceptance                                                                                                                                                                                           |
| ------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| SYS-01 | P0       | Owner can sign in with an emailed code, sign out and lock the app. Signed-out users see no private records. Public signup is disabled. An expired session requires sign-in.                                        |
| SYS-02 | P0       | One signed-in owner can save data on phone, sign in on computer and retrieve the saved record. UI distinguishes Loading, Saved to cloud, Saving, Not saved, Offline and Conflict. No false success.                |
| SYS-03 | P0       | Responsive navigation: Overview, Fitness, Finance, Goals & Review, Settings. Existing detailed fitness pages stay reachable. Works at phone, tablet and desktop widths with keyboard and accessible labels.        |
| SYS-04 | P0       | Owner edits display name, units/preferences, timezone, currency and theme. No sensitive defaults in public app. PHP only for real transactions in v3.0; currency is not a cosmetic conversion.                     |
| SYS-05 | P0       | Validated export, import preview, migration, sign-out, account data deletion and clear recovery instructions. No export includes credentials.                                                                      |
| SYS-06 | P1       | Integrated overview shows next workout, training completion, monthly net cash flow, upcoming bills, remaining budget and goal progress. Every card links to its detail; unconfigured metrics display empty states. |
| SYS-07 | P1       | Date/month/year filters and a combined weekly/monthly/annual review. Dashboard never treats absent input as a recorded zero. No single opaque life score.                                                          |

### 3.2 Fitness module

| ID     | Priority | Requirement / acceptance                                                                                                                                               |
| ------ | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FIT-01 | P0       | Original A/B calendar and exercise guidance match v2 baseline tests, including January progression.                                                                    |
| FIT-02 | P0       | Log and edit sets, reps/seconds, load and RIR, notes, completion; refresh and sign-in elsewhere preserve values and blanks.                                            |
| FIT-03 | P0       | Log/edit/delete meals and optional nutrition targets; sums preserve known/unknown semantics; example meals retained as educational references.                         |
| FIT-04 | P0       | Record and graph body measurements; history sortable; preserve blank fields and optional notes; prior exercise history works.                                          |
| FIT-05 | P0       | Persist habits, sleep, walk, reflection and six-phase roadmap. Review records preserve exact legacy selected dates, even when more than one falls in a week.           |
| FIT-06 | P0       | Import any supported v1 export without silent truncation or overwriting conflicting cloud records. Retain fitness-only v1 export for interoperability.                 |
| FIT-07 | P1       | Summaries for selected week/month/2027, completed vs planned through selected date, recovery and exercise trends. No judgment-based scoring or mandatory weight goals. |

### 3.3 Finance module

| ID     | Priority | Requirement / acceptance                                                                                                                                                                                                                                                   |
| ------ | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FIN-01 | P0       | Create/archive accounts with opening date, signed opening balance, name, type (cash, bank, e-wallet, credit card, loan) and optional notes. No bank credentials/account numbers needed. Historical transactions survive archive.                                           |
| FIN-02 | P0       | Record income, expense, transfer, expense refund, adjustment; select account, date, amount, category, merchant/payee, notes and optional tags. Amounts in integer centavos; positive input, transaction type determines sign.                                              |
| FIN-03 | P0       | Quick add, search, date and category/account/type filters, recent payees, editable history. Posted edits use atomic void-and-replace; deleting a posted record means voiding; show history without double counting.                                                        |
| FIN-04 | P0       | Transfers between different accounts, including credit card repayment and loan principal repayment, create equal opposite postings atomically; reject invalid/cross-user references. Transfers are neither income nor expense.                                             |
| FIN-05 | P0       | Categorize income (salary, freelance, business, bonus, other) and expense (food/groceries, dining, transport, utilities, home, health/fitness, family, shopping, leisure, subscriptions, debt interest/fees, other). User can add/rename/archive same-kind categories.     |
| FIN-06 | P0       | Account balances derived from opening balance + posted movements. Monthly income, net expense, net cash flow and net worth reconciled from ledger; refunds decrease expense; adjustments excluded from cash flow.                                                          |
| FIN-07 | P0       | Export transaction history to CSV and all data to versioned JSON. CSV export safely escapes spreadsheet formula-like user text. Import of v3 JSON validates ownership, schema and idempotency.                                                                             |
| FIN-08 | P1       | Monthly category budgets with optional overall expense cap; show actual, plan, remaining/over. Expense refunds offset actual in refund posting month; transfers excluded. No preset budget ratio.                                                                          |
| FIN-09 | P1       | Savings goals with user-selected target amounts/dates and contribution/withdrawal allocation history. Allocation is a planning earmark, not extra expense, income or account balance.                                                                                      |
| FIN-10 | P1       | Recurring bills/subscriptions with next due, amount, category, optional account and monthly/weekly/yearly cadence. Generate due occurrences; paid status links an actual posted transaction. No auto-debit, automatic transaction or promise of notification while closed. |
| FIN-11 | P1       | Debt overview based on liability balances; track credit cards, loan principal, interest/fees and due dates. No automated amortization/interest estimate, credit scoring or financial advice.                                                                               |
| FIN-12 | P1       | Reconcile account against a real statement or cash count with date, expected/actual balance and optional linked adjustment. No silently invented transactions.                                                                                                             |
| FIN-13 | P1       | Reports: income vs expenses trend, category breakdown, merchant analysis, account history, net worth, budget variance, recurring bills and annual summary. Filters and totals match ledger.                                                                                |
| FIN-14 | P2       | Previewed CSV import with explicit column mapping, duplicate review, batch validation and rollback; no automatic institution connection.                                                                                                                                   |

### 3.4 Combined life features

| ID      | Priority | Requirement / acceptance                                                                                                                                                                            |
| ------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| LIFE-01 | P1       | Today view collects scheduled workout, daily wellness checklist, quick add transaction, upcoming bills and user-selected goals; separate actionable sections.                                       |
| LIFE-02 | P1       | Fitness-related expense tag/category allows viewing actual spending on groceries, equipment, gym or other chosen fitness costs. User assigns categories; no inferred health or financial diagnosis. |
| LIFE-03 | P1       | Weekly check-in: training consistency, strength/recovery reflection, spending summary and upcoming financial obligations. Keep health and money goals independent.                                  |
| LIFE-04 | P1       | Monthly and 2027 year-end review with configurable period: workouts, measurements and progress; income/expenses, savings goals and net worth. Owner can export private summary.                     |
| LIFE-05 | P2       | Additional career/study/project habits, personal goals, reminders, multi-year fitness, receipt scan and optional offline mode. Separate designs and permissions required.                           |

### 3.5 Explicit exclusions

No payment processing, bank API/credential collection, securities trading, shared household access, public profiles, ads/analytics trackers, health device integrations, AI-generated treatment or financial advice, diet enforcement, automatic bill payments or persistent offline cache in initial scope. No automated recurring transactions. No social leaderboards. No personal photos or receipts stored in v3.0; later private storage needs access policies, size limits and deletion workflows.

## 4. UX and information architecture

Retain the existing premium FORM dark/light design, typography and tokens; create a visually consistent but distinct finance system with accessible colors and charts. Compact mobile first. On desktop use sidebar navigation; on mobile use bottom navigation (Overview, Fitness, Finance, Goals, Settings) and a single persistent quick-add action where appropriate. Route via hashes so deep links work on GitHub Pages without server rewrites. Private data must not appear in the URL, including payee names or notes.

| Area         | Proposed screen and actions                                                                                    |
| ------------ | -------------------------------------------------------------------------------------------------------------- |
| Overview     | Today, next session, week, monthly income/net expense, bills due, goals; shortcut to record workout or expense |
| Fitness      | Existing overview → Workouts / Nutrition / Progress / Habits & Recovery / Roadmap                              |
| Finance home | Selected month, income, expense, net cash flow, balances, recent transactions, spend by category, quick add    |
| Transactions | Filterable list; create income/expense/transfer/refund; detail, edit (revision), void, export                  |
| Accounts     | Cash, banks, e-wallets, liabilities; opening balance; derived balance, history, reconciliation and archive     |
| Budgets      | Monthly cap, category caps, actual and remaining, edit cap                                                     |
| Goals        | Target, contributions/withdrawals, due date, completion without changing account money                         |
| Bills & debt | Upcoming/overdue/paid/skipped occurrences, linked actual payment, liability balances                           |
| Analytics    | Trends, calendar, reports, merchant/category breakdown, date range                                             |
| Review       | Weekly/monthly/year-end summaries and reflection notes                                                         |
| Settings     | Profile, access/security, theme, cloud status, v1 migration, v3 export/restore, deletion                       |

**Key interaction flows:**

1. Open app → sign in → private data loads → choose daily fitness or finance action.
2. Quick expense → amount → account → category → merchant/date optional → save → confirmation only after server commit → recomputed totals.
3. Transfer → source and destination accounts → amount → preview both changes → submit one atomic request. Show clear fee field via separate expense flow if needed.
4. Existing journal migration → export v1 on old app → sign in to new app → import preview with conflicts/malformed fields → choose action → validate/write → verify read-back → retain old copy.
5. Weekly review → show recorded values only → reflection → new goals/budget changes by user choice.

Empty states must say what to do next (e.g., create first account); never display invented personal transactions, achievements or health measures. Forms must prevent duplicate submissions, preserve draft while a retry is possible within the current session, warn before losing unsaved changes and have accessible error text. Use live-region status and confirmation where consequential. Honor reduced motion; charts include textual totals and readable tables.

## 5. Technical architecture

```mermaid
flowchart LR
  subgraph Devices
    P[Phone browser]
    D[Desktop browser]
  end
  G[GitHub Pages: static Svelte 5 + Vite build]
  A[Supabase Auth: verified owner email OTP]
  API[Supabase HTTPS Data API / RPC]
  DB[(PostgreSQL: RLS + constraints + transactions)]
  B[Private owner-controlled JSON / CSV backups]
  P --> G
  D --> G
  G --> A
  G --> API
  A --> API
  API --> DB
  G --> B
```

The GitHub Pages frontend is public code, not a private server. Authentication and data authorization are enforced by Supabase, not by hiding pages. A public/publishable project key identifies the project but confers no owner authority; a valid owner session plus row-level policies governs records. No privileged secret is exposed to the browser or bundled environment. Supabase is the canonical data store; backup files are deliberately downloaded/uploaded by the owner.

### 5.1 Stack and environment

| Layer             | Technology / decision                                                                                                                                                                            |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Frontend          | Existing Svelte 5 + Vite 8, custom CSS, Lucide; preserve dependency lockfile and upgrade deliberately                                                                                            |
| Language          | Existing JS with JSDoc types and focused validation. Incremental TypeScript later only if useful                                                                                                 |
| Client            | `@supabase/supabase-js` (install and lock in Phase 1/2); thin repositories and domain services; no ORM necessary                                                                                 |
| Backend           | Separate Supabase project: Auth, PostgreSQL, PostgREST, SQL RPC for atomic operations                                                                                                            |
| Auth              | Passwordless owner-only email code, nonpersistent in-memory session, auto-refresh while open. See §9                                                                                             |
| Data and changes  | Versioned SQL migrations, constraints, RLS and transactional RPC; no direct posted-ledger mutation                                                                                               |
| Build             | Node 24 LTS, npm lockfile, GitHub Actions, test/build before deploy; verify platform versions before setup                                                                                       |
| Hosting           | GitHub Pages static deploy with relative paths/hash routing, HTTPS. Custom domain optional later                                                                                                 |
| Local development | Vite server; Supabase local CLI + Docker if available, otherwise isolated test project with synthetic data. Separate credentials/environments; never test destructive changes against production |
| Test              | Existing `node --test`, new domain unit tests, local SQL/RLS tests (e.g., pgTAP), browser/E2E tests (e.g., Playwright), CI                                                                       |
| Backups           | Owner export JSON, CSV finance export, tested restore and private database backups as applicable to plan                                                                                         |

### 5.2 Proposed repository layout (incremental, not wholesale move)

```text
form-life-os/                         # existing repo or intentionally new fork
  src/
    App.svelte                        # existing shell; add auth gating/nav
    main.js
    styles.css                        # preserve styles; introduce shared tokens
    components/                       # original fitness Svelte components retained
    lib/
      core.js                         # original fitness domain models/tests retained
      store.js                        # refactor as facade; no sensitive local cloud cache
      supabase/client.js              # public project URL/key; auth options
      auth/session.js                 # verified owner session and sign-out cleanup
      sync/status.js                  # loading, save, error, conflict, network
      fitness/repository.js           # legacy-view model ↔ cloud DTOs
      finance/
        money.js                      # centavos parsing, formatting, limits
        ledger.js                     # deterministic signs, report logic
        repository.js                 # read queries + RPC calls
        validation.js                 # forms and invariants
      backup/                         # v1 adapter, v3 validation, safe export/restore
    features/
      auth/                           # sign-in, lock screen
      overview/
      finance/                        # accounts, transactions, budgets, reports
      review/
      settings/                       # cloud controls added alongside existing settings
    shared/                           # reusable inputs, modal, chart/UI and formatting
  supabase/
    migrations/                       # ordered, reviewed SQL migrations
    tests/                            # policy, RPC, constraints, isolation tests
    seed.sql                          # synthetic data only; never production private data
  tests/                              # existing 14 tests + newly added tests
  docs/                               # blueprint and major milestone records
  .github/workflows/                  # CI + Pages deployment, gated by tests
  .env.example                        # VITE_SUPABASE_URL & VITE_SUPABASE_PUBLISHABLE_KEY placeholders
  .gitignore                          # ignore all env files except example, private backups, build caches
  package.json / package-lock.json / vite.config.js
```

### 5.3 Client responsibilities and sync states

- Reuse tested fitness calculations and pure finance functions. Repositories own network calls and DTO transformations; Svelte components never construct privileged queries. Server constraints are authoritative, client validation is usability only.
- After login, fetch owned records and map fitness rows back into the compatible `journal` view model. Render meaningful loading and error states; do not flash an empty journal while fetching. Scope all stores to current user and selected periods; clear them on sign-out/session expiration or identity change. Do not use actual data in the public demo.
- Cloud reads on initial login, navigation/period change, manual Refresh, and when returning to foreground (debounced); optional realtime invalidation later, not required. Never overwrite a visible draft with background refresh. List/aggregate pagination with deterministic sorting.
- Each mutation has a client-generated operation UUID; submit atomically, disable duplicates while pending, then refresh affected records/reports. Finance financial results come from committed ledger; fitness set edits may debounce while open but must show pending state and require confirmed saving. On failed request, retain the in-memory draft and provide explicit retry. A timeout means unknown result: query/retry same operation ID. Never silently queue writes when offline.
- Every mutable cloud resource has `version` and `updated_at`. Send expected version; server compare-and-set (or locked transaction) prevents stale write. On conflict, return current server state and offer keep server or review/reapply draft. Never blindly use last-write-wins. Server clocks supply audit timestamps. Multi-device sign-in is supported, not guaranteed real-time simultaneous editing.
- Network/authorization failure displays helpful message without leaking SQL details or private content in console/telemetry. On logout abort/ignore in-flight responses, clear state and any draft. No secrets in URLs, no third-party trackers or caching service worker.

## 6. Data model and integrity

### 6.1 General conventions

All user-owned tables have UUID `user_id` referencing `auth.users(id)`, with owner-only RLS, timestamps and appropriate primary/unique keys. UUID record keys are generated for stable references; use composite `(user_id, id)` uniqueness/FKs for relationships within an owner, not only UI filters. Dates use PostgreSQL `date` and ISO `YYYY-MM-DD` for transaction/fitness local-day semantics; `timestamptz` for system timestamps. Default timezone Asia/Manila. Money is PHP integer **centavos**, `bigint` server-side, with deliberately bounded safe-integer validation for JS and report sums (serialize exact values as decimal strings at API boundary where necessary; parse via BigInt, convert only after range check). Validate signed amount and length constraints; avoid floating-point money, never allow NaN/infinite values. Formatting shows PHP two decimals, not conversion. Blanks in fitness v1 numeric fields map to SQL null, not zero. Explicit local date and selected report month eliminate UTC midnight drift.

Use archived records instead of deleting referenced accounts/categories. Hard-delete only owner-initiated privacy purge or safe rules for unposted data. Signed balance may be negative for liabilities or overdraft; never force bank balance to be nonnegative. Use transactions/locks for multirow invariants, version checks, idempotency, and server-generated timestamps. Validate allowlisted enum values and input lengths at DB and client. Index all FKs, owner/date filters and unique operation keys; do not add unnecessary indexing for a small journal.

### 6.2 Logical schema — fitness + system

| Table               | Key columns / constraints                                                                                                                                                             |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `profiles`          | `user_id` PK; display_name, locale, timezone, currency='PHP', theme, version                                                                                                          |
| `fitness_profiles`  | `user_id` PK; age, height_cm, start_weight_kg, goal, experience, equipment, optional calorie/protein/carb/fat targets; version                                                        |
| `workout_sessions`  | id, user_id, workout_date, routine A/B, set_count 1..5, completed, notes, plan_version, version; unique owner/date                                                                    |
| `workout_sets`      | id, user_id, session_id, exercise_key, set_no, actual_reps_or_seconds nullable, load_kg nullable, rir nullable; unique owner/session/exercise/set; verify exercise belongs to routine |
| `nutrition_entries` | id, user_id, entry_date, position, name, meal, kcal/protein/carbs/fat nullable; limits, version; stable order                                                                         |
| `body_measurements` | id, user_id, measured_date, weight_kg, waist/chest/shoulders/arms/thigh/calf_cm nullable, notes, version; unique owner/date                                                           |
| `habit_days`        | id, user_id, habit_date, checked allowlisted keys, walk_minutes, sleep_hours, notes, version; unique owner/date                                                                       |
| `weekly_reviews`    | id, user_id, review_date, week_start derived/validated, strength, recovery, nutrition, next, version; unique owner/review_date                                                        |
| `life_reviews`      | id, user_id, period_kind/week-month-year, period_start, optional reflection/action notes, version; unique owner/kind/start; P1                                                        |
| `import_batches`    | id, user_id, schema_version, content_checksum, operation_id, status, counts, created_at; no raw backup retained; unique owner+checksum                                                |
| `mutation_requests` | user_id, operation_id, request_digest, result_ref, completed_at, bounded retained response metadata; unique owner+operation_id; enforce matching payload on replay                    |
| `audit_events`      | owner, entity type/id, operation, timestamp, limited metadata; do not retain raw nutrition, medical or financial notes in logs                                                        |

`workout_sets` has a composite FK to the session; write whole session/set list via atomic versioned RPC so set counts cannot diverge. Use `core.js` versioned A/B template as an immutable planned calendar for v3 initial scope; no need to store 156 future rows per user. Import workout logs, including existing off-schedule logs valid within v1, not only completed scheduled rows. Adopt v1 validation ranges and genuine optional fields (see `core.clean`). Preserve `completed` and blank set rows. Limit nutrition entries to supported v1 compatibility bounds for legacy export/import; cloud storage can use defined versioned policy. Keep exact review date rather than collapsing several review records in one week. Database migration implementation must mirror v1 validators and demonstrate round-trip equality.

### 6.3 Logical schema — personal funds

| Table                    | Key columns / constraints                                                                                                                                                                                                                                     |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `finance_accounts`       | id, user_id, name, account_type, asset/liability classification, opening_date, opening_balance_minor (signed), archived_at, version; owner-scoped names as appropriate                                                                                        |
| `finance_categories`     | id, user_id, name, kind income/expense, archived_at, version; unique active normalized names per kind/owner                                                                                                                                                   |
| `finance_transactions`   | id, user_id, transaction_date, kind income/expense/transfer/refund/adjustment, positive `amount_minor`, category_id nullable, merchant/payee text, notes, tags, status posted/voided, operation_id, supersedes_id, refund_of_id, version; relationship checks |
| `finance_entries`        | id, user_id, transaction_id, account_id, signed_delta_minor; immutable posted legs; unique owner/tx/account; composite FKs                                                                                                                                    |
| `monthly_budgets`        | id, user_id, month_start first of month, category_id, cap_minor nonnegative, version; unique owner/month/category; overall cap stored separately or via dedicated row                                                                                         |
| `budget_months`          | id, user_id, month_start, overall_cap_minor nullable, version; unique owner/month                                                                                                                                                                             |
| `savings_goals`          | id, user_id, name, target_minor positive, target_date optional, optional designated asset account, archived_at, version                                                                                                                                       |
| `goal_allocations`       | id, user_id, goal_id, allocation_date, signed allocation_minor, optional linked ledger transfer, notes, version; total not below zero; validate links and avoid double attribution                                                                            |
| `recurring_rules`        | id, user_id, name, expected_amount_minor, category_id, optional account_id, cadence and anchor/day handling, valid_from, active_until, version                                                                                                                |
| `bill_occurrences`       | id, user_id, rule_id, due_date, expected_amount_minor, status pending/paid/skipped, payment_transaction_id nullable, version; unique owner/rule/due_date; linked expense same owner and unique for initial single-payment scope                               |
| `reconciliation_records` | id, user_id, account_id, as_of_date, statement_balance_minor, ledger_balance_at_review_minor, optional adjustment_transaction_id, notes, version                                                                                                              |

Indexes: `(user_id, transaction_date DESC, id)`, `(user_id, status, transaction_date)`, `(user_id, account_id)` on legs, owner/date fitness/review indexes, `(user_id, due_date)` bills, `(user_id, month_start)` budgets and `(user_id, goal_id)` allocations. Validate every reference belongs to current owner. For updated labels, the report may show current category/payee label; archive retains historical references. Opening date must precede or equal all associated posted transaction dates; opening amount/date changes are versioned and controlled (once posted history exists, use explicit adjustment rather than rewriting opening balance). A transfer requires two different active accounts in the same currency. Archived accounts/categories remain readable; prevent new entries except an explicit controlled reversal/revision needed to correct history. Existing balance and history remain included in reports; an archive is not a deletion.

### 6.4 Logical relationships

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : owns
  AUTH_USERS ||--|| FITNESS_PROFILES : owns
  AUTH_USERS ||--o{ WORKOUT_SESSIONS : records
  WORKOUT_SESSIONS ||--o{ WORKOUT_SETS : contains
  AUTH_USERS ||--o{ NUTRITION_ENTRIES : records
  AUTH_USERS ||--o{ BODY_MEASUREMENTS : records
  AUTH_USERS ||--o{ HABIT_DAYS : records
  AUTH_USERS ||--o{ WEEKLY_REVIEWS : records
  AUTH_USERS ||--o{ FINANCE_ACCOUNTS : owns
  AUTH_USERS ||--o{ FINANCE_CATEGORIES : owns
  AUTH_USERS ||--o{ FINANCE_TRANSACTIONS : records
  FINANCE_TRANSACTIONS ||--|{ FINANCE_ENTRIES : posts
  FINANCE_ACCOUNTS ||--o{ FINANCE_ENTRIES : receives
  FINANCE_CATEGORIES o|--o{ FINANCE_TRANSACTIONS : classifies
  FINANCE_CATEGORIES ||--o{ MONTHLY_BUDGETS : budgets
  AUTH_USERS ||--o{ SAVINGS_GOALS : sets
  SAVINGS_GOALS ||--o{ GOAL_ALLOCATIONS : earmarks
  AUTH_USERS ||--o{ RECURRING_RULES : schedules
  RECURRING_RULES ||--o{ BILL_OCCURRENCES : creates
```

The schema is a blueprint, not executed SQL. Build and review migrations one phase at a time, with data types, validation constraints, indexes, RLS, grants, audit behavior and transaction tests present in that phase. Avoid creating placeholder tables that can be written before policies exist.

## 7. Ledger rules, calculations and reporting

### 7.1 Accounting behavior

Use a lightweight account-movement ledger, not a full commercial double-entry general ledger. The user enters a positive amount; the system sets signed account movements. Asset balances are usually positive, credit/loan balances usually negative; net worth is their signed sum. A credit-card purchase increases the negative liability, not a cash-account expense in addition to the card expense. One economic event creates one transaction header; entries reflect accounts affected. An opening balance is not income. Leave account numbers, passwords and private banking credentials outside FORM.

| Event                             | Account movements                                     | Income / expense effect              |
| --------------------------------- | ----------------------------------------------------- | ------------------------------------ |
| Salary received ₱20,000           | Bank +20,000                                          | Income +20,000                       |
| Groceries ₱800 paid with e-wallet | E-wallet −800                                         | Expense +800                         |
| Bank to e-wallet ₱2,000           | Bank −2,000; e-wallet +2,000                          | None                                 |
| Credit-card purchase ₱1,200       | Credit card −1,200                                    | Expense +1,200                       |
| Pay credit card ₱1,200 from bank  | Bank −1,200; credit card +1,200                       | None                                 |
| Refund ₱200 of groceries          | Receiving account +200                                | Expense −200; same original category |
| Borrow ₱5,000 into bank           | Loan −5,000; bank +5,000                              | None                                 |
| Repay ₱1,000 loan principal       | Bank −1,000; loan +1,000                              | None                                 |
| Pay ₱100 interest                 | Bank −100 (or liability −100 if charged to loan/card) | Expense +100                         |
| Correct cash discrepancy          | Cash +/− verified difference                          | None; explicitly shown as adjustment |

Synthetic examples only. Amounts in this table are displayed pesos; persisted centavos are exactly 100 times those values. A single purchase or refund records one account entry. An expense refund requires a linked posted original expense, same category, and cumulative refunds not exceeding original amount; receiver may be a different active owner account. Refunds count in the month posted, not retroactively. Disallow voiding/revising the original in a way that leaves active refunds orphaned; explicitly resolve dependent records in a transaction. A transfer has exactly two equal-and-opposite signed entries; fees are separate categorized expenses, not hidden in transfer amount. No entry can be zero. Adjustment has one entry and requires note/reason, positive magnitude with explicit direction. Opening position declared before transactions. Ledger invariants run server-side, with row locks where concurrent related operations can violate a limit.

**Example reconciliation:** starting bank ₱5,000, e-wallet ₱1,000, card −₱500. Add ₱20,000 income, transfer ₱2,000 bank → e-wallet, e-wallet expense ₱800, card expense ₱1,200, bank card payment ₱1,200, e-wallet refund ₱200. Ending bank ₱21,800; e-wallet ₱2,400; card −₱500; net worth ₱23,700; net expenses ₱1,800; net cash flow (income less net expense) ₱18,200; starting net worth ₱5,500. Net worth change reconciles to ₱18,200 without double counting internal movements. This is a test dataset, not user's financial data.

### 7.2 Definitions

| Metric                                        | Definition for a selected period/as-of date                                                                                                                                     |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Account balance                               | Opening signed balance if date >= opening date, plus sum of signed posted entries through inclusive date. No balance before opening date. Include archived accounts in history. |
| Income                                        | Sum of posted income header magnitudes in period                                                                                                                                |
| Gross expense                                 | Sum of posted expense magnitudes in period                                                                                                                                      |
| Net expense                                   | Gross expense minus posted linked expense-refund magnitudes in period; can be negative for a refund-heavy month                                                                 |
| Net cash flow (income less recorded spending) | Income minus net expense; this is a spending surplus/shortfall, not necessarily change in cash on hand, since credit purchases, borrowing, transfers and adjustments may differ |
| Asset and liability position                  | Sum of signed balances over classification; show debt owed as positive outstanding amount for negative liability positions, with overpayment credits separately indicated       |
| Net worth (tracked accounts only)             | Sum of all as-of signed account positions; not an appraisal of untracked assets/liabilities                                                                                     |
| Budget used                                   | Category net expense in selected month; remaining = cap − used; show over-budget as meaningful negative, not clamped                                                            |
| Goal progress                                 | Sum of confirmed signed allocations / goal target; label earmarked, not saved cash unless owner has actually set it aside; no implicit balance changes                          |
| Due/overdue bills                             | Pending occurrence due on or before chosen date, sorted by due date; no duplicate occurrence; paid only when linked eligible transaction posted                                 |
| Training completion                           | Completed logs for scheduled sessions divided by scheduled sessions in selected time range; show annual target separately from elapsed schedule                                 |

Cash-account movement reports can be added as a separate measure (sum of cash/bank/e-wallet movements), never conflated with income less expense. Display report scope, currency and date filters. Use exact server aggregate or validated client aggregation over complete query results; don't compute totals from only the first page. Query period using start-inclusive/end-exclusive local dates and sort transaction list by date and stable ID. Category changes and corrections recompute reports from actual entries. No hardcoded personal salary, balance, budget or targets.

### 7.3 Goal and recurring behavior

- Goals are earmarking records, not financial transactions. User may link a qualifying actual transfer to one goal; it cannot fund several goals twice under the initial single-allocation model. Manual allocations are clearly labeled and no balance is modified. Withdrawals decrease goal progress; block negative allocation totals. Goal target dates are planning dates, not promises. If linked transaction is voided, block until owner resolves the allocation or atomically reverse it.
- Recurring rules use an anchor date. Weekly cadence preserves weekday; monthly uses anchor day, clamped to last calendar day when unavailable; yearly clamps February 29 to February 28 in non-leap years. Generate bounded upcoming horizon on opening/refresh; upsert using unique rule/due date. A changed rule only revises future unpaid occurrences after explicit confirmation; paid history retained. Mark-paid accepts a posted eligible expense and shows actual vs expected; a void/payment edit must explicitly reopen or relink bill. Initially one payment transaction per occurrence; split/partial payments and automatic debit are deferred. Recurring credit-card principal dues can be represented with debt reminders in a later expanded payment-link model; no expense is recorded merely because debt principal is repaid.

## 8. API and repository contract

An API service is not a separate internet server in v3. The Supabase client accesses Data API and PostgreSQL RPC over HTTPS. Read scoped tables/views with explicit columns, date ranges and pagination; rely on RLS rather than trusting a user_id filter. Versioned financial mutations must be SQL functions, not multi-call client workflows. Return consistent typed result/error status, record id, committed version and transaction result; avoid returning raw internal errors. RPC inputs use validated owner-independent references; derive owner from auth context, never trust a submitted user_id. Functions participating in owner-only multirow write or restore operate in a single DB transaction.

| Interface (logical names)                                                                  | Contract                                                                                                                                                                                                         |
| ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `getProfile`, `saveProfile(expectedVersion)`                                               | Owner profile and fitness settings; validated update, conflict check                                                                                                                                             |
| `loadFitness(period)`, `saveWorkout(session, sets, expectedVersion, opId)`                 | Load compatible view model; fully atomic workout + sets; no incomplete saved sets                                                                                                                                |
| `saveMeal`, `deleteMeal`, `saveMeasurements`, `saveHabits`, `saveReview`                   | Owner writes with version/op ID, validation; read-back on success                                                                                                                                                |
| `listAccounts`, `listTransactions(filters, cursor)`                                        | Owner-only reads; stable cursor; include archived accounts in appropriate reports                                                                                                                                |
| `createAccount`, `updateAccount`, `archiveAccount`                                         | Opening date/balance rules, version control and ownership                                                                                                                                                        |
| `post_transaction(payload, op_id)`                                                         | Validate and atomically insert header + exact posting legs; idempotent response for same op/payload                                                                                                              |
| `revise_transaction(id, expected_version, payload, op_id)`                                 | Lock current header, check dependencies and version; atomically void original and append replacement linked to original; no intermediate invalid balance                                                         |
| `void_transaction(id, expected_version, op_id)`                                            | Lock & validate dependencies, mark voided, retain history; reports exclude voided entirely                                                                                                                       |
| `finance_summary(period, as_of)`                                                           | Owner-only complete aggregate; match definitions; exact money serialization                                                                                                                                      |
| `saveBudget`, `saveGoalAllocation`, `generateBills`, `linkBillPayment`, `reconcileAccount` | Versioned and idempotent with atomic links and invariant checks                                                                                                                                                  |
| `previewImport(versionedPayload)`                                                          | Local and server validation before commit; no records modified                                                                                                                                                   |
| `commitImport(payload, resolutions, opId)`                                                 | Transactional, owner-validated import; deterministic identity mapping, replay-safe; fail without partial write                                                                                                   |
| `exportAll`, `exportFitnessV1`, `exportTransactionsCSV`                                    | Consistent owner-only snapshots; JSON v3, v1 fitness, CSV transaction summary. Large exports may need paginated snapshot strategy; do not claim atomic snapshot across different requests without implementation |
| `purgeOwnerData`                                                                           | Explicit re-authenticated destructive action; preserve neither live health nor finance rows/audit content; document backups' retention and separate account-removal admin workflow                               |

Direct mutation privileges for posted financial headers/legs are revoked for `anon`/`authenticated`; use carefully hardened `SECURITY DEFINER` functions only where required (ledger write, atomic import, purge) with explicit `auth.uid()` checks and owner references, fixed empty `search_path` and schema-qualified object names, safe input validation, revoke execute from PUBLIC/anon, targeted authenticated grants, no dynamic SQL from user input, and tests for cross-owner attempts. Default to security-invoker for read/ordinary operations and use owner-scoped RLS; any exposed aggregate view must be security invoker or otherwise proven owner-filtered. Prefer ordinary RLS with protected server-assigned columns on simple tables. Test PostgREST and RPC from the actual client, not merely SQL as project admin. A definer function can bypass RLS; its explicit ownership/security checks are critical. Do not expose unrestricted admin operations. Keep migrations under review.

## 9. Privacy, authentication, migration and operational security

### 9.1 Authentication design and trade-offs

Supabase JS defaults to persistent browser storage; for a static frontend holding private health and finance data, choose memory-only auth (`persistSession:false`, `autoRefreshToken:true`, `detectSessionInUrl:false`) with email OTP code verification. The code template uses `{{ .Token }}` rather than a magic-link URL. Verify current options and the email auth flow in development. Disable public signup both server-side and in sign-in call (`shouldCreateUser:false`); provision and verify the owner's account through an authenticated admin-managed process, with no hardcoded owner email in public source. Rate-limit OTP, give neutral failure text, test expiry/resend/incorrect codes, and test deliverability to the owner's inbox before release. Default Supabase SMTP is limited and not intended for production; use a suitable production mail configuration if needed. Confirm cost/availability first. Use a short reasonable verification-code lifetime according to provider settings and ensure the owner protects the email account (prefer email MFA). Never store or log OTPs.

Memory-only sessions deliberately require sign-in again after full reload or closing the tab; a live tab can refresh its token while open. This is a privacy-first compromise for GitHub Pages: synchronized data survives sign-out, while durable tokens/private data are not placed in browser storage. Multiple tabs/devices sign in independently. Browser-side scripts can still access active data/tokens while open, so memory-only auth is not immunity from XSS. If persistent convenience becomes mandatory, evaluate a same-origin backend-for-frontend with secure HttpOnly cookies and revised hosting/security design; do not casually turn on localStorage auth for this project. Add sign-out/lock, optional inactivity lock after testing, and clear private state when session expires. Account recovery is owner-controlled through the verified email and Supabase project admin, not a homemade password reset. Email OTP is not a second independent factor. If additional MFA is desired, design and test it separately.

### 9.2 Access control and data protection

- RLS enabled for every exposed personal table from creation. Policies use `auth.uid() IS NOT NULL AND auth.uid() = user_id`; SELECT/UPDATE/DELETE `USING`, INSERT/UPDATE `WITH CHECK`; per table choose least privilege. Public/anon read/write no personal data. Never allow owner_id to change through an update; guard ownership and references in DB. Prefer explicit grants and revoke defaults. Shared static templates can be bundled publicly and contain no private info.
- Browser env: `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` only. Build variables become visible in static JS. Never place `service_role`, secret key, DB password, SMTP credentials or admin API tokens in Vite variables, public code, Actions logs or client. Keep privileged operations server/admin only; rotate credentials if leaked. Do not use personal data in screenshots, test fixtures or analytics.
- HTTPS end-to-end to the platform; rely on provider documented storage protections, verify project configuration/region. No promise of end-to-end encryption; provider/admin-level access and downloaded backups are separate risks. Keep project/member access minimal, enable MFA on GitHub, Supabase and owner email. Cloud provider region and service plans are owner choices. The new Supabase project is separate from Dulugan ng Bayan.
- Never write cloud fitness/finance records, session tokens or sensitive drafts to localStorage, IndexedDB, URLs, service-worker caches or diagnostic logs. Legacy data may still exist in old browser origin; import only with consent and do not delete automatically. Theme/non-sensitive preference may be persisted locally. Use no third-party trackers/fonts/scripts unless reviewed; render text safely and avoid Svelte `{@html}` for user content. Review dependencies; test URL handling and upload limits. Use a tested restrictive meta CSP where compatible; static Pages may not allow custom security headers. Use distinct origin/custom domain if needed; multiple Pages repositories on the same `github.io` host can be same origin. A dedicated origin plus backend is a future hardening option.
- Log minimal operation metadata, not full payloads. Redact personal financial and health values from error reports. Owner can export and purge their own records; purge requires fresh verification and confirmation. Document actual historical backup retention and restore implications, not promise instant removal from platform backups. Account deletion itself requires Supabase Auth admin flow; never expose admin key in browser. Consider provider retention, data access, incident procedure and relevant privacy obligations if offering to others later.

### 9.3 Legacy migration: v1 → cloud

Existing v1 object shape: `{version:1, profile:{...}, workouts:{date:{type,setCount,completed,notes,exercises}}, nutrition:{date:[{name,meal,kcal,protein,carbs,fat}]}, habits:{date:{checked,walk,sleep,notes}}, measurements:{date:{weight,waist,chest,shoulders,arms,thigh,calf,notes}}, reviews:{date:{strength,recovery,nutrition,next}}}`. `core.clean()` normalizes valid values and may drop unsupported dates/fields or invalid rows; migration preview must report normalization and discarded fields rather than silently hiding them. Source v1 client imposes 5 MB upload limit; retain that limit initially and validate object depth/shape/record counts before network payload.

| Source               | Destination / mapping                                                                                                                                                                         |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `profile`            | Name to profiles; age, height (cm), startWeight, goal/experience/equipment and optional nutrition targets to fitness_profiles; blank → null                                                   |
| `workouts[date]`     | Session with exact date, actual routine, setCount, completed and notes; exercises map by stable exercise id + one-based set index; `reps` interpreted using template unit (seconds for plank) |
| `nutrition[date][]`  | Individual ordered entries with all optional macro fields; identical meals may be genuine distinct records                                                                                    |
| `habits[date]`       | checked keys, walk, sleep, notes; date unique                                                                                                                                                 |
| `measurements[date]` | Exact measurement values and note; retain null vs numeric 0 where valid                                                                                                                       |
| `reviews[date]`      | Exact date, fields preserved; derived Monday week_start does not collapse duplicate week reviews                                                                                              |

**Migration procedure:**

1. Export private JSON in existing Settings and keep a second secure copy. Record counts in source app; test old restore separately with synthetic or duplicate backup copy. Do not include backup in repository.
2. Sign in on new app. Choose importer and file; show explicit destination verified account (masked display/email). Never auto-upload a localStorage journal merely because the key exists on same origin. If offered, same-origin import requires equivalent consent/preview.
3. Parse safely, inspect raw values, use v1 `clean()` plus detailed validation; show valid dates/counts, blank/normalized values and dropped/unsupported entries; invalid/oversized version rejected, no writes. Compare to current cloud rows. Empty default profile fields must not clobber configured cloud profile.
4. Determine stable import identity: hash canonical payload and deterministic source row IDs (date for date-keyed rows; order/occurrence fingerprint for meal entries). Repeating same backup does not duplicate. For a different snapshot, compare same date's ordered meal set; require review of differences/duplicates, never silently append or merge ambiguous identical meals. Present identical rows (skip), new rows (insert), differing existing rows (keep cloud by default; explicitly review replacement). Do not delete cloud-only rows by omission. Reject conflict changed after preview unless re-previewed; check expected versions on commit.
5. Commit atomic RPC with operation ID, size/count limits, owner checks and import-batch metadata. For payload exceeding tested transaction limits, reject or design staged server-side atomic workflow separately; no partial success disguised as complete. No raw backup in audit table.
6. Read back counts, completed workout total, sampled sets/notes/macros/measurement and compare canonical v1 fitness export with expected merged model. Show a reconciliation report. Confirm original old app/source backup remains untouched.
7. Verify on second device. Export v3 JSON and perform restore test with synthetic data on isolated environment. Only after explicit owner confirmation consider removing old browser data via original app; make clear this deletes only that local copy, not cloud.

**v3 portable backup:** top-level `schema_version:3`, export timestamp, data format version, currency, data sections for profile/fitness/finance/review and stable row IDs/links; no secrets, sessions or raw auth identities used as new ownership. Source ownership is never trusted; bind imported records to authenticated destination and remap IDs/relationships as necessary, validated against composite FKs. Preserve ledger history/void revisions, opening balances, goal and bill links, all optional v1-compatible fields. Validate graph integrity, report totals and counts. Restrict full v3 restore initially to an empty destination or identical idempotent replay; otherwise require a separately designed merge preview (no blanket replacement). Owner can export fitness-only legacy v1 when representable, with warning that finance/cloud metadata are omitted. CSV exports are transaction-oriented, not complete restore files; protect formula-like values (leading =,+,-,@, tab/control) in user-entered text fields and quote correctly. Store exports in owner-controlled protected storage; downloaded plain JSON/CSV is sensitive, not encrypted merely because it came from the cloud.

### 9.4 Backup and recovery / rollback

- Before schema upgrade and periodically, export all owner data and store it privately. Confirm available Supabase plan backup/restore facilities; the free plan may require manual `supabase db dump` / suitable provider-documented backups and separately handling auth/config if necessary. Backup restoration is not automatic or guaranteed; rehearse on isolated environment, and confirm that backup contains required schema/data without exposing secrets. Never commit dumps or auth data. Document exact steps for chosen plan.
- Initial operational target: owner weekly backup and before major migration; target at most one week of lost records in a worst-case independent restore if no more recent usable backup exists. Not a provider SLA. Verify restoration time and adjust with actual deployment.
- Release rollback: retain tagged v2 frontend and private backup. Frontend redeploy prior known-compatible version; forward-fix DB migrations rather than destructive rollback. For schema changes, maintain backward-compatible additive migration, backup, test against existing app, then deploy frontend; do not drop columns until separate reviewed migration. If v3 cloud is unavailable, show clear offline/not saved status; use legacy app only as deliberate temporary fallback and reconcile manually via an export/import preview. Never reset remote database using local dev reset commands.
- Incident checklist: stop writes/disable affected deployment if data exposure suspected, revoke leaked keys and sessions as applicable, inspect logs with minimal disclosure, assess impacted records/users, restore verified backup or forward-fix, document changes. Contact provider/support and fulfill applicable obligations if expanded beyond personal use.

## 10. Non-functional requirements and test plan

| ID                      | Requirement and release check                                                                                                                                                                                                                                 |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| NFR-01 Access isolation | Two synthetic authenticated users plus anon: all cross-owner/anon SELECT/INSERT/UPDATE/DELETE and protected RPC attempts fail or return no rows. Try forged owner IDs, foreign keys and guessed URLs. No privilege escalation via exposed views or functions. |
| NFR-02 Privacy          | Signed-out network responses expose no private data; inspect bundle/env, logs, URLs, browser storage and caches; no service keys, real fixtures, raw tokens or cloud data persist. User switching/sign-out clears memory and in-flight results.               |
| NFR-03 Integrity        | Transaction posting is all-or-nothing; concurrent same operation is idempotent; mismatched payload rejected; version conflicts handled; exact centavos and constraints enforced.                                                                              |
| NFR-04 Correctness      | Existing 14 fitness tests retain pass; migrated data round-trips. Ledger tests cover transfer, refund, archive, credit repayment, debt draw/repay, adjustment, revision/void, dates, category sums, report paging and balance reconciliation.                 |
| NFR-05 Reliability      | Test network interruption, timeout-after-commit, refresh/focus, failed OTP, expired session, reload, duplicate form click and two-device conflict. No unsaved state presented as saved.                                                                       |
| NFR-06 Accessibility    | Mobile/desktop at representative 360, 390, 768, 1280px; WCAG 2.2 AA-oriented checks, keyboard, focus, contrast, readable totals, reduced motion, form error handling and no unintended horizontal overflow.                                                   |
| NFR-07 Performance      | Test on typical phone and network: target app shell usable within 3s under representative test conditions and quick-add acknowledgment under 2s on normal connection; measure rather than guarantee. Paginate and index; avoid large unbounded queries.       |
| NFR-08 Recovery         | Validate v1 import, conflict preview, repeat import, v3 export, restore on empty isolated test destination and read-back; documented backup frequency and rollback.                                                                                           |
| NFR-09 Maintainability  | Split data/domain/UI, migrations versioned, tests in CI, no undocumented destructive operations; dependency/audit checks at milestone; documented setup and environment choices.                                                                              |
| NFR-10 Usability        | No required body target or finance ratio; date/time locale correct; all currency totals exact and visibly scoped; missing data clearly distinct from zero; private data only after auth and secure release gate.                                              |

**Representative financial test cases:**

- Parse `0.01`, `123.45`, negative/zero/too many decimal places and unsafe magnitudes correctly; aggregate safely; display rounded output only from exact values.
- Synthetic example in §7 reconciles exactly; bank-to-wallet and credit repayment leave expense unchanged. Opening balance/adjustments excluded from income and expense. Loans draw/repay principal do not inflate spending. Partial refund, multiple refunds cap, cross-month refund and refund dependency handling.
- Reject transfer to same account, invalid kind/category, dates before opening, archived account new posting, negative entered amount, arbitrary user_id, foreign category/account/refund IDs. Manual goal contribution has no ledger impact. Duplicate recurring dates are rejected (month ends and leap day included).
- Concurrent revision conflict returns current server data; void-and-replace history produces one current active transaction; failure midway rolls back; retry timed-out op produces no duplicates. Budget actual and net worth totals include all relevant pages. Reconcile statement difference with explicitly confirmed adjustment only.
- Malformed/oversized v1 and v3 files rejected with no changes; blank vs 0 preserved, repeated meals survive, source untouched, conflicting source data reviewed. CSV text formula injection protection tested.

**Security release gate (mandatory before real user data):** isolated two-user RLS tests, anon tests, atomic RPC tests including definer ownership checks, no secrets in build, owner login deliverable/configured, no public signup, no persistent private browser cache, confirmed TLS/redirect settings, tested import/export/restore and data deletion behavior, GitHub CI pass, production environment verified, no real sample fixtures. Finish privacy/security checklist before inviting owner. Browser test on phone and computer with synthetic records first. A successful Vite build alone is not release acceptance.

## 11. Development roadmap and milestone gates

Work sequentially. Each step should have exact file paths, complete copy-paste implementation, minimal necessary checks, then consolidate wider security tests, documentation and Git verification at milestone gates. No calendar promises; durations depend on owner availability and environment. Treat phases as deliverables, not a waterfall that delays authorization testing. Commit only verified work; use a branch per milestone and controlled merge.

| Phase                      | Step range     | Deliverables                                                                                                                          | Completion gate                                                                                                                                          |
| -------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0 — Preserve baseline      | LO-00.1–00.4   | Confirm repo/workspace, archive v2, backup policy, baseline tag, blueprint in docs                                                    | 14/14 existing tests, build pass, clean branch/rollback source, no real backup in Git                                                                    |
| 1 — App foundation         | LO-01.1–01.5   | Module nav, reusable UI, responsive Life OS shell, synthetic data demo, env templates, test setup                                     | Existing fitness workflow unchanged; mobile nav and deep hash links work; no real cloud writes                                                           |
| 2 — Cloud & security       | LO-02.1–02.7   | New Supabase project or isolated dev stack, SQL migrations/roles/RLS, auth OTP, sign-out, profile, sync status, security tests        | Separate project; verified owner-only login; no anon/cross-owner access; no persistent tokens; synthetic two-device sync, no real data                   |
| 3 — Cloud fitness          | LO-03.1–03.6   | Fitness repository/adapter, sessions/sets, nutrition, measurements, habits/reviews, v1 migration and fitness export                   | All 14 baseline tests + new tests; v1 round-trip, import idempotence/conflicts and rollback; two-device verification; real data only after security gate |
| 4 — Financial core         | LO-04.1–04.7   | Money helpers; accounts/categories; ledger tables/RPC; quick-add/history; filters/balances; monthly summary; finance export           | Exact ledger tests, atomic and RLS checks, no double count; mobile quick-add and cloud sync with synthetic data                                          |
| 5 — Planning & obligations | LO-05.1–05.6   | Budgets, savings goals, recurring bills, debt overview, reconciliation, reports                                                       | Budget/refund/calendar and linked dependency tests; allocations not transactions; user review of UX                                                      |
| 6 — Life dashboard         | LO-06.1–06.4   | Combined overview, fitness spending filters, weekly/monthly/year-end review, reports/empty states                                     | Every widget matches underlying source; mobile/desktop complete workflows; no invented metrics                                                           |
| 7 — Release and operation  | LO-07.1–07.6   | Full v3 backup, restore/purge, integration/security tests, hosting setup, deployment, recovery docs and private beta                  | All release gate tests, production smoke test, cross-device login, backup/recovery rehearsal, owner sign-off                                             |
| 8 — Optional future        | Separate scope | CSV import, receipt storage/OCR, custom multi-year routines, persistent session via BFF, projects/career, offline sync, notifications | Separate consent/security/privacy assessment and feature requirements                                                                                    |

### 11.1 Work packages in implementation order

- **LO-00.1** locate original Svelte workspace/repo, verify no unresolved changes; review blueprint. **00.2** baseline tests/build; **00.3** archive/tag and branch; **00.4** add blueprint to `docs/`, decide preserve original live deployment or upgrade same repo later.
- **LO-01.1** structure and shared tokens; **01.2** navigation and legacy aliases; **01.3** integrated shell/empty states with synthetic fixtures; **01.4** common validation/status components; **01.5** regression/accessible responsive testing and milestone commit.
- **LO-02.1** verify Node and install Supabase tooling, decide local Docker or dedicated test project; **02.2** create separate project/env; **02.3** SQL profile and ownership scaffolding; **02.4** configure OTP/owner provisioning/SMTP; **02.5** session guard, clear state and cloud status; **02.6** two-user and anon tests; **02.7** security milestone review.
- **LO-03.1** map fitness data schema and constraints; **03.2** implement cloud workout atomic writes; **03.3** all remaining fitness repositories and safe loaded model; **03.4** v1 preview and atomic import; **03.5** v1 export/round-trip and two-device tests; **03.6** gate/review fitness feature parity.
- **LO-04.1** centavos and accounting unit tests; **04.2** account/category tables/UI; **04.3** transaction and entries DDL/RLS; **04.4** post/revise/void/refund RPC tests; **04.5** create/edit/filter history and quick add; **04.6** balances and reports/export; **04.7** ledger/browser/security milestone review.
- **LO-05.1** category budgets; **05.2** goal allocations; **05.3** recurring rules/occurrences; **05.4** debt and reconciliation; **05.5** analytics; **05.6** integration and milestone review.
- **LO-06.1** Today/dashboard cards from canonical sources; **06.2** category-based fitness costs; **06.3** reviews and date scope; **06.4** end-to-end workflow and UX review.
- **LO-07.1** export/import v3 graph and privacy controls; **07.2** backup/restore and purge rehearsal; **07.3** dependency/accessibility/security checks; **07.4** production env/GitHub Pages workflow; **07.5** synthetic production smoke tests; **07.6** owner approval, private migration/launch and maintenance checklist.

### 11.2 First concrete step: LO-00.1 (Windows / VS Code)

Open the actual extracted Svelte folder. Previous README suggests `C:\Development\fitness-2027-svelte`; adjust to your real location. Do not use your Dulugan ng Bayan folder. If not yet extracted, use the original `FORM_2027_Svelte_Edition.zip` first. Do not run `git init`, tag, create branch, overwrite files or push until `git status` confirms repository state and owner approves any structural choice.

```powershell
Set-Location C:\Development\fitness-2027-svelte
Get-Location
Get-ChildItem
node -v
npm -v
git status
git remote -v
```

Then, after verifying the correct folder and compatible Node version:

```powershell
npm ci
npm test
npm run build
```

Expected: `package.json` v2.0.0, original `src/lib/core.js`, `src/lib/store.js`, clean or understood repo state, 14 baseline tests pass, Vite production build succeeds. If existing repo is not under Git, report that before initializing; if working tree is dirty, preserve and review changes first. If correct/clean, next step can tag baseline and create separate branch. If the existing app is live and must remain unchanged, choose intentionally separate repository/preview hosting and retain original deployment. Existing ZIP stays unchanged regardless. Ask owner to share only non-sensitive command results, never backups, .env, personal records or credentials.

## 12. Deployment and maintenance runbook outline

1. **Development:** `npm ci`, `npm run dev`, local/test environment with synthetic users. Schema migration files versioned in Git. Use documented CLI local workflow and test migration application; do not run remote destructive reset. If separate dev project, keep production env isolated.
2. **Production preparation:** new Supabase project owned by Kevin, region and plan confirmed, verified auth access/email delivery, reviewed and applied migrations from correct project reference, no seed/test users in production. Set allowed app URL(s) precisely wherever redirect configuration is relevant (code-based OTP does not rely on callback URL). Add only public frontend URL/key to GitHub build variables; check generated dist and absence of secrets. If repository is public on Free Pages, source and static site are public by design.
3. **CI:** install exact lockfile on Node 24, test domain + RLS/RPC tests in isolated test environment, build, browser smoke test where configured. Require successful checks before merge; deploy `dist/` through Pages Actions only from approved main branch. Keep previous deployment reference and release tag. Review public build and relative asset paths.
4. **Verification:** use exact deployed URL from repository Settings → Pages; test sign-in, sign-out, expire/refresh, mobile and desktop. Verify no private data signed out; with synthetic transactions test report/revision/restore. Only after owner accepts gates migrate private journal and enter finances. No deployment URL is promised until project/repo actually configured. Never expose private backup file on Pages.
5. **Maintenance:** periodic owner JSON export, monthly verify balances and reconciliation, check project quotas/delivery, review updates and test before bumping dependencies, audit policies and new tables at milestones. Monitor only operational health without raw data. Document rollback and support process. If plan/delivery constraints impair reliability, discuss alternatives and costs with owner first.

### 12.1 Open decisions and risks

| Item                                     | Default / mitigation                                                                                                                                                                                                  |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Existing GitHub repo state/live URL      | Unknown: verify LO-00.1, never assume it was deployed. Preserve original and choose branch/fork intentionally.                                                                                                        |
| Actual Supabase project, region and plan | Not created; choose new separate project after setup discussion; verify cost, inactivity policy, backup/restore and quotas at that time.                                                                              |
| Authentication convenience               | Memory-only session means full reload/close requires code again. Privacy-first recommendation, not explicitly selected by user; review during Phase 2. Persistent access would require separate BFF/hosting decision. |
| OTP delivery                             | Verify delivery to the provisioned email, rate limits, templates and SMTP configuration; no promise of free production mail.                                                                                          |
| Static hosting limitations               | No backend cookie layer or guaranteed custom response security headers. Distinct origin and BFF are future options; no client-side secret.                                                                            |
| Offline access                           | No cloud mutations while disconnected; no persistent drafts. Future offline mode needs encrypted/device-aware design and merge testing.                                                                               |
| Legacy migration                         | Backups may contain malformed/duplicate/changed data; preview, conflict resolution, atomic commit, read-back; never erase source.                                                                                     |
| Scope growth                             | Implement P0 security and fitness first, finance ledger before advanced features, defer bank sync/receipts/career modules.                                                                                            |
| Cloud privacy                            | Service/admin access and provider backup retention differ from end-to-end encryption; protect account, reduce data, test policies and recovery.                                                                       |
| Time/cost                                | No promises of delivery date, usage quotas or zero cost; verify requirements and review at gates.                                                                                                                     |

## 13. Reference documentation (verified for architecture)

Official documentation to consult again during implementation because platform behaviors/versions may change:

- Supabase JS initialization (session persistence/refresh options): https://supabase.com/docs/reference/javascript/initializing
- Supabase JS Auth overview: https://supabase.com/docs/reference/javascript/auth
- Supabase passwordless email sign-in (OTP template and verification): https://supabase.com/docs/guides/auth/auth-email-passwordless
- Supabase custom SMTP and default service restrictions: https://supabase.com/docs/guides/auth/auth-smtp
- Supabase row-level security and policy design: https://supabase.com/docs/guides/database/postgres/row-level-security
- Supabase securing data: https://supabase.com/docs/guides/database/secure-data
- Supabase local development: https://supabase.com/docs/guides/local-development
- Supabase backup options: https://supabase.com/docs/guides/platform/backups
- Supabase redirect URLs: https://supabase.com/docs/guides/auth/redirect-urls
- Vite static deployment / GitHub Pages: https://vite.dev/guide/static-deploy.html
- OWASP Session Management Cheat Sheet (browser token storage cautions): https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html

**Planning sign-off:** Option B selected. Blueprint proposes the implementation details above for review; no cloud resources, production migrations, commits, deployment, or private data transfer have been performed. The original Svelte application remains the baseline. Next milestone: LO-00.1.
