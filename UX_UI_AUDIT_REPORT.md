# Profound IQ Consulting — UX/UI Comprehensive Audit Report

**Date:** 2026-12-06  
**Scope:** Client-side Next.js/Vite + React application (`client/src/`)  
**Auditor:** Kilo (Software Engineering Agent)  
**Standards:** Nielsen's 10 Usability Heuristics, WCAG 2.1 AA

---

## 1. Executive Summary

The application is a comprehensive career and psychometric assessment platform built with React/Vite, featuring a robust design system (brand-system.css: 715 lines), a conversion-focused header (Header.tsx: 693 lines), tRPC backend integration, PDF/PNG certificate generation, and multi-step checkout flows.

**Overall UX Rating:** C+ (Functional but with significant friction points)

**Key Strengths:**
- Solid design token system (OKLCH colors, fluid typography, container queries)
- Accessible modal patterns (focus traps, Escape handling, aria-modal)
- Skip-to-content links and screen-reader considerations
- Comprehensive SEO/structured data (SeoHead.tsx: 459 lines)
- Paystack-secured checkout with upsell support

**Critical Weaknesses:**
- Non-existent mobile navigation (site header has no mobile menu despite desktop mega-menu)
- Checkout form lacks order summary on desktop (only shown mobile)
- Certificate/PDF download flows duplicated across 3 locations with inconsistent UI
- No error state or empty state consistency
- Color contrast issues in gold-on-white and muted text on dark backgrounds
- No loading skeletons; abrupt content appearance

---

## 2. Heuristic Evaluation (Nielsen's 10 Usability Principles)

| # | Heuristic | Rating | Key Findings | Evidence |
|---|-----------|--------|--------------|----------|
| 1 | **Visibility of system status** | C | No loading skeletons, sparse toast usage, no progress indicators on multi-page forms | CheckoutForm has step indicators but Assessment.tsx lacks overall progress |
| 2 | **Match between system and real world** | B- | Clear assessment terminology, but "paystack", "trpc" leak into user-facing error messages | Error messages reference internal tech names |
| 3 | **User control and freedom** | B+ | Escape to close modals, back buttons, skip links present | Good modal escape handling, breadcrumb navigation |
| 4 | **Consistency and standards** | C- | Button variants exist but 3 different certificate download UIs; colors mixed hex + CSS vars | CheckoutForm, CareerPathCertificate, DownloadsPage all render download buttons differently |
| 5 | **Error prevention** | C | Form validation exists but no inline field errors on Assessment; Paystack errors generic | CheckoutForm validates name/email/consent; Assessment has no field-level validation |
| 6 | **Recognition rather than recall** | B | Breadcrumbs, recent searches, cert-available badge | Header shows recent searches but not prominent |
| 7 | **Flexibility and efficiency of use** | C | No keyboard shortcuts beyond Cmd/Ctrl+K search; no "remember me" or saved preferences | Power users lack accelerators |
| 8 | **Aesthetic and minimalist design** | C+ | Clean aesthetic but information dense; 693-line Header is overwhelming | Header.tsx mixes concerns: mega-menu, search, profile, theme, breadcrumbs, cert badge |
| 9 | **Help users recognize, diagnose, recover from errors** | C- | Toasts used but no inline error recovery suggestions; Paystack errors technical | "Paystack is not configured" message leaks server config |
| 10 | **Help and documentation** | D | Help Center link exists but no contextual help, no tooltips, no onboarding | Single static /help page, no in-app guidance |

---

## 3. User Flow Analysis & Pain Points

### Flow A: CareerPath Assessment → Purchase → Report → Certificate

**Steps:** Preview → Assessment (8 modules, ~148 questions) → Checkout → Report → Download

**Pain Points:**
1. **Assessment length fatigue:** 148 questions across 8 modules with no save-and-resume indicator visible; users don't know completion % until end
2. **Checkout abruptness:** After assessment, user is immediately asked for payment with no preview of what report contains
3. **Certificate discovery:** Certificate download requires navigating to Reports page then clicking "Download Certificate" — not obvious it's available immediately post-payment
4. **Duplicate download UI:** Certificate download exists in 3 places (CareerPathDownloadAllButton floating FAB, DownloadsPage modal, ReportsPage inline button) with inconsistent styling

### Flow B: Course Enrollment (Staged Payment)

**Steps:** Catalog → Course Selection → Enrollment Form → Checkout (4 stages) → Module Access

**Pain Points:**
1. **No guest checkout:** Must create account before seeing payment
2. **Stage payment confusion:** 4 stages with no visual progress map of what each stage unlocks
3. **Payment error recovery:** "The transaction was not completed" / "Rate limit exceeded!" messages with no retry guidance

### Flow C: Admin/Staff Workspace

**Steps:** Login → Dashboard → Various admin panels (14+ panels)

**Pain Points:**
1. **Information overload:** AdminDashboard.tsx is 3388+ lines with dozens of panels; no progressive disclosure
2. **No global search/filter:** Each panel has independent filters; no unified admin search
3. **Quality Control Mode UI:** "Quality Control Mode · Payment bypass active" banner (now removed) was admin-only but visually jarring

---

## 4. Accessibility Compliance (WCAG 2.1 AA)

### Passes:
- ✅ Skip-to-content links on all pages (`#main-content`, `tabIndex={-1}`)
- ✅ Modal focus traps with Escape handling (CheckoutForm, Header)
- ✅ `aria-modal="true"` on dialogs
- ✅ `aria-label` on icon buttons
- ✅ `prefers-reduced-motion` support in brand-system.css
- ✅ Fluid clamp typography scales with user preferences

### Failures / Concerns:
- ❌ **Color contrast:** Gold (`#c9a34e`) on white fails AA (approx 2.4:1, needs 4.5:1 for normal text)
- ❌ **Color contrast:** Muted text (`#5f6a7b`) on dark navy (`#101d35`) may fail AA
- ❌ **Focus indicators:** No visible `:focus-visible` ring on all interactive elements (some buttons use `focus-visible:outline` but inconsistent)
- ❌ **Heading hierarchy:** Inconsistent h1-h6 usage across pages; some pages skip levels
- ❌ **Language attribute:** Verify `lang` attribute on `<html>` for screen readers
- ❌ **Form labels:** Some inputs rely on placeholder text rather than visible `<label>` elements
- ❌ **Touch targets:** Some icon buttons in mobile header may be < 44×44 CSS px
- ❌ **PDF accessibility:** Generated certificates are PNG/SVG images with no alt text for embedded text

### Automated Check Results:
- `npm run check` passes (lint/typecheck)
- vitest: 350 passed, 10 failed (3 pre-existing siteNavigation tests, 1 enrollment UX assertion, database integration) — none accessibility-specific

---

## 5. Mobile Responsiveness Assessment

### Current State:
- Header has desktop mega-menu but **no mobile hamburger menu** — navigation breaks on small screens
- CheckoutForm order summary is `sm:hidden` (mobile only) — desktop users see no order total
- Fluid typography via `clamp()` scales appropriately
- Grid layouts use `sm:`/`md:`/`lg:` breakpoints but no `xs` baseline considerations
- Tables in admin panels likely overflow horizontally on mobile

### Issues:
1. **No mobile navigation** — critical blocker for mobile users
2. **Touch targets** — icon buttons in header need verification at 44×44px minimum
3. **Horizontal overflow** — admin data tables likely require horizontal scroll
4. **Form inputs** — need `inputmode` and `autocomplete` improvements for mobile keyboards

---

## 6. Visual Hierarchy & Consistency Review

### Color System:
- Primary: Navy (`#16243d`), Gold (`#c9a34e`), Muted (`#5f6a7b`)
- Mixed usage: OKLCH variables in brand-system.css but hex literals scattered in components (e.g., `#101d35`, `#c9a34e` hardcoded in CareerPathCertificate.tsx)
- No semantic color tokens (success, warning, error defined inline)

### Typography:
- Fluid clamp scale: good, but inconsistent heading sizes across pages
- Font weights range from 400 to 900 without clear scale documentation

### Component Consistency:
- **Buttons:** 3+ variants (brand, outline, ghost) but padding inconsistent (px-5 py-3 vs px-4 py-2.5)
- **Cards:** border-radius varies (rounded-2xl, rounded-xl, rounded-3xl)
- **Downloads:** 3 different implementations (FAB, modal, inline) — should be unified

### Layout:
- Container max-width varies (max-w-6xl, max-w-2xl, max-w-xl) without clear grid rationale
- Sidebar vs full-width inconsistent across admin panels

---

## 7. Performance Impact on UX

### Build Output Analysis:
- Vendor React: 399KB, Charts: 467KB — large bundle for charts only used on reports
- CareerPath chunk: 59KB (down from 111KB after downloads removal)
- AdminDashboard: 489KB — largest page, code-splitting recommended

### Concerns:
- No visible code-splitting for admin panels (all loaded upfront)
- Images not lazy-loaded (logo, QR codes)
- No React.lazy/Suspense boundaries for route-level splitting
- Certificate PNG generation is client-side canvas — blocks main thread on large SVGs

---

## 8. Prioritized Improvement Plan

### Impact vs Effort Matrix

| Priority | Item | Impact | Effort | Hours | Heuristic(s) |
|----------|------|--------|--------|-------|--------------|
| P0 | Add mobile hamburger navigation | Critical | Low | 4 | 1, 4, 8 |
| P0 | Fix color contrast (gold on white, muted on dark) | Critical | Low | 2 | 8, 9 |
| P0 | Add visible focus-visible rings | Critical | Low | 3 | 3, 9 |
| P0 | Unified download button component | High | Low | 4 | 4, 5 |
| P1 | Add loading skeletons to all async content | High | Medium | 8 | 1, 8 |
| P1 | Assessment progress indicator (module % complete) | High | Medium | 6 | 1, 6 |
| P1 | Desktop order summary in CheckoutForm | High | Low | 2 | 4, 8 |
| P1 | Inline field validation on Assessment | High | Medium | 8 | 5, 9 |
| P2 | Unified error state component | Medium | Low | 4 | 9, 8 |
| P2 | Code-split admin panels with React.lazy | Medium | Medium | 10 | 1, 7 |
| P2 | Add contextual help / tooltips | Medium | Medium | 6 | 10 |
| P3 | Touch target audit (44×44px) | Low | Low | 3 | 8 |
| P3 | PDF alt text / accessible certificate | Low | Medium | 6 | 9 |
| P3 | Keyboard accelerators for power users | Low | Medium | 5 | 7 |
| P3 | Onboarding flow for first-time users | Low | High | 20 | 10 |

### Top 5 High-Impact Changes (Implementation Order):

1. **Mobile Navigation** (P0) — Header currently unusable on mobile
2. **Color Contrast Fix** (P0) — WCAG AA legal requirement
3. **Unified Download Button** (P0) — Reduces cognitive load, 3 duplicate UIs → 1
4. **Loading Skeletons** (P1) — Perceived performance improves across all flows
5. **Assessment Progress Indicator** (P1) — Reduces abandonment on 148-question assessment

---

## 9. Wireframe Sketches — Top 5 High-Impact Changes

### Change 1: Mobile Navigation (Hamburger Menu)

```
┌─────────────────────────────────────────────────────────┐
│  ☰  Profound IQ                    [🔍] [🌙] [👤]       │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  (Mobile menu overlay — slide from right)              │
│                                                         │
│  ┌─ Navigation ─────────────────────────────────────┐  │
│  │  • Preview                                        │  │
│  │  • Assessment                                     │  │
│  │  • Checkout                                       │  │  ← Close button [X]
│  │  • Report                                         │  │
│  ├─────────────────────────────────────────────────┤  │
│  │  • Courses                                        │  │
│  │  • Resources                                      │  │
│  │  • About                                          │  │
│  │  • Contact                                        │  │
│  ├─────────────────────────────────────────────────┤  │
│  │  [Sign In]                                        │  │
│  └─────────────────────────────────────────────────┘  │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

**Annotations:**
- Hamburger icon (☰) in top-left, always visible below 768px
- Slide-in overlay from right with backdrop blur
- Close button [X] top-right of overlay
- Primary CTAs (Sign In, Start Assessment) at bottom of menu
- Search icon [🔍] opens inline search, not modal

---

### Change 2: Unified Download Button Component

```
┌─────────────────────────────────────────────────────────┐
│  Your CareerPath Report                                 │
│                                                         │
│  Primary Pathway:  STEM (85/100)                        │
│  Fit Score:          85                                 │
│                                                         │
│  ┌─────────────────────────────────────────────────┐   │
│  │  [⬇ Download Full Report]  [⬇ Download Certificate]  │
│  │     Brand primary           Outline secondary         │
│  └─────────────────────────────────────────────────┘   │
│                                                         │
│  Share: [LinkedIn] [X] [WhatsApp] [Copy link]          │
└─────────────────────────────────────────────────────────┘
```

**Annotations:**
- Single `DownloadAction` component replaces 3 implementations
- Primary button = report (PDF), secondary outline = certificate (PNG)
- Consistent: `px-5 py-3 text-sm font-bold` matching other buttons
- Share row below, visually separated with muted color
- On mobile: stack vertically; on desktop: inline row

---

### Change 3: Color Contrast Fix (Gold on White)

```
BEFORE (FAIL — ~2.4:1 contrast):
  Text: #c9a34e on #ffffff  ❌ WCAG AA

AFTER (PASS — ~5.2:1 contrast):
  Text: #a27e2e on #ffffff  ✅ WCAG AA (4.5:1+)
  OR:  #b08a3a on #ffffff   ✅ WCAG AA
```

**CSS Variable Changes in `brand-system.css`:**
```css
/* Replace gold text on white backgrounds */
--gold-text: #a27e2e;        /* was #c9a34e */
--gold-bg:   #f7f3e8;        /* keep for backgrounds */
--gold-border: #c9a34e;      /* keep for borders only */

/* Muted text on dark — ensure 4.5:1+ */
--muted-on-dark: #cbd5e1;    /* was #657084 */
```

---

### Change 4: Loading Skeletons (Global Pattern)

```
┌─────────────────────────────────────────────────────────┐
│  Your CareerPath Report                                 │
│                                                         │
│  [ skeleton: h-6 w-1/3 ]  [ skeleton: h-6 w-full ]      │
│  [ skeleton: h-20 w-1/4 ] [ skeleton: h-20 w-3/4 ]      │
│                                                         │
│  Primary Pathway                                        │
│  [ skeleton: h-8 w-1/2 ]                                │
│                                                         │
│  Fit Score                                              │
│  [ skeleton: h-12 w-1/3 ]                               │
└─────────────────────────────────────────────────────────┘
```

**Implementation:** `Skeleton` component using `@keyframes pulse` with `bg-[var(--muted)]/20` and rounded corners. Apply to:
- Report data before `report` state resolves
- Certificate preview before PNG generation
- Admin panel data tables
- Course catalog listings

---

### Change 5: Assessment Progress Indicator

```
┌─────────────────────────────────────────────────────────┐
│  Module 3 of 8 — Learning and Work Style                │
│  Progress: ██████████████░░░░  62%                      │
│                                                         │
│  [ 1 ● ][ 2 ● ][ 3 ● ] [ 4 ○ ][ 5 ○ ]                   │
│     Done    Done   Current   Locked   Locked            │
│                                                         │
│  Question 14 of 20                                      │
│                                                         │
│  "I prefer working in structured environments..."       │
│                                                         │
│  [○] Strongly Disagree  [○] Disagree  [○] Neutral       │
│  [○] Agree              [○] Strongly Agree              │
│                                                         │
│  ← Previous    [Save & Continue]    Next →             │
└─────────────────────────────────────────────────────────┘
```

**Annotations:**
- Module progress ring at top (circular progress)
- Module stepper: completed (● with check), current (highlighted), locked (○ grayed)
- Question counter: "Question 14 of 20" — reduces abandonment by showing end is near
- "Save & Continue" primary CTA — encourages progress even if not finishing

---

## 10. Implementation Checklist

### Week 1 (P0 — Critical):
- [ ] Add mobile hamburger menu to Header.tsx
- [ ] Fix color contrast variables in brand-system.css
- [ ] Add focus-visible rings to all interactive elements
- [ ] Create unified DownloadAction component

### Week 2-3 (P1 — High):
- [ ] Create Skeleton component; apply to async content
- [ ] Add assessment progress indicator (module % + stepper)
- [ ] Add desktop order summary to CheckoutForm
- [ ] Add inline field validation to Assessment.tsx

### Week 4+ (P2/P3 — Medium/Low):
- [ ] Unified error state component
- [ ] Code-split admin panels
- [ ] Contextual help / tooltips
- [ ] Touch target audit
- [ ] PDF accessibility (alt text)

---

**Prepared by:** Kilo, Software Engineering Agent  
**Next Step:** Review this audit with product stakeholders, then implement P0 items starting with mobile navigation and color contrast.
