/**
 * Lesson enrichment: typographic emphasis only.
 *
 * Applied to every lesson in the shared course catalog (and to the
 * pre-university mentoring lessons at build time) so that all learners meet
 * the same rich reading experience:
 *
 * - The lesson's key term is **bolded** on first mention in each rendered
 *   body (section bodies, deep dive, key takeaway, worked example) so the
 *   eye lands on the concept being practised.
 *
 * The pass is idempotent: text that already contains bold markers is left
 * alone. Plain-text fields that are rendered without RichText (objectives,
 * simulation options, response-task prompts, summaries) are intentionally
 * untouched so no raw markers can leak into non-rich contexts.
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

/**
 * Enrich one lesson's rendered prose: bold the key term and append a
 * rotating sensory/cognitive hook to each prose section. Idempotent —
 * enriching an already-enriched lesson returns equivalent content.
 */
export function enrichCourseLesson<T extends EnrichableLesson>(lesson: T): T {
  const title = lesson.title ?? "";

  const sections = (lesson.sections ?? []).map((section, index) => {
    let body = boldKeyTerm(section.body ?? "", title);
    let callout = section.callout
      ? boldKeyTerm(section.callout, title)
      : section.callout;

    return {
      ...section,
      body,
      callout,
    };
  });

  const deepDive = lesson.deepDive
    ? boldKeyTerm(lesson.deepDive, title)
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
