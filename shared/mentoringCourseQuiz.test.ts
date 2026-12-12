import { describe, expect, it } from "vitest";
import { courseCatalog } from "./courseCatalog";
import { preUniversityMentorshipCourse } from "./preUniversityMentorshipCourse";

const MENTORING_SLUG = "pre-university-mentorship";

describe("mentoring course end-of-module quizzes", () => {
  it("provides exactly 10 questions per module across all 7 modules", () => {
    expect(preUniversityMentorshipCourse.modules).toHaveLength(7);
    for (const mod of preUniversityMentorshipCourse.modules) {
      expect(mod.quiz).toHaveLength(10);
    }
  });

  it("uses only MCQ and True/False formats (7 MCQ + 3 True/False per module)", () => {
    for (const mod of preUniversityMentorshipCourse.modules) {
      const mcq = mod.quiz.filter(q => q.format === "mcq");
      const trueFalse = mod.quiz.filter(q => q.format === "trueFalse");
      expect(mcq).toHaveLength(7);
      expect(trueFalse).toHaveLength(3);
      for (const q of mcq) {
        expect(q.options).toHaveLength(4);
        expect(q.correctOption).toBeGreaterThanOrEqual(0);
        expect(q.correctOption).toBeLessThan(4);
        // Distractors must be distinct from the correct option.
        expect(new Set(q.options).size).toBe(4);
      }
      for (const q of trueFalse) {
        expect(q.options).toEqual(["True", "False"]);
        expect(q.correctOption).toBeGreaterThanOrEqual(0);
        expect(q.correctOption).toBeLessThan(2);
      }
    }
  });

  it("gives every question one clear correct answer with explanations", () => {
    for (const mod of preUniversityMentorshipCourse.modules) {
      const ids = new Set(mod.quiz.map(q => q.id));
      const prompts = new Set(mod.quiz.map(q => q.prompt));
      expect(ids.size).toBe(10);
      expect(prompts.size).toBe(10);
      for (const q of mod.quiz) {
        expect(q.prompt.length).toBeGreaterThan(15);
        expect(q.explanation.length).toBeGreaterThan(20);
        expect(q.optionExplanations).toHaveLength(q.options.length);
        expect(
          q.optionExplanations.every(text => text.length > 15)
        ).toBe(true);
        expect(
          mod.lessons.some(lesson => lesson.id === q.sourceLessonId)
        ).toBe(true);
        expect(q.sourceLessonTitle.length).toBeGreaterThan(3);
      }
    }
  });

  it("anchors questions in each module's own lessons (not generic filler)", () => {
    for (const mod of preUniversityMentorshipCourse.modules) {
      const sourceTitles = new Set(mod.quiz.map(q => q.sourceLessonTitle));
      // MCQ questions come one-per-lesson from the lesson simulations.
      expect(mod.quiz.filter(q => q.format === "mcq")).toHaveLength(7);
      expect(sourceTitles.size).toBeGreaterThanOrEqual(3);
    }
  });

  it("mirrors the same 10-question quizzes into the live course catalog", () => {
    const catalogCourse = courseCatalog.find(
      course => course.slug === MENTORING_SLUG
    );
    expect(catalogCourse).toBeDefined();
    expect(catalogCourse!.modules).toHaveLength(7);
    catalogCourse!.modules.forEach((catalogModule, moduleIndex) => {
      const legacyModule = preUniversityMentorshipCourse.modules[moduleIndex];
      expect(catalogModule.quiz).toHaveLength(10);
      expect(catalogModule.quiz.map(q => q.prompt)).toEqual(
        legacyModule.quiz.map(q => q.prompt)
      );
      expect(catalogModule.quiz.map(q => q.format ?? "mcq")).toEqual(
        legacyModule.quiz.map(q => q.format)
      );
      expect(catalogModule.quiz.map(q => q.correctOption)).toEqual(
        legacyModule.quiz.map(q => q.correctOption)
      );
    });
  });
});
