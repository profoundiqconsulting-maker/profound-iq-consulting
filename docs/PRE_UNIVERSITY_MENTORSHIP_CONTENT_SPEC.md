# Mentoring Course: Essential Life Skills — Content Specification

**Status:** Implemented curriculum specification.
**Source of truth:** `shared/preUniversityMentorshipCourse.ts` (`getPreUniCourse()`), serving the
`preUniMentorship.*` server procedures and the senior portal pages.
**Catalog surface:** `shared/courseCatalog.ts` adapts the same definition via
`buildPreUniCatalogModules()` for `/courses/pre-university-mentorship` (`CourseWorkspace`).
**Milestone surface:** `/portal/senior/mentorship` (`UniPathMentorship.tsx`) is the routed
Milestone 7 gate; it requires Milestone 6 (`completed`) and links into the course.

---

## 1. Corrected counts (supersedes all earlier 10 × 7 / 70-lesson copy)

| Measure | Count |
| --- | --- |
| Modules | 7 |
| Lessons | 49 (7 per module) |
| Sections per lesson | 10 (see §3) |
| Applied quiz questions | 105 (15 per module) |
| Guided minutes | 1,470 (49 × 30) presented as a course total only; no per-lesson timer is displayed or enforced |
| Price | KES 3,999 in 3 stages of KES 1,333 |

Earlier catalog copy generated a generic 10-module × 7-lesson course with templated text while
its own seed claimed 49 lessons; that builder is no longer used for this slug. `duration` in both
the definition and the catalog seed is now
`"7 modules · 49 lessons · 7 applied quizzes · 1,470 guided minutes"`, and every total in
`CourseWorkspace` is derived by reducing actual lesson counts, never `modules.length * 7`.

## 2. Course themes and payment stages

The course teaches the seven essential life skills Kenyan teenagers need for independent adult
life. Each module ends with a capstone lesson that produces a named, keepable artifact; learners
build one small system per week and assemble a working portfolio per module.

| Mod | Title | Theme | Stage / price | Exit artifact (Lesson 7) |
| --- | --- | --- | --- | --- |
| 1 | Money & Budgeting Skills: Spend, Save, and Plan Well | Budgeting, records, saving, market value | Stage 1 · KES 1,333 (Modules 1–2) | One-month personal budget and savings plan |
| 2 | Personal Healthcare & Basic First Aid: Care for Yourself Well | Hygiene, home care, escalation, first aid | Stage 1 · KES 1,333 (Modules 1–2) | Personal health card and home first-aid kit checklist |
| 3 | Social Skills & Manners: Relationships That Work | Manners, hobbies, friendship, respect | Stage 2 · KES 1,333 (Modules 3–5) | Social confidence and friendship plan |
| 4 | Organization & Presentation Skills: Order, Care, and Courage | Kaizen order, systems, dress, clothing care | Stage 2 · KES 1,333 (Modules 3–5) | Personal organization system and presentation routine |
| 5 | Communication & Behavioral Skills: Speak Well, Act Rightly | Clarity, listening, responsibility, morality | Stage 2 · KES 1,333 (Modules 3–5) | Communication and character commitments card |
| 6 | Coping with Emotions: Feel Fully, Act Wisely | Acceptance, pause, impulses, loneliness, stress | Stage 3 · KES 1,333 (Modules 6–7 + certificate) | Personal emotional coping toolkit |
| 7 | Problem-Solving Skills: Face It, Solve It, Learn from It | Define, options, weighing, decision, review | Stage 3 · KES 1,333 (Modules 6–7 + certificate) | Worked problem-solving portfolio |

Stage → module mapping is enforced by `requiredPaymentStageForModule(index, totalModules)` and
`moduleRangeForStage()` in `shared/courseAccess.ts` (7-module branch: Stage 1 = Modules 1–2,
Stage 2 = Modules 3–5, Stage 3 = Modules 6–7). Locked views render the single `UnlockCard`
gate naming the exact range (e.g. "Unlock Modules 3–5 · KES 1,333"); enrollment for
authenticated-not-enrolled learners is the unified `CourseEnrollmentForm`, and anonymous
learners register through `/auth?mode=register&course=pre-university-mentorship&returnTo=…`,
which completes account creation plus enrollment in one step.

## 3. Lesson anatomy (every lesson)

Lessons are authored as compact seeds (`t, o, k, c, m, s, d, e, p, so, sf, tk, r`) and built by
`buildPreUniLesson()` into the full `PreUniCourseLesson`:

- **Stable id** `pre-uni-m{module}-lesson-{lesson}` (catalog adapter remaps to
  `pre-university-mentorship-module-{n}-lesson-{n}`), `durationMinutes: 30`, `milestone` carried
  from the module.
- **Objectives (3, derived):** the lesson outcome verbatim; an explain-the-key-terms objective;
  and a complete-the-experiment objective.
- **Key terms (2 per lesson):** precise term + definition pairs, rendered in the Key Terms section.
- **10 sections, exact headings** (renderers in `CourseWorkspace` and the senior PreUni page
  switch on these strings): `Key Terms`, `Core Concept`, `How It Works in Practice`,
  `Worked Example`, `Deep Dive`, `Practice Experiment`, `Scenario Application`, `Illustration`,
  `Key Takeaway`, `Reflection Prompt`.
  - *Worked Example* renders the mentorship case study as Context / Move / Result.
  - *Deep Dive* renders `deepDive` (evidence, limits, safeguarding/risks).
  - *Scenario Application* presents the seed scenario with numbered options and per-option feedback.
  - *Illustration* renders the lesson illustration image and caption.
  - *Reflection Prompt* hosts the required reflection editor.
- **Simulation:** seed scenario (`p`) with 3 options; option 1 is the strong move and `sf`
  provides aligned feedback for all three.
- **Response tasks (3, standard):** apply-in-seven-days, evidence-to-review, and reflection.
- **Illustration:** derived per lesson — explanatory visual (rotating SVG set), applicational and
  experiential text, experiential question/options/feedback reused from the lesson scenario, and
  the reflection prompt. The catalog adapter additionally generates `visualAssets` per lesson via
  `generateLessonVisuals`.
- **Reflection gate (both workspaces):** completion requires a 50–100 word reflection
  (`MIN_REFLECTION_WORDS = 50`, `MAX_REFLECTION_WORDS = 100` in `client/src/lib/reflectionWords.ts`).
  There is **no timer, no minimum-time rule, and no per-lesson duration label** anywhere.

## 4. Module-by-module content inventory

Case protagonists are Kenyan teenagers; each case follows Context → Move → Result.
"Experiment" is the Practice Experiment artifact produced in that lesson. Steps 1–6 of each
module build the Lesson 7 portfolio artifact incrementally.

### Module 1 — Money & Budgeting Skills (artifact: one-month money plan)
1. Why Money Skills Matter: From Earning to Managing — *Financial literacy, Money management* — Brian (Nakuru) — seven-day money record started.
2. Making a Budget — and Sticking to It — *Budget, Needs vs wants* — Wanjiku — one-month budget draft.
3. Keeping Financial Records You Can Trust — *Financial record, Spending leak* — Otieno — seven-day record totals + leak cap.
4. Opening a Savings Account and Building the Habit — *Savings account, Savings goal* — Faith — account designated + dated goal + first deposit.
5. Judging What Things Should Cost: Market Value Basics — *Unit price, Market value* — Kamau — usual-prices list (10 items × 2 sellers).
6. Needs, Wants, and the Impulse Pause — *Impulse buying, Cooling-off rule* — Njeri — waiting list + personal threshold/rule.
7. My Money Plan: One Month, Fully Directed — *Money plan, Financial review* — Mercy — assembled one-month money plan portfolio.

### Module 2 — Personal Healthcare & Basic First Aid (artifact: health card + first-aid kit)
1. Personal Health Foundations: Hygiene, Food, Sleep, Surroundings — *Personal hygiene, Healthy environment* — David — foundations audit + weakest-link routine.
2. Common Illness at Home: Colds, Fever, and Flu Self-Care — *Over-the-counter medicine, Supportive home care* — Grace — home medicine inventory + household rules.
3. Knowing When to See a Doctor — *Red flags, Health record* — Peter — personal health card.
4. First Aid Essentials: Cleaning and Covering Wounds — *First aid, Bandage* — Samuel — wound-care kit items assembled.
5. Everyday Emergencies: Burns, Sprains, and Staying Calm — *Emergency response, Sprain* — Mercy — emergency card + practiced call.
6. Healthy Daily Habits That Prevent Illness — *Preventive habit, Balanced diet* — Kamau — one-week prevention routine log.
7. My Health Plan: Card, Kit, and Emergency Readiness — *First-aid kit, Emergency readiness* — Faith — assembled health plan portfolio.

### Module 3 — Social Skills & Manners (artifact: social confidence plan)
1. Manners Open Doors: Respect in Every Social Setting — *Manners, Social setting* — Njeri — three courtesy habits for one week.
2. Hobbies and Interests: Meeting Like-Minded People — *Hobby, Like-minded people* — Otieno — chosen activity, two sessions attended, three names recorded.
3. Developing and Maintaining Friendships — *Friendship, Trust* — Mercy & Faith — friendship map + two weekly deposits.
4. Conversation, Introductions, and Everyday Courtesy — *Active listening, Introduction* — David — introductions, open questions, table courtesy practiced.
5. Creating and Nurturing Personal Relationships — *Personal relationship, Nurturing* — Wanjiku — three specific nurturing acts performed.
6. Respect Across Differences: Age, Faith, and Background — *Respect across differences, Prejudice* — Brian — one respectful practice learned and used correctly.
7. My Social Confidence Plan: Greet, Join, Grow, Repair — *Social confidence, Social plan* — Kamau — assembled plan + first monthly review.

### Module 4 — Organization & Presentation Skills (artifact: organization system + presentation routine)
1. Kaizen at Home: A Place for Everything — *Kaizen, Fixed place* — Brian — fixed places assigned (five labelled) + first evening reset.
2. Building an Organization System That Holds — *Organization system, Launch pad* — Moses — zones, frequency storage, and launch pad installed.
3. Staying Organized: Checklists and Blunder Prevention — *Checklist, Preparation routine* — Achieng — three checklists run for seven days.
4. Dressing Well: Fit, Occasion, and Cleanliness — *Fit, Occasion-appropriate dress* — Peter — wardrobe audit + occasion dress codes written.
5. Clothing Care: Laundry, Ironing, and Folding — *Laundry care, Ironing* — Faith — one complete clothing-care cycle.
6. Fabric Labels and Basic Sewing Repairs — *Care label, Basic repair* — Kamau — label inventory + one basic repair + sewing kit.
7. My Organization & Presentation Routine: Order as a Way of Life — *Daily routine, Kaizen review* — Wanjiku — assembled system portfolio with four weekly reviews.

### Module 5 — Communication & Behavioral Skills (artifact: commitments card)
1. Communication in Personal and Professional Life — *Communication, Respectful clarity* — Grace — one prepared message delivered and logged.
2. Listening First, Speaking Second — *Active listening, Paraphrase* — Moses & Brian — listening-first conversation completed and reflected on.
3. Owning Mistakes: Responsibility Without Excuses — *Responsibility, Excuse* — David — instant-ownership practice log.
4. Apologizing Well: Saying Sorry Without Shame — *Apology, Amends* — Njeri — one complete four-beat apology delivered.
5. Character and Healthy Behaviour: Consistency You Can Bank On — *Character, Reputation* — Peter — two reputation behaviours tallied for one month.
6. Morality and Standing for What Is Right — *Morality, Conscience* — Faith — personal code written + one act of responsibility performed.
7. My Commitments: Words I Will Be Known By — *Commitments card, Accountability partner* — Mercy — signed commitments card + first monthly review.

### Module 6 — Coping with Emotions (artifact: coping toolkit)
1. No Bad Emotions: Accepting What You Feel — *Emotion, Emotional acceptance* — Achieng — seven-day emotion log.
2. Self-Management: Think and Act, Do Not Just React — *Self-management, Reaction vs response* — Brian — three pause practices logged.
3. Avoiding Impulsive Decisions and Their Consequences — *Impulsive decision, Cooling-off period* — Otieno — triggers + cooling-off rules applied once.
4. Coping with Loneliness and Being Away from Home — *Homesickness, Connection routine* — Kamau — connection routine run for two weeks.
5. Managing Stress Before It Manages You — *Stress, Stress sign* — Grace — stress map + daily routine run for one busy week.
6. Healthy Ways to Handle Feelings: Move, Reflect, Talk, Pray — *Coping strategy, Spiritual coping* — Wanjiku — coping menu built, three routes used and logged.
7. My Coping Toolkit: Calm Prepares Courage — *Coping toolkit, Support circle* — Otieno — assembled toolkit walked through with a trusted person.

### Module 7 — Problem-Solving Skills (artifact: worked problem-solving portfolio)
1. Facing Problems Like an Adult — *Problem-solving, Avoidance* — Kamau — avoidance list + smallest problem's first step taken.
2. Naming the Real Problem — *Problem definition, Root cause* — Grace — one-sentence gap definition + why-layers.
3. Generating Options Before Judging Them — *Option generation, Coaching question* — Njeri's group — five-plus options listed unjudged.
4. Weighing Options: Which Gives the Desired Result? — *Option analysis, Trade-off* — Njeri's trip fund — weighing table + shortlist with fallback.
5. Deciding Well: Choosing and Committing — *Decision, Decision criteria* — Brian — decision recorded (owner, first action, date).
6. Acting on the Choice — and Checking the Result — *Implementation, Review* — David — two steps executed, indicators logged, review booked.
7. My Problem-Solving Portfolio: A Method for Life — *Problem-solving portfolio, Solving default* — Mercy — complete worked portfolio presented to a trusted adult.

## 5. Assessment specification

Per module, 15 questions (105 total), generated by `buildPreUniQuizQuestions()`:

- **Q1–Q7 scenario application:** one per lesson, using that lesson's seed scenario. The strong
  option plus both distractors are taken from the lesson simulation; a fourth generic distractor
  ("memorise the terminology…") is added and the correct position rotates deterministically.
- **Q8–Q14 definitions:** one per lesson, asking for the precise definition of one of the
  lesson's two key terms. Distractors are the lesson's other term, the next lesson's first term,
  and the module's documented *wrong definition* — so guessing the longest option still fails.
- **Q15 module integration:** one integrative scenario per module (`integration.p` with four
  options, correct first in the seed, rotated into place), testing whether the learner chooses
  the module's evidence-first opening move over waiting, prestige-first, or outsourced choices.

Every question carries `sourceLessonId`/`sourceLessonTitle`, an `explanation`, and per-option
`optionExplanations`. Ids are `pre-uni-module-{n}-q{1..15}` (catalog adapter remaps quiz and
source-lesson ids to the `pre-university-mentorship-module-{n}-…` scheme). Server pass mark is
50% (`COURSE_PASS_MARK`; `preUniMentorship.submitQuiz` returns `passMark: 50`).
Note: `CourseWorkspace` progress weighting counts a quiz toward its 30% component at ≥70 —
that is a progress-weighting threshold, separate from the pass mark.

## 6. Progress, completion, and resume

- **Sequential access:** within a module, lessons unlock in order; a module's first lesson
  requires the previous module complete (senior pages and `preUniMentorship.getLesson` enforce
  the same chain server-side).
- **Lesson completion:** reflection of 50–100 words submitted in the Reflection Prompt section.
  Sections resume at the last reached section per lesson
  (`lastSectionByLesson` in the workspace; `piq-preuni-last-section-{lessonId}` in the senior page).
  Marking complete advances smoothly to the next lesson, or the next module's first lesson.
- **Module completion:** all 7 lessons complete + module quiz passed (server `passedQuizModules`).
- **Course completion:** all modules complete and all quizzes passed → certificate
  (`allComplete` in `preUniMentorship.state`; Milestone 7 completion via `unipath.completeMilestone`).
- **Gamification (senior page):** 100 XP per lesson, 500 XP per module, 2,000 XP course
  completion; levels at 500 / 1,500 / 3,000 / 5,000 XP. The catalog workspace additionally
  weights progress as 70% lessons + 30% quizzes and derives every displayed total from real
  lesson counts.
- **Navigation:** exactly one lesson navigation element (`LessonNav`) per lesson view, plus one
  in-lesson section pager; no site header is rendered on course/assessment views.

## 7. Enhanced lesson panels (all 49 lessons)

Every lesson additionally carries four derived enhancement fields, rendered by the shared
`client/src/components/course/LessonEnhancements.tsx` components in both lesson views:

- **`quote`** — an authoritative quote or research finding tied to the lesson, with attribution
  (rendered in *Core Concept*). Quotes are unique per lesson; findings are documented module
  syntheses or attributed sayings — never invented quotations.
- **`framework`** — a named framework per module (budgeting cycle *Earn–Plan–Record–Review*;
  health path *Prevent–Care–Escalate–Record*; social cycle *Meet–Join–Nurture–Repair*; Kaizen
  order cycle *Place–Store–Reset–Improve*; communication cycle *Prepare–Listen–Own–Repair*;
  emotion-regulation sequence *Name–Pause–Choose–Act*; problem-solving sequence
  *Define–List–Weigh–Decide–Review*), rendered as numbered steps in *How It Works in Practice*,
  specialised to the lesson's first key term.
- **`chart`** — a labelled *worked-example* bar or line chart per module (monthly money
  allocation, evening-energy trend, social time by activity, minutes lost searching, calm
  conversations per week, evening calm check-ins, problem-solving steps completed), rendered
  in *Deep Dive* with a caption instructing learners to replace the illustrative values with
  their own experiment data.
- **`exercise`** — an interactive tap-to-sequence exercise per module (5 steps, deterministically
  shuffled per lesson, check/reset with aria-live feedback), rendered in *Practice Experiment*
  together with the three short-answer response tasks (persisted per lesson on-device).

Assessment variety per lesson is therefore: interactive scenario choice with per-option feedback
(*Scenario Application*, feedback withheld until a choice is made), sequence exercise, three
short-answer tasks, the 50–100-word reflection gate, and the 15-question module quiz
(multiple-choice scenario/definition/integration).

Cross-module reinforcement is deliberate and scoped: money records (Module 1) feed the
problem-solving weighing tables (Module 7); health foundations (Module 2) underpin stress and
emotion regulation (Module 6); friendship repair (Module 3) and apology craft (Module 5) share
one repair sequence taught in Module 3 and formalised in Module 5; organization systems
(Module 4) supply the checklists and staging that Modules 5–7's commitments, toolkits, and
portfolios rely on. Each skill family has a single home lesson; later modules reference rather
than reteach it.

## 8. Completion, certificate, and analytics

- **End-of-course navigation:** the final lesson (Module 7 Lesson 7) in both lesson views ends
  with a completion panel whose buttons map back to the roadmap overview
  (`/portal/senior?view=roadmap`) and the analytics dashboard (`/portal/senior/analytics`).
  The senior completion view carries the same buttons.
- **Automatic certificate (catalog flow):** when local progress reaches 100% (all lessons +
  all module quizzes passed at the workspace threshold) with all payment stages paid and no
  existing certificate, `CourseWorkspace` calls `course.requestCertificate` once. Server-side,
  `requestCertificate` now returns the existing certificate instead of duplicating it and
  refuses issuance until every stage row is paid. Generic enrollment now honours the course's
  actual stage plan (3 × KES 1,333 for this course) instead of always creating four rows, and
  `downloadCertificatePdf` checks against the enrollment's real stage count.
- **Automatic certificate (senior flow):** the senior lesson page auto-issues via
  `preUniMentorship.issueCertificate` when `allComplete` and no certificate exists (previously
  defined but never called).
- **Analytics storage:** `/portal/senior/analytics` has a *Certificates of completion* section
  merging catalog certificates (`course.state`), the issued PreUni certificate
  (`preUniMentorship.state`), and saved PreUni certificates
  (`preUniMentorship.getUserCertificates`), de-duplicated by certificate number, each with a
  working PDF/download action.

## 9. Known alignment item (product decision required)

The legacy `preUniMentorship.*` server procedures and the (currently unrouted) senior lesson
page still treat Module 1 as free (`|| moduleIndex === 0` in `server/routers.ts` state/getLesson
paths and `isModuleUnlocked` in `client/src/pages/portal/senior/PreUniMentorship.tsx`), whereas
the published 3-stage pricing, `shared/courseAccess.ts`, the catalog workspace gates, and all
current copy treat Stage 1 (KES 1,333, Modules 1–2) as paid. The routed learner flow
(`/portal/senior/mentorship` → `/courses/pre-university-mentorship`) follows the paid-stage
model. Before the senior lesson page is routed, decide whether Module 1 becomes a genuinely
free preview in **all** subsystems (and update pricing copy accordingly) or whether the free
exception is removed from the legacy procedures.
