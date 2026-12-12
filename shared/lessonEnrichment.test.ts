import { describe, expect, it } from "vitest";
import { courseCatalog } from "./courseCatalog";
import {
  boldKeyTerm,
  enrichCourseLesson,
  hasSensoryHook,
  LESSON_PREDICT_HOOK_MARKER,
  LESSON_SENSORY_HOOK_MARKER,
} from "./lessonEnrichment";
import { getPreUniCourse } from "./preUniversityMentorshipCourse";

const NO_HOOK_HEADINGS = new Set([
  "Key Takeaway",
  "Reflection Prompt",
  "Illustration",
]);

describe("lesson enrichment (typography + sensory hooks)", () => {
  const allLessons = courseCatalog.flatMap(course =>
    course.modules.flatMap(module => module.lessons)
  );

  it("adds a sensory or prediction hook to every rendered prose section", () => {
    expect(allLessons.length).toBeGreaterThan(100);
    for (const lesson of allLessons) {
      for (const section of lesson.sections) {
        if (NO_HOOK_HEADINGS.has(section.heading)) continue;
        expect(
          hasSensoryHook(section.body),
          `${lesson.id} section "${section.heading}"`
        ).toBe(true);
        expect(section.body).toContain(lesson.title.toLowerCase());
      }
      expect(hasSensoryHook(lesson.deepDive)).toBe(true);
    }
  });

  it("bolds the key term on first mention in rendered prose", () => {
    let boldedSections = 0;
    let totalProseSections = 0;
    for (const lesson of allLessons) {
      for (const section of lesson.sections) {
        if (NO_HOOK_HEADINGS.has(section.heading)) continue;
        totalProseSections++;
        if (section.body.includes("**")) boldedSections++;
      }
    }
    // The lesson title (or its lowercase form) appears in nearly every
    // generated body, so bold emphasis should be widespread.
    expect(boldedSections / totalProseSections).toBeGreaterThan(0.6);
    for (const lesson of allLessons) {
      if (
        lesson.keyTakeaway.toLowerCase().includes(lesson.title.toLowerCase())
      ) {
        expect(lesson.keyTakeaway).toContain("**");
      }
    }
  });

  it("rotates hook styles across the sections of a lesson", () => {
    const sample = allLessons.find(lesson => lesson.sections.length >= 8)!;
    const hooks = sample.sections
      .filter(section => !NO_HOOK_HEADINGS.has(section.heading))
      .map(section => section.body.split("\n\n").pop() ?? "");
    expect(new Set(hooks).size).toBeGreaterThan(1);
    expect(
      hooks.some(hook => hook.includes(LESSON_SENSORY_HOOK_MARKER))
    ).toBe(true);
  });

  it("uses both sensory hooks and prediction hooks across the catalog", () => {
    const bodies = allLessons.flatMap(lesson =>
      lesson.sections.map(section => section.body)
    );
    expect(bodies.some(body => body.includes(LESSON_SENSORY_HOOK_MARKER))).toBe(
      true
    );
    expect(bodies.some(body => body.includes(LESSON_PREDICT_HOOK_MARKER))).toBe(
      true
    );
  });

  it("leaves plain-text fields free of rich-text markers", () => {
    for (const lesson of allLessons) {
      for (const objective of lesson.objectives) {
        expect(objective).not.toContain("**");
        expect(objective).not.toContain("==");
      }
      for (const option of lesson.simulation.options) {
        expect(option).not.toContain("**");
      }
      for (const task of lesson.responseTasks) {
        expect(task.prompt).not.toContain("**");
      }
    }
  });

  it("is idempotent: enriching twice changes nothing further", () => {
    const samples = [
      allLessons[0],
      allLessons[Math.floor(allLessons.length / 2)],
      courseCatalog.find(
        course => course.slug === "pre-university-mentorship"
      )!.modules[0].lessons[0],
    ];
    for (const lesson of samples) {
      const once = enrichCourseLesson(lesson);
      const twice = enrichCourseLesson(once);
      expect(twice).toEqual(once);
    }
  });

  it("enriches the legacy mentoring lessons at build time", () => {
    const legacy = getPreUniCourse();
    for (const mod of legacy.modules) {
      for (const lesson of mod.lessons) {
        const prose = lesson.sections.filter(
          section => !NO_HOOK_HEADINGS.has(section.heading)
        );
        expect(prose.every(section => hasSensoryHook(section.body))).toBe(
          true
        );
        expect(hasSensoryHook(lesson.deepDive)).toBe(true);
      }
    }
  });

  it("boldKeyTerm escapes regex characters and respects existing markers", () => {
    expect(boldKeyTerm("Practise Focus (Deep Work) daily.", "Focus (Deep Work)")).toBe(
      "Practise **Focus (Deep Work)** daily."
    );
    expect(boldKeyTerm("Already **bold** here.", "bold")).toBe(
      "Already **bold** here."
    );
    expect(boldKeyTerm("No match in this text.", "Missing Term")).toBe(
      "No match in this text."
    );
  });
});
