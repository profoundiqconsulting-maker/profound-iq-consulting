# Auth Portal Unification — Migration Checklist

Scope: `user_portals` enrollment model, session migration, minimalist
unified `/auth` page. Adapted to this repo's stack (Drizzle/MySQL, Vite +
React, tRPC, Vitest) — there is no Prisma/Next.js surface to change.

## What shipped in code

- `drizzle/schema.ts`: new `portals` (slug PK, label) and `user_portals`
  (userOpenId, portalSlug, role default `learner`, `invited_at`,
  `accepted_at`, unique per user+portal) tables.
- `drizzle/0085_user_portals.sql`: creates both tables, adds indexes, and
  seeds the five portal slugs (`junior`, `senior`, `tertiary`,
  `professional`, `organisation`).
- `server/db.ts`: `enrollUserPortal()` (idempotent upsert) and
  `getUserPortals(openId)`.
- `server/routers.ts`:
  - `auth.register` validates the portal slug and enrolls the new user
    (with `acceptedAt`, role from staff invitation when present).
  - `auth.login` and `auth.me` return `portals` enrollments on the user.
  - `auth.checkEmailAvailability` backs the debounced inline email check.
- `client/src/pages/Auth.tsx`: minimalist single-column flow — sign-in by
  default, inline create-account toggle, portal picker during
  registration, and a portal-selection step after sign-in **only** when
  the account is enrolled in more than one portal.
- `client/src/_core/hooks/useAuth.ts` exposes `portals`, `hasPortal`,
  `primaryPortal`; `usePortal.ts` resolves the persisted active portal.
- `scripts/backfill-user-portals.ts`: dry-run by default; `--apply`
  enrolls users from a legacy `users.portal` column when present, or from
  `--portal=<slug>` for users with no enrollment yet.

## Staging checklist

1. Deploy code, then run `npx drizzle-kit migrate` (applies `0085`).
2. Verify seeds: `SELECT slug, label FROM portals;` — expect 5 rows.
3. Run the backfill dry-run:
   `npx tsx scripts/backfill-user-portals.ts`
   Review `plannedInserts`; apply with `--apply` (add `--portal=senior`
   etc. only if operators want a default enrollment for legacy users).
4. Smoke test in a browser:
   - Register with a portal selected → lands on that portal home;
     `SELECT * FROM user_portals WHERE userOpenId = '...';` shows the row
     with `acceptedAt` set.
   - Sign out, sign in again → single-portal account lands directly;
     enroll the same user in a second portal (backfill script or SQL),
     sign in again → portal-selection step appears.
   - Guest checkout registration (`/auth?mode=register&course=...`)
     still completes inline enrollment.
5. Run tests: `npx vitest run tests/auth shared/courseEnrollmentUx.test.ts shared/profileAuthUx.test.ts`.
6. Optional DB integration suite (disposable database only):
   `AUTH_INTEGRATION_TEST=1 npx vitest run tests/auth/authPortals.integration.test.ts`

## Production checklist

1. **Session/token handling**: `0085` is purely additive — existing
   `user_sessions` rows and session cookies remain valid, so nobody is
   logged out by the migration. If a forced re-authentication is wanted
   at cutover, revoke sessions explicitly after deploying:
   `UPDATE user_sessions SET revokedAt = NOW() WHERE revokedAt IS NULL;`
   (users then sign in again; new sessions record against the new model.)
   There is no separate refresh-token table in this stack — the session
   cookie + `user_sessions` row are the refresh mechanism.
2. Run `npx drizzle-kit migrate` in the deploy pipeline (or manually
   before restarting the server with the new code).
3. Backfill dry-run → review → `--apply`. Existing users without a legacy
   portal value stay unenrolled and land on `/portal` after sign-in until
   enrolled; that is intentional (no guessed enrollments).
4. Confirm `portals` seed rows (5) and spot-check `user_portals` counts.
5. Smoke test one registration and one sign-in per portal tier
   (junior/senior/tertiary/professional/organisation), including a
   multi-portal account to see the selection step.
6. Monitor auth error rates (`auth.register` CONFLICT responses are
   expected for duplicate emails; watch for BAD_REQUEST "Unknown portal"
   which would indicate a stale client build).

## Rollback

- Code rollback is safe before backfill: `user_portals` is additive and
  old code ignores it. After backfill, rolling back code still leaves
  harmless rows behind.
- Full schema rollback: `DROP TABLE user_portals; DROP TABLE portals;`
  (only valid if no other code depends on them post-rollback).
