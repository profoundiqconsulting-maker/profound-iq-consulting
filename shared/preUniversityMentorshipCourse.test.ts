import { describe, expect, it } from "vitest";
import { getPreUniCourse } from "./preUniversityMentorshipCourse";
import { getCourseBySlug } from "./courseCatalog";

describe("PreUni lesson enhancements", () => {
  const course = getPreUniCourse();

  it("gives every lesson a quote, framework, chart, and exercise", () => {
    const lessons = course.modules.flatMap(module => module.lessons);
    expect(course.modules).toHaveLength(7);
    expect(lessons).toHaveLength(49);
    for (const lesson of lessons) {
      expect(lesson.quote.text.length).toBeGreaterThan(20);
      expect(lesson.quote.attribution.length).toBeGreaterThan(3);
      expect(["quote", "finding"]).toContain(lesson.quote.kind);
      expect(lesson.framework.title.length).toBeGreaterThan(3);
      expect(lesson.framework.steps.length).toBeGreaterThanOrEqual(4);
      expect(lesson.chart.labels.length).toBe(lesson.chart.values.length);
      expect(lesson.chart.labels.length).toBeGreaterThanOrEqual(3);
      expect(lesson.chart.caption).toMatch(/worked example/i);
      expect(lesson.exercise.items.length).toBeGreaterThanOrEqual(5);
      expect(new Set(lesson.exercise.items).size).toBe(lesson.exercise.items.length);
    }
  });

  it("uses unique quotes across the course", () => {
    const quotes = course.modules.flatMap(module =>
      module.lessons.map(lesson => lesson.quote.text.trim().toLowerCase())
    );
    expect(new Set(quotes).size).toBe(quotes.length);
  });

  it("exposes the enhancements through the catalog adapter", () => {
    const catalogCourse = getCourseBySlug("pre-university-mentorship");
    expect(catalogCourse).toBeDefined();
    const lessons = catalogCourse!.modules.flatMap(module => module.lessons);
    expect(lessons).toHaveLength(49);
    for (const lesson of lessons) {
      expect(lesson.quote?.text).toBeTruthy();
      expect(lesson.framework?.steps.length).toBeGreaterThanOrEqual(4);
      expect(lesson.chart?.values.length).toBeGreaterThanOrEqual(3);
      expect(lesson.exercise?.items.length).toBeGreaterThanOrEqual(5);
    }
  });
});
