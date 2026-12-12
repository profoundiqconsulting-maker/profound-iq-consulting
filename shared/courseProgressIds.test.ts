import { describe, expect, it } from "vitest";
import {
  assessLessonCompletion,
  catalogLessonId,
  collectCompletedRefs,
  completedModuleIndexes,
  completionPercent,
  countCompletedLessons,
  courseSnapshot,
  definitionLessonId,
  parseLessonRef,
} from "./courseProgressIds";

const SLUG = "pre-university-mentorship";
const requiredIds = Array.from({ length: 49 }, (_, i) =>
  catalogLessonId(SLUG, {
    moduleIndex: Math.floor(i / 7),
    lessonIndex: i % 7,
  }),
);

describe("parseLessonRef", () => {
  it("parses catalog ids", () => {
    expect(
      parseLessonRef("pre-university-mentorship-module-3-lesson-5"),
    ).toEqual({ moduleIndex: 2, lessonIndex: 4 });
  });

  it("parses legacy definition ids", () => {
    expect(parseLessonRef("pre-uni-m3-lesson-5")).toEqual({
      moduleIndex: 2,
      lessonIndex: 4,
    });
  });

  it("rejects ids without module/lesson numbers", () => {
    expect(parseLessonRef("some-random-id")).toBeNull();
    expect(parseLessonRef("module-x-lesson-1")).toBeNull();
  });
});

describe("collectCompletedRefs", () => {
  it("dedupes the same lesson recorded under both schemes", () => {
    const refs = collectCompletedRefs([
      "pre-university-mentorship-module-1-lesson-1",
      "pre-uni-m1-lesson-1",
      "pre-uni-m1-lesson-2",
    ]);
    expect(refs.size).toBe(2);
  });
});

describe("assessLessonCompletion", () => {
  it("credits legacy completions toward catalog requirements (grandfathering)", () => {
    const legacyIds = requiredIds.map((_, i) =>
      definitionLessonId({
        moduleIndex: Math.floor(i / 7),
        lessonIndex: i % 7,
      }),
    );
    const result = assessLessonCompletion({
      requiredLessonIds: requiredIds,
      completedIds: legacyIds,
    });
    expect(result.isComplete).toBe(true);
    expect(result.completedCount).toBe(49);
  });

  it("freezes the denominator at the enrolment snapshot", () => {
    // User enrolled when the course had 42 lessons; 7 were appended later.
    const result = assessLessonCompletion({
      requiredLessonIds: requiredIds,
      completedIds: requiredIds.slice(0, 42),
      snapshotTotalLessons: 42,
    });
    expect(result.totalRequired).toBe(42);
    expect(result.isComplete).toBe(true);
  });

  it("reports remaining lessons when incomplete", () => {
    const result = assessLessonCompletion({
      requiredLessonIds: requiredIds,
      completedIds: requiredIds.slice(0, 48),
    });
    expect(result.isComplete).toBe(false);
    expect(result.remainingCount).toBe(1);
    expect(result.completedCount).toBe(48);
  });

  it("never requires more than the current catalog", () => {
    const result = assessLessonCompletion({
      requiredLessonIds: requiredIds.slice(0, 7),
      completedIds: requiredIds.slice(0, 7),
      snapshotTotalLessons: 49,
    });
    expect(result.totalRequired).toBe(7);
    expect(result.isComplete).toBe(true);
  });
});

describe("courseSnapshot", () => {
  it("summarises module and lesson counts", () => {
    expect(
      courseSnapshot([{ lessons: [1, 2, 3] }, { lessons: [1, 2] }]),
    ).toEqual({ courseVersion: "m2-l5", totalLessons: 5 });
  });
});

describe("completionPercent", () => {
  it("shows 100 only when every lesson is complete", () => {
    expect(completionPercent(49, 49)).toBe(100);
    expect(completionPercent(48, 49)).toBe(98);
    expect(completionPercent(50, 49)).toBe(100);
  });

  it("never rounds up to 100 for an incomplete course", () => {
    expect(completionPercent(199, 200)).toBe(99);
    expect(completionPercent(0, 49)).toBe(0);
    expect(completionPercent(0, 0)).toBe(0);
  });
});

describe("countCompletedLessons / completedModuleIndexes", () => {
  const modules = Array.from({ length: 7 }, (_, mi) => ({
    lessons: Array.from({ length: 7 }, (_, li) => ({
      id: catalogLessonId(SLUG, { moduleIndex: mi, lessonIndex: li }),
    })),
  }));

  it("credits completions recorded under the legacy id scheme", () => {
    const firstModuleLegacy = modules[0].lessons.map(lesson =>
      definitionLessonId(parseLessonRef(lesson.id)!),
    );
    expect(
      countCompletedLessons(firstModuleLegacy, requiredIds),
    ).toBe(7);
    expect(completedModuleIndexes(firstModuleLegacy, modules)).toEqual([0]);
  });

  it("does not double-count the same lesson under both schemes", () => {
    const both = [...requiredIds.slice(0, 7), ...requiredIds.slice(0, 7).map(id =>
      definitionLessonId(parseLessonRef(id)!),
    )];
    expect(countCompletedLessons(both, requiredIds)).toBe(7);
  });

  it("marks all 7 modules complete only at 49/49 lessons", () => {
    expect(completedModuleIndexes(requiredIds.slice(0, 48), modules)).toHaveLength(6);
    expect(completedModuleIndexes(requiredIds, modules)).toEqual([
      0, 1, 2, 3, 4, 5, 6,
    ]);
    expect(completionPercent(
      countCompletedLessons(requiredIds.slice(0, 48), requiredIds),
      49,
    )).toBe(98);
  });
});
