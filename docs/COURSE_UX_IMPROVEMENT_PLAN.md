# Profound IQ — Course UX/UI Improvement Plan

## Objective
Maximize learner engagement and anticipation for upcoming content across `/courses/:slug` lesson pages, the catalog (`/courses`), and learner dashboards. Treat each upcoming lesson/module as a valuable opportunity rather than an obligation.

## Success Metrics (North Star + Leading Indicators)
| Metric | Target | Measurement |
|--------|--------|-------------|
| Course completion rate | +20% within 90 days | `courseCertificates` / enrollments |
| Lesson-to-lesson conversion | +25% within 60 days | `progress.lastLessonId` transitions |
| Next-lesson click-through rate | > 40% | Click events on "Next lesson" |
| Repeat session rate (7-day) | +15% | Returning learners / weekly actives |
| Email-to-course open rate | > 35% | ESP open tracking |
| NPS / learner sentiment | +10 pts | Post-module pulse survey |

---

## 1. Progress Visibility & Milestone Celebration

### Goal
Learners always know exactly where they are, what's next, and feel recognized for completing work.

### Component Examples

#### A. Course Progress Header (course page top)
A fixed/sticky bar above lesson content showing:
- Module pill: "Module 3 of 6" with a subtle gradient fill
- Lesson counter: "Lesson 4 of 8"
- Progress ring (radial) showing overall course completion %
- "Next milestone" badge: e.g., "Complete Module 3 → Certificate unlock"

```tsx
<CourseProgressHeader
  courseSlug={course.slug}
  modIndex={modIndex}
  position={position}
  paidStages={paidStages}
  progress={progress}
/>
```

#### B. Lesson Completion Celebration
When `handleMarkComplete` fires:
- Confetti burst + "+XP earned" toast (existing pattern)
- Progress ring animates to new percentage
- "Module X mastered" badge slides in if module complete
- "Course complete" modal with certificate preview and "Start next course" CTA

#### C. Milestone Badge Shelf (dashboard)
A horizontal scroll of unlocked badges with unlock dates:
- "First Steps" (1 lesson complete)
- "Module Master" (all lessons in a module)
- "Course Finisher" (full course)
- "7-Day Streak" (daily activity)

### Copy Framework
| Moment | Before | After |
|--------|--------|-------|
| Lesson complete | "Lesson complete" | "Lesson complete • +100 XP • Module 3 of 6" |
| Module complete | Nothing | "Module 3 mastered • Certificate step unlocked" |
| Course complete | Nothing | "You finished Lead with Clarity • Download certificate • What's next?" |

### Metrics
- Lesson completion rate per module (target: >85% start-to-finish)
- Badge unlock velocity (badges per active learner per week)
- Progress-ring hover/engagement (optional micro-interaction telemetry)

---

## 2. Micro-Interactions & Content Teasers

### Goal
Build curiosity about the next lesson/module so learners proactively click "Next" rather than passively exiting.

### Component Examples

#### A. "Coming Up" Teaser Card (bottom of lesson page)
After lesson content + navigation buttons, a collapsible card:
- Title: "Next up: Emotional Intelligence in Decision-Making"
- One-sentence hook: "Learn how high-EQ leaders read the room before they speak."
- Preview thumbnail or icon
- "Start next lesson" primary button

#### B. Blur-Reveal Lesson Preview
For the next lesson only: show title + a blurred first paragraph/snippet that sharpens on hover. Do NOT show full content (preserve anticipation).

#### C. Micro-Interaction Patterns
- **Hover lift**: Lesson cards in module sidebar lift 4px and show a gold underline on hover
- **Typewriter reveal**: New module titles animate in character-by-character on page entry
- **Countdown pulse**: If a lesson is time-gated (next module unlocks after payment/stage), show a subtle "unlocks in X days" pulse animation
- **XP counter spin**: When XP is earned, the number spins up rather than snapping

#### D. "Unlock Teaser" for Paid Modules
When a module is locked due to payment stage:
- Show module title + promise (not content)
- Show a gold lock icon with "Pay Stage {N} to unlock"
- Tease the first lesson title behind the lock: "Lesson 1: [Title] — available after payment"

### Copy Framework (Teasers)
| Context | Hook Pattern | Example |
|---------|-------------|---------|
| Next lesson teaser | Verb + outcome + curiosity gap | "Next: Read the room before you speak." |
| Module unlock | Value + barrier | "Module 4: Negotiation Tactics — unlocks after Stage 2 payment." |
| Certificate milestone | Achievement + next step | "One module away from your certificate." |

### Metrics
- "Next lesson" CTR (target: >40%)
- Time-to-next-lesson after completion (target: <3 minutes median)
- Teaser card expand rate (target: >25%)

---

## 3. Personalized Recommendation Surfaces

### Goal
Surface relevant future courses based on completion history, skill level, and career goals — so finishing one course naturally flows into starting another.

### Component Examples

#### A. "Recommended for You" Row (course completion modal + dashboard)
After course complete:
- 3 course cards: "You might also like"
- Each with: title, strapline, "Builds on [completed course]" badge, price/enroll button
- Filter by the completed course's category/skill level

#### B. "Your Next Step" Pill (dashboard hero)
Single prominent recommendation based on:
- Last completed course → logical next in the same pathway
- In-progress course → reminder to resume
- Skill gap → course targeting a lower mastery area

#### C. Pathway Progress Map
A visual horizontal timeline showing all courses in a category:
- Completed courses: filled, with checkmark
- Current course: highlighted pulse
- Upcoming courses: faded with "Start after [current]" label

### Copy Framework (Recommendations)
| Surface | Headline | Sub-headline |
|---------|----------|--------------|
| Completion modal | "You finished Lead with Clarity" | "Keep the momentum going" |
| Dashboard hero | "Your next step" | "Resume Emotional Intelligence • Lesson 3 of 7" |
| Pathway map | "Your learning pathway" | "Build from foundation to advanced" |

### Metrics
- Recommendation CTR (target: >15%)
- Course-to-course enrollment within 7 days of completion (target: >30%)
- Pathway completion (learners finishing 2+ related courses)

---

## 4. Notification & Email Sequences

### Goal
Frame upcoming content as valuable opportunities, not chores. Use opportunity framing ("unlock," "discover," "master") over obligation framing ("you must," "overdue").

### Email Sequence Map

| Trigger | Timing | Subject Line | Framing | CTA |
|---------|--------|--------------|---------|-----|
| Lesson completed | Immediately | "You just mastered Lesson 3 — here's what's next" | Opportunity | "Start Lesson 4" |
| Module completed | Immediately | "Module 3 unlocked your next level" | Celebration + opportunity | "View certificate • Start Module 4" |
| Course completed | Day 0 | "Congratulations — Lead with Clarity is complete" | Achievement | "Download certificate • Explore next course" |
| Course completed + 1 day | Day 1 | "You're one course away from [pathway badge]" | Progress | "Continue your pathway" |
| Incomplete course, 3 days no login | Day 3 | "Pick up where you left off — Lesson 4 awaits" | Gentle resume | "Resume course" |
| Payment stage pending | Day of enrollment | "Your next payment unlocks Module 2" | Value unlock | "Complete payment" |
| Certificate earned | Day 0 | "Your certificate is ready" | Status | "Download & share" |

### In-App Notifications
- Toast on login: "You left off at Lesson 4 — resume now?" (dismissible, 24h expiry)
- Bell icon badge: count of unread course updates / unlocked modules
- "New content available" badge on course cards in catalog

### Copy Framework (Opportunity Framing)
| Obligation Frame (avoid) | Opportunity Frame (use) |
|--------------------------|-------------------------|
| "You haven't finished Module 2." | "Module 2 is ready when you are." |
| "Payment overdue — access locked." | "Unlock Module 2 with your next payment." |
| "Complete your course." | "Finish strong — your certificate awaits." |
| "You're behind schedule." | "You're 80% there — two lessons to go." |

### Metrics
- Email open rate (target: >35%)
- Email-to-course click rate (target: >8%)
- Resume rate after inactivity email (target: >20%)
- Unsubscribe rate (target: <0.5%)

---

## 5. Social Proof Elements

### Goal
Reinforce momentum by showing learners they're part of a progressing peer group.

### Component Examples

#### A. "Learners like you" Progress Strip (course page)
A horizontal strip showing:
- "247 learners started this course"
- "89 completed it"
- "Average time to complete: 12 days"
- Avatar row of recent completers (first names + initials)

#### B. Peer Progress Pulse (dashboard sidebar)
- "[Name] just completed Module 3" (real-time or recent activity)
- "X learners completed this module this week"
- Leaderboard (opt-in) for XP within a cohort

#### C. Ratings & Discussion Highlights
- Course card: star rating + review count
- Lesson page: "Learners said this lesson helped them with [topic]"
- Discussion highlight carousel: "Top question this week" + top answer excerpt

#### D. Certificate Share Moment
After course completion, a shareable certificate preview:
- "Share your achievement" with LinkedIn/Twitter/X copy pre-filled
- "Join [N] certified learners" badge

### Copy Framework (Social Proof)
| Element | Copy |
|---------|------|
| Progress strip | "{count} learners completed this course" |
| Peer pulse | "{name} just finished Module {n}" |
| Rating | "Rated {stars} by {count} learners" |
| Share | "I just earned my {course} certificate from Profound IQ" |

### Metrics
- Social proof impression-to-enrollment lift (A/B test target: +10%)
- Certificate share rate (target: >15% of completers)
- Discussion engagement (comments per lesson, target: >5%)

---

## Implementation Roadmap

### Phase 1 (Weeks 1–2): Core Progress + Navigation
- [ ] Add Previous/Next lesson buttons to lesson pages (done)
- [ ] Add course progress header with progress ring
- [ ] Add "Coming Up" teaser card at bottom of lesson pages
- [ ] Polish completion celebration (confetti + module mastered badge)

### Phase 2 (Weeks 3–4): Milestones & Social Proof
- [ ] Badge shelf on dashboard
- [ ] "Learners like you" progress strip on course pages
- [ ] Certificate share moment
- [ ] Peer progress pulse

### Phase 3 (Weeks 5–6): Recommendations & Pathways
- [ ] "Recommended for you" row (completion modal + dashboard)
- [ ] Pathway progress map
- [ ] "Your Next Step" hero pill

### Phase 4 (Weeks 7–8): Email & Notifications
- [ ] Email sequence (6 triggers above)
- [ ] In-app notification bell + toast on login
- [ ] Opportunity-framed copy audit across all UI

### Phase 5 (Ongoing): Measurement & Optimization
- [ ] Instrument all CTR/conversion events
- [ ] A/B test teaser card variants
- [ ] Monthly NPS pulse
- [ ] Iterate copy based on open/click rates

---

## Component Specifications (Quick Reference)

| Component | Location | Key Props | Trigger |
|-----------|----------|-----------|---------|
| CourseProgressHeader | CourseWorkspace top | courseSlug, modIndex, position, progress | Page load |
| ComingUpTeaser | CourseWorkspace bottom | nextLessonTitle, nextLessonHook | Lesson view |
| LessonNavButtons | CourseWorkspace bottom | prevLink, nextLink | Lesson view |
| BadgeShelf | UserDashboard | badges[] | Dashboard load |
| RecommendedForYou | Completion modal + dashboard | completedCourse, recommendations[] | Course complete |
| ProgressStrip | CoursePage header | startedCount, completedCount | Course page |
| CertificateShare | Completion modal | certificateNumber, courseTitle | Course complete |
| NotificationBell | Top nav | unreadCount | Global |

---

## Notes for Implementation
- All copy should be externalized to localization files for easy A/B testing.
- Progress percentages should round down (never overstate completion).
- Teasers must not reveal locked/paid content — only titles and hooks.
- Email sequences respect unsubscribe and mute preferences.
- Social proof data should be aggregated/anonymized where required by privacy policy.