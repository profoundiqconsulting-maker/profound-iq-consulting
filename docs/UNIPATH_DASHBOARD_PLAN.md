# UniPath Senior Dashboard — Redesign Plan

Status: **for approval before development** · Date: 12 December 2026 · Scope: `/portal/senior/*`

This plan is grounded in a code audit of the current senior portal (routes, pages, components, and the `unipath` tRPC router). Development should not start until the decision gate in §8 is confirmed.

---

## 1. What exists today (audit summary)

### 1.1 Route inventory

| Route | Component | Purpose today | Issues found |
|---|---|---|---|
| `/portal/senior` | `UniPathRoadmap` | Landing: header + stepper + embedded analytics. Auto-redirects signed-in users to their resume milestone unless `?view=roadmap` | Milestone cards/`canAccess` computed but not rendered (dead code); embedded dashboard duplicates the Analytics page |
| `/portal/senior/introduction` | `UniPathIntroduction` (289 ln) | M1, KES 100 Paystack gate | Own private step-indicator (3rd stepper implementation); full-page redirect payment return |
| `/portal/senior/cluster-points` | `SeniorClusterPoints` (100 ln) | M2 KUCCPS calculator | Auth wall only; milestone locking not enforced on direct URL |
| `/portal/senior/subject-matcher` | `SeniorSubjectMatcher` (354 ln) | M3 | No stepper; ad-hoc back/next links |
| `/portal/senior/psychometric` | `SeniorPsychometric` (1,916 ln) | M4 assessment | Monolith page; no stepper |
| `/portal/senior/university-match` | `SeniorUniversityMatch` (128 ln) | M5 | No stepper |
| `/portal/senior/analytics` | `SeniorAnalytics` (1,530 ln) | M6 reports & analytics | Duplicates roadmap-embedded dashboard; polls every 30 s |
| `/portal/senior/mentorship` | `UniPathMentorship` (534 ln) | M7 landing → course workspace | Not reached via stepper lock logic consistently |
| `/courses/pre-university-mentorship` | `CourseWorkspace` | M7 course itself | Linked from mentorship landing; completion feeds M7 |
| `/portal/senior/progress` | `SeniorProgress` (57 ln) | "Progress" | **Stub with hard-coded fake milestones** (`done: true/false` constants) shown to real users |
| `/portal/senior/dashboard` | `SeniorDashboard` (315 ln) | Second dashboard | Competes with roadmap landing; fabricated denominators (`completed + 1`, `/3` shortlist %); copy-pasted header/profile menu |
| `/portal/senior/ai-assistant` | `SeniorAIAssistant` (99 ln) | Chat | **Simulated bot** (canned `setTimeout` replies) despite a real `aiTutor` router existing server-side |
| `/portal/senior/verify-payment` | `VerifyPayment` | Paystack return | OK |
| — (unrouted) | `SeniorFeedbackEvaluation`, `SeniorUpgradePortal` | M8-era leftovers | Dead code auto-completing milestones 7/8; never imported |

### 1.2 Structural problems (evidence)

1. **Four divergent milestone definitions.** `UniPathRoadmap.MILESTONES` (7 items), `SeniorMilestoneStepper.DEFAULT_MILESTONES` (8 items, inserts "Assessment → /portal/senior" and "Progress", different order), `lib/seniorResume.SENIOR_MILESTONE_ROUTES` (7), and a private list inside `UniPathIntroduction`. Server accepts milestones **1–8**; UI presents **7**. Users see different journeys depending on entry point.
2. **Three competing landings.** `/portal/senior` (auto-redirecting roadmap), `/portal/senior/dashboard` (older stats page), and `portalConfig` naming `/portal/senior` "Dashboard". No single obvious home.
3. **Dishonest progress surfaces.** `SeniorProgress` shows invented completion; `SeniorDashboard` derives percentages from made-up denominators. Trust and support risk.
4. **Inconsistent orientation.** Only Roadmap, CourseIntroduction, and the legacy mentorship page embed the stepper. Wizard pages rely on bespoke back/next links and `SeniorHomeButton`; locking is enforced almost nowhere on direct URL access.
5. **Duplicated analytics.** Roadmap embeds `SeniorAnalyticsDashboard` (5 parallel queries: milestones, psychometric history, pre-university state, course state, certificates) while `/analytics` re-implements the same views in 1,530 lines, with 30-second polling on two queries.
6. **Duplicated chrome.** Header + profile-menu markup copy-pasted in Roadmap and Dashboard; emoji H1s (`🗺️ 📊 🤖 📈`) off-brand; each page re-implements its auth wall.
7. **Fake AI assistant** shipped on a public route (see table).

### 1.3 What is sound and should be kept

- Server model: `unipathMilestones` (status `locked → paid → completed`), `unipath.list`/`getState`, Paystack init/verify with webhook reconciliation, `seniorNextCompletion` Next-button semantics, `BroadcastChannel` invalidation after psychometric saves. These are good bones — the redesign reorganises presentation and data access, not the domain model.
- Resume logic (`getSeniorResumePath`) and the stepper's "Continue where you left off" card concept.
- Brand system (navy/gold/cream, Fraunces/Manrope) and existing wizard page content.

---

## 2. Goals and principles

1. **One journey, one source of truth.** A single milestone registry drives nav, stepper, gating, resume, and analytics labels.
2. **Honest progress.** Every percentage, checkmark, and statistic shown to a learner traces to real server data. No placeholder data on authenticated routes.
3. **The next step is always obvious.** Every screen answers "where am I, what's next, what does it cost/time?" without hunting.
4. **Calm, scannable density.** Senior students on phones first; desktop adds columns, not new concepts.
5. **Accessible by default (WCAG 2.2 AA).** Keyboard-complete wizard, visible focus, labelled controls, chart text alternatives (§5.4).
6. **Performance budgets.** Dashboard home: one aggregate query, no polling; charts lazy-loaded; no page over ~400 lines (split monoliths).

---

## 3. Information architecture (target)

### 3.1 Canonical milestone registry (new, `shared/unipathMilestones.ts`)

Single definition consumed by client and server:

```ts
export const UNIPATH_MILESTONES = [
  { id: 1, key: "introduction",     title: "Introduction",        route: "/portal/senior/introduction",     priceKes: 100,  free: false },
  { id: 2, key: "cluster-points",   title: "KUCCPS Cluster Points", route: "/portal/senior/cluster-points", priceKes: 0,    free: true },
  { id: 3, key: "subject-matcher",  title: "Subject Matcher",     route: "/portal/senior/subject-matcher",  priceKes: 0,    free: true },
  { id: 4, key: "psychometric",     title: "Psychometric",        route: "/portal/senior/psychometric",     priceKes: 0,    free: true },
  { id: 5, key: "university-match", title: "University Match",    route: "/portal/senior/university-match", priceKes: 0,    free: true },
  { id: 6, key: "analytics",        title: "Reports & Analytics", route: "/portal/senior/analytics",        priceKes: 0,    free: true },
  { id: 7, key: "mentorship",       title: "Mentorship Course",   route: "/portal/senior/mentorship",       priceKes: 3999, free: false },
] as const;
```

Decisions embedded here (to confirm at gate, §8): **7 milestones** (drop the phantom 8th; server `max(8)` → `max(7)` with a migration-safe read), **Progress is not a milestone** (it becomes a section of the dashboard home), M1 paywall (KES 100) and M7 course price retained as-is.

### 3.2 Target route map (no URL breakage)

| Route | Target role |
|---|---|
| `/portal/senior` | **Dashboard home** (new): greeting, overall progress, "Continue" hero card, milestone list, key stats preview, reports/certificates shortcuts. The `?view=roadmap` auto-redirect is removed — resume becomes an explicit prominent card, never a hijack. |
| `/portal/senior?view=roadmap` | Same home, scrolled to milestone list (kept working for existing links/bookmarks). |
| `/portal/senior/introduction` · `cluster-points` · `subject-matcher` · `psychometric` · `university-match` | Wizard steps inside the shared shell (§5.1), stepper always visible, server-enforced gating (§6). |
| `/portal/senior/analytics` | Full reports & analytics (the one true analytics surface; roadmap embed deleted). |
| `/portal/senior/mentorship` | M7 landing (existing), completion auto-marks M7 via course workspace (already wired). |
| `/portal/senior/progress` | **Redirect → `/portal/senior#progress`** (section on home). Fake stub deleted. |
| `/portal/senior/dashboard` | **Redirect → `/portal/senior`** (retire duplicate dashboard). |
| `/portal/senior/ai-assistant` | Either wired to real `aiTutor` (§6.4) or redirect → `/portal/senior` until wired. **Not shipped fake.** |
| `/portal/senior/verify-payment` | Unchanged. |

`portalConfig.senior.routes` updated to match (Dashboard, each milestone, Analytics); junior/professional untouched.

### 3.3 Navigation model

- **Persistent UniPath shell** on every senior route: top bar (logo/home, section links: Dashboard · Analytics · Mentorship · Help), milestone stepper (desktop horizontal / mobile condensed "Step 3 of 7" + expandable list), profile menu (single shared component).
- **Step completion pattern** stays: primary "Next: …" button completes the milestone then navigates (`seniorNextCompletion`), now rendered by the shell footer so every step behaves identically.
- **Locked steps** are visible but inert, with the unlock meds
...[truncated 8189 chars]