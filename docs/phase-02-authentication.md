# FORM Life OS — Phase 2: Authentication and Supabase Foundation

**Checkpoint:** LO-02.6 | **Branch:** `feat/life-os-foundation`
**Scope:** Local development; cloud synchronization and production deployment are not implemented by this phase.

## Completed implementation

| ID | Scope |
| --- | --- |
| LO-02.1 | Docker, Supabase CLI and JavaScript client |
| LO-02.2 | Isolated local FORM stack and environment configuration |
| LO-02.3 | Profile and fitness profile database foundation; ownership policies and database tests |
| LO-02.4 | Provisioned-owner passwordless email OTP; public signup disabled |
| LO-02.5 | Svelte sign-in UI, session controller, protected application shell, explicit local journal opening and sign-out |
| LO-02.6 | Consolidated checks, environment review, OTP compilation regression test and feature-branch checkpoint (pending final local verification and commit) |

## Local setup

The FORM stack uses its own local ports, separate from Dulugan ng Bayan.

| Service | Local address |
| --- | --- |
| API | http://127.0.0.1:15321 |
| Database | 127.0.0.1:15322 |
| Studio | http://127.0.0.1:15323 |
| Mailpit | http://127.0.0.1:15324 |

From the repository root, run `npm ci` and `npx supabase start`. Do not reset the local database as a routine checkpoint. If the project was already running, use `npx supabase status` locally; its output may include credentials, so do not share it. For fresh setup, provision a synthetic local owner through the established local-only procedure before running OTP tests.

Configure `.env.local` using the FORM API URL and the local publishable key. The example file should contain placeholders only. Keep `.env.local`, backups, tokens, passwords and privileged keys out of commits. The browser bundle may contain the publishable key, but not a database password, privileged secret key, or service-role token. RLS and least-privilege database grants are the cloud data access boundary, not JavaScript routing.

## Authentication and data boundaries

- The local Auth server rejects public email/password and OTP registration. The email provider stays enabled for the authorized owner. Anonymous sign-ins are disabled.
- The client requests OTP with account creation disabled. It verifies the server identity before granting access to the app shell.
- Authentication sessions are currently memory-only; refresh/reload requires signing in again.
- Sign-out locks the interface and clears the in-memory journal. Unconfirmed sign-out remains locked.
- The UI gate does not encrypt or protect existing unencrypted localStorage against someone with access to the browser profile.
- The browser-local v1 journal is not read until the authenticated user explicitly opens their own local journal. Its original storage key and schema are preserved. No fitness or financial journal data is synchronized yet.
- No real private records should be introduced into local synthetic tests, Git or Mailpit.
- The previously corrected OTP input uses a literal six-digit regex expression: `pattern={'[0-9]{6}'}`. A compilation-level regression test detects the original Svelte interpolation problem.

## Verification record

Previously confirmed by the project owner:

- JavaScript: 52/52 tests passed after adding the sign-in feature.
- Database: 38/38 pgTAP assertions passed on the local FORM database.
- Authentication smoke test: 6/6 passed on the provisioned synthetic local owner.
- Production-mode Vite build succeeded with the installed Supabase client.
- Manual verification: correct OTP acceptance, successful login, fitness dashboard opens, previous records retained, sign-out works, and signed-out direct-route access is denied.

LO-02.6 adds one JavaScript regression test. The final checkpoint expects 53 JavaScript tests, 38 database assertions and 6 authentication smoke checks (97 combined, not one test suite). Re-run the checks before closing the milestone.

```cmd
npm test
npm run build
npx supabase test db
node --env-file=.env.local scripts/local-auth-smoke.mjs
node scripts/phase2-env-check.mjs
npm audit
```

Only enter OTPs into the intended local UI or terminal. Do not paste codes, keys, URLs containing credentials, or personal records into a chat or GitHub.

The environment helper checks Vite's effective development/production variables for the **local** endpoint, the publishable-key format, Git ignore rules and indexed filenames, and a few common secret patterns in indexed text files. It is not a comprehensive secret scanner or production audit. It must be run again after staging. The Windows checkout and actual local Supabase stack are the source of final verification.

## Commit and release boundary

Review the staged path list and diffs locally. Do not share secret-bearing diffs. Stop and remediate if the environment check fails or npm audit identifies an unresolved material vulnerability. If a real confidential credential was committed or published, revoke/rotate it; removing it from the current file alone is not enough.

Commit and push only the feature branch. Keep the existing `main` branch and `v2.0.0-fitness` tag unchanged. Do not deploy from this checkpoint or run a production migration. A hosted Supabase project, hosted Auth settings, migration deployment, production environment configuration, authorization tests and a data migration/sync plan are separate work.

## Next phase: cloud-synchronized data layer

Define owned data models and migration strategy; test RLS across accounts; build data-access repositories and synchronization; validate backup/import behavior, offline and error states, and conflict handling. Retain the browser-local journal until informed migration and integrity checks succeed. Do not automatically upload data at sign-in.

## Reference documentation

- Supabase API keys: https://supabase.com/docs/guides/getting-started/api-keys
- Supabase data security: https://supabase.com/docs/guides/database/secure-data
- Vite environment variables: https://vite.dev/guide/env-and-mode
