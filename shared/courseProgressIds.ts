/**
 * Lesson-progress identity helpers.
 *
 * Lesson progress has been recorded under two id schemes:
 * - catalog ids:   `{courseSlug}-module-{n}-lesson-{n}` (course workspace)
 * - definition ids: `pre-uni-m{n}-lesson-{n}` (legacy senior mentorship page)
 *
 * These helpers let server checks and migration scripts treat both schemes
 * as the same completion evidence, so users who completed lessons before a
 * curriculum/id change are never blocked by the rename.
 */
export type LessonRef = {
  moduleIndex: number;
  lessonIndex: number;
};

export function parseLessonRef(id: string): LessonRef | null {
  const match =
    id.match(/module-(\d+)-lesson-(\d+)/) ?? id.match(/-m(\d+)-lesson-(\d+)/);
  if (!match) return null;
  const moduleIndex = Number(match[1]) - 1;
  const lessonIndex = Number(match[2]) - 1;
  if (
    !Number.isInteger(moduleIndex) ||
    !Number.isInteger(lessonIndex) ||
    moduleIndex < 0 ||
    lessonIndex < 0
  ) {
    return null;
  }
  return { moduleIndex, lessonIndex };
}

export function lessonRefKey(ref: LessonRef): string {
  return `${ref.moduleIndex}:${ref.lessonIndex}`;
}

export function catalogLessonId(courseSlug: string, ref: LessonRef): string {
  return `${courseSlug}-module-${ref.moduleIndex + 1}-lesson-${ref.lessonIndex + 1}`;
}

export function definitionLessonId(ref: LessonRef): string {
  return `pre-uni-m${ref.moduleIndex + 1}-lesson-${ref.lessonIndex + 1}`;
}

/** Collect completed lessons from any id scheme as `moduleIndex:lessonIndex` keys. */
export function collectCompletedRefs(ids: Iterable<string>): Set<string> {
  const refs = new Set<string>();
  for (const id of ids) {
    const ref = parseLessonRef(id);
    if (ref) refs.add(lessonRefKey(ref));
  }
  return refs;
}

/**
 * Snapshot identity for an enrollment: the curriculum shape at enrolment
 * time. `totalLessons` freezes the completion denominator so lessons added
 * later (append-only) never block users enrolled under an earlier shape.
 */
export function courseSnapshot(
  modules: ReadonlyArray<{ lessons: readonly unknown[] }>,
): { courseVersion: string; totalLessons: number } {
  const totalLessons = modules.reduce(
    (sum, module) => sum + module.lessons.length,
    0,
  );
  return {
    courseVersion: `m${modules.length}-l${totalLessons}`,
    totalLessons,
  };
}

export type LessonCompletionAssessment = {
  /** Lesson ids the user is required to complete (snapshot-frozen prefix). */
  requiredIds: string[];
  totalRequired: number;
  completedCount: number;
  remainingCount: number;
  isComplete: boolean;
};

/**
 * Assess lesson completion against the required (catalog) lesson ids,
 * crediting completions recorded under either id scheme. When a snapshot
 * denominator from enrolment time is provided, only that prefix of the
 * current catalog is required — lessons appended after enrolment are
 * optional for that user (grandfathering).
 */
export function assessLessonCompletion(args: {
  requiredLessonIds: readonly string[];
  completedIds: Iterable<string>;
  snapshotTotalLessons?: number | null;
}): LessonCompletionAssessment {
  const catalogTotal = args.requiredLessonIds.length;
  const snapshotTotal = args.snapshotTotalLessons ?? null;
  const totalRequired =
    snapshotTotal && snapshotTotal > 0
      ? Math.min(snapshotTotal, catalogTotal)
      : catalogTotal;
  const requiredIds = args.requiredLessonIds.slice(0, totalRequired);

  const completedExactIds = new Set(args.completedIds);
  const completedRefs = collectCompletedRefs(completedExactIds);

  let completedCount = 0;
  for (const id of requiredIds) {
    const ref = parseLessonRef(id);
    if (completedExactIds.has(id) || (ref && completedRefs.has(lessonRefKey(ref)))) {
      completedCount++;
    }
  }

  return {
    requiredIds,
    totalRequired,
    completedCount,
    remainingCount: Math.max(totalRequired - completedCount, 0),
    isComplete: totalRequired > 0 && completedCount >= totalRequired,
  };
}

/**
 * Exact completion percentage for display: 100 is shown only when every
 * required lesson is complete; rounding alone never rounds up to 100.
 */
export function completionPercent(
  completedCount: number,
  totalCount: number,
): number {
  if (totalCount <= 0) return 0;
  if (completedCount >= totalCount) return 100;
  return Math.min(99, Math.round((completedCount / totalCount) * 100));
}

/** Count distinct required lessons credited complete under either id scheme. */
export function countCompletedLessons(
  completedIds: Iterable<string>,
  requiredLessonIds: Iterable<string>,
): number {
  return assessLessonCompletion({
    requiredLessonIds: [...requiredLessonIds],
    completedIds,
  }).completedCount;
}

/**
 * Indexes of modules whose every lesson is credited complete. Derived from
 * lesson evidence (either id scheme) so a module only counts as finished
 * once all of its lessons are done.
 */
export function completedModuleIndexes(
  completedIds: Iterable<string>,
  modules: ReadonlyArray<{ lessons: ReadonlyArray<{ id: string }> }>,
): number[] {
  const exactIds = new Set(completedIds);
  const refs = collectCompletedRefs(exactIds);
  const done: number[] = [];
  modules.forEach((mod, moduleIndex) => {
    const complete = mod.lessons.every(lesson => {
      const ref = parseLessonRef(lesson.id);
      return (
        exactIds.has(lesson.id) ||
        (ref !== null && refs.has(lessonRefKey(ref)))
      );
    });
    if (complete) done.push(moduleIndex);
  });
  return done;
}
