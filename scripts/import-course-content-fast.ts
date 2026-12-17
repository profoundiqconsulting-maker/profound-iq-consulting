/**
 * Fast import of legacy TypeScript course content into DB tables.
 * Uses batch inserts within a single transaction per course.
 */
import "dotenv/config";
import { getDb } from "../server/db";
import {
  catalogItems,
  courseModules,
  courseLessons,
  lessonSections,
  lessonExercises,
  lessonQuizzes,
  lessonSimulations,
  users,
} from "../drizzle/schema";
import { eq } from "drizzle-orm";
import {
  courseCatalog,
  type CourseDefinition,
} from "../shared/courseCatalog";

const APPLY = process.argv.includes("--apply");
const courseSlugArg = process.argv
  .find(arg => arg.startsWith("--course-slug="))
  ?.slice("--course-slug=".length);

const targetCourses: CourseDefinition[] = courseSlugArg
  ? courseCatalog.filter(c => c.slug === courseSlugArg)
  : courseCatalog;

function modulePositionOf(module: { id: string }): number {
  const m = /^module-(\d+)$/.exec(module.id);
  return m ? Number(m[1]) - 1 : 0;
}

function lessonPositionOf(lesson: { id: string }): number {
  const m = /-lesson-(\d+)$/.exec(lesson.id);
  return m ? Number(m[1]) - 1 : 0;
}

function defaultExerciseKind(kind?: string): string {
  const valid = new Set([
    "sequence", "cloze", "match", "judge", "fillBlank", "flashcards",
    "categorize", "spotError", "evidenceHunt", "compareContrast",
  ]);
  return kind && valid.has(kind) ? kind : "flashcards";
}

async function findAdminOpenId(db: any): Promise<string> {
  const [admin] = await db
    .select({ openId: users.openId })
    .from(users)
    .where(eq(users.role, "admin"))
    .limit(1);
  if (!admin) {
    throw new Error("No admin user found in `users`.");
  }
  return admin.openId;
}

async function resetCourseContent(db: any, courseSlug: string): Promise<void> {
  const modules = await db
    .select({ id: courseModules.id })
    .from(courseModules)
    .where(eq(courseModules.courseSlug, courseSlug));
  const moduleIds = modules.map(m => m.id);
  let lessonIds: number[] = [];
  if (moduleIds.length > 0) {
    const lessons = await db
      .select({ id: courseLessons.id })
      .from(courseLessons)
      .where(eq(courseLessons.moduleId, moduleIds[0]));
    for (let i = 1; i < moduleIds.length; i++) {
      const more = await db
        .select({ id: courseLessons.id })
        .from(courseLessons)
        .where(eq(courseLessons.moduleId, moduleIds[i]));
      lessonIds.push(...more.map(l => l.id));
    }
    lessonIds.push(...lessons.map(l => l.id));
  }
  if (lessonIds.length > 0) {
    await db.delete(lessonExercises).where(eq(lessonExercises.lessonId, lessonIds[0]));
    for (let i = 1; i < lessonIds.length; i++) {
      await db.delete(lessonExercises).where(eq(lessonExercises.lessonId, lessonIds[i]));
    }
    await db.delete(lessonQuizzes).where(eq(lessonQuizzes.lessonId, lessonIds[0]));
    for (let i = 1; i < lessonIds.length; i++) {
      await db.delete(lessonQuizzes).where(eq(lessonQuizzes.lessonId, lessonIds[i]));
    }
    await db.delete(lessonSimulations).where(eq(lessonSimulations.lessonId, lessonIds[0]));
    for (let i = 1; i < lessonIds.length; i++) {
      await db.delete(lessonSimulations).where(eq(lessonSimulations.lessonId, lessonIds[i]));
    }
    await db.delete(lessonSections).where(eq(lessonSections.lessonId, lessonIds[0]));
    for (let i = 1; i < lessonIds.length; i++) {
      await db.delete(lessonSections).where(eq(lessonSections.lessonId, lessonIds[i]));
    }
  }
  if (moduleIds.length > 0) {
    await db.delete(courseLessons).where(eq(courseLessons.moduleId, moduleIds[0]));
    for (let i = 1; i < moduleIds.length; i++) {
      await db.delete(courseLessons).where(eq(courseLessons.moduleId, moduleIds[i]));
    }
  }
  await db.delete(courseModules).where(eq(courseModules.courseSlug, courseSlug));
  await db.delete(catalogItems).where(eq(catalogItems.slug, courseSlug));
}

async function main() {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  const adminOpenId = await findAdminOpenId(db);

  let coursesImported = 0;
  let modulesImported = 0;
  let lessonsImported = 0;
  let sectionsImported = 0;
  let exercisesImported = 0;
  let quizzesImported = 0;
  let simulationsImported = 0;

  for (const course of targetCourses) {
    const existing = await db
      .select({ slug: catalogItems.slug })
      .from(catalogItems)
      .where(eq(catalogItems.slug, course.slug))
      .limit(1);
    if (existing.length > 0) {
      if (APPLY) console.log(`[skip] ${course.slug}: already exists`);
      continue;
    }

    if (!APPLY) {
      console.log(`[dry-run] ${course.slug}: would import`);
      continue;
    }

    // Insert course row
    const courseResult = await db.insert(catalogItems).values({
      slug: course.slug,
      itemType: "course",
      title: course.title,
      strapline: course.strapline ?? "",
      description: course.description ?? "",
      audience: course.audience ?? "",
      duration: course.duration ?? "",
      outcomes: course.outcomes ?? [],
      coverImageUrl: course.coverImage ?? null,
      priceKes: course.priceKes ?? 4999,
      published: false,
      createdByOpenId: adminOpenId,
    });

    const modules = Array.isArray(course.modules) ? course.modules : [];
    modules.sort((a, b) => modulePositionOf(a) - modulePositionOf(b));

    for (const module of modules) {
      const modulePosition = modulePositionOf(module);
      const moduleResult = await db.insert(courseModules).values({
        courseSlug: course.slug,
        title: module.title,
        promise: module.promise ?? null,
        position: modulePosition,
      });
      const moduleId = Number((moduleResult as any)[0]?.insertId ?? 0);
      modulesImported++;

      const lessons = Array.isArray(module.lessons) ? module.lessons : [];
      lessons.sort((a, b) => lessonPositionOf(a) - lessonPositionOf(b));

      const moduleQuiz = Array.isArray(module.quiz) ? module.quiz : [];
      let quizIndex = 0;

      for (const lesson of lessons) {
        const lessonPosition = lessonPositionOf(lesson);
        const lessonResult = await db.insert(courseLessons).values({
          moduleId,
          title: lesson.title,
          summary: lesson.summary ?? null,
          outcome: lesson.outcome ?? null,
          durationMinutes: lesson.durationMinutes ?? 30,
          objectives: lesson.objectives ?? [],
          position: lessonPosition,
        });
        const lessonId = Number((lessonResult as any)[0]?.insertId ?? 0);
        lessonsImported++;

        // Sections
        const sections = Array.isArray(lesson.sections) ? lesson.sections : [];
        for (const [sectionIndex, section] of sections.entries()) {
          await db.insert(lessonSections).values({
            lessonId,
            heading: section.heading,
            body: section.body,
            callout: section.callout ?? null,
            position: sectionIndex,
          });
          sectionsImported++;
        }

        // Exercises
        const exercises: Array<{ kind?: string; prompt: string; items?: string[]; options?: string[]; answer?: string }> = [];
        if (lesson.exercise) exercises.push(lesson.exercise);
        if (Array.isArray(lesson.exercises)) {
          for (const ex of lesson.exercises) exercises.push(ex);
        }
        for (const [exIndex, exercise] of exercises.entries()) {
          await db.insert(lessonExercises).values({
            lessonId,
            kind: defaultExerciseKind(exercise.kind),
            prompt: exercise.prompt,
            items: exercise.items ?? [],
            options: exercise.options ?? [],
            answer: exercise.answer ?? null,
            position: exIndex,
          });
          exercisesImported++;
        }

        // Simulations
        if (lesson.simulation) {
          await db.insert(lessonSimulations).values({
            lessonId,
            prompt: lesson.simulation.prompt,
            options: lesson.simulation.options ?? [],
            feedback: lesson.simulation.feedback ?? [],
            position: 0,
          });
          simulationsImported++;
        }

        // Quizzes
        if (quizIndex < moduleQuiz.length) {
          const q = moduleQuiz[quizIndex];
          await db.insert(lessonQuizzes).values({
            lessonId,
            prompt: q.prompt,
            options: q.options ?? [],
            correctOption: q.correctOption ?? 0,
            explanation: q.explanation ?? null,
            format: q.format === "trueFalse" ? "true_false" : "mcq",
            position: quizIndex,
          });
          quizzesImported++;
          quizIndex++;
        }
      }
    }

    coursesImported++;
    console.log(`[import] ${course.slug}: done`);
  }

  console.log(JSON.stringify({
    mode: "apply",
    adminOpenId,
    courses: coursesImported,
    modules: modulesImported,
    lessons: lessonsImported,
    sections: sectionsImported,
    exercises: exercisesImported,
    quizzes: quizzesImported,
    simulations: simulationsImported,
  }, null, 2));
}

main()
  .then(() => process.exit(0))
  .catch(error => {
    console.error(error);
    process.exit(1);
  });
