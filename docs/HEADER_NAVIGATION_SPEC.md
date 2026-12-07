# Header Navigation System — Design & Architecture Specification

## Overview

A conversion-focused, multi-level header navigation for Profound IQ Consulting's marketing landing pages. Designed to reduce friction between discovery and purchase, surface trust signals early, and scale across desktop, tablet, and mobile without layout shift.

---

## 1. Navigation Architecture & Information Hierarchy

### Primary Navigation Items (Left → Right)

| Position | Item | Type | Behavior |
|----------|------|------|----------|
| 1 | Logo | Brand | Links to `/`, no dropdown |
| 2 | Platform | Core product | Mega-menu: courses, assessments, career paths |
| 3 | Solutions | Use cases | Mega-menu: schools, enterprises, coaching |
| 4 | Resources | Content | Mega-menu: blog, insights, surveys, tools |
| 5 | Pricing | Conversion | Direct link to `/pricing` |
| 6 | About | Trust | Dropdown: team, mission, contact |
| 7 | CTA Button | Conversion | "Start Free Trial" or "Book a Demo" |

### Right-Side Utilities (Left → Right)

| Position | Item | Type | Behavior |
|----------|------|------|----------|
| A | Search | Utility | Opens inline search overlay |
| B | Language | Selector | Dropdown of supported locales |
| C | Currency | Selector | Dropdown of supported currencies |
| D | Sign In | Auth | Links to `/auth?mode=login` |
| E | Get Started | CTA | Primary conversion button |

### Strategic Rationale

- **Logo first** — anchors brand, returns user to homepage on every page.
- **Platform before Solutions** — product-led: show what the product *is* before what it *does*.
- **Pricing before About** — conversion intent outranks trust intent in information scent.
- **CTA as rightmost nav item** — Fitts's Law: largest target at the edge of the navigation bar.
- **Auth separated from product nav** — prevents mixing transactional and exploratory mental models.

---

## 2. Mega-Menu System

### Trigger Behavior

- **Desktop:** Hover (intent-aware, 150ms open delay / 100ms close delay to prevent accidental closes).
- **Mobile:** Tap to expand accordion-style within the mobile menu.
- **Keyboard:** `Enter` / `Space` on the parent link opens; `Esc` closes.

### Mega-Menu Structure (4 Columns)

```
┌─────────────────────────────────────────────────────────────┐
│  Platform                          │  Promo: New this month │
│  ┌─────────────────┐              │  ┌───────────────────┐│
│  │ Courses         │              │  │ ★ 4.9/5 rating    ││
│  │ ├ Lead w/ Clarity│             │  │ Trusted by 10k+   ││
│  │ ├ EQ for Leaders │             │  │ learners          ││
│  │ └ Negotiation   │              │  └───────────────────┘│
│  │ Assessments     │              │                     ││
│  │ ├ Psychometric  │              │  [Start Free Trial] ││
│  │ └ Career Path   │              │                     ││
│  │                 │              │                     ││
│  └─────────────────┘              └───────────────────────┘
│  Solutions                      │                         │
│  ┌─────────────────┐            │                         │
│  │ Schools         │            │                         │
│  │ Enterprises     │            │                         │
│  │ Coaching        │            │                         │
│  └─────────────────┘            │                         │
└─────────────────────────────────────────────────────────────┘
```

### Column Definitions

| Column | Content | Purpose |
|--------|---------|---------|
| 1 | Primary category links | Direct navigation to section landing pages |
| 2 | Secondary / child links | Granular product or topic links within the category |
| 3 | Promotional highlight | Time-bound offer, social proof, or featured item |
| 4 | Conversion CTA | "Start Free Trial", "Talk to Sales", or "View All Courses" |

### Promotional Highlight Content

- Star rating badge (from aggregated reviews)
- Learner count ("10,000+ professionals certified")
- Limited-time offer badge ("20% off this month")
- Featured course card (image + title + CTA)

---

## 3. Mobile-Responsive Hamburger Menu

### Breakpoint

- **Desktop:** ≥ 1024px — full horizontal navigation bar.
- **Tablet:** 768px – 1023px — condensed navigation (logo + 3 core links + CTA + hamburger).
- **Mobile:** < 768px — hamburger-only, full-screen or slide-over menu.

### Animation Spec

| Property | Value | Notes |
|----------|-------|-------|
| Transition duration | 220ms | Smooth but not sluggish |
| Easing | `cubic-bezier(0.4, 0, 0.2, 1)` | Standard ease-out |
| Hamburger morph | `☰` → `X` | 3 bars rotate/translate |
| Overlay backdrop | `rgba(16, 29, 53, 0.95)` | Semi-transparent dark |
| Menu slide | Translate X: 100% → 0% | Right-to-left entry |

### Mobile Menu Structure

```
┌─────────────────────────────┐
│ ☰  Profound IQ   [Get Started]│  ← compact header bar
├─────────────────────────────┤
│  Platform ▾                 │  ← accordion expandable
│  ├ Courses                   │
│  ├ Assessments               │
│  └ Career Paths              │
│  Solutions ▾                │
│  ├ Schools                   │
│  ├ Enterprises               │
│  └ Coaching                  │
│  Resources ▾                │
│  ├ Blog                      │
│  ├ Insights                  │
│  └ Surveys                   │
│  Pricing                     │
│  About ▾                     │
│  ├ Team                      │
│  ├ Mission                   │
│  └ Contact                   │
├─────────────────────────────┤
│  🔍 Search                    │
│  🌐 English | KES            │
│  👤 Sign In                   │
│  [Get Started / Log In]       │
└─────────────────────────────┘
```

### Touch Targets

- Minimum 44 × 44px touch area for every interactive element.
- 8px minimum gap between adjacent touch targets.
- Hamburger button: 48 × 44px for easy thumb access.

---

## 4. Sticky / Fixed Header Behavior

### Scroll States

| State | Scroll Position | Behavior | Visual |
|-------|----------------|----------|--------|
| Static | 0 – 100px | Normal document flow | Full height, transparent background |
| Sticky | 100px+ | `position: fixed`, `top: 0` | Solid background, subtle shadow |
| Condensed | 200px+ | Reduced padding, smaller logo | Compact height, tighter spacing |
| Hidden | Scrolling down fast | Header translates up (auto-hide) | Reappears on scroll up |

### Transition Specs

- **Sticky activation:** `translateY: 100% → 0%` over 200ms.
- **Condensed padding:** `py-4 → py-2` over 300ms.
- **Logo scale:** `1.0 → 0.85` over 300ms.
- **Shadow:** `0 0 0 → 0 4px 6px -1px rgba(0,0,0,0.1)` on sticky.

### Implementation Recommendation

Use `IntersectionObserver` with a sentinel element at 100px, or `window.scrollY` with `requestAnimationFrame` throttling at 16ms. Avoid `position: sticky` alone — need JS for auto-hide and condensed states.

---

## 5. CTA Button Placement & Styling

### Placement

1. **Rightmost nav item** — highest visibility, Fitts's Law edge target.
2. **Mobile menu footer** — persistent CTA after account links.
3. **Mega-menu promo column** — secondary CTA within category context.

### Button Variants

| Variant | Use Case | Styling |
|---------|----------|---------|
| Primary | "Start Free Trial" | Solid brand color, white text, 14px font-bold, shadow |
| Secondary | "Talk to Sales" | Outline brand color, brand text, transparent fill |
| Ghost | "Learn More" | No border, brand text on hover underline |

### Primary CTA Dimensions

- Height: 40px (desktop), 44px (mobile touch target)
- Padding: `px-4 py-2` desktop, `px-5 py-2.5` mobile
- Font: 14px font-bold, tracking-tight
- Border radius: `rounded-full` or `rounded-lg`
- Hover: lift 1px, increase shadow, slight brightness increase
- Active: scale 0.97, reduce shadow

---

## 6. Search Functionality

### Search States

| State | Trigger | Behavior |
|-------|---------|----------|
| Closed | Default | Magnifying glass icon, accessible label "Search" |
| Focused | Click / `Enter` on icon | Inline overlay expands, input autofocused |
| Active | Typing | Debounced results dropdown (300ms) |
| Empty | No results | "No results found" with suggested categories |
| Selected | Arrow down / click | Navigate to selected page |

### Search Results Categories

1. **Courses** — direct link to course page
2. **Assessments** — link to assessment workflow
3. **Articles / Insights** — blog article link
4. **Pages** — About, Contact, Pricing

### Implementation

- Debounce input at 300ms.
- Escape closes overlay and restores focus to search icon.
- Arrow keys navigate results; `Enter` selects.
- Click outside closes.

---

## 7. User Account Access Points

### Desktop Header (Right Side)

```
[Search] [EN] [$ KES] [Sign In] [Get Started]
```

### Signed-In State

```
[Search] [EN] [$ KES] [👤 Avatar / Name ▾] [Get Started]
```

### Avatar Dropdown

- "My Dashboard"
- "My Certificates"
- "My Courses"
- "Settings"
- "Sign Out"

### Mobile

- "Sign In" / "My Account" link in mobile menu footer.
- If signed in: avatar + name + "Sign Out".

---

## 8. Trust Signals

### Placement in Mega-Menu Promo Column

| Signal | Format | Copy Example |
|--------|--------|--------------|
| Rating | Stars + number | ★ 4.9/5 (1,240 reviews) |
| Learner count | Text + icon | "10,000+ professionals certified" |
| Trust badge | Icon + text | "Trusted by leading enterprises" |
| Guarantee | Badge + text | "30-day money-back guarantee" |

### Header-Level Trust (Optional Slim Bar Above Header)

- "As seen in [Publication]" logos
- Security badge ("SSL Secure Checkout")
- Payment logos (Paystack, Stripe, M-Pesa)

---

## 9. Language & Currency Selectors

### Language Selector

- **Display:** Flag icon + language code (e.g., 🇰🇪 EN)
- **Dropdown:** List of supported languages with native names
- **Default:** English (EN)
- **Aria label:** "Change language"

### Currency Selector

- **Display:** Currency symbol + code (e.g., KES)
- **Dropdown:** Currency options with symbols (KES, USD, NGN, GHS, ZAR)
- **Default:** KES (Kenyan Shilling)
- **Aria label:** "Change currency"

### Combined Option

If space-constrained, use a single "Region" selector that sets both language and currency together.

---

## 10. Accessibility Requirements

### ARIA Attributes

| Element | ARIA Attribute | Value |
|---------|---------------|-------|
| Nav landmark | `aria-label` | "Main navigation" |
| Mega-menu trigger | `aria-haspopup` | `true` |
| Mega-menu trigger | `aria-expanded` | `true` / `false` |
| Mega-menu panel | `aria-labelledby` | ID of trigger button |
| Hamburger | `aria-label` | "Open main menu" |
| Hamburger | `aria-expanded` | `true` / `false` |
| Mobile menu | `aria-label` | "Mobile navigation" |
| Search | `aria-label` | "Search site" |
| Search input | `aria-label` | "Search courses, assessments, articles" |
| Language selector | `aria-label` | "Select language" |
| Currency selector | `aria-label` | "Select currency" |
| CTA button | `aria-label` | Descriptive (e.g., "Start your free trial") |

### Keyboard Navigation

| Key | Behavior |
|-----|----------|
| `Tab` | Moves focus through focusable elements in DOM order |
| `Shift + Tab` | Reverse tab order |
| `Enter` / `Space` | Activates buttons and links |
| `Esc` | Closes mega-menu, mobile menu, search overlay, avatar dropdown |
| `ArrowDown` | Opens dropdown / moves to next item in dropdown |
| `ArrowUp` | Moves to previous item in dropdown |
| `ArrowRight` | Enters submenu (if applicable) |
| `ArrowLeft` | Exits submenu to parent |
| `Home` | Jumps to first focusable element in menu |
| `End` | Jumps to last focusable element in menu |

### Focus States

- Visible focus ring: `2px solid var(--brand)` with `2px offset`.
- Focus-visible polyfill for browsers that don't support `:focus-visible`.
- No focus trap that prevents escape.
- Focus returns to trigger element when menu closes.

### Screen Reader Considerations

- Announce menu open/close via live region (`aria-live="polite"`).
- Announce current page in breadcrumbs.
- Skip link at top of page: "Skip to main content".
- Avoid `title` attributes; use `aria-label` or visible text.

---

## 11. Performance Considerations

### Lazy Loading

- Mega-menu content (promo images, featured course cards) lazy-loaded via `loading="lazy"` on images.
- Dropdown content rendered on first open, then cached in component state.
- Search results fetched only after debounce + non-empty query.

### Layout Shift Prevention

- Reserve fixed height for header (e.g., `h-16` desktop, `h-12` mobile).
- Reserve space for CTA button even when hidden on small screens.
- Mega-menu panels use `position: absolute` with pre-measured width; do not push content down.
- Font loading: `font-display: swap` to prevent invisible text during load.

### Bundle Size

- Header component tree-shaken independently from page-specific code.
- Icons imported individually from `lucide-react`, not as a barrel.
- Animations use CSS transitions/transforms (composited) rather than JS-driven layout properties.

### Render Strategy

- Header rendered server-side (or statically) for first paint.
- Interactive hydration only after `load` or `idle` callback.
- No layout-thrashing in scroll handlers; use `requestAnimationFrame`.

---

## 12. CSS / JS Architecture Recommendations

### CSS Architecture

- **Design tokens:** CSS custom properties for colors, spacing, breakpoints, z-index.
- **Component scoping:** BEM-like naming or CSS Modules; prefix header classes with `header-`.
- **Utility layer:** Tailwind for one-off styles; custom CSS for component structure.
- **Variables to define:**

```css
:root {
  --header-height: 64px;
  --header-height-condensed: 48px;
  --header-height-mobile: 56px;
  --header-z-index: 50;
  --mega-menu-z-index: 60;
  --mobile-menu-z-index: 100;
  --nav-item-height: 40px;
  --transition-fast: 150ms cubic-bezier(0.4, 0, 0.2, 1);
  --transition-base: 220ms cubic-bezier(0.4, 0, 0.2, 1);
  --transition-slow: 300ms cubic-bezier(0.4, 0, 0.2, 1);
}
```

### JS / Component Architecture (React + TypeScript)

```
components/header/
├── Header.tsx                 # Orchestrator
├── Logo.tsx
├── PrimaryNav.tsx             # Desktop horizontal links
├── MegaMenu.tsx               # Dropdown container
├── MegaMenuColumn.tsx         # Per-column content
├── PromoHighlight.tsx         # Promo column content
├── NavUtils.tsx               # Search, language, currency, auth
├── SearchOverlay.tsx
├── LanguageSelector.tsx
├── CurrencySelector.tsx
├── AccountMenu.tsx            # Avatar dropdown
├── MobileMenu.tsx             # Hamburger + slide-over
├── HamburgerButton.tsx
├── MobileMenuItem.tsx
├── useHeaderScroll.ts         # Scroll state hook
├── useMegaMenu.ts             # Open/close state
└── index.ts                   # Barrel export
```

### State Management

- Use lightweight local state (`useState`) or Zustand for mega-menu open/close.
- Scroll state via `useHeaderScroll` hook returning `{ isSticky, isCondensed, isHidden, scrollY }`.
- Avoid global Redux for header UI state — too coarse-grained.

### Z-Index Scale

| Layer | Z-Index |
|-------|---------|
| Base content | 1 |
| Sticky header | 50 |
| Mega-menu dropdown | 60 |
| Mobile menu overlay | 100 |
| Search overlay | 110 |
| Toast notifications | 200 |
| Modals | 300 |

---

## 13. Breakpoints & Interaction States

### Breakpoints

| Name | Width | Usage |
|------|-------|-------|
| `--xs` | 480px | Small mobile |
| `--sm` | 640px | Mobile |
| `--md` | 768px | Tablet — hamburger begins |
| `--lg` | 1024px | Desktop — full nav bar |
| `--xl` | 1280px | Wide desktop |

### Interaction States

| State | Selector | Visual Treatment |
|-------|----------|------------------|
| Default | `.nav-link` | Brand color text, no underline |
| Hover | `.nav-link:hover` | Slight brightness increase, underline or underline-offset |
| Focus | `.nav-link:focus-visible` | 2px brand outline, 2px offset |
| Active | `.nav-link:active` | Scale 0.98, reduced opacity |
| Current | `.nav-link[aria-current="page"]` | Brand color, font-bold, underline |
| Disabled | `.nav-link:disabled` | Opacity 50%, cursor not-allowed |
| Touch | `.nav-link:active` (touch) | Same as active; no hover state on touch devices |

### Touch vs. Hover

- Use `@media (hover: hover)` and `@media (pointer: fine)` to gate hover-only styles.
- Touch devices: tap to open mega-menu, tap again on parent link to navigate.
- Avoid hover-dependent reveal of critical content (WCAG 2.1 1.4.13).

---

## 14. Analytics Event Tracking Structure

### Event Schema

| Field | Type | Example |
|-------|------|---------|
| `event_name` | string | `nav_menu_open` |
| `menu_section` | string | `platform` |
| `menu_item` | string | `courses` |
| `interaction_type` | string | `hover` / `click` / `keyboard` |
| `breakpoint` | string | `desktop` / `mobile` |
| `timestamp` | ISO string | `2026-12-05T21:00:00Z` |
| `user_id` | string | (if authenticated) |
| `session_id` | string | |

### Events to Fire

| Event | Trigger | Properties |
|-------|---------|------------|
| `nav_impression` | Header mounts | `breakpoint`, `user_authenticated` |
| `nav_menu_open` | Mega-menu or mobile menu opens | `menu_section`, `trigger` (hover/click) |
| `nav_menu_close` | Menu closes | `menu_section`, `duration_ms` |
| `nav_item_click` | Nav link clicked | `menu_section`, `menu_item`, `href` |
| `nav_cta_click` | Primary CTA clicked | `cta_variant`, `placement` (header/mobile/mobile-menu) |
| `nav_search_open` | Search overlay opens | `breakpoint` |
| `nav_search_submit` | Search submitted | `query`, `result_count` |
| `nav_search_result_click` | Search result clicked | `result_title`, `result_type`, `result_position` |
| `nav_auth_click` | Sign in / account clicked | `auth_action` (sign-in / sign-out / dashboard) |
| `nav_language_change` | Language switched | `from`, `to` |
| `nav_currency_change` | Currency switched | `from`, `to` |

### Implementation Recommendation

- Use a thin wrapper: `trackNavEvent(eventName, properties)`.
- Debounce rapid hover events (fire `nav_menu_open` once per menu per session, not on every hover).
- Send to existing analytics provider (GA4, Mixpanel, Plausible) via `window.dataLayer` or provider SDK.
- Do not track PII (names, emails) in navigation events.

---

## 15. Responsive Behavior Summary

| Component | Desktop (≥1024px) | Tablet (768–1023px) | Mobile (<768px) |
|-----------|-------------------|---------------------|-----------------|
| Logo | Full wordmark | Full wordmark | Full wordmark |
| Primary nav | Horizontal row | Hidden in hamburger | Hidden in hamburger |
| Mega-menu | Hover dropdown | Accordion in mobile menu | Accordion in mobile menu |
| CTA button | Visible rightmost | Visible rightmost | In mobile menu footer |
| Search | Icon + overlay | Icon + overlay | Icon + overlay |
| Language/Currency | Visible selectors | Visible selectors | In mobile menu footer |
| Account | Sign In / Avatar | Sign In / Avatar | In mobile menu footer |
| Sticky behavior | Yes | Yes | Yes (compact) |

---

## 16. Implementation Checklist

- [ ] Define CSS custom properties for header tokens
- [ ] Build `Header.tsx` orchestrator with scroll state
- [ ] Build `PrimaryNav.tsx` with aria-current on active route
- [ ] Build `MegaMenu.tsx` with hover intent delays
- [ ] Build `PromoHighlight.tsx` with trust signals + CTA
- [ ] Build `MobileMenu.tsx` with hamburger animation
- [ ] Build `SearchOverlay.tsx` with debounced results
- [ ] Build `LanguageSelector.tsx` and `CurrencySelector.tsx`
- [ ] Build `AccountMenu.tsx` with signed-in/signed-out states
- [ ] Add ARIA labels and keyboard handlers to all interactive elements
- [ ] Add skip-to-content link at page top
- [ ] Wire analytics `trackNavEvent` to all click/hover events
- [ ] Test keyboard-only navigation (Tab, Esc, arrows)
- [ ] Test screen reader (NVDA/JAWS/VoiceOver)
- [ ] Test touch targets ≥ 44px on mobile
- [ ] Verify no layout shift on header sticky/condensed transitions
- [ ] Run Lighthouse accessibility audit (≥ 90 target)
- [ ] Run Lighthouse performance audit (header JS < 50KB gzipped)

---

## Notes for Implementation Team

- The existing codebase uses **wouter** for client routing and **Tailwind CSS v4** — continue using these; do not introduce `react-router-dom` or a new CSS framework.
- The existing `SeoHead.tsx` component already handles JSON-LD and Open Graph tags; extend it for header-specific structured data (e.g., `WebSite` with `searchAction`).
- The existing `useAuth` hook provides `user`, `isAuthenticated`, and sign-in/out — reuse for `AccountMenu`.
- The existing `trpc` client handles all API calls; search and navigation data should use trpc queries where server data is needed.
- Paystack/Stripe payment flows must remain untouched — header CTA buttons link to existing checkout pages, not new payment logic.
