# Header Navigation Redesign — Design Brief

**Project:** Profound IQ Consulting  
**Component:** `client/src/components/SiteNavigation.tsx` (+ `TransformationNav.tsx`)  
**Status:** Specification only — no code changes applied yet  
**Author:** Kilo (Software Engineering)

---

## 1. Executive Summary

The header navigation is the primary way users move between assessments, courses, CareerPath, psychometrics, and their account. The current implementation is functional but has measurable usability gaps: primary links hide below 1366px, touch targets are below recommended minimums, the account menu and search use inconsistent positioning, there is no visual distinction between "primary action" (Start a conversation) and secondary links, and keyboard focus management inside mobile menus and dropdowns is incomplete.

This brief specifies a redesign that improves visual hierarchy, touch-target sizing, mobile responsiveness (off-canvas drawer), search placement, and accessibility (ARIA, keyboard focus, contrast). It is a **specification document** intended to be handed off for implementation and QA.

---

## 2. Current Pain Points (evidence from `SiteNavigation.tsx`)

| # | Pain point | Location / evidence | Impact |
|---|------------|---------------------|--------|
| P1 | **Primary nav hidden on desktop** | `min-[1366px]:flex` (line 560); links only show on very wide screens | Users on common laptop widths (e.g. 1366px) see hamburger only; discoverability drops |
| P2 | **Small touch targets** | `h-9`/`h-10` buttons, `px-2.5`/`py-1.5` links (~36–40px) | Below WCAG/Apple 44×44px and Android 48×48dp minimums; error-prone on mobile |
| P3 | **Inconsistent account-menu anchoring** | Workspace: `top-[calc(100%-4px)]` (line 535); Public: `top-[calc(100%+8px)]` (line 634) | Menu may overlap trigger or float unpredictably across variants |
| P4 | **Search placement differs by variant** | Workspace: top-right icon panel; Public: right-side action strip | Muscle memory breaks between public site and workspace |
| P5 | **No primary vs. secondary visual distinction** | All primary nav links use identical `text-[#e1e7f0]` styling; CTA "Start a conversation" is the only accent | Users cannot scan for the most important paths at a glance |
| P6 | **Mobile grid lacks grouping/hierarchy** | Flat 3-col grid of links + auth + search in one container (lines 750–812) | No visual separation between "learn", "assess", "account", "contact" |
| P7 | **Incomplete focus management** | Escape closes menus (line 210), but no focus trapping in mobile drawer or profile menu; no `aria-controls` on hamburger pointing to a clearly labelled region | Keyboard and screen-reader users can lose focus |
| P8 | **No hover/focus affordance on active state** | Active underline uses `after:h-0.5` (line 568); hover only changes color | Weak affordance on touch-first devices where hover doesn't exist |
| P9 | **Breadcrumb + nav share one container** | Context breadcrumb (line 816) sits below main header; can collide with search panel | Visual crowding on journey pages |

---

## 3. Proposed Information Architecture

### 3.1 Link taxonomy

**Tier 1 — Primary navigation (always visible in header on ≥ 768px; collapsible below):**
| Label | Route | Section | Notes |
|-------|-------|---------|-------|
| Home | `/` | — | Logo-adjacent; brand anchor |
| Courses | `/courses` | courses | Tier-1 product |
| CareerPath | `/careerpath` | careerpath | Tier-1 product |
| Self Assessment | `/assessment` | assessment | Tier-1 product |
| Psychometrics | `/psychometrics` | psychometrics | Tier-1 product |
| My Space | `/dashboard` | — | Authenticated only; replaces "Contact" priority for logged-in users |

**Tier 2 — Secondary links (overflow menu / "More" on desktop; listed in mobile drawer):**
- About (`/about`)
- School solutions (`/school-solutions`)
- Insights (`/blog`)
- Resources (`/resources`)
- Contact (`/contact`)

**Tier 3 — Actions (right side, fixed order):**
1. Search (icon + label on ≥ 768px; icon-only below)
2. Account / profile (avatar + name, opens dropdown)
3. Primary CTA: "Start a conversation" (`/contact`) — accent button
4. Auth (not signed in): "Sign in" (outline), "Sign up" (solid accent) — stacked vertically on mobile, horizontal on desktop

### 3.2 Dropdown behavior

| Trigger | Behavior |
|---------|----------|
| Account avatar/name | Click/tap opens a **dropdown menu** (Settings, My Space, My Certificates, Download score summary, Theme, Sign out). Keyboard: Enter/Space opens; ArrowDown moves into first menu item; Escape closes and returns focus to trigger. |
| Search icon | Click/tap opens an **inline search panel** that drops below the header (full-width on mobile, max-w-3xl centered on desktop). `Cmd/Ctrl + K` toggles. |
| "More" (secondary) | Click/tap opens a small dropdown with About, School solutions, Insights, Resources, Contact. Shown only when screen width < 1024px or when items overflow. |

### 3.3 Search placement

- **Desktop (≥ 768px):** Icon button in the right action strip. Click expands an inline panel anchored below the header (not a full-screen overlay).
- **Mobile (< 768px):** Hamburger drawer includes a dedicated "Search" row at the top of the drawer, plus the global `Cmd/Ctrl + K` shortcut.
- **Workspace variant:** Search stays in the workspace header strip (consistent with current workspace behavior); profile menu and CTA follow the new spec.

### 3.4 User account access

| State | Header shows |
|-------|--------------|
| Not authenticated | Sign in (outline) + Sign up (solid) |
| Authenticated | Avatar button with name truncation → dropdown: My Space, My Certificates (NEW badge if applicable), Download score summary, Settings, Theme (light/dark/auto), Sign out |

---

## 4. Visual Design Direction

### 4.1 Tokens (reuse existing palette)

| Token | Value | Usage |
|-------|-------|-------|
| `--brand` | `#c9a34e` | Primary accent, CTA fill, active indicators |
| `--brand-light` | `#8b5e14` | Active text on dark |
| `--surface` | `#101d35` | Header background |
| `--surface-compact` | `#101d35` + shadow | Scrolled state |
| `--ink` | `#16243d` | Text on light surfaces (dropdowns) |
| `--muted` | `#f7f3e8` | Header text |
| `--border` | `border-white/10` | Subtle separators |
| `--accent-bg` | `#c9a34e` | CTA fill |
| `--accent-text` | `#16243d` | CTA text |
| `--focus` | `#f0c967` / ring-2 | Keyboard focus |
| `--radius` | `rounded-full` (buttons) / `rounded-xl` (dropdown) | Shape |

### 4.2 Typography

| Element | Size | Weight | Tracking | Color |
|---------|------|--------|----------|-------|
| Brand wordmark | `text-xs` / `text-sm` (sm) | font-bold | `tracking-[.04em]` | `#f7f3e8` |
| Primary nav label | `text-xs` / `text-sm` (sm) | font-semibold | `tracking-[.09em]` | `#e1e7f0` |
| Primary nav active | `text-xs` / `text-sm` (sm) | font-semibold | `tracking-[.09em]` | `#ffe3a3` |
| CTA label | `text-[10px]` / `text-xs` (sm) | font-bold | `tracking-[.1em]` | `#16243d` |
| Dropdown item | `text-sm` | font-medium | normal | `#16243d` |
| Search placeholder | `text-sm` | normal | normal | `#657084` |

### 4.3 Spacing & layout

- Header height: default `min-h-20` (80px); compact `min-h-14` (56px) on scroll
- Container: `max-w-[1320px]` with `px-4` / `sm:px-6`
- Logo gap from nav: `gap-3` default, `gap-6` on ≥ sm
- Right action strip gap: `gap-2`
- Dropdown: `p-2` padding, items `px-3 py-3`, gap between sections `border-t border-[#16243d]/10 pt-3 pb-2`

### 4.4 Iconography

- Lucide icons, `aria-hidden="true"` on decorative icons
- Menu (hamburger) / X (close)
- Search (magnifying glass)
- UserCircle2 (account)
- ChevronDown (dropdown indicator)
- ChevronRight (breadcrumbs / submenu)
- ArrowUpRight (external CTA)
- Settings2, LogOut, CheckCircle2 (certificate badge)

### 4.5 States

| State | Visual treatment |
|-------|------------------|
| Default | `#e1e7f0` text, transparent bg |
| Hover | `text-white`, `border-white/15`, `bg-white/5` on items |
| Active / current | `#ffe3a3` text, 2px underline in `#c9a34e` |
| Focus-visible | `ring-2 ring-[#f0c967]`, `ring-offset-2`, `ring-offset-[#101d35]`, outline-none |
| Disabled | `opacity-60`, `cursor-not-allowed` |
| Pressed (mobile) | `active:scale-95` |

---

## 5. Responsive Breakpoints & Patterns

| Breakpoint | Pattern | Details |
|------------|---------|---------|
| `< 768px` (mobile) | **Off-canvas drawer** | Full-height overlay, `z-50`, backdrop `bg-[#101d35]/25`, body scroll locked. Hamburger trigger visible. Primary links in a single-column list with `min-h-11` touch rows. Search row at top of drawer. Auth links stacked below. |
| `768px – 1023px` (tablet) | **Hybrid** | Primary nav visible if it fits; overflow into "More" dropdown. Search icon-only. Account as icon + truncated name. CTA button visible. |
| `≥ 1024px` (desktop) | **Inline navbar** | All primary links visible (no hamburger). Search icon + label optional. Account: avatar + full name. CTA button. No off-canvas drawer. |

**Hamburger trigger:** Always present below 1024px; hidden at ≥ 1024px. `aria-expanded` synced with drawer state. `aria-controls="site-navigation-mobile"`.

**Off-canvas vs. dropdown:** Mobile = off-canvas drawer (primary nav + search + auth + CTA). Desktop = inline primary nav + dropdowns only for account and "More" secondary menu. Search panel is an inline drop-down below header on all sizes (not a separate page).

---

## 6. Accessibility Requirements

| Requirement | Specification |
|-------------|---------------|
| ARIA roles | Header: `banner` (implicit via `<header>`); Nav: `aria-label="Primary navigation"`; Mobile drawer: `aria-label="Mobile navigation"`; Account menu: `role="menu"`, `aria-label="Account menu"`, items `role="menuitem"`; Search panel: `role="region"`, `aria-label="Search services and topics"`; Search results: `role="listbox"`, `aria-label="Search results"`, options `role="option"` |
| Keyboard navigation | `Escape` closes all open menus/drawer and returns focus to trigger; `Tab` cycles through header controls and nav links; focus trapped inside open drawer and account menu; `Cmd/Ctrl + K` opens search; ArrowDown/ArrowUp navigate search results; Enter activates |
| Focus order | Logo → Primary nav (L→R) → Search → Account → CTA → Auth links → Hamburger (mobile only) |
| Focus visible | `focus-visible:ring-2 ring-[#f0c967] ring-offset-2 ring-offset-[#101d35]` on all interactive elements; never `outline-none` without a replacement |
| Contrast ratios | Text on `#101d35`: min 4.5:1 for normal text (`#e1e7f0` passes); large text/UI components: min 3:1; focus ring `#f0c967` on `#101d35` ≥ 3:1 |
| Touch targets | Minimum 44×44px (WCAG AA) / 48×48dp (Android) — all nav rows `min-h-11` (44px) minimum; CTA `min-h-10` with `px-3 py-3` |
| Reduced motion | Respect `useReducedMotion()`; disable entrance/stagger animations when enabled |
| Screen readers | `aria-label` on icon-only buttons; `aria-current="page"` on active link; `aria-expanded` on toggles; `aria-haspopup="menu"` on account trigger; `aria-controls` linking trigger to panel |

---

## 7. Implementation Notes

### 7.1 Component structure

```
client/src/components/
├── SiteNavigation.tsx          (refactor — keep variant prop, unify desktop/mobile)
├── SiteNavigationDrawer.tsx    (new — off-canvas mobile drawer)
├── SiteNavigationLink.tsx      (new — shared link with active/hover/focus states)
├── AccountMenu.tsx             (new — authenticated dropdown)
├── AuthActions.tsx             (new — sign in / sign up)
├── SiteSearch.tsx              (refactor — extract existing search panel)
├── PrimaryCTA.tsx              (new — "Start a conversation" button)
└── NavigationContext.tsx       (optional — shared open/close state if needed)
```

### 7.2 State management

- `menuOpen` (boolean) — mobile drawer open/closed
- `profileOpen` (boolean) — account dropdown open/closed
- `searchOpen` (boolean) — search panel open/closed (controlled via `searchOpen`/`setSearchOpen` props for workspace variant; local state otherwise)
- `isCompact` (boolean) — scrolled state, derived from `window.scrollY > 28`
- Use a single `closeMenus()` helper that resets all three states and restores body overflow

### 7.3 Animation / transition preferences

| Element | Transition | Duration | Easing |
|---------|------------|----------|--------|
| Header compact/scroll | `transition-shadow duration-200` | 200ms | ease-out |
| Mobile drawer entry | slide-up from bottom, fade-in | 250ms | cubic-bezier(0.16, 1, 0.3, 1) |
| Dropdown entry | scale(0.95)→1, fade-in | 150ms | ease-out |
| Search panel entry | slide-down from header bottom | 200ms | ease-out |
| Active underline | width grow / color shift | 200ms | ease-out |
| Hover | color + bg | 150ms | ease-out |

Respect `prefers-reduced-motion` — reduce to opacity-only fades or disable.

### 7.4 Files to touch

1. `client/src/components/SiteNavigation.tsx` — main refactor
2. `client/src/components/TransformationNav.tsx` — pass new props if variant changes
3. `client/src/components/SiteSearch.tsx` — if extracted (verify existence)
4. `client/src/components/BrandLogo.tsx` — verify compact prop behavior (already supported)
5. `client/src/pages/Courses.tsx`, `CourseWorkspace.tsx`, etc. — no changes expected (consume `TransformationNav`)

### 7.5 Variants to preserve

- `home` — minimal header (logo + CTA)
- `public` — full public nav (specified here)
- `journey` — public nav + context breadcrumb (assessment/careerpath/psychometrics/courses)
- `workspace` — dashboard header (breadcrumb + search + account + theme) — keep mostly as-is but align touch targets and focus states with this spec

---

## 8. Annotated Wireframes (text)

### 8.1 Desktop (≥ 1024px) — Public variant

```
┌─────────────────────────────────────────────────────────────────────┐
│ [Logo] Profound IQ Consulting                                       │
│                                                                     │
│  Home  Courses  CareerPath  Self Assessment  Psychometrics   [🔍]  │
│                                                      [👤 Name ▾]  [▶ Start a conversation]│
└─────────────────────────────────────────────────────────────────────┘
```

- Primary links: inline, uppercase, `text-xs`, `#e1e7f0`; active gets `#ffe3a3` + 2px `#c9a34e` underline.
- Search: icon button, `aria-expanded` toggles inline panel below header.
- Account: avatar + name + `ChevronDown`, opens dropdown.
- CTA: solid `#c9a34e` background, `#16243d` text, `ArrowUpRight`.

### 8.2 Tablet (768px – 1023px)

```
┌─────────────────────────────────────────────────────────────────────┐
│ [Logo]                                     [🔍] [👤 N… ▾] [▶ Conv.]│
│                                              [☰]                                                │
└─────────────────────────────────────────────────────────────────────┘
```

- Primary nav collapses into "More" dropdown if it doesn't fit; hamburger opens off-canvas drawer below.

### 8.3 Mobile (< 768px) — Off-canvas drawer

```
┌─────────────────────────────────────────────────────────────────────┐
│ [Logo]                                              [☰ Open nav]   │
└─────────────────────────────────────────────────────────────────────┘

[Backdrop dim]

┌─────────────────────────────────────────────────────────────────────┐
│ [✕ Close navigation]                                                │
│                                                                     │
│  [🔍 Search]  ← full-width row at top of drawer                     │
│                                                                     │
│  ● Home                                                       ┌─────┐│
│  ● Courses                                          [active]│     ││
│  ● CareerPath                                         ┌─────┘     ││
│  ● Self Assessment                                    v           ││
│  ● Psychometrics                                  Courses         ││
│  ● My Space (auth)                                CareerPath      ││
│                                                                     │
│  ─────────────────────────────────────────────────────              ││
│                                                                     ││
│  [Sign in] [Sign up] (or My Space row if authed)                  ││
│                                                                     ││
│  [▶ Start a conversation]  ← full-width CTA at bottom              ││
└─────────────────────────────────────────────────────────────────────┘
```

- Drawer: `max-h-[calc(100dvh-8rem)]`, scrollable, `bg-[#14243d]`, `z-50`.
- Each row: `min-h-11` (44px) touch target, full-width.
- CTA row: full-width solid accent button at bottom.

---

## 9. QA Validation Checklist

### Functional
- [ ] Clicking a nav link navigates to the correct route and sets `aria-current="page"`
- [ ] Hamburger toggles mobile drawer; `aria-expanded` reflects state
- [ ] Clicking backdrop closes drawer and returns focus to hamburger
- [ ] Escape closes drawer, account menu, and search panel
- [ ] `Cmd/Ctrl + K` opens search panel; focus lands on `<input id="site-search">`
- [ ] Account dropdown opens/closes via click and keyboard (Enter/Space)
- [ ] Search ArrowDown/ArrowUp navigate results; Enter selects
- [ ] `Start a conversation` CTA navigates to `/contact`
- [ ] Auth links show only when unauthenticated; account menu only when authenticated
- [ ] Compact header (scrolled) reduces height without clipping links

### Visual
- [ ] All interactive elements ≥ 44×44px (measure with dev tools)
- [ ] Focus ring visible on every interactive element when tabbing
- [ ] Active link shows underline accent `#c9a34e`
- [ ] Hover states render consistently (color + optional bg)
- [ ] No horizontal overflow at 375px, 768px, 1024px, 1366px, 1920px

### Accessibility
- [ ] Screen reader announces `aria-label` on hamburger, search, account
- [ ] `aria-expanded` changes correctly on all toggles
- [ ] Focus order follows: logo → nav → search → account → CTA → hamburger
- [ ] Focus is trapped inside open drawer and account menu
- [ ] Contrast ≥ 4.5:1 for body text, ≥ 3:1 for UI components and focus ring
- [ ] `prefers-reduced-motion` disables entrance animations

### Cross-variant
- [ ] `public`, `journey`, `workspace`, `home` variants all render without layout shift
- [ ] Breadcrumb row appears only on `journey`/`workspace`
- [ ] Theme toggle (light/dark/auto) remains functional inside account menu

### Performance
- [ ] Header scroll listener uses `{ passive: true }` (already present)
- [ ] No layout thrash on scroll (compact state updates via `requestAnimationFrame` or passive listener)

---

## 10. Out of Scope (for this brief)

- Sticky sidebar navigation within course pages
- Mega-menu with rich media (images, course cards) inside dropdowns
- Multi-language / i18n label switching
- Persistent "resume course" pill in header
- Global notification bell

These can be added in a follow-up phase.

---

**Next step for implementation:** Create a new branch, implement `SiteNavigationDrawer.tsx`, `AccountMenu.tsx`, `AuthActions.tsx`, refactor `SiteNavigation.tsx` per this spec, then run `npm run check`, `npm run build`, and `npm test` before QA sign-off.
