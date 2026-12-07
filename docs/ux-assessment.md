# UX Assessment & Recommendations — Senior Portal

## Issues Identified

### Navigation
- Deep nesting (Dashboard → Subject Matcher → Results) requires multiple clicks
- No breadcrumbs on portal sub-pages
- Back button relies on browser, not in-app navigation
- Quick links only at top; no persistent sidebar on portal pages

### Clarity
- Cluster points labeled "estimate" but not explained why
- Subject group labels (Group I-V) are KNEC jargon; students may not understand
- "Match Clusters" button unclear about what it does
- Missing tooltips on technical terms (KUCCPS, cluster, cutoff)

### Visual Hierarchy
- All cards same visual weight; no emphasis on primary actions
- Match percentages (green/amber/red) lack legend on cluster list
- Long tables (2040 programmes) overwhelming without pagination
- No empty states for first-time users

### Accessibility
- Color-only status indicators (green/red) lack text alternatives
- Keyboard navigation not tested on subject toggle buttons
- Focus management missing when expanding cluster cards
- Screen reader: progress bar lacks aria-valuetext
- Reduced motion: spinners use animate-spin (handled), but card transitions not

### Responsiveness
- Subject toggle buttons wrap awkwardly on mobile
- Table columns overflow on small screens (no horizontal scroll hint)
- Profile dropdown may overflow viewport on mobile
- Collapsible sections don't animate smoothly

### Recommendations

1. **Add breadcrumbs** to all portal sub-pages (Home > Senior > Subject Matcher)
2. **Paginate** the programme table (20-50 per page) with search/filter
3. **Add tooltips** for KUCCPS, cluster, cutoff, grade points
4. **Replace color-only indicators** with icon + color + text
5. **Add keyboard support** to subject toggle buttons (Enter/Space)
6. **Implement focus trapping** in profile dropdown
7. **Add empty states** with guidance for first-time users
8. **Add loading skeletons** instead of spinners for data-heavy pages
9. **Improve mobile table** with card-based layout on small screens
10. **Add ARIA live regions** for dynamic results updates
11. **Implement smooth transitions** for collapsible sections (CSS max-height)
12. **Add progress persistence** indicator ("Your progress is saved")
13. **Provide onboarding tour** for first-time portal users
14. **Add help tooltips** on form fields (grade entry, subject selection)
15. **Ensure 4.5:1 contrast** on all text elements

### Priority Fixes (High Impact, Low Effort)
- Add `aria-label` to icon-only buttons
- Add `focus-visible` ring styles
- Add `prefers-reduced-motion` media query to global CSS
- Implement table pagination
- Add empty state components
