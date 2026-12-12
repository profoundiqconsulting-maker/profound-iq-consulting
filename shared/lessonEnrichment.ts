/**
 * Lesson enrichment: typographic emphasis + sensory/cognitive hooks.
 *
 * Applied to every lesson in the shared course catalog (and to the
 * pre-university mentoring lessons at build time) so that all learners meet
 * the same rich reading experience:
 *
 * - The lesson's key term is **bolded** on first mention in each rendered
 *   body (section bodies, deep dive, key takeaway, worked example) so the
 *   eye lands on the concept being practised.
 * - Each rendered section gains a short sensory/cognitive hook paragraph
 *   (rotating through see / hear / feel / say / predict / connect) that
 *   invites the learner to picture, listen, notice a body signal, speak the
 *   move aloud, predict an outcome, or recall a real moment — appealing to
 *   the senses and to active cognition rather than passive reading.
 * - Hooks use the shared inline markers understood by the client RichText
 *   renderer: **bold**, *italic* and ==highlight==.
 *
 * The pass is idempotent: text that already contains bold markers is left
 * alone, and a section that already carries a hook (recognised by its
 * sentinel opening) never gains a second one. Plain-text fields that are
 * rendered without RichText (objectives, simulation options, response-task
 * prompts, summaries) are intentionally untouched so no raw markers can
 * leak into non-rich contexts.
 */

export type EnrichableLessonSection = {
  heading: string;
  body: string;
  callout?: string;
};

export type EnrichableLesson = {
  title: string;
  sections: EnrichableLessonSection[];
  deepDive?: string;
  keyTakeaway?: string;
  example?: { context: string; move: string; result: string };
};

export const LESSON_SENSORY_HOOK_MARKER = "Bring your senses into it";
export const LESSON_PREDICT_HOOK_MARKER = "Pause and predict";

/** Section bodies that are not rendered as prose (panels render the fields). */
const NO_HOOK_HEADINGS = new Set(["Key Takeaway", "Reflection Prompt", "Illustration"]);

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function hashText(text: string): number {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/**
 * Bold the first mention of the lesson title (case-insensitive) so the key
 * concept stands out. Texts that already carry emphasis markers are
 * returned unchanged.
 */
export function boldKeyTerm(text: string, keyTerm: string): string {
  if (!text || !keyTerm || text.includes("**")) return text;
  const pattern = new RegExp(escapeRegExp(keyTerm.trim()), "i");
  if (!pattern.test(text)) return text;
  return text.replace(pattern, match => `**${match}**`);
}

const SENSORY_HOOKS: Array<(concept: string) => string> = [
  concept =>
    `${LESSON_SENSORY_HOOK_MARKER}: picture the scene where ${concept} matters — **see** who is there, what is on the table or the screen, and what the moment looks like before you act. *A clear picture makes the next decision much easier to spot.*`,
  concept =>
    `${LESSON_SENSORY_HOOK_MARKER}: listen for the words around ${concept} — the **tone**, the rushed sentence, the careful silence. *Hearing what is really being said often reveals the need underneath the request.*`,
  concept =>
    `${LESSON_SENSORY_HOOK_MARKER}: notice what ${concept} feels like in your body — tight shoulders, a quickened breath, a settled stomach. **That signal is data, not noise:** name it quietly before you choose your move.`,
  concept =>
    `${LESSON_SENSORY_HOOK_MARKER}: say your ${concept} move out loud in one short sentence — **hear** how it lands, then revise it until it sounds clear, kind, and doable in under ten seconds.`,
  concept =>
    `${LESSON_PREDICT_HOOK_MARKER}: before you act on ${concept}, **guess** what will happen next and why. *Writing one prediction turns this lesson into an experiment* — you will learn far more from checking it than from being right the first time.`,
  concept =>
    `${LESSON_SENSORY_HOOK_MARKER}: recall a real moment when ${concept} was live — the **place**, the people, one small detail you can still ==picture==. Connect that memory to one small action you will take this week.`,
];

export function hasSensoryHook(text: string): boolean {
  return (
    text.includes(LESSON_SENSORY_HOOK_MARKER) ||
    text.includes(LESSON_PREDICT_HOOK_MARKER)
  );
}

export function sensoryHookFor(title: string, seed: number): string {
  const concept = title.trim().toLowerCase() || "this lesson";
  const hook = SENSORY_HOOKS[Math.abs(seed) % SENSORY_HOOKS.length];
  return hook(concept);
}

/**
 * Enrich one lesson's rendered prose: bold the key term and append a
 * rotating sensory/cognitive hook to each prose section. Idempotent —
 * enriching an already-enriched lesson returns equivalent content.
 */
export function enrichCourseLesson<T extends EnrichableLesson>(lesson: T): T {
  const title = lesson.title ?? "";
  const baseSeed = hashText(title);

  const sections = (lesson.sections ?? []).map((section, index) => {
    let body = boldKeyTerm(section.body ?? "", title);
    if (!NO_HOOK_HEADINGS.has(section.heading) && !hasSensoryHook(body)) {
      body = `${body}\n\n${sensoryHookFor(title, baseSeed + index)}`;
    }
    return {
      ...section,
      body,
      callout: section.callout
        ? boldKeyTerm(section.callout, title)
        : section.callout,
    };
  });

  const deepDive = lesson.deepDive
    ? (() => {
        let text = boldKeyTerm(lesson.deepDive, title);
        if (!hasSensoryHook(text)) {
          text = `${text}\n\n${sensoryHookFor(title, baseSeed + sections.length)}`;
        }
        return text;
      })()
    : lesson.deepDive;

  return {
    ...lesson,
    sections,
    deepDive,
    keyTakeaway: lesson.keyTakeaway
      ? boldKeyTerm(lesson.keyTakeaway, title)
      : lesson.keyTakeaway,
    example: lesson.example
      ? {
          context: boldKeyTerm(lesson.example.context ?? "", title),
          move: boldKeyTerm(lesson.example.move ?? "", title),
          result: boldKeyTerm(lesson.example.result ?? "", title),
        }
      : lesson.example,
  };
}
