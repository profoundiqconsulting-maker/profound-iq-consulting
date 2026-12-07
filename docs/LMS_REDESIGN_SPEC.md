# LMS Course Workflow Redesign — Design Specification

## 1. Design Principles

- **Preserve content hierarchy**: Modules → Lessons → Quizzes → Reflections remain unchanged
- **Progressive disclosure**: Show only what's needed at each step
- **Minimal friction**: One-click actions, auto-save, inline feedback
- **AI-augmented**: Personalized paths, recommendations, insights, contextual help
- **Mobile-first**: Responsive from 320px up

---

## 2. Information Architecture

```
CourseWorkspace
├── Header (sticky)
│   ├── Course title + progress ring
│   ├── Breadcrumb (Home → Courses → Course Name)
│   └── Actions (AI Tutor, Share, Download cert)
├── Sidebar (collapsible, desktop) / Drawer (mobile)
│   ├── Module list with progress indicators
│   ├── Quick stats (XP, streak, badges)
│   └── AI Learning Path badge
├── Main Content Area
│   ├── Lesson Content (video/text/interactive)
│   ├── Quiz (inline, no page navigation)
│   ├── Reflection (inline textarea)
│   └── Navigation (Prev/Next with progress)
└── AI Panel (slide-in, desktop) / Bottom sheet (mobile)
    ├── Contextual tutor chat
    ├── Recommendations
    └── Progress insights
```

---

## 3. Wireframes

### 3.1 Desktop Layout (≥1024px)

```
┌─────────────────────────────────────────────────────────────┐
│ HEADER: Course Title │ Progress 45% │ AI Tutor │ Share │ ↓ │
├──────────────┬──────────────────────────────────────────────┤
│ SIDEBAR (280px) │ MAIN CONTENT (flex-1)                    │
│ ┌────────────┐ │ ┌──────────────────────────────────────┐  │
│ │ Module 1 ✓ │ │ │ Lesson 3 of 12 · Module 1          │  │
│ │ ├ L1 ✓    │ │ │ ┌────────────────────────────────┐  │  │
│ │ ├ L2 ✓    │ │ │ │  [Video/Content Area]          │  │  │
│ │ └ L3 ◉    │ │ │ │                                │  │  │
│ │ Module 2 🔒│ │ │ └────────────────────────────────┘  │  │
│ │ Module 3 🔒│ │ │                                      │  │
│ └────────────┘ │ │ [Quiz] [Reflection] [Mark Complete] │  │
│                │ │                                      │  │
│ XP: 1,200      │ │ ◀ Prev Lesson    Next Lesson ▶      │  │
│ Streak: 5 days │ │                                      │  │
│ Level: Learner  │ │ ┌────────────────────────────────┐  │  │
│                │ │ │ AI Recommendations             │  │  │
│ 🎯 Next: Mod 2 │ │ │ • Review Module 1 lesson 2     │  │  │
│                │ │ │ • Practice quiz: Chapter 1     │  │  │
│                │ │ └────────────────────────────────┘  │  │
└──────────────┴──────────────────────────────────────────────┘
│ AI TUTOR PANEL (slide-in from right, 360px)               │
│ ┌──────────────────────────────────────────────────────┐  │
│ │ Ask about this lesson...                            │  │
│ │ ──────────────────────────────────────────────────── │  │
│ │ AI: Based on your progress, I recommend...         │  │
│ └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### 3.2 Mobile Layout (<768px)

```
┌─────────────────────────────┐
│ HEADER: Course Title │ ☰ │
├─────────────────────────────┤
│ Progress Bar (full width)   │
├─────────────────────────────┤
│ MAIN CONTENT                │
│ ┌─────────────────────────┐ │
│ │ Lesson 3 of 12          │ │
│ │ [Content Area]          │ │
│ │ [Quiz] [Reflection]     │ │
│ │ [Mark Complete]         │ │
│ │ ◀ Prev  │  Next ▶      │ │
│ └─────────────────────────┘ │
│                             │
│ ┌─────────────────────────┐ │
│ │ AI Recommendations      │ │
│ │ • Review lesson 2       │ │
│ └─────────────────────────┘ │
├─────────────────────────────┤
│ BOTTOM NAV: Home │ Modules │ AI │ Progress │
└─────────────────────────────┘
```

### 3.3 Module Unlock State Wireframe

```
┌──────────────────────────────┐
│ 🔒 Lesson 5 (Locked)         │
│ ┌──────────────────────────┐ │
│ │ Pay Stage 2 to unlock    │ │
│ │ Modules 3–4              │ │
│ │                          │ │
│ │ [Pay KES 1,500]          │ │
│ │                          │ │
│ │ or                      │ │
│ │ [Start free preview]     │ │
│ └──────────────────────────┘ │
└──────────────────────────────┘
```

---

## 4. Interaction Flows

### 4.1 Lesson Completion Flow

```
[User lands on lesson]
    ↓
[Content renders] → [Timer starts]
    ↓
[User reads/watches content]
    ↓
[User completes quiz] → [Score displayed]
    ↓
[User writes reflection] → [Auto-saved]
    ↓
[User clicks "Mark Complete"]
    ↓
[XP awarded] → [Celebration animation] → [Badge check]
    ↓
[Progress saved to localStorage + server]
    ↓
[Next lesson suggested] → [Auto-navigate or manual]
```

### 4.2 Staged Payment Flow

```
[User reaches locked module]
    ↓
[Module card shows lock state + price]
    ↓
[User clicks "Pay to Unlock Stage X"]
    ↓
[Paystack modal opens] → [Payment processing]
    ↓
[Success] → [Stage marked paid] → [Modules unlock] → [Celebration]
    ↓
[Failure] → [Error toast] → [Retry option]
```

### 4.3 AI Tutor Interaction Flow

```
[User opens AI Tutor (floating button)]
    ↓
[Context loaded: current lesson, progress, quiz scores]
    ↓
[User types question]
    ↓
[AI responds with contextual answer]
    ↓
[AI suggests: "Try this practice question" / "Review lesson X"]
    ↓
[User clicks suggestion] → [Navigate to content]
```

### 4.4 Progress Insights Flow

```
[User completes 3+ lessons]
    ↓
[AI analyzes progress patterns]
    ↓
[Insights panel shows:]
    • "You're strong in X, review Y"
    • "Recommended next: Z"
    • "Estimated completion: N days at current pace"
    ↓
[User clicks recommendation] → [Navigate]
```

---

## 5. Component Library

### 5.1 Core Components

| Component | Props | Description |
|-----------|-------|-------------|
| `CourseHeader` | `title, progress, onShare, onDownload` | Sticky header with progress ring |
| `ModuleSidebar` | `modules, activeModule, onModuleSelect` | Collapsible module list with status |
| `LessonViewer` | `lesson, onComplete, isComplete` | Content renderer (video/text/quiz) |
| `ProgressBar` | `value, max, animated` | Animated progress bar |
| `UnlockCard` | `stage, price, onPay, loading` | Payment unlock CTA |
| `AITutorPanel` | `context, onSuggest` | Slide-in AI chat panel |
| `RecommendationCard` | `title, description, action` | AI recommendation display |
| `ProgressInsights` | `insights[]` | AI-generated progress analysis |
| `LessonNav` | `prev, next, onNavigate` | Prev/Next navigation |
| `CelebrationOverlay` | `xp, badge, onComplete` | XP/badge celebration |

### 5.2 State Management

```typescript
interface CourseState {
  // Navigation
  activeModuleId: string | null;
  activeLessonId: string | null;
  sidebarOpen: boolean;
  aiPanelOpen: boolean;
  
  // Progress
  progress: SavedProgress;
  courseState: EnrollmentState;
  
  // Payment
  paymentModalOpen: boolean;
  paymentProduct: PaystackInlineProduct | null;
  
  // UI
  isCompact: boolean;
  darkMode: boolean;
}
```

### 5.3 AI Integration Points

| Feature | Trigger | AI Service | Output |
|---------|---------|------------|--------|
| Personalized learning path | Course enrollment | GPT-4o-mini | Ordered lesson sequence |
| Content recommendations | Lesson completion | GPT-4o-mini | 3 suggested next actions |
| Progress insights | Every 3 lessons | GPT-4o-mini | Strength/weakness analysis |
| Contextual tutor | User question | GPT-4o-mini + RAG | Lesson-specific answer |
| Auto-quiz generation | Module completion | GPT-4o-mini | Practice questions |
| Study schedule | Enrollment | GPT-4o-mini | Daily/weekly plan |

---

## 6. Navigation Patterns

### 6.1 Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `←` / `→` | Previous/Next lesson |
| `Space` | Play/pause video |
| `Enter` | Mark complete / Submit quiz |
| `Esc` | Close modals/panels |
| `?` | Show help overlay |
| `Tab` | Navigate interactive elements |

### 6.2 Gesture Support (Mobile)

| Gesture | Action |
|---------|--------|
| Swipe left | Next lesson |
| Swipe right | Previous lesson |
| Pull down | Refresh progress |
| Long press | Bookmark lesson |

---

## 7. Accessibility

- **WCAG 2.1 AA** compliance
- Skip links for main content
- ARIA labels on all interactive elements
- Focus management for modals and panels
- Screen reader announcements for progress updates
- Keyboard navigation for all actions
- Reduced motion support (`prefers-reduced-motion`)
- High contrast mode support

---

## 8. Performance Targets

| Metric | Target |
|--------|--------|
| First Contentful Paint | < 1.5s |
| Time to Interactive | < 3s |
| Lesson switch | < 200ms |
| AI response | < 2s |
| Video start | < 1s |

---

## 9. Implementation Roadmap

### Phase 1: Foundation (Week 1-2)
- [ ] Extract CourseWorkspace into sub-components
- [ ] Implement new layout system (sidebar + main + AI panel)
- [ ] Add keyboard navigation
- [ ] Implement auto-save with debounce

### Phase 2: UX Polish (Week 3-4)
- [ ] Add progress animations and celebrations
- [ ] Implement swipe gestures (mobile)
- [ ] Add loading skeletons
- [ ] Implement dark mode support

### Phase 3: AI Integration (Week 5-6)
- [ ] Connect AITutorWidget to course context
- [ ] Implement recommendation engine
- [ ] Add progress insights panel
- [ ] Implement personalized learning path

### Phase 4: Testing & Launch (Week 7-8)
- [ ] Accessibility audit
- [ ] Performance optimization
- [ ] E2E testing
- [ ] Production deployment

---

## 10. File Structure

```
client/src/
├── pages/
│   └── CourseWorkspace.tsx (main orchestrator)
├── components/
│   ├── course/
│   │   ├── CourseHeader.tsx
│   │   ├── ModuleSidebar.tsx
│   │   ├── LessonViewer.tsx
│   │   ├── UnlockCard.tsx
│   │   ├── LessonNav.tsx
│   │   ├── CelebrationOverlay.tsx
│   │   └── ProgressInsights.tsx
│   ├── ai/
│   │   ├── AITutorPanel.tsx
│   │   ├── RecommendationCard.tsx
│   │   └── LearningPathBadge.tsx
│   └── ui/
│       └── (existing shadcn components)
├── hooks/
│   ├── useCourseProgress.ts
│   ├── useCoursePayment.ts
│   └── useAITutor.ts
└── lib/
    └── courseAnalytics.ts
```
