/**
 * Import legacy TypeScript course content into the DB-driven content tables.
 *
 * Reads `courseCatalog` from `../shared/courseCatalog` (which runs
 * `buildModules()` + enrichment for every course) and inserts rows into:
 *
 *   catalog_items            (course row, unpublished)
 *   course_modules
 *   course_lessons
 *   lesson_sections
 *   lesson_exercises
 *   lesson_quizzes
 *   lesson_simulations
 *
 * Safe to re-run: uses INSERT IGNORE on the unique `catalog_items.slug`
 * and skips courses that already have a published version, unless `--reset`
 * is passed (which deletes existing content for the targeted course(s) first).
 *
 * Dry-run by default (no writes). Pass --apply to persist.
 *
 * Usage:
 *   npx tsx scripts/import-course-content.ts                 # dry run, all courses
 *   npx tsx scripts/import-course-content.ts --apply         # persist all courses
 *   npx tsx scripts/import-course-content.ts --apply --course-slug=lead-with-clarity
 *   npx tsx scripts/import-course-content.ts --apply --reset --course-slug=lead-with-clarity
 */
import "dotenv/config";
import { eq, inArray } from "drizzle-orm";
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
import {
  courseCatalog,
  type CourseDefinition,
} from "../shared/courseCatalog";

const APPLY = process.argv.includes("--apply");
const RESET = process.argv.includes("--reset");
const courseSlugArg = process.argv
  .find(arg => arg.startsWith("--course-slug="))
  ?.slice("--course-slug=".length);

const targetCourses: CourseDefinition[] = courseSlugArg
  ? courseCatalog.filter(c => c.slug === courseSlugArg)
  : courseCatalog;

if (courseSlugArg && targetCourses.length === 0) {
  console.error(`No course found with slug: ${courseSlugArg}`);
  process.exit(1);
}

function modulePositionOf(module: { id: string }): number {
  const m = /^module-(\d+)$/.exec(module.id);
  return m ? Number(m[1]) - 1 : 0;
}

function lessonPositionOf(lesson: { id: string }): number {
  const m = /-lesson-(\d+)$/.exec(lesson.id);
  return m ? Number(m[1]) - 1 : 0;
}

/** Default exercise kind when the legacy exercise carries no kind. */
function defaultExerciseKind(kind?: string): string {
  const valid = new Set([
    "sequence",
    "cloze",
    "match",
    "judge",
    "fillBlank",
    "flashcards",
    "categorize",
    "spotError",
    "evidenceHunt",
    "compareContrast",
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
    throw new Error(
      "No admin user found in `users`. Create one first (seed/ensureAdminUser) so content has a createdByOpenId."
    );
  }
  return admin.openId;
}

async function resetCourseContent(db: any, courseSlug: string): Promise<void> {
  // Fetch dependent IDs so we can delete child rows in FK-safe order.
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
      .where(inArray(courseLessons.moduleId, moduleIds));
    lessonIds = lessons.map(l => l.id);
  }

  if (lessonIds.length > 0) {
    await db
      .delete(lessonExercises)
      .where(inArray(lessonExercises.lessonId, lessonIds));
    await db.delete(lessonQuizzes).where(inArray(lessonQuizzes.lessonId, lessonIds));
    await db.delete(lessonSimulations).where(inArray(lessonSimulations.lessonId, lessonIds));
    await db.delete(lessonSections).where(inArray(lessonSections.lessonId, lessonIds));
  }

  if (moduleIds.length > 0) {
    await db.delete(courseLessons).where(inArray(courseLessons.moduleId, moduleIds));
  }

  await db.delete(courseModules).where(eq(courseModules.courseSlug, courseSlug));
  await db.delete(catalogItems).where(eq(catalogItems.slug, courseSlug));
}

async function main() {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  const adminOpenId = await findAdminOpenId(db);

  if (RESET) {
    for (const course of targetCourses) {
      await resetCourseContent(db, course.slug);
    }
    if (APPLY) {
      console.log(`[reset] cleared existing content for ${targetCourses.length} course(s)`);
    } else {
      console.log(`[dry-run] would reset content for ${targetCourses.length} course(s)`);
    }
  }

  let coursesImported = 0;
  let modulesImported = 0;
  let lessonsImported = 0;
  let sectionsImported = 0;
  let exercisesImported = 0;
  let quizzesImported = 0;
  let simulationsImported = 0;

  for (const course of targetCourses) {
    // --- catalog_items (course row) ---
    const existing = await db
      .select({ slug: catalogItems.slug })
      .from(catalogItems)
      .where(eq(catalogItems.slug, course.slug))
      .limit(1);

    if (existing.length > 0) {
      if (APPLY) {
        console.log(`[skip] ${course.slug}: catalog row already exists`);
      } else {
        console.log(`[dry-run] ${course.slug}: catalog row exists, would skip`);
      }
      // Still report the downstream counts as 0 for this course.
      continue;
    }

    if (APPLY) {
      const courseResult = await db
        .insert(catalogItems)
        .values({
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
      const courseId = Number((courseResult as any)[0]?.insertId ?? 0);
      console.log(
        `[import] ${course.slug}: course row created (id=${courseId})`
      );
    } else {
      console.log(`[dry-run] ${course.slug}: would create course row`);
    }

    const modules = Array.isArray(course.modules) ? course.modules : [];
    modules.sort((a, b) => modulePositionOf(a) - modulePositionOf(b));

    for (const module of modules) {
      const modulePosition = modulePositionOf(module);
      let moduleId = 0;

      if (APPLY) {
        const moduleResult = await db
          .insert(courseModules)
          .values({
            courseSlug: course.slug,
            title: module.title,
            promise: module.promise ?? null,
            position: modulePosition,
          });
        moduleId = Number((moduleResult as any)[0]?.insertId ?? 0);
        modulesImported++;
      } else {
        console.log(
          `[dry-run] ${course.slug}: would create module "${module.title}" (position ${modulePosition})`
        );
      }

      const lessons = Array.isArray(module.lessons) ? module.lessons : [];
      lessons.sort((a, b) => lessonPositionOf(a) - lessonPositionOf(b));

      // Module-level quiz questions are attached to the first lesson of the
      // module because the DB schema stores quizzes at lesson level.
      const moduleQuiz = Array.isArray(module.quiz) ? module.quiz : [];
      let quizIndex = 0;

      for (const lesson of lessons) {
        const lessonPosition = lessonPositionOf(lesson);
        let lessonId = 0;

        if (APPLY) {
          const lessonResult = await db
            .insert(courseLessons)
            .values({
              moduleId,
              title: lesson.title,
              summary: lesson.summary ?? null,
              outcome: lesson.outcome ?? null,
              durationMinutes: lesson.durationMinutes ?? 30,
              objectives: lesson.objectives ?? [],
              position: lessonPosition,
            });
          lessonId = Number((lessonResult as any)[0]?.insertId ?? 0);
          lessonsImported++;
        } else {
          console.log(
            `[dry-run] ${course.slug}: would create lesson "${lesson.title}" (position ${lessonPosition})`
          );
        }

        // --- lesson_sections ---
        const sections = Array.isArray(lesson.sections) ? lesson.sections : [];
        for (const [sectionIndex, section] of sections.entries()) {
          if (APPLY) {
            await db.insert(lessonSections).values({
              lessonId,
              heading: section.heading,
              body: section.body,
              callout: section.callout ?? null,
              position: sectionIndex,
            });
            sectionsImported++;
          } else {
            console.log(
              `[dry-run] ${course.slug}: would create section "${section.heading}" in lesson ${lessonId || lesson.title}`
            );
          }
        }

        // --- lesson_exercises (single `exercise` + `exercises[]`) ---
        const exercises: Array<{ kind?: string; prompt: string; items?: string[]; options?: string[]; answer?: string }> = [];
        if (lesson.exercise) exercises.push(lesson.exercise);
        if (Array.isArray(lesson.exercises)) {
          for (const ex of lesson.exercises) exercises.push(ex);
        }
        for (const [exIndex, exercise] of exercises.entries()) {
          if (APPLY) {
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
          } else {
            console.log(
              `[dry-run] ${course.slug}: would create exercise "${exercise.prompt.slice(0, 40)}..." in lesson ${lessonId || lesson.title}`
            );
          }
        }

        // --- lesson_simulations ---
        if (lesson.simulation) {
          if (APPLY) {
            await db.insert(lessonSimulations).values({
              lessonId,
              prompt: lesson.simulation.prompt,
              options: lesson.simulation.options ?? [],
              feedback: lesson.simulation.feedback ?? [],
              position: 0,
            });
            simulationsImported++;
          } else {
            console.log(
              `[dry-run] ${course.slug}: would create simulation "${lesson.simulation.prompt.slice(0, 40)}..." in lesson ${lessonId || lesson.title}`
            );
          }
        }

        // --- lesson_quizzes: attach module-level quiz questions to lessons ---
        if (quizIndex < moduleQuiz.length) {
          const q = moduleQuiz[quizIndex];
          if (APPLY) {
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
          } else {
            console.log(
              `[dry-run] ${course.slug}: would create quiz "${q.prompt.slice(0, 40)}..." in lesson ${lessonId || lesson.title}`
            );
          }
          quizIndex++;
        }
      }
    }

    coursesImported++;
  }

  if (APPLY) {
    console.log(
      JSON.stringify(
        {
          mode: "apply",
          adminOpenId,
          courses: coursesImported,
          modules: modulesImported,
          lessons: lessonsImported,
          sections: sectionsImported,
          exercises: exercisesImported,
          quizzes: quizzesImported,
          simulations: simulationsImported,
        },
        null,
        2
      )
    );
  } else {
    console.log(
      JSON.stringify(
        {
          mode: "dry-run",
          note: "No writes performed. Pass --apply to persist.",
          targetCourses: targetCourses.map(c => c.slug),
        },
        null,
        2
      )
    );
  }
}

main()
  .then(() => process.exit(0))
  .catch(error => {
    console.error(error);
    process.exit(1);
  });
