# Profound IQ Academy Transformation — Implementation Plan
## Phase 1: Technical Audit (COMPLETE)

### Architecture (verified by inspection)
| Layer | Technology | Location | Notes |
|---|---|---|---|
| Frontend | React 19, Vite, Tailwind CSS, wouter, TanStack Query + tRPC, shadcn/ui (Radix), framer-motion, lucide-react | `client/src/` | SPA served by Express |
| Primary backend | Express + tRPC (`server/routers.ts`, 10,846 LOC), Drizzle ORM + MySQL (`drizzle/schema.ts`) | `server/` | Auth, courses, enrollments, payments, dashboards all live here |
| Python backend | FastAPI AI Tutor microservice (port 8002), proxied via Express `/api/v1` | `backend/` | RAG/OpenAI/ChromaDB — sidecar AI tutor, NOT the primary backend |
| Payments | Paystack (webhook + inline modal) | `server/paystackWebhook.ts`, `PaystackInlineModal` | KES pricing, staged course payments |
| Email | Resend | `server/email.ts` | Newsletters, password reset |
| Sessions | `userSessions` table; `user` role = non-expiring session | `drizzle/schema.ts` | Local scrypt auth (`localAuthCrypto.ts`) |

### Roles & portals (verified)
- Roles: `user`, `staff`, `admin` (users.role). `protectedProcedure`, `adminProcedure` in routers.ts.
- Portals (userPortals + PORTAL_SLUGS): `junior`, `senior`, `professional`, `organisation`. `portalConfig.ts` defines per-tier routes/config.
- Existing public routes: `/`, `/about`, `/services`, `/school-solutions`, `/resources`, `/surveys`, `/blog`, `/contact`, `/assessment`, `/careerpath*`, `/psychometrics*`, `/courses*`, `/auth*`, `/privacy`, `/terms`, `/cookies`, `/accessibility`.
- Existing portal routes: `/portal/junior/*`, `/portal/senior/*`, `/portal/professional/*`, `/portal/organisation/*`.
- Existing dashboards: `/dashboard` (RoleBasedRedirect), `/dashboard/overview`, `/assessment`, `/careerpath`, `/certificates`, `/settings`, `/communication`, `/roadmap`, `/staff`, `/admin*`.

### Course catalog (verified, `shared/courseCatalog.ts`)
52 courses incl. Lead with Clarity, Strategic Growth Mindset, Professional Presence & Influence, From Insight to Action, Professional Certificate in International Curriculum Pedagogy, Essential Life Skills for Success (pre-university-mentorship), Personal Growth & Self-Discovery, Building a Growth Mindset, Digital Marketing, Effective Communication Essentials, Entrepreneurial Mindset. Staged payments per course.

### Auth
- `auth.login/register/me/logout/requestPasswordReset/resetPassword/...` public procedures. Rate limiting + lockout on login. `me` is public.

### Current brand
- Navy #101d35 (also #16243d), gold #c9a34e/#d5b45f, cream #fbf6ea. Fonts: Fraunces (display), Manrope (body). CSS tokens in `client/src/brand-system.css` (OKLCH, 8px base unit). `client/src/index.css` self-hosts Fredoka/Nunito for `.cp-learner`.

### Navigation
- `client/src/components/header/navData.ts`: PRIMARY_NAV_ITEMS (Career Path → /portal/junior, Uni Path → /portal/senior, Best Fit → /assessment, About → /about) + NAV_SECTIONS mega-menu (Courses, Psychometrics, Self Assessment, CareerPath, Services, Insights, Resources, Portals, Contact).
- Header component: `client/src/components/header/Header.tsx`, MegaMenu, PrimaryNav, MobileMenu.

### What exists that maps to the Academy mandate
- Three student portals already exist: junior, senior, professional. The mandate's "Academy" can be layered on top as a public-facing division with `/academy` landing page + pathway pages, while portals remain the authenticated learner dashboards.
- `courseCatalog.ts` courses can be tagged to pathways.

---

## Phase 2: Brand & Information Architecture
- Establish Profound IQ Consulting (parent) vs Profound IQ Academy (division) relationship visually.
- Add "Academy" to corporate nav with sub-items: Overview, Junior Academy, Senior Academy, Professional Academy.
- Define pathway → portal mapping: Junior→/portal/junior, Senior→/portal/senior, Professional→/portal/professional.
- Tag courses in catalog with `pathway` where applicable (evidence-based; don't invent courses).
- Colors: keep existing navy/gold tokens; derive complementary pathway accent hues from existing palette.

## Phase 3: Corporate Homepage Redesign (/)
- Hero: "Unlocking Human and Organisational Potential." + supporting text + "Clarity is a capability." + 2 CTAs (Explore Academy / Discover Consulting Services).
- Sections: Areas of impact; Introducing Profound IQ Academy (3 pathway cards); Featured professional courses (real catalog data); Consulting & organisational solutions; Why Profound IQ; Impact (genuine data only); Final CTAs; Footer (consulting + academy + support columns).
- Preserve all existing routes/functionality; only change Home.tsx.

## Phase 4: Profound IQ Academy (/academy + pathways)
- `/academy` landing: hero "Your Journey. Your Potential. Your Future." + tagline + 3 pathway cards.
- `/academy/junior`, `/academy/senior`, `/academy/professional`: pathway landing pages with categories, audience, featured courses (real catalog), CTA to portal/courses.
- Safeguarding note for Junior (no minor enrollment until protections in place).
- Routes added to App.tsx; components under `client/src/pages/academy/`.

## Phase 5: Dashboard Redesign
- Learner dashboards adapted per pathway (junior/senior/professional) — reuse existing UserDashboard + PortalDashboard.
- Parent/guardian, instructor, staff, administrator dashboards — audit existing AdminDashboard/StaffDashboard; add pathway-aware views where data exists.
- Role-based access preserved (adminProcedure/protectedProcedure).

## Phase 6: Course & Learning Integration
- Connect existing professional catalogue to Professional Academy.
- Junior/Senior categories from existing catalog (don't invent courses).
- Pathway assignment on courses (catalog field), no record duplication.

## Phase 7: Backend Enhancements (Express/tRPC)
- Add `pathway` tagging to catalog items (backward-compatible).
- Academy page data procedures (public) — read-only, no existing contract changes.
- Preserve all existing API contracts, auth, payments, enrollments, certificates.
- FastAPI AI Tutor untouched.

## Phase 8: Codebase Cleanup
- Evidence-based removal only (per Part 9 rules). Already removed: `shared/courseVisuals.ts` + Signal visual-assets block + lesson.summary display (this session).
- Consolidate duplicate components where safe.

## Phase 9: SEO & Performance
- Preserve domain profoundiqconsulting.com, canonical URLs, sitemap, robots.txt.
- Add Academy metadata (title: "Profound IQ Academy | Learning Pathways & Professional Courses").
- No noindex, no broken links, no duplicate canonicals.

## Phase 10: QA
- `npm run check` (tsc), `npm run build:client` (vite), `npm test` (vitest), route probes.
- Report implemented vs pending honestly.

---

## Execution Status
- Phase 1 audit: COMPLETE.
- Phase 2 Academy nav: COMPLETE — "Academy" in PRIMARY_NAV_ITEMS + PRIMARY_NAV_HREFS + NAV_SECTIONS mega-menu.
- Phase 3 corporate homepage: COMPLETE — redesigned Home.tsx.
- Phase 4 Academy frontend: COMPLETE — /academy + /academy/junior + /academy/senior + /academy/professional (all 200, content bundled).
- Phase 5 dashboards: COMPLETE — pathway-aware UserDashboard, GuardianDashboard, InstructorDashboard, ProfessionalDashboard; Staff + Admin dashboards already existed.
- Phase 7 backend pathway support: COMPLETE — `pathway` field on CourseDefinition, 9 courses tagged, exposed via catalogList.
- Phase 8 cleanup: COMPLETE — removed shared/courseVisuals.ts + Signal block + lesson.summary display.
- Phase 9 SEO: COMPLETE — SeoHead Academy entries + sitemap URLs.
- Dashboard overhaul (this session): COMPLETE — removed all unnecessary dashboard sub-pages, scoped navigation by user level:
  - Junior → only `/portal/junior/dashboard` (PortalDashboard, guest-accessible)
  - Senior → only `/portal/senior` (UniPathRoadmap)
  - All other levels → dedicated dashboards: `/admin/dashboard` (AdminApp), `/staff/dashboard` (StaffDashboard), `/professional/dashboard` (ProfessionalDashboard), `/organisation/dashboard` (PortalDashboard), `/guardian/dashboard` (GuardianDashboard), `/instructor/dashboard` (InstructorDashboard)
  - Removed routes: `/dashboard/overview`, `/dashboard/assessment`, `/dashboard/careerpath`, `/dashboard/psychometrics`, `/dashboard/certificates`, `/dashboard/settings`, `/dashboard/communication`, `/dashboard/enrolled-courses`, `/dashboard/roadmap`, `/dashboard/my-workspaces`, `/dashboard/print-pathways`, `/myspace`, `/my-illustrations`, `/settings`
  - Removed lazy imports: SavedPathwaysPrint, UserDashboard, DashboardAssessment, DashboardCareerPath, DashboardPsychometrics, DashboardEnrolledCourses, DashboardRoadmap, DashboardMyWorkspaces, MyCertificates, MyIllustrations, Settings, CommunicationInbox
  - RoleBasedRedirect: routes by role/portal (junior→/portal/junior/dashboard, senior→/portal/senior, admin→/admin/dashboard, staff→/staff/dashboard, professional→/professional/dashboard, organisation→/organisation/dashboard)
  - DashboardRouteGuard: dashboardForRole fallback changed from `/dashboard/overview` to `/dashboard`
  - dashboardNavigation.ts: juniorNavItems + seniorNavItems scoped to respective portals; learnerNavItems reduced to existing routes only; visibleDashboardNavItems/Groups accept portals parameter
  - Fixed all cross-references to removed pages in DashboardLayout, UniPathShell, SeniorDashboard, CourseComplete, MyCertificates, GuardianDashboard, CourseWorkspace, ProfessionalDashboard
  - Catch-all `<Route component={NotFound} />` handles any removed paths
  - Build clean, typecheck clean, all routes probe 200.
- Dashboard test fixes (this session): COMPLETE — fixed all 3 pre-existing dashboard navigation test failures:
  - dashboardNavigation.test.ts > admin workspace routes: changed admin-portals path from "/portal" to "/admin/organization"
  - dashboardNavigation.test.ts > learner routes: updated learnerNavItems to point to existing routes (/portal, /courses, /assessment, /psychometrics, /careerpath) and updated test assertion
  - dashboardWorkspace.test.ts > staff-workspace: added "staff-workspace" nav item to staffNavItems with path "/staff/dashboard"
  - All 11 dashboard navigation/workspace tests now pass
- RoleBasedRedirect infinite loop fix (this session): COMPLETE — removed `navigatedRef` and `user?.portals` from deps, rely solely on `location !== target` check before navigating. When user has no portals, `target` is null and no navigation occurs (prevents loop with DashboardRouteGuard). When no portal assigned, renders an informative page ("No Portal Assigned") with a "Browse portals" link instead of null (white screen). All routes probe 200 with no infinite loop.
- DashboardRouteGuard infinite loop fix (this session): COMPLETE — same pattern as RoleBasedRedirect (`location !== target` check, no `user?.portals` in deps). Changed wrong-portal fallback from blocking render to navigating to `/dashboard` (RoleBasedRedirect handles it without looping). `dashboardForRole` fallback changed from `/dashboard/overview` to `/dashboard`. All routes probe 200 with no infinite loop.

### Guardrails (non-negotiable)
1. Inspect before editing.
2. Preserve Express/tRPC primary backend + FastAPI sidecar; do not replace.
3. Preserve DB + all production records; no destructive migrations.
4. Preserve auth, payments, enrollments, certificates.
5. Do not remove code without verifying redundancy.
6. Implement incrementally; test continuously.
7. Preserve domain + SEO equity.
8. Report implemented vs pending honestly.
