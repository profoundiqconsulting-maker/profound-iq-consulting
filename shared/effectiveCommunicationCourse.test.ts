import { describe, expect, it } from "vitest";
import { courseCatalog, getCourseBySlug } from "./courseCatalog";
import {
  EFFECTIVE_COMMUNICATION_ENHANCEMENTS,
  EFFECTIVE_COMMUNICATION_SLUG,
  OPENLEARN_ATTRIBUTION,
} from "./effectiveCommunicationCourse";

const GENERATED_SECTION_HEADINGS = [
  "Build the mental model",
  "Understand the mechanism",
  "Apply it in daily life",
  "Study the worked example",
  "Practise through a small experiment",
  "Use the simulation and transfer",
  "Real-World Application",
  "Deep Dive",
  "Worked Example",
  "Key Takeaway",
  "Reflection Prompt",
];

const EXERCISE_KINDS = [
  "flashcards",
  "fillBlank",
  "sequence",
  "categorize",
  "match",
  "evidenceHunt",
  "spotError",
  "compareContrast",
  "judge",
  "cloze",
] as const;

function effectiveCourse() {
  const course = getCourseBySlug(EFFECTIVE_COMMUNICATION_SLUG);
  expect(course).toBeDefined();
  return course!;
}

describe("Effective Communication enhanced edition", () => {
  it("targets only the Effective Communication slug while preserving generated structure", () => {
    const course = effectiveCourse();
    expect(
      courseCatalog.filter(item => item.slug === EFFECTIVE_COMMUNICATION_SLUG)
    ).toHaveLength(1);
    expect(course.modules).toHaveLength(10);
    expect(course.modules.map(module => module.title)).toEqual([
      "1. Communication Foundations",
      "2. Message Architecture",
      "3. Listening For Meaning",
      "4. Clarity And Brevity",
      "5. Written Communication",
      "6. Difficult Messages",
      "7. Influence With Integrity",
      "8. Feedback Conversations",
      "9. Cross-Cultural Communication",
      "10. Communication Capstone",
    ]);

    for (const [moduleIndex, module] of course.modules.entries()) {
      expect(module.lessons).toHaveLength(7);
      const enhancement = EFFECTIVE_COMMUNICATION_ENHANCEMENTS[moduleIndex]!;
      for (const [lessonIndex, lesson] of module.lessons.entries()) {
        expect(lesson.title).toBe(enhancement.lessonTitles![lessonIndex]);
        expect(lesson.sections.map(section => section.heading)).toEqual(
          enhancement.headings
        );
        // Renderer-load-bearing headings must stay byte-identical so the
        // exercise, scenario, and panel rendering keep triggering.
        for (const position of [4, 5, 7, 8, 9, 10]) {
          expect(lesson.sections[position]!.heading).toBe(
            GENERATED_SECTION_HEADINGS[position]
          );
        }
        expect(lesson.objectives).toHaveLength(3);
        expect(lesson.responseTasks.map(task => task.id)).toEqual([
          "notice",
          "apply",
          "evidence",
          "experience-choice",
          "experience-reflection",
        ]);
        expect(lesson.responseTasks.every(task => task.required)).toBe(true);
        const renderedText = [
          ...lesson.sections.map(section => section.body),
          lesson.deepDive,
          lesson.reflectionPrompt,
          lesson.keyTakeaway,
          ...lesson.responseTasks.map(
            task => `${task.prompt} ${task.placeholder}`
          ),
        ].join("\n");
        expect(renderedText).not.toContain("{title}");
      }
    }

    const neighbouringCourse = getCourseBySlug(
      "lasting-interpersonal-relationships"
    )!;
    expect(
      neighbouringCourse.modules.every(module => module.quiz.length === 15)
    ).toBe(true);
    expect(
      neighbouringCourse.modules
        .flatMap(module => module.lessons)
        .every(lesson => lesson.exercises === undefined)
    ).toBe(true);
  });

  it("provides complete Open Learn-inspired module content for all ten modules", () => {
    expect(EFFECTIVE_COMMUNICATION_ENHANCEMENTS).toHaveLength(10);
    expect(OPENLEARN_ATTRIBUTION).toContain("CC BY-NC-SA 4.0");

    for (const enhancement of EFFECTIVE_COMMUNICATION_ENHANCEMENTS) {
      expect(enhancement.headings).toHaveLength(11);
      expect(enhancement.lessonTitles).toHaveLength(7);
      expect(new Set(enhancement.lessonTitles).size).toBe(7);
      expect(enhancement.sections).toHaveLength(11);
      expect(enhancement.objectives).toHaveLength(3);
      expect(enhancement.examples).toHaveLength(2);
      expect(enhancement.simulations).toHaveLength(2);
      expect(enhancement.responseTasks).toHaveLength(5);
      expect(enhancement.quiz).toHaveLength(5);
      expect(enhancement.deepDive).toContain("OpenLearn");
      expect(enhancement.deepDive).toContain(
        "Source concepts adapted from OpenLearn"
      );
      expect(enhancement.keyTakeaway.length).toBeGreaterThan(50);
      expect(enhancement.reflectionPrompt.length).toBeGreaterThan(40);
      for (const example of enhancement.examples) {
        expect(example.context.length).toBeGreaterThan(30);
        expect(example.move.length).toBeGreaterThan(30);
        expect(example.result.length).toBeGreaterThan(30);
      }
    }
  });

  it("covers every exercise kind in every module exercise bank", () => {
    for (const enhancement of EFFECTIVE_COMMUNICATION_ENHANCEMENTS) {
      expect(Object.keys(enhancement.exerciseBank).sort()).toEqual(
        [...EXERCISE_KINDS].sort()
      );

      const bank = enhancement.exerciseBank;
      expect(bank.flashcards.pairs).toHaveLength(4);
      expect(bank.match.pairs).toHaveLength(4);
      expect(bank.fillBlank.blankedSentence).toContain("______");
      expect(bank.fillBlank.answer?.length).toBeGreaterThan(0);
      expect(bank.fillBlank.hint?.length).toBeGreaterThan(30);
      expect(bank.fillBlank.explanation?.length).toBeGreaterThan(30);
      expect(bank.sequence.items.length).toBeGreaterThanOrEqual(4);
      expect(new Set(bank.sequence.items).size).toBe(
        bank.sequence.items.length
      );
      expect(bank.categorize.buckets).toHaveLength(2);
      expect(bank.categorize.pairs!.length).toBeGreaterThanOrEqual(6);
      expect(
        bank.categorize.pairs!.every(pair =>
          bank.categorize.buckets!.includes(pair.definition)
        )
      ).toBe(true);
      expect(bank.evidenceHunt.sentences).toHaveLength(4);
      expect(bank.evidenceHunt.sentences).toContain(bank.evidenceHunt.answer);
      expect(bank.spotError.sentences).toHaveLength(4);
      expect(bank.spotError.sentences).toContain(bank.spotError.answer);
      expect(bank.compareContrast.compareLeft).toHaveLength(3);
      expect(bank.compareContrast.compareRight).toHaveLength(3);
      expect(bank.compareContrast.statement?.length).toBeGreaterThan(20);
      expect(typeof bank.compareContrast.statementTrue).toBe("boolean");
      expect(bank.judge.statement?.length).toBeGreaterThan(20);
      expect(typeof bank.judge.statementTrue).toBe("boolean");
      expect(bank.cloze.options).toHaveLength(4);
      expect(bank.cloze.options).toContain(bank.cloze.answer);
    }
  });

  it("wires a primary and secondary exercise into every catalog lesson", () => {
    const course = effectiveCourse();
    const kinds = new Set<string>();

    for (const module of course.modules) {
      for (const lesson of module.lessons) {
        expect(lesson.exercise?.kind).toBeDefined();
        expect(lesson.exercises).toHaveLength(1);
        expect(lesson.exercises?.[0]?.kind).toBeDefined();
        expect(lesson.exercise?.prompt.length).toBeGreaterThan(15);
        expect(lesson.exercises?.[0]?.prompt.length).toBeGreaterThan(15);
        kinds.add(lesson.exercise!.kind!);
        kinds.add(lesson.exercises![0]!.kind!);
      }
    }

    expect(kinds).toEqual(new Set(EXERCISE_KINDS));
  });

  it("provides branching simulations with consequential follow-ups", () => {
    for (const enhancement of EFFECTIVE_COMMUNICATION_ENHANCEMENTS) {
      for (const simulation of enhancement.simulations) {
        expect(simulation.options).toHaveLength(3);
        expect(simulation.feedback).toHaveLength(3);
        expect(simulation.followUps).toHaveLength(3);
        expect(simulation.followUps!.some(Boolean)).toBe(true);
        for (const followUp of simulation.followUps!) {
          if (!followUp) continue;
          expect(followUp.options).toHaveLength(2);
          expect(followUp.feedback).toHaveLength(2);
          expect(followUp.prompt.length).toBeGreaterThan(25);
        }
      }
    }

    const course = effectiveCourse();
    for (const module of course.modules) {
      expect(
        module.lessons.some(lesson =>
          lesson.simulation.followUps?.some(Boolean)
        )
      ).toBe(true);
    }
  });

  it("builds fifteen aligned quiz questions per module with usable feedback", () => {
    for (const enhancement of EFFECTIVE_COMMUNICATION_ENHANCEMENTS) {
      for (const question of enhancement.quiz) {
        expect(question.sourceLessonIndex).toBeGreaterThanOrEqual(0);
        expect(question.sourceLessonIndex).toBeLessThanOrEqual(6);
        expect(question.options).toHaveLength(4);
        expect(question.correctOption).toBeGreaterThanOrEqual(0);
        expect(question.correctOption).toBeLessThan(4);
        expect(question.optionExplanations).toHaveLength(4);
        expect(question.optionExplanations[question.correctOption]).toMatch(
          /^correct/i
        );
      }
    }

    const course = effectiveCourse();
    for (const module of course.modules) {
      expect(module.quiz).toHaveLength(15);
      expect(new Set(module.quiz.map(question => question.id)).size).toBe(15);
      expect(new Set(module.quiz.map(question => question.prompt)).size).toBe(
        15
      );
      expect(
        new Set(module.quiz.map(question => question.sourceLessonId)).size
      ).toBeGreaterThanOrEqual(5);

      for (const question of module.quiz) {
        const sourceLesson = module.lessons.find(
          lesson => lesson.id === question.sourceLessonId
        );
        expect(sourceLesson).toBeDefined();
        expect(question.sourceLessonTitle).toBe(sourceLesson!.title);
        expect(question.explanation).toContain(sourceLesson!.title);
        expect(question.options).toHaveLength(4);
        expect(
          new Set(question.options.map(option => option.toLowerCase())).size
        ).toBe(4);
        expect(question.correctOption).toBeGreaterThanOrEqual(0);
        expect(question.correctOption).toBeLessThan(4);
        expect(question.optionExplanations).toHaveLength(4);
        expect(
          question.optionExplanations.every(text => text.length > 35)
        ).toBe(true);
        expect(question.optionExplanations[question.correctOption]).toMatch(
          /correct/i
        );
      }
    }
  });

  it("has exactly one complete seven Cs answer in Module 1", () => {
    const question = EFFECTIVE_COMMUNICATION_ENHANCEMENTS[0]!.quiz.find(item =>
      item.prompt.includes("seven Cs")
    )!;
    const terms = [
      "clear",
      "correct",
      "complete",
      "concrete",
      "concise",
      "coherent",
      "courteous",
    ];
    const completeAnswers = question.options.filter(option =>
      terms.every(term => option.toLowerCase().includes(term))
    );
    expect(completeAnswers).toHaveLength(1);
    expect(question.options[question.correctOption]).toBe(completeAnswers[0]);
  });
});
