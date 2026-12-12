# Portal Architecture Redesign — Design Specification

## 1. Portal Overview

Five distinct user portals, each with tailored content, tools, and navigation:

| Portal | Audience | Core Tools | Key Content |
|--------|----------|------------|-------------|
| **Junior School** | Ages 8-12, parents | Fun assessments, gamified learning, parent dashboard | Age-appropriate psychometrics, study skills, career exploration |
| **Senior School** | Ages 13-18, students | Career guidance, subject matching, exam prep | CareerPath assessment, subject combinations, university matching |
| **Tertiary/University** | University students | Advanced assessments, CV building, internship matching | Career readiness, employability tests, professional development |
| **Professionals** | Working adults | Executive assessment, leadership, upskilling | Executive self-assessment, professional courses, coaching |
| **Organisations** | HR teams, schools, companies | Bulk assessments, analytics, reporting | Organization dashboard, bulk licensing, talent analytics |

## 2. Homepage Simplification

### Single Decision Point — 3 Sign-Up Options

```
┌─────────────────────────────────────────────────────────┐
│                    PROFOUND IQ                          │
│         Evidence-based assessment & learning            │
│                                                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐    │
│  │  🎓 Student  │  │  💼 Professional│  │  🏢 Organisation│  │
│  │             │  │             │  │             │    │
│  │  Junior     │  │  Executive  │  │  Bulk       │    │
│  │  Senior     │  │  assessment │  │  licensing  │    │
│  │  Tertiary   │  │  Professional│  │  Analytics  │    │
│  │             │  │  courses    │  │  Reporting  │    │
│  │  [Start]    │  │  [Start]    │  │  [Start]    │    │
│  └─────────────┘  └─────────────┘  └─────────────┘    │
│                                                         │
│  Already have an account? Sign in                       │
└─────────────────────────────────────────────────────────┘
```

### Sign-Up Flow (Distraction-Free)

```
[Homepage: 3 options]
    ↓
[User selects "Student"]
    ↓
[Portal selection: Junior / Senior / Tertiary]
    ↓
[Sign-up form (email, name, password)]
    ↓
[Email verification]
    ↓
[Onboarding questionnaire (3 questions)]
    ↓
[Portal dashboard — content tailored to portal]
```

- No navigation header/footer during sign-up
- No portal content visible until authenticated
- Single-page form with progress indicator
- Social login options (Google, LinkedIn)

## 3. Portal Routes

```
/portal/junior/*          → Junior School portal
/portal/senior/*          → Senior School portal
/portal/tertiary/*        → Tertiary/University portal
/portal/professional/*    → Professional portal
/portal/organisation/*    → Organisation portal
```

### Portal-Specific Routes

**Junior School:**
- `/portal/junior/dashboard` — Student dashboard
- `/portal/junior/careerpath` — CareerPath assessment journey (legacy `/portal/junior/assessments` redirects here)
- `/portal/junior/learning` — Gamified learning modules
- `/portal/junior/parent` — Parent dashboard
- `/portal/junior/progress` — Progress tracking

**Senior School:**
- `/portal/senior/dashboard` — Student dashboard
- `/portal/senior/careerpath` — Career guidance assessment
- `/portal/senior/subjects` — Subject combination matcher
- `/portal/senior/universities` — University matching
- `/portal/senior/progress` — Progress tracking

**Tertiary/University:**
- `/portal/tertiary/dashboard` — Student dashboard
- `/portal/tertiary/assessments` — Advanced assessments
- `/portal/tertiary/cv-builder` — CV/resume builder
- `/portal/tertiary/internships` — Internship matching
- `/portal/tertiary/courses` — Professional development courses

**Professional:**
- `/portal/professional/dashboard` — Professional dashboard
- `/portal/professional/assessment` — Executive self-assessment
- `/portal/professional/courses` — Professional courses
- `/portal/professional/coaching` — Coaching sessions
- `/portal/professional/reports` — Career reports

**Organisation:**
- `/portal/organisation/dashboard` — Org dashboard
- `/portal/organisation/bulk` — Bulk assessments
- `/portal/organisation/analytics` — Talent analytics
- `/portal/organisation/users` — User management
- `/portal/organisation/billing` — Billing & licensing

## 4. Upgrade Paths

### Seamless Individual Upgrades

Users can upgrade between portal tiers while preserving all data:

```
Junior → Senior → Tertiary → Professional
```

- **Data preservation**: All assessment results, progress, certificates, and preferences carry over
- **Content access**: Upgrading unlocks higher-tier content while retaining lower-tier access
- **Progressive pricing**: Pay only the difference between tiers
- **One-click upgrade**: Settings → Upgrade Plan → Select tier → Confirm

### Upgrade Flow

```
[User in current portal]
    ↓
[Settings → "Upgrade Plan"]
    ↓
[Portal comparison table with current tier highlighted]
    ↓
[Select new tier → "Upgrade" button]
    ↓
[Payment (difference only)]
    ↓
[Instant access to new portal content]
    ↓
[Previous portal content remains accessible]
```

## 5. Cross-Portal Touchpoints

- **Shared assessment engine**: Same underlying assessment infrastructure, different question sets per portal
- **Shared progress tracking**: XP, badges, streaks carry across portals
- **Shared AI tutor**: Context-aware based on current portal
- **Shared certificate system**: Certificates from any portal visible in all
- **Portal switcher**: Quick dropdown in header for users with multi-portal access

## 6. Navigation Architecture

### Global Header (All Portals)

```
┌─────────────────────────────────────────────────────────┐
│ [Logo] │ Portal Switcher ▼ │ Search │ AI Tutor │ User ▼ │
└─────────────────────────────────────────────────────────┘
```

### Portal-Specific Sidebar

Each portal has its own sidebar with relevant navigation items. The sidebar is consistent in structure but varies in content per portal.

### Footer (Global)

```
┌─────────────────────────────────────────────────────────┐
│ About │ Contact │ Privacy │ Terms │ Support │ Portal ▼  │
│ © 2026 Profound IQ Consulting                          │
└─────────────────────────────────────────────────────────┘
```

## 7. User Journeys

### 7.1 Junior School Journey
1. Parent/Student selects "Student" → "Junior"
2. Sign-up with parent email
3. Age-appropriate onboarding (3 questions)
4. Dashboard: gamified progress, badges, daily challenges
5. Assessments: fun, visual, age-appropriate
6. Parent portal: progress reports, recommendations
7. Upgrade path: → Senior School (when age-appropriate)

### 7.2 Senior School Journey
1. Student selects "Student" → "Senior"
2. Sign-up with student email
3. Career interest onboarding
4. Dashboard: career path progress, subject recommendations
5. CareerPath assessment (136 questions)
6. Subject combination matcher
7. University matching
8. Upgrade path: → Tertiary (when entering university)

### 7.3 Tertiary/University Journey
1. Student selects "Student" → "Tertiary"
2. Sign-up with university email
3. Career readiness onboarding
4. Dashboard: employability score, skill gaps
5. Advanced assessments (cognitive, leadership, EI)
6. CV builder with AI suggestions
7. Internship matching
8. Upgrade path: → Professional (when entering workforce)

### 7.4 Professional Journey
1. Professional selects "Professional"
2. Sign-up with work email
3. Executive assessment onboarding
4. Dashboard: executive profile, skill gaps
5. Executive self-assessment (KES 399)
6. Professional courses (KES 4,999+)
7. Coaching sessions
8. Upgrade path: → Organisation (if managing teams)

### 7.5 Organisation Journey
1. Admin selects "Organisation"
2. Sign-up with company email
3. Organization setup (name, size, industry)
4. Dashboard: team overview, analytics
5. Bulk assessment invitations
6. Talent analytics dashboard
7. Billing & licensing management
8. Cross-portal: invite employees to Professional portal

## 8. Implementation Priority

### Phase 1: Homepage & Auth (Week 1)
- Simplify homepage to 3 sign-up options
- Create distraction-free sign-up flow
- Add portal selection step

### Phase 2: Portal Routes & Navigation (Week 2-3)
- Create `/portal/*` route structure
- Update header with portal switcher
- Update footer navigation

### Phase 3: Portal Content (Week 4-6)
- Curate content per portal
- Implement portal-specific dashboards
- Add upgrade flow

### Phase 4: AI & Polish (Week 7-8)
- AI-powered recommendations per portal
- Progress insights
- Cross-portal touchpoints
- Testing & launch

## 9. File Structure

```
client/src/
├── pages/
│   ├── Home.tsx (simplified 3-option homepage)
│   ├── Auth.tsx (distraction-free sign-up)
│   └── portals/
│       ├── JuniorPortal.tsx
│       ├── SeniorPortal.tsx
│       ├── TertiaryPortal.tsx
│       ├── ProfessionalPortal.tsx
│       └── OrganisationPortal.tsx
├── components/
│   ├── portal/
│   │   ├── PortalSwitcher.tsx
│   │   ├── PortalSidebar.tsx
│   │   ├── PortalOnboarding.tsx
│   │   └── UpgradeModal.tsx
│   └── ...
├── hooks/
│   ├── usePortal.ts
│   └── usePortalUpgrade.ts
└── lib/
    └── portalConfig.ts
```
