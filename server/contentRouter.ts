import {
  catalogItems,
  courseContentVersions,
  courseLessons,
  courseModules,
  lessonExercises,
  lessonQuizzes,
  lessonSections,
  lessonSimulations,
  users,
  courseLearnerEnrollments,
  courseLessonProgress,
  courseQuizAttempts,
  courseCertificates,
  courseAccessGrants,
  coursePaymentStages,
  type CourseModule,
  type CourseLesson,
  type LessonSection,
  type LessonExercise,
  type LessonQuiz,
  type LessonSimulation,
  type CourseContentVersion,
} from "../drizzle/schema";
import { eq, asc, desc, and, sql } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import {
  adminProcedure,
  protectedProcedure,
  publicProcedure,
  router,
} from "./_core/trpc";
import {
  getDb,
  getCourseActivePosition,
  upsertCourseActivePosition,
  getUserProfile,
  getUserAssessmentHistory,
  createCourseCertificate,
  getAdminCertificateSettings,
  setCoursePaymentStageReference,
  hasCourseAccessGrant,
} from "./db";
import {
  getPsychometricCourseRecommendations,
  type CourseDifficulty,
  type LearningGoal,
} from "../shared/psychometricRecommendations";
import type { PsychometricReport } from "../shared/psychometrics";
import { courseCatalog, COURSE_PRICE_KES } from "../shared/courseCatalog";
import { canBypassCoursePayment, requiredPaymentStageForModule } from "../shared/courseAccess";
import { buildCoursePaymentSuccessPath } from "../shared/coursePaymentRouting";
import { NOT_ADMIN_ERR_MSG } from "@shared/const";
import { renderCourseCertificateSvg } from "./courseCertificate";
import { PUBLISHED_SITE_ORIGIN } from "../shared/siteOrigin";
import { ENV } from "./_core/env";
import { paystackRequest } from "./_core/paystack";
import { randomUUID } from "node:crypto";

function requireDb(db: unknown): asserts db {
  if (!db) throw new Error("Database is not available");
}

// Insert a row and return the inserted record by its auto-increment id.
async function insertAndGet(
  db: any,
  table: any,
  values: Record<string, unknown>,
  idColumn: any
) {
  const result = await db.insert(table).values(values);
  const insertId = Number((result as any)[0]?.insertId ?? 0);
  const [row] = await db
    .select()
    .from(table)
    .where(eq(idColumn, insertId))
    .limit(1);
  return row;
}

const courseSlugSchema = z.string().trim().min(1).max(120);

const moduleInputSchema = z.object({
  title: z.string().trim().min(1).max(180),
  promise: z.string().optional(),
  position: z.number().int().min(0).default(0),
});

const lessonInputSchema = z.object({
  title: z.string().trim().min(1).max(180),
  summary: z.string().optional(),
  outcome: z.string().optional(),
  durationMinutes: z.number().int().min(1).default(30),
  objectives: z.array(z.string()).default([]),
  position: z.number().int().min(0).default(0),
});

const sectionInputSchema = z.object({
  heading: z.string().trim().min(1).max(180),
  body: z.string().min(1),
  callout: z.string().optional(),
  position: z.number().int().min(0).default(0),
});

const exerciseInputSchema = z.object({
  kind: z.enum(["sequence", "cloze", "match", "judge", "flashcards"]),
  prompt: z.string().trim().min(1),
  items: z.array(z.string()).default([]),
  options: z.array(z.string()).default([]),
  answer: z.string().optional(),
  position: z.number().int().min(0).default(0),
});

const quizInputSchema = z.object({
  prompt: z.string().trim().min(1),
  options: z.array(z.string()).min(2).max(6),
  correctOption: z.number().int().min(0),
  explanation: z.string().optional(),
  format: z.enum(["mcq", "true_false"]).default("mcq"),
  position: z.number().int().min(0).default(0),
});

const simulationInputSchema = z.object({
  prompt: z.string().trim().min(1),
  options: z.array(z.string()).min(2),
  feedback: z.array(z.string()).min(2),
  position: z.number().int().min(0).default(0),
});

const courseCreateInputSchema = z.object({
  slug: courseSlugSchema,
  title: z.string().trim().min(1).max(180),
  strapline: z.string().trim().min(1).max(240),
  description: z.string().trim().min(1),
  audience: z.string().trim().min(1).max(300),
  duration: z.string().trim().min(1).max(120),
  outcomes: z.array(z.string()).default([]),
  coverImageUrl: z.string().url().optional().or(z.literal("")).optional(),
  priceKes: z.number().int().min(0).default(4999),
});

const courseUpdateInputSchema = z.object({
  slug: courseSlugSchema,
  title: z.string().trim().min(1).max(180).optional(),
  strapline: z.string().trim().min(1).max(240).optional(),
  description: z.string().trim().min(1).optional(),
  audience: z.string().trim().min(1).max(300).optional(),
  duration: z.string().trim().min(1).max(120).optional(),
  outcomes: z.array(z.string()).optional(),
  coverImageUrl: z.string().url().optional().or(z.literal("")).optional(),
  priceKes: z.number().int().min(0).optional(),
  published: z.boolean().optional(),
});

async function buildCourseSnapshot(db: any, courseSlug: string) {
  const modules = await db
    .select()
    .from(courseModules)
    .where(eq(courseModules.courseSlug, courseSlug))
    .orderBy(asc(courseModules.position), asc(courseModules.id));

  const snapshot: Record<string, unknown>[] = [];
  for (const module of modules) {
    const lessons = await db
      .select()
      .from(courseLessons)
      .where(eq(courseLessons.moduleId, module.id))
      .orderBy(asc(courseLessons.position), asc(courseLessons.id));

    const lessonList: Record<string, unknown>[] = [];
    for (const lesson of lessons) {
      const sections = await db
        .select()
        .from(lessonSections)
        .where(eq(lessonSections.lessonId, lesson.id))
        .orderBy(asc(lessonSections.position), asc(lessonSections.id));
      const exercises = await db
        .select()
        .from(lessonExercises)
        .where(eq(lessonExercises.lessonId, lesson.id))
        .orderBy(asc(lessonExercises.position), asc(lessonExercises.id));
      const quizzes = await db
        .select()
        .from(lessonQuizzes)
        .where(eq(lessonQuizzes.lessonId, lesson.id))
        .orderBy(asc(lessonQuizzes.position), asc(lessonQuizzes.id));
      const simulations = await db
        .select()
        .from(lessonSimulations)
        .where(eq(lessonSimulations.lessonId, lesson.id))
        .orderBy(asc(lessonSimulations.position), asc(lessonSimulations.id));

      lessonList.push({
        ...lesson,
        sections,
        exercises,
        quizzes,
        simulations,
      });
    }

    snapshot.push({ ...module, lessons: lessonList });
  }

  return snapshot;
}

export const contentRouter = router({
  // ---------- Courses (admin) ----------
  list: adminProcedure.query(async () => {
    const db = await getDb();
    requireDb(db);

    const rows = await db
      .select({
        id: catalogItems.id,
        slug: catalogItems.slug,
        title: catalogItems.title,
        strapline: catalogItems.strapline,
        description: catalogItems.description,
        audience: catalogItems.audience,
        duration: catalogItems.duration,
        priceKes: catalogItems.priceKes,
        coverImageUrl: catalogItems.coverImageUrl,
        published: catalogItems.published,
        createdByOpenId: catalogItems.createdByOpenId,
        createdAt: catalogItems.createdAt,
        updatedAt: catalogItems.updatedAt,
        moduleCount: sql<number>`count(${courseModules.id})`.as(
          "module_count"
        ),
      })
      .from(catalogItems)
      .leftJoin(courseModules, eq(catalogItems.slug, courseModules.courseSlug))
      .where(eq(catalogItems.itemType, "course"))
      .groupBy(catalogItems.id)
      .orderBy(desc(catalogItems.createdAt));

    return rows;
  }),

  getBySlug: adminProcedure
    .input(courseSlugSchema)
    .query(async ({ input: courseSlug }) => {
      const db = await getDb();
      requireDb(db);

      const [course] = await db
        .select()
        .from(catalogItems)
        .where(
          and(
            eq(catalogItems.slug, courseSlug),
            eq(catalogItems.itemType, "course")
          )
        )
        .limit(1);
      if (!course)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Course not found.",
        });

      const modules = await db
        .select()
        .from(courseModules)
        .where(eq(courseModules.courseSlug, courseSlug))
        .orderBy(asc(courseModules.position), asc(courseModules.id));

      const modulesWithLessons = await Promise.all(
        modules.map(async module => {
          const lessons = await db
            .select()
            .from(courseLessons)
            .where(eq(courseLessons.moduleId, module.id))
            .orderBy(asc(courseLessons.position), asc(courseLessons.id));
          return { ...module, lessons };
        })
      );

      return { course, modules: modulesWithLessons };
    }),

  create: adminProcedure
    .input(courseCreateInputSchema)
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      requireDb(db);
      if (!ctx.user || ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
      }

      const [existing] = await db
        .select()
        .from(catalogItems)
        .where(eq(catalogItems.slug, input.slug))
        .limit(1);
      if (existing)
        throw new TRPCError({
          code: "CONFLICT",
          message: "A course with this slug already exists.",
        });

      const created = await insertAndGet(
        db,
        catalogItems,
        {
          slug: input.slug,
          itemType: "course",
          title: input.title,
          strapline: input.strapline,
          description: input.description,
          audience: input.audience,
          duration: input.duration,
          outcomes: input.outcomes,
          coverImageUrl: input.coverImageUrl || null,
          priceKes: input.priceKes,
          published: false,
          createdByOpenId: ctx.user.openId,
        },
        catalogItems.id
      );
      return created;
    }),

  update: adminProcedure
    .input(courseUpdateInputSchema)
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      requireDb(db);
      if (!ctx.user || ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
      }

      const { slug, ...fields } = input;
      const [course] = await db
        .select()
        .from(catalogItems)
        .where(eq(catalogItems.slug, slug))
        .limit(1);
      if (!course)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Course not found.",
        });

      const changes: Record<string, unknown> = {};
      if (fields.title !== undefined) changes.title = fields.title;
      if (fields.strapline !== undefined) changes.strapline = fields.strapline;
      if (fields.description !== undefined)
        changes.description = fields.description;
      if (fields.audience !== undefined) changes.audience = fields.audience;
      if (fields.duration !== undefined) changes.duration = fields.duration;
      if (fields.outcomes !== undefined) changes.outcomes = fields.outcomes;
      if (fields.coverImageUrl !== undefined)
        changes.coverImageUrl = fields.coverImageUrl || null;
      if (fields.priceKes !== undefined) changes.priceKes = fields.priceKes;
      if (fields.published !== undefined)
        changes.published = fields.published;

      await db
        .update(catalogItems)
        .set(changes)
        .where(eq(catalogItems.slug, slug));

      const [updated] = await db
        .select()
        .from(catalogItems)
        .where(eq(catalogItems.slug, slug))
        .limit(1);
      return updated;
    }),

  publish: adminProcedure
    .input(courseSlugSchema)
    .mutation(async ({ ctx, input: courseSlug }) => {
      const db = await getDb();
      requireDb(db);
      if (!ctx.user || ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
      }

      const [course] = await db
        .select()
        .from(catalogItems)
        .where(
          and(
            eq(catalogItems.slug, courseSlug),
            eq(catalogItems.itemType, "course")
          )
        )
        .limit(1);
      if (!course)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Course not found.",
        });

      await db
        .update(courseContentVersions)
        .set({ isActive: false })
        .where(eq(courseContentVersions.courseSlug, courseSlug));

      const contentSnapshot = await buildCourseSnapshot(db, courseSlug);

      const version = `v${Date.now()}`;
      await insertAndGet(
        db,
        courseContentVersions,
        {
          courseSlug,
          version,
          publishedByOpenId: ctx.user.openId,
          publishedByName: ctx.user.name ?? null,
          contentSnapshot,
          isActive: true,
        },
        courseContentVersions.id
      );

      await db
        .update(catalogItems)
        .set({ published: true })
        .where(eq(catalogItems.slug, courseSlug));

      return { version, courseSlug, published: true };
    }),

  unpublish: adminProcedure
    .input(courseSlugSchema)
    .mutation(async ({ ctx, input: courseSlug }) => {
      const db = await getDb();
      requireDb(db);
      if (!ctx.user || ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
      }

      const [course] = await db
        .select()
        .from(catalogItems)
        .where(eq(catalogItems.slug, courseSlug))
        .limit(1);
      if (!course)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Course not found.",
        });

      await db
        .update(courseContentVersions)
        .set({ isActive: false })
        .where(eq(courseContentVersions.courseSlug, courseSlug));

      await db
        .update(catalogItems)
        .set({ published: false })
        .where(eq(catalogItems.slug, courseSlug));

      return { courseSlug, published: false };
    }),

  // ---------- Modules ----------
  modulesCreate: adminProcedure
    .input(
      z.object({
        courseSlug: courseSlugSchema,
        ...moduleInputSchema.shape,
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      requireDb(db);
      if (!ctx.user || ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
      }

      const [course] = await db
        .select()
        .from(catalogItems)
        .where(
          and(
            eq(catalogItems.slug, input.courseSlug),
            eq(catalogItems.itemType, "course")
          )
        )
        .limit(1);
      if (!course)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Course not found.",
        });

      const lastPosition = await db
        .select({ position: courseModules.position })
        .from(courseModules)
        .where(eq(courseModules.courseSlug, input.courseSlug))
        .orderBy(desc(courseModules.position))
        .limit(1);
      const position = (lastPosition[0]?.position ?? -1) + 1;

      const created = await insertAndGet(
        db,
        courseModules,
        {
          courseSlug: input.courseSlug,
          title: input.title,
          promise: input.promise ?? null,
          position,
        },
        courseModules.id
      );
      return created;
    }),

  modulesUpdate: adminProcedure
    .input(
      z.object({
        id: z.number().int().positive(),
        title: z.string().trim().min(1).max(180).optional(),
        promise: z.string().optional(),
        position: z.number().int().min(0).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      requireDb(db);
      if (!ctx.user || ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
      }

      const [module] = await db
        .select()
        .from(courseModules)
        .where(eq(courseModules.id, input.id))
        .limit(1);
      if (!module)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Module not found.",
        });

      const changes: Record<string, unknown> = {};
      if (input.title !== undefined) changes.title = input.title;
      if (input.promise !== undefined) changes.promise = input.promise;
      if (input.position !== undefined) changes.position = input.position;

      await db
        .update(courseModules)
        .set(changes)
        .where(eq(courseModules.id, input.id));

      const [updated] = await db
        .select()
        .from(courseModules)
        .where(eq(courseModules.id, input.id))
        .limit(1);
      return updated;
    }),

  modulesDelete: adminProcedure
    .input(z.object({ id: z.number().int().positive() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      requireDb(db);
      if (!ctx.user || ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
      }

      const [module] = await db
        .select()
        .from(courseModules)
        .where(eq(courseModules.id, input.id))
        .limit(1);
      if (!module)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Module not found.",
        });

      await db.delete(courseModules).where(eq(courseModules.id, input.id));
      return { success: true };
    }),

  modulesReorder: adminProcedure
    .input(
      z.object({
        courseSlug: courseSlugSchema,
        order: z.array(z.number().int().positive()),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      requireDb(db);
      if (!ctx.user || ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
      }

      for (const [index, id] of input.order.entries()) {
        await db
          .update(courseModules)
          .set({ position: index })
          .where(
            and(
              eq(courseModules.id, id),
              eq(courseModules.courseSlug, input.courseSlug)
            )
          );
      }
      return { success: true };
    }),

  // ---------- Lessons ----------
  lessonsCreate: adminProcedure
    .input(
      z.object({
        moduleId: z.number().int().positive(),
        ...lessonInputSchema.shape,
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      requireDb(db);
      if (!ctx.user || ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
      }

      const [module] = await db
        .select()
        .from(courseModules)
        .where(eq(courseModules.id, input.moduleId))
        .limit(1);
      if (!module)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Module not found.",
        });

      const lastPosition = await db
        .select({ position: courseLessons.position })
        .from(courseLessons)
        .where(eq(courseLessons.moduleId, input.moduleId))
        .orderBy(desc(courseLessons.position))
        .limit(1);
      const position = (lastPosition[0]?.position ?? -1) + 1;

      const created = await insertAndGet(
        db,
        courseLessons,
        {
          moduleId: input.moduleId,
          title: input.title,
          summary: input.summary ?? null,
          outcome: input.outcome ?? null,
          durationMinutes: input.durationMinutes,
          objectives: input.objectives,
          position,
        },
        courseLessons.id
      );
      return created;
    }),

  lessonsUpdate: adminProcedure
    .input(
      z.object({
        id: z.number().int().positive(),
        title: z.string().trim().min(1).max(180).optional(),
        summary: z.string().optional(),
        outcome: z.string().optional(),
        durationMinutes: z.number().int().min(1).optional(),
        objectives: z.array(z.string()).optional(),
        position: z.number().int().min(0).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      requireDb(db);
      if (!ctx.user || ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
      }

      const [lesson] = await db
        .select()
        .from(courseLessons)
        .where(eq(courseLessons.id, input.id))
        .limit(1);
      if (!lesson)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Lesson not found.",
        });

      const changes: Record<string, unknown> = {};
      if (input.title !== undefined) changes.title = input.title;
      if (input.summary !== undefined) changes.summary = input.summary;
      if (input.outcome !== undefined) changes.outcome = input.outcome;
      if (input.durationMinutes !== undefined)
        changes.durationMinutes = input.durationMinutes;
      if (input.objectives !== undefined) changes.objectives = input.objectives;
      if (input.position !== undefined) changes.position = input.position;

      await db
        .update(courseLessons)
        .set(changes)
        .where(eq(courseLessons.id, input.id));

      const [updated] = await db
        .select()
        .from(courseLessons)
        .where(eq(courseLessons.id, input.id))
        .limit(1);
      return updated;
    }),

  lessonsDelete: adminProcedure
    .input(z.object({ id: z.number().int().positive() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      requireDb(db);
      if (!ctx.user || ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
      }

      const [lesson] = await db
        .select()
        .from(courseLessons)
        .where(eq(courseLessons.id, input.id))
        .limit(1);
      if (!lesson)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Lesson not found.",
        });

      await db.delete(courseLessons).where(eq(courseLessons.id, input.id));
      return { success: true };
    }),

  lessonsReorder: adminProcedure
    .input(
      z.object({
        moduleId: z.number().int().positive(),
        order: z.array(z.number().int().positive()),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      requireDb(db);
      if (!ctx.user || ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
      }

      for (const [index, id] of input.order.entries()) {
        await db
          .update(courseLessons)
          .set({ position: index })
          .where(
            and(
              eq(courseLessons.id, id),
              eq(courseLessons.moduleId, input.moduleId)
            )
          );
      }
      return { success: true };
    }),

  // ---------- Sections ----------
  sectionsCreate: adminProcedure
    .input(
      z.object({
        lessonId: z.number().int().positive(),
        ...sectionInputSchema.shape,
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      requireDb(db);
      if (!ctx.user || ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
      }

      const [lesson] = await db
        .select()
        .from(courseLessons)
        .where(eq(courseLessons.id, input.lessonId))
        .limit(1);
      if (!lesson)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Lesson not found.",
        });

      const lastPosition = await db
        .select({ position: lessonSections.position })
        .from(lessonSections)
        .where(eq(lessonSections.lessonId, input.lessonId))
        .orderBy(desc(lessonSections.position))
        .limit(1);
      const position = (lastPosition[0]?.position ?? -1) + 1;

      const created = await insertAndGet(
        db,
        lessonSections,
        {
          lessonId: input.lessonId,
          heading: input.heading,
          body: input.body,
          callout: input.callout ?? null,
          position,
        },
        lessonSections.id
      );
      return created;
    }),

  sectionsUpdate: adminProcedure
    .input(
      z.object({
        id: z.number().int().positive(),
        heading: z.string().trim().min(1).max(180).optional(),
        body: z.string().optional(),
        callout: z.string().optional(),
        position: z.number().int().min(0).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      requireDb(db);
      if (!ctx.user || ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
      }

      const [section] = await db
        .select()
        .from(lessonSections)
        .where(eq(lessonSections.id, input.id))
        .limit(1);
      if (!section)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Section not found.",
        });

      const changes: Record<string, unknown> = {};
      if (input.heading !== undefined) changes.heading = input.heading;
      if (input.body !== undefined) changes.body = input.body;
      if (input.callout !== undefined) changes.callout = input.callout;
      if (input.position !== undefined) changes.position = input.position;

      await db
        .update(lessonSections)
        .set(changes)
        .where(eq(lessonSections.id, input.id));

      const [updated] = await db
        .select()
        .from(lessonSections)
        .where(eq(lessonSections.id, input.id))
        .limit(1);
      return updated;
    }),

  sectionsDelete: adminProcedure
    .input(z.object({ id: z.number().int().positive() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      requireDb(db);
      if (!ctx.user || ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
      }

      const [section] = await db
        .select()
        .from(lessonSections)
        .where(eq(lessonSections.id, input.id))
        .limit(1);
      if (!section)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Section not found.",
        });

      await db.delete(lessonSections).where(eq(lessonSections.id, input.id));
      return { success: true };
    }),

  sectionsReorder: adminProcedure
    .input(
      z.object({
        lessonId: z.number().int().positive(),
        order: z.array(z.number().int().positive()),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      requireDb(db);
      if (!ctx.user || ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
      }

      for (const [index, id] of input.order.entries()) {
        await db
          .update(lessonSections)
          .set({ position: index })
          .where(
            and(
              eq(lessonSections.id, id),
              eq(lessonSections.lessonId, input.lessonId)
            )
          );
      }
      return { success: true };
    }),

  // ---------- Exercises ----------
  exercisesCreate: adminProcedure
    .input(
      z.object({
        lessonId: z.number().int().positive(),
        ...exerciseInputSchema.shape,
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      requireDb(db);
      if (!ctx.user || ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
      }

      const [lesson] = await db
        .select()
        .from(courseLessons)
        .where(eq(courseLessons.id, input.lessonId))
        .limit(1);
      if (!lesson)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Lesson not found.",
        });

      const lastPosition = await db
        .select({ position: lessonExercises.position })
        .from(lessonExercises)
        .where(eq(lessonExercises.lessonId, input.lessonId))
        .orderBy(desc(lessonExercises.position))
        .limit(1);
      const position = (lastPosition[0]?.position ?? -1) + 1;

      const created = await insertAndGet(
        db,
        lessonExercises,
        {
          lessonId: input.lessonId,
          kind: input.kind,
          prompt: input.prompt,
          items: input.items,
          options: input.options,
          answer: input.answer ?? null,
          position,
        },
        lessonExercises.id
      );
      return created;
    }),

  exercisesUpdate: adminProcedure
    .input(
      z.object({
        id: z.number().int().positive(),
        kind: z.enum(["sequence", "cloze", "match", "judge", "flashcards"]).optional(),
        prompt: z.string().trim().min(1).optional(),
        items: z.array(z.string()).optional(),
        options: z.array(z.string()).optional(),
        answer: z.string().optional(),
        position: z.number().int().min(0).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      requireDb(db);
      if (!ctx.user || ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
      }

      const [exercise] = await db
        .select()
        .from(lessonExercises)
        .where(eq(lessonExercises.id, input.id))
        .limit(1);
      if (!exercise)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Exercise not found.",
        });

      const changes: Record<string, unknown> = {};
      if (input.kind !== undefined) changes.kind = input.kind;
      if (input.prompt !== undefined) changes.prompt = input.prompt;
      if (input.items !== undefined) changes.items = input.items;
      if (input.options !== undefined) changes.options = input.options;
      if (input.answer !== undefined) changes.answer = input.answer;
      if (input.position !== undefined) changes.position = input.position;

      await db
        .update(lessonExercises)
        .set(changes)
        .where(eq(lessonExercises.id, input.id));

      const [updated] = await db
        .select()
        .from(lessonExercises)
        .where(eq(lessonExercises.id, input.id))
        .limit(1);
      return updated;
    }),

  exercisesDelete: adminProcedure
    .input(z.object({ id: z.number().int().positive() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      requireDb(db);
      if (!ctx.user || ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
      }

      const [exercise] = await db
        .select()
        .from(lessonExercises)
        .where(eq(lessonExercises.id, input.id))
        .limit(1);
      if (!exercise)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Exercise not found.",
        });

      await db.delete(lessonExercises).where(eq(lessonExercises.id, input.id));
      return { success: true };
    }),

  // ---------- Quizzes ----------
  quizzesCreate: adminProcedure
    .input(
      z.object({
        lessonId: z.number().int().positive(),
        ...quizInputSchema.shape,
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      requireDb(db);
      if (!ctx.user || ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
      }

      const [lesson] = await db
        .select()
        .from(courseLessons)
        .where(eq(courseLessons.id, input.lessonId))
        .limit(1);
      if (!lesson)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Lesson not found.",
        });

      if (
        input.correctOption < 0 ||
        input.correctOption >= input.options.length
      ) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "correctOption must be a valid index into options.",
        });
      }

      const lastPosition = await db
        .select({ position: lessonQuizzes.position })
        .from(lessonQuizzes)
        .where(eq(lessonQuizzes.lessonId, input.lessonId))
        .orderBy(desc(lessonQuizzes.position))
        .limit(1);
      const position = (lastPosition[0]?.position ?? -1) + 1;

      const created = await insertAndGet(
        db,
        lessonQuizzes,
        {
          lessonId: input.lessonId,
          prompt: input.prompt,
          options: input.options,
          correctOption: input.correctOption,
          explanation: input.explanation ?? null,
          format: input.format,
          position,
        },
        lessonQuizzes.id
      );
      return created;
    }),

  quizzesUpdate: adminProcedure
    .input(
      z.object({
        id: z.number().int().positive(),
        prompt: z.string().trim().min(1).optional(),
        options: z.array(z.string()).min(2).max(6).optional(),
        correctOption: z.number().int().min(0).optional(),
        explanation: z.string().optional(),
        format: z.enum(["mcq", "true_false"]).optional(),
        position: z.number().int().min(0).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      requireDb(db);
      if (!ctx.user || ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
      }

      const [quiz] = await db
        .select()
        .from(lessonQuizzes)
        .where(eq(lessonQuizzes.id, input.id))
        .limit(1);
      if (!quiz)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Quiz not found.",
        });

      const changes: Record<string, unknown> = {};
      if (input.prompt !== undefined) changes.prompt = input.prompt;
      if (input.options !== undefined) changes.options = input.options;
      if (input.correctOption !== undefined)
        changes.correctOption = input.correctOption;
      if (input.explanation !== undefined)
        changes.explanation = input.explanation;
      if (input.format !== undefined) changes.format = input.format;
      if (input.position !== undefined) changes.position = input.position;

      await db
        .update(lessonQuizzes)
        .set(changes)
        .where(eq(lessonQuizzes.id, input.id));

      const [updated] = await db
        .select()
        .from(lessonQuizzes)
        .where(eq(lessonQuizzes.id, input.id))
        .limit(1);
      return updated;
    }),

  quizzesDelete: adminProcedure
    .input(z.object({ id: z.number().int().positive() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      requireDb(db);
      if (!ctx.user || ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
      }

      const [quiz] = await db
        .select()
        .from(lessonQuizzes)
        .where(eq(lessonQuizzes.id, input.id))
        .limit(1);
      if (!quiz)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Quiz not found.",
        });

      await db.delete(lessonQuizzes).where(eq(lessonQuizzes.id, input.id));
      return { success: true };
    }),

  // ---------- Simulations ----------
  simulationsCreate: adminProcedure
    .input(
      z.object({
        lessonId: z.number().int().positive(),
        ...simulationInputSchema.shape,
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      requireDb(db);
      if (!ctx.user || ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
      }

      const [lesson] = await db
        .select()
        .from(courseLessons)
        .where(eq(courseLessons.id, input.lessonId))
        .limit(1);
      if (!lesson)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Lesson not found.",
        });

      const lastPosition = await db
        .select({ position: lessonSimulations.position })
        .from(lessonSimulations)
        .where(eq(lessonSimulations.lessonId, input.lessonId))
        .orderBy(desc(lessonSimulations.position))
        .limit(1);
      const position = (lastPosition[0]?.position ?? -1) + 1;

      const created = await insertAndGet(
        db,
        lessonSimulations,
        {
          lessonId: input.lessonId,
          prompt: input.prompt,
          options: input.options,
          feedback: input.feedback,
          position,
        },
        lessonSimulations.id
      );
      return created;
    }),

  simulationsUpdate: adminProcedure
    .input(
      z.object({
        id: z.number().int().positive(),
        prompt: z.string().trim().min(1).optional(),
        options: z.array(z.string()).min(2).optional(),
        feedback: z.array(z.string()).min(2).optional(),
        position: z.number().int().min(0).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      requireDb(db);
      if (!ctx.user || ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
      }

      const [simulation] = await db
        .select()
        .from(lessonSimulations)
        .where(eq(lessonSimulations.id, input.id))
        .limit(1);
      if (!simulation)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Simulation not found.",
        });

      const changes: Record<string, unknown> = {};
      if (input.prompt !== undefined) changes.prompt = input.prompt;
      if (input.options !== undefined) changes.options = input.options;
      if (input.feedback !== undefined) changes.feedback = input.feedback;
      if (input.position !== undefined) changes.position = input.position;

      await db
        .update(lessonSimulations)
        .set(changes)
        .where(eq(lessonSimulations.id, input.id));

      const [updated] = await db
        .select()
        .from(lessonSimulations)
        .where(eq(lessonSimulations.id, input.id))
        .limit(1);
      return updated;
    }),

  simulationsDelete: adminProcedure
    .input(z.object({ id: z.number().int().positive() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      requireDb(db);
      if (!ctx.user || ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
      }

      const [simulation] = await db
        .select()
        .from(lessonSimulations)
        .where(eq(lessonSimulations.id, input.id))
        .limit(1);
      if (!simulation)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Simulation not found.",
        });

      await db.delete(lessonSimulations).where(eq(lessonSimulations.id, input.id));
      return { success: true };
    }),

  // ---------- Learner consumption ----------
  coursesGet: publicProcedure
    .input(courseSlugSchema)
    .query(async ({ input: courseSlug }) => {
      const db = await getDb();
      requireDb(db);

      const [course] = await db
        .select()
        .from(catalogItems)
        .where(
          and(
            eq(catalogItems.slug, courseSlug),
            eq(catalogItems.itemType, "course")
          )
        )
        .limit(1);
      if (!course)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Course not found.",
        });

      if (!course.published)
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "This course is not published.",
        });

      const modules = await db
        .select()
        .from(courseModules)
        .where(eq(courseModules.courseSlug, courseSlug))
        .orderBy(asc(courseModules.position), asc(courseModules.id));

      const modulesWithLessons = await Promise.all(
        modules.map(async module => {
          const lessons = await db
            .select()
            .from(courseLessons)
            .where(eq(courseLessons.moduleId, module.id))
            .orderBy(asc(courseLessons.position), asc(courseLessons.id));
          return { ...module, lessons };
        })
      );

      return { course, modules: modulesWithLessons };
    }),

  lessonsGet: publicProcedure
    .input(z.object({ lessonId: z.number().int().positive() }))
    .query(async ({ input: { lessonId } }) => {
      const db = await getDb();
      requireDb(db);

      const [lesson] = await db
        .select()
        .from(courseLessons)
        .where(eq(courseLessons.id, lessonId))
        .limit(1);
      if (!lesson)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Lesson not found.",
        });

      const [module] = await db
        .select()
        .from(courseModules)
        .where(eq(courseModules.id, lesson.moduleId))
        .limit(1);
      if (!module)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Module not found.",
        });

      const [course] = await db
        .select()
        .from(catalogItems)
        .where(eq(catalogItems.slug, module.courseSlug))
        .limit(1);
      if (!course || !course.published)
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "This course is not published.",
        });

      const sections = await db
        .select()
        .from(lessonSections)
        .where(eq(lessonSections.lessonId, lessonId))
        .orderBy(asc(lessonSections.position), asc(lessonSections.id));
      const exercises = await db
        .select()
        .from(lessonExercises)
        .where(eq(lessonExercises.lessonId, lessonId))
        .orderBy(asc(lessonExercises.position), asc(lessonExercises.id));
      const quizzes = await db
        .select()
        .from(lessonQuizzes)
        .where(eq(lessonQuizzes.lessonId, lessonId))
        .orderBy(asc(lessonQuizzes.position), asc(lessonQuizzes.id));
      const simulations = await db
        .select()
        .from(lessonSimulations)
        .where(eq(lessonSimulations.lessonId, lessonId))
        .orderBy(asc(lessonSimulations.position), asc(lessonSimulations.id));

      return { lesson, module, course, sections, exercises, quizzes, simulations };
    }),

  // ---------- Learner progress & assessment ----------

  progressRecord: protectedProcedure
    .input(
      z.object({
        lessonId: z.number().int().positive(),
        courseSlug: courseSlugSchema,
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      requireDb(db);
      if (!ctx.user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Sign in to record progress.",
        });
      }

      const [enrollment] = await db
        .select({ id: courseLearnerEnrollments.id })
        .from(courseLearnerEnrollments)
        .where(
          and(
            eq(courseLearnerEnrollments.userOpenId, ctx.user.openId),
            eq(courseLearnerEnrollments.courseSlug, input.courseSlug)
          )
        )
        .limit(1);
      if (!enrollment)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "You are not enrolled in this course.",
        });

      // Payment gating: ensure the learner's stage covers this lesson's module.
      const [lesson] = await db
        .select({ moduleId: courseLessons.moduleId })
        .from(courseLessons)
        .where(eq(courseLessons.id, input.lessonId))
        .limit(1);
      if (!lesson)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Lesson not found.",
        });

      const modules = await db
        .select()
        .from(courseModules)
        .where(eq(courseModules.courseSlug, input.courseSlug))
        .orderBy(asc(courseModules.position), asc(courseModules.id));
      const moduleIndex = modules.findIndex(m => m.id === lesson.moduleId);
      const requiredStage = requiredPaymentStageForModule(
        moduleIndex,
        modules.length
      );

      const hasAccess = await hasCourseAccessGrant(
        ctx.user.openId,
        input.courseSlug
      );
      const bypass = canBypassCoursePayment({ hasAccessGrant: hasAccess });

      if (requiredStage > 0 && !bypass) {
        const stage = await db
          .select({ paymentStatus: coursePaymentStages.paymentStatus })
          .from(coursePaymentStages)
          .where(
            and(
              eq(coursePaymentStages.enrollmentId, enrollment.id),
              eq(coursePaymentStages.stage, requiredStage)
            )
          )
          .limit(1);
        if (!stage?.[0] || stage[0].paymentStatus !== "paid") {
          throw new TRPCError({
            code: "PAYMENT_REQUIRED",
            message: `Complete payment stage ${requiredStage} before accessing this lesson.`,
          });
        }
      }

      await db
        .insert(courseLessonProgress)
        .values({
          enrollmentId: enrollment.id,
          lessonId: String(input.lessonId),
        })
        .onDuplicateKeyUpdate({ set: { completedAt: new Date() } });

      return { lessonId: input.lessonId, recorded: true };
    }),

  quizSubmit: protectedProcedure
    .input(
      z.object({
        lessonId: z.number().int().positive(),
        courseSlug: courseSlugSchema,
        answers: z.array(z.number().int().min(0)),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      requireDb(db);
      if (!ctx.user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Sign in to submit a quiz.",
        });
      }

      const [quiz] = await db
        .select()
        .from(lessonQuizzes)
        .where(eq(lessonQuizzes.lessonId, input.lessonId))
        .limit(1);
      if (!quiz)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Quiz not found for this lesson.",
        });

      const [lesson] = await db
        .select({ moduleId: courseLessons.moduleId })
        .from(courseLessons)
        .where(eq(courseLessons.id, input.lessonId))
        .limit(1);
      const moduleId = lesson ? String(lesson.moduleId) : "";

      // Payment gating: ensure the learner's stage covers this lesson's module.
      const modules = await db
        .select()
        .from(courseModules)
        .where(eq(courseModules.courseSlug, input.courseSlug))
        .orderBy(asc(courseModules.position), asc(courseModules.id));
      const moduleIndex = lesson
        ? modules.findIndex(m => m.id === lesson.moduleId)
        : -1;
      const requiredStage =
        moduleIndex >= 0
          ? requiredPaymentStageForModule(moduleIndex, modules.length)
          : 0;

      const hasAccess = await hasCourseAccessGrant(
        ctx.user.openId,
        input.courseSlug
      );
      const bypass = canBypassCoursePayment({ hasAccessGrant: hasAccess });

      if (requiredStage > 0 && !bypass) {
        const [enrollmentCheck] = await db
          .select({ id: courseLearnerEnrollments.id })
          .from(courseLearnerEnrollments)
          .where(
            and(
              eq(courseLearnerEnrollments.userOpenId, ctx.user.openId),
              eq(courseLearnerEnrollments.courseSlug, input.courseSlug)
            )
          )
          .limit(1);
        if (enrollmentCheck) {
          const stage = await db
            .select({ paymentStatus: coursePaymentStages.paymentStatus })
            .from(coursePaymentStages)
            .where(
              and(
                eq(coursePaymentStages.enrollmentId, enrollmentCheck.id),
                eq(coursePaymentStages.stage, requiredStage)
              )
            )
            .limit(1);
          if (!stage?.[0] || stage[0].paymentStatus !== "paid") {
            throw new TRPCError({
              code: "PAYMENT_REQUIRED",
              message: `Complete payment stage ${requiredStage} before taking this quiz.`,
            });
          }
        }
      }

      const selected = input.answers[quiz.position];
      const correct = selected === quiz.correctOption ? 1 : 0;
      const passed = correct === 1;

      const [enrollment] = await db
        .select({ id: courseLearnerEnrollments.id })
        .from(courseLearnerEnrollments)
        .where(
          and(
            eq(courseLearnerEnrollments.userOpenId, ctx.user.openId),
            eq(courseLearnerEnrollments.courseSlug, input.courseSlug)
          )
        )
        .limit(1);

      if (enrollment) {
        await db.insert(courseQuizAttempts).values({
          enrollmentId: enrollment.id,
          moduleId,
          score: correct,
          passed,
          answers: input.answers,
        });
      }

      return {
        lessonId: input.lessonId,
        score: correct,
        passed,
        correctOption: quiz.correctOption,
        explanation: quiz.explanation ?? null,
      };
    }),

  // ---------- Learner resume & adaptive next-step ----------

  resume: protectedProcedure
    .input(z.object({ courseSlug: courseSlugSchema }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      requireDb(db);
      if (!ctx.user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Sign in to view your course position.",
        });
      }

      const [enrollment] = await db
        .select({ id: courseLearnerEnrollments.id })
        .from(courseLearnerEnrollments)
        .where(
          and(
            eq(courseLearnerEnrollments.userOpenId, ctx.user.openId),
            eq(courseLearnerEnrollments.courseSlug, input.courseSlug)
          )
        )
        .limit(1);
      if (!enrollment)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "You are not enrolled in this course.",
        });

      const position = await getCourseActivePosition(enrollment.id);

      const modules = await db
        .select()
        .from(courseModules)
        .where(eq(courseModules.courseSlug, input.courseSlug))
        .orderBy(asc(courseModules.position), asc(courseModules.id));

      const moduleLessons: Array<{
        id: number;
        moduleId: number;
        moduleTitle: string;
        modulePosition: number;
        title: string;
        position: number;
      }> = [];
      for (const module of modules) {
        const lessons = await db
          .select()
          .from(courseLessons)
          .where(eq(courseLessons.moduleId, module.id))
          .orderBy(asc(courseLessons.position), asc(courseLessons.id));
        for (const lesson of lessons) {
          moduleLessons.push({
            id: lesson.id,
            moduleId: module.id,
            moduleTitle: module.title,
            modulePosition: module.position,
            title: lesson.title,
            position: lesson.position,
          });
        }
      }

      const activeLesson =
        position && position.lessonId
          ? moduleLessons.find(l => String(l.id) === position.lessonId) ??
            null
          : null;

      return {
        enrollmentId: enrollment.id,
        courseSlug: input.courseSlug,
        moduleIndex: position?.moduleIndex ?? 0,
        lessonId: activeLesson ? activeLesson.id : null,
        activeLesson,
      };
    }),

  pathNext: protectedProcedure
    .input(z.object({ courseSlug: courseSlugSchema }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      requireDb(db);
      if (!ctx.user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Sign in to continue your course.",
        });
      }

      const [enrollment] = await db
        .select({ id: courseLearnerEnrollments.id })
        .from(courseLearnerEnrollments)
        .where(
          and(
            eq(courseLearnerEnrollments.userOpenId, ctx.user.openId),
            eq(courseLearnerEnrollments.courseSlug, input.courseSlug)
          )
        )
        .limit(1);
      if (!enrollment)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "You are not enrolled in this course.",
        });

      const position = await getCourseActivePosition(enrollment.id);

      const modules = await db
        .select()
        .from(courseModules)
        .where(eq(courseModules.courseSlug, input.courseSlug))
        .orderBy(asc(courseModules.position), asc(courseModules.id));

      const allLessons: Array<{
        id: number;
        moduleId: number;
        moduleTitle: string;
        modulePosition: number;
        title: string;
        position: number;
      }> = [];
      for (const module of modules) {
        const lessons = await db
          .select()
          .from(courseLessons)
          .where(eq(courseLessons.moduleId, module.id))
          .orderBy(asc(courseLessons.position), asc(courseLessons.id));
        for (const lesson of lessons) {
          allLessons.push({
            id: lesson.id,
            moduleId: module.id,
            moduleTitle: module.title,
            modulePosition: module.position,
            title: lesson.title,
            position: lesson.position,
          });
        }
      }

      const completed = await db
        .select({ lessonId: courseLessonProgress.lessonId })
        .from(courseLessonProgress)
        .where(eq(courseLessonProgress.enrollmentId, enrollment.id));
      const completedIds = new Set(completed.map(row => row.lessonId));

      // Latest quiz attempt per module, to detect adaptive retry needs.
      // course_quiz_attempts stores moduleId (not lessonId), so retry targets
      // the first incomplete lesson inside a module whose latest quiz failed.
      const attempts = await db
        .select()
        .from(courseQuizAttempts)
        .where(eq(courseQuizAttempts.enrollmentId, enrollment.id))
        .orderBy(desc(courseQuizAttempts.createdAt));
      const failedModuleIds = new Set<string>();
      for (const attempt of attempts) {
        if (!attempt.passed) failedModuleIds.add(String(attempt.moduleId));
      }

      const totalLessons = allLessons.length;
      const completedCount = allLessons.filter(l => completedIds.has(String(l.id))).length;

      let next: { id: number; moduleId: number; moduleTitle: string; title: string; modulePosition: number; position: number } | null = null;
      let reason: "resume" | "retry" | "next" | "complete" = "complete";

      // 1. Resume: active position lesson that isn't yet completed.
      if (position?.lessonId) {
        const resumeLesson = allLessons.find(l => String(l.id) === position.lessonId);
        if (resumeLesson && !completedIds.has(String(resumeLesson.id))) {
          next = resumeLesson;
          reason = "resume";
        }
      }

      // 2. Adaptive retry: first incomplete lesson inside a module whose quiz failed.
      if (!next) {
        next =
          allLessons.find(
            l => failedModuleIds.has(String(l.moduleId)) && !completedIds.has(String(l.id))
          ) ?? null;
        if (next) reason = "retry";
      }

      // 3. Next: first incomplete lesson in module order.
      if (!next) {
        next =
          allLessons.find(l => !completedIds.has(String(l.id))) ?? null;
        reason = next ? "next" : "complete";
      }

      return {
        courseSlug: input.courseSlug,
        enrollmentId: enrollment.id,
        moduleIndex: position?.moduleIndex ?? (next ? next.modulePosition : 0),
        lessonId: next ? next.id : null,
        lessonTitle: next ? next.title : null,
        moduleTitle: next ? next.moduleTitle : null,
        reason,
        completedCount,
        totalLessons,
        completed: totalLessons > 0 && completedCount === totalLessons,
      };
    }),

  // ---------- Learner course recommendations (goal-driven) ----------

  recommendations: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    requireDb(db);
    if (!ctx.user) {
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message: "Sign in to see course recommendations.",
      });
    }

    const profile = await getUserProfile(ctx.user.openId);
    const learningGoals = (Array.isArray(profile?.learningGoals)
      ? profile.learningGoals
      : []) as LearningGoal[];

    const enrollments = await db
      .select({ courseSlug: courseLearnerEnrollments.courseSlug })
      .from(courseLearnerEnrollments)
      .where(eq(courseLearnerEnrollments.userOpenId, ctx.user.openId));
    const completed = new Set(enrollments.map(row => row.courseSlug));

    type RecommendationItem = {
      slug: string;
      title: string;
      reason: string;
      difficulty: CourseDifficulty;
      goalMatches: LearningGoal[];
    };

    let recommendations: RecommendationItem[] = [];

    // Prefer psychometric-report-based recommendations when a paid report exists.
    if (ctx.user.email) {
      const history = await getUserAssessmentHistory(ctx.user.email);
      const latestPaid = history.find(
        attempt => attempt.paymentStatus === "paid" && attempt.report
      );
      if (latestPaid?.report) {
        const report = latestPaid.report as PsychometricReport;
        recommendations = getPsychometricCourseRecommendations(
          {
            testSlug: report.testSlug,
            domains: report.domains ?? [],
          },
          Array.from(completed),
          learningGoals as LearningGoal[]
        );
      }
    }

    // Supplement with goal-matched catalog courses not already recommended.
    if (learningGoals.length > 0) {
      const goalSet = new Set(learningGoals);
      const goalKeywords: Record<string, string[]> = {
        leadership: ["lead", "leader", "leadership", "influence", "presence"],
        "career-transition": ["career", "employability", "entrepreneur", "transition"],
        communication: ["communication", "presentation", "public-speaking", "relationship", "conflict", "negotiation"],
        productivity: ["productivity", "time-management", "discipline", "growth-mindset", "self-discovery"],
        "emotional-intelligence": ["emotional-intelligence", "resilience", "wellbeing"],
        entrepreneurship: ["entrepreneur", "business", "innovation", "creativity"],
        "critical-thinking": ["critical-thinking", "decision-making", "problem-solving"],
        "digital-confidence": ["digital", "ai", "generative-ai", "prompt"],
      };

      const catalogMatches = courseCatalog
        .filter(course => !completed.has(course.slug))
        .map(course => {
          const haystack = `${course.title} ${course.description} ${course.modules.map(m => m.title).join(" ")}`.toLowerCase();
          const matchedGoals = learningGoals.filter(goal =>
            (goalKeywords[goal] ?? []).some(keyword => haystack.includes(keyword))
          );
          return { course, matchedGoals };
        })
        .filter(item => item.matchedGoals.length > 0)
        .sort((a, b) => b.matchedGoals.length - a.matchedGoals.length)
        .slice(0, 6)
        .map(item => ({
          slug: item.course.slug,
          title: item.course.title,
          reason: `Matches your ${item.matchedGoals.map(g => g.replaceAll("-", " ")).join(" and ")} goal${item.matchedGoals.length > 1 ? "s" : ""}.`,
          difficulty: "applied" as CourseDifficulty,
          goalMatches: item.matchedGoals,
        }));

      const already = new Set(recommendations.map(r => r.slug));
      recommendations = [
        ...recommendations,
        ...catalogMatches.filter(r => !already.has(r.slug)),
      ].slice(0, 8);
    }

    return {
      learningGoals,
      completedCount: completed.size,
      recommendations,
    };
  }),

  // ---------- Learner course completion & certificate (DB courses) ----------

  courseState: protectedProcedure
    .input(z.object({ courseSlug: courseSlugSchema }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      requireDb(db);
      if (!ctx.user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Sign in to view your course progress.",
        });
      }

      const [enrollment] = await db
        .select()
        .from(courseLearnerEnrollments)
        .where(
          and(
            eq(courseLearnerEnrollments.userOpenId, ctx.user.openId),
            eq(courseLearnerEnrollments.courseSlug, input.courseSlug)
          )
        )
        .limit(1);
      if (!enrollment)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "You are not enrolled in this course.",
        });

      const modules = await db
        .select()
        .from(courseModules)
        .where(eq(courseModules.courseSlug, input.courseSlug))
        .orderBy(asc(courseModules.position), asc(courseModules.id));

      const allLessons: Array<{ id: number; title: string; position: number }> = [];
      for (const module of modules) {
        const lessons = await db
          .select()
          .from(courseLessons)
          .where(eq(courseLessons.moduleId, module.id))
          .orderBy(asc(courseLessons.position), asc(courseLessons.id));
        for (const lesson of lessons) {
          allLessons.push({ id: lesson.id, title: lesson.title, position: lesson.position });
        }
      }

      const progress = await db
        .select({ lessonId: courseLessonProgress.lessonId })
        .from(courseLessonProgress)
        .where(eq(courseLessonProgress.enrollmentId, enrollment.id));
      const completedIds = new Set(progress.map(row => row.lessonId));

      const attempts = await db
        .select({ moduleId: courseQuizAttempts.moduleId, passed: courseQuizAttempts.passed })
        .from(courseQuizAttempts)
        .where(eq(courseQuizAttempts.enrollmentId, enrollment.id));
      const passedModuleIds = new Set(
        attempts.filter(a => a.passed).map(a => String(a.moduleId))
      );

      const [certificate] = await db
        .select()
        .from(courseCertificates)
        .where(eq(courseCertificates.enrollmentId, enrollment.id))
        .orderBy(desc(courseCertificates.createdAt))
        .limit(1);

      const completedCount = allLessons.filter(l => completedIds.has(String(l.id))).length;
      const isComplete = allLessons.length > 0 && completedCount === allLessons.length;

      return {
        enrollmentId: enrollment.id,
        courseSlug: input.courseSlug,
        totalLessons: allLessons.length,
        completedCount,
        isComplete,
        completedLessonIds: allLessons
          .filter(l => completedIds.has(String(l.id)))
          .map(l => l.id),
        passedModuleIds: Array.from(passedModuleIds),
        certificate: certificate
          ? {
              certificateNumber: certificate.certificateNumber,
              status: certificate.status,
              createdAt: certificate.createdAt,
              fileUrl: certificate.fileUrl ?? undefined,
            }
          : null,
      };
    }),

  completeCourse: protectedProcedure
    .input(z.object({ courseSlug: courseSlugSchema }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      requireDb(db);
      if (!ctx.user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Sign in to complete your course.",
        });
      }

      const [enrollment] = await db
        .select({ id: courseLearnerEnrollments.id })
        .from(courseLearnerEnrollments)
        .where(
          and(
            eq(courseLearnerEnrollments.userOpenId, ctx.user.openId),
            eq(courseLearnerEnrollments.courseSlug, input.courseSlug)
          )
        )
        .limit(1);
      if (!enrollment)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "You are not enrolled in this course.",
        });

      const modules = await db
        .select()
        .from(courseModules)
        .where(eq(courseModules.courseSlug, input.courseSlug))
        .orderBy(asc(courseModules.position), asc(courseModules.id));

      const allLessons: Array<{ id: number; title: string }> = [];
      for (const module of modules) {
        const lessons = await db
          .select()
          .from(courseLessons)
          .where(eq(courseLessons.moduleId, module.id))
          .orderBy(asc(courseLessons.position), asc(courseLessons.id));
        for (const lesson of lessons) {
          allLessons.push({ id: lesson.id, title: lesson.title });
        }
      }

      const progress = await db
        .select({ lessonId: courseLessonProgress.lessonId })
        .from(courseLessonProgress)
        .where(eq(courseLessonProgress.enrollmentId, enrollment.id));
      const completedIds = new Set(progress.map(row => row.lessonId));
      const incomplete = allLessons.filter(l => !completedIds.has(String(l.id)));
      if (incomplete.length > 0) {
        throw new TRPCError({
          code: "PRECONDITION_FAILED",
          message: `Complete all ${allLessons.length} lessons before requesting a certificate (${allLessons.length - incomplete.length}/${allLessons.length} complete).`,
        });
      }

      const [existing] = await db
        .select()
        .from(courseCertificates)
        .where(eq(courseCertificates.enrollmentId, enrollment.id))
        .limit(1);
      if (existing) {
        return {
          certificateNumber: existing.certificateNumber,
          certificateSvg: null,
          alreadyIssued: true as const,
        };
      }

      const profile = await getUserProfile(ctx.user.openId);
      const course = await db
        .select({ title: catalogItems.title, strapline: catalogItems.strapline })
        .from(catalogItems)
        .where(
          and(
            eq(catalogItems.slug, input.courseSlug),
            eq(catalogItems.itemType, "course")
          )
        )
        .limit(1);

      const certificateNumber = `PIQ-${new Date().getFullYear()}-${randomUUID()
        .replace(/-/g, "")
        .slice(0, 10)
        .toUpperCase()}`;
      const originHeader = ctx.req?.headers?.origin;
      const origin =
        typeof originHeader === "string" ? originHeader : PUBLISHED_SITE_ORIGIN;
      const verificationUrl = `${origin}/verify/certificate?certificate=${encodeURIComponent(certificateNumber)}`;

      const certificateSettings = await getAdminCertificateSettings(
        ENV.ownerOpenId || ctx.user.openId
      );

      const certificateSvg = renderCourseCertificateSvg({
        recipientName: profile?.name ?? ctx.user.name ?? ctx.user.openId,
        recipientEmail: ctx.user.email ?? undefined,
        courseTitle: course[0]?.title ?? input.courseSlug,
        certificateNumber,
        issuedOn: new Date(),
        verificationUrl,
        trainerName: certificateSettings.trainerName,
        trainerTitle: certificateSettings.trainerTitle,
        signatureDataUri: certificateSettings.signatureDataUri,
      });

      await createCourseCertificate({
        enrollmentId: enrollment.id,
        recipientName: profile?.name ?? ctx.user.name ?? ctx.user.openId,
        courseTitle: course[0]?.title ?? input.courseSlug,
        certificateNumber,
      });

      return {
        certificateNumber,
        certificateSvg,
        alreadyIssued: false as const,
      };
    }),

  // ---------- Learner enrollment & payment gating (DB courses) ----------

  enroll: protectedProcedure
    .input(z.object({ courseSlug: courseSlugSchema }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      requireDb(db);
      if (!ctx.user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Sign in to enroll in this course.",
        });
      }

      const [course] = await db
        .select({ id: catalogItems.id, title: catalogItems.title })
        .from(catalogItems)
        .where(
          and(
            eq(catalogItems.slug, input.courseSlug),
            eq(catalogItems.itemType, "course")
          )
        )
        .limit(1);
      if (!course)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Course not found.",
        });

      const existing = await db
        .select({ id: courseLearnerEnrollments.id })
        .from(courseLearnerEnrollments)
        .where(
          and(
            eq(courseLearnerEnrollments.userOpenId, ctx.user.openId),
            eq(courseLearnerEnrollments.courseSlug, input.courseSlug)
          )
        )
        .limit(1);
      if (existing)
        throw new TRPCError({
          code: "CONFLICT",
          message: "You are already enrolled in this course.",
        });

      const modules = await db
        .select()
        .from(courseModules)
        .where(eq(courseModules.courseSlug, input.courseSlug))
        .orderBy(asc(courseModules.position), asc(courseModules.id));
      let totalLessons = 0;
      for (const module of modules) {
        const lessonCount = await db
          .select({ id: courseLessons.id })
          .from(courseLessons)
          .where(eq(courseLessons.moduleId, module.id));
        totalLessons += lessonCount.length;
      }

      const snapshot = {
        courseVersion: `m${modules.length}-l${totalLessons}`,
        totalLessons,
      };

      const stageAmounts = modules.length >= 7
        ? [0, Math.round(COURSE_PRICE_KES / 2), Math.round(COURSE_PRICE_KES / 2)]
        : [0, Math.round(COURSE_PRICE_KES / 3), Math.round(COURSE_PRICE_KES / 3), COURSE_PRICE_KES - Math.round(COURSE_PRICE_KES / 3) * 2];

      const result = await db.insert(courseLearnerEnrollments).values({
        userOpenId: ctx.user.openId,
        courseSlug: input.courseSlug,
        name: ctx.user.name ?? "",
        email: ctx.user.email ?? "",
        courseVersion: snapshot.courseVersion,
        totalLessonsAtEnrolment: snapshot.totalLessons,
      });
      const enrollmentId = Number(result[0].insertId);

      await db.insert(coursePaymentStages).values(
        stageAmounts.map((amountKes, index) => ({
          enrollmentId,
          stage: index + 1,
          amountKes,
          paymentStatus: amountKes === 0 ? "paid" : "pending",
        }))
      );

      return {
        enrollmentId,
        courseSlug: input.courseSlug,
        totalLessons: snapshot.totalLessons,
        stages: stageAmounts.map((amountKes, index) => ({
          stage: index + 1,
          amountKes,
          paymentStatus: amountKes === 0 ? "paid" : "pending",
        })),
      };
    }),

  enrollmentState: protectedProcedure
    .input(z.object({ courseSlug: courseSlugSchema }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      requireDb(db);
      if (!ctx.user) {
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Sign in to view your enrollment state.",
        });
      }

      const [enrollment] = await db
        .select()
        .from(courseLearnerEnrollments)
        .where(
          and(
            eq(courseLearnerEnrollments.userOpenId, ctx.user.openId),
            eq(courseLearnerEnrollments.courseSlug, input.courseSlug)
          )
        )
        .limit(1);
      if (!enrollment)
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "You are not enrolled in this course.",
        });

      const stages = await db
        .select()
        .from(coursePaymentStages)
        .where(eq(coursePaymentStages.enrollmentId, enrollment.id))
        .orderBy(asc(coursePaymentStages.stage));

      const modules = await db
        .select()
        .from(courseModules)
        .where(eq(courseModules.courseSlug, input.courseSlug))
        .orderBy(asc(courseModules.position), asc(courseModules.id));

      const hasAccess = await hasCourseAccessGrant(
        ctx.user.openId,
        input.courseSlug
      );
      const bypass = canBypassCoursePayment({ hasAccessGrant: hasAccess });
      const paidStages = stages.filter(s => s.paymentStatus === "paid").length;

      return {
        enrollmentId: enrollment.id,
        courseSlug: input.courseSlug,
        name: enrollment.name,
        email: enrollment.email,
        totalModules: modules.length,
        stages: stages.map(s => ({
          stage: s.stage,
          amountKes: s.amountKes,
          paymentStatus: s.paymentStatus,
          paystackReference: s.paystackReference ?? undefined,
        })),
        paidStages,
        hasAccessGrant: hasAccess,
        canBypassPayment: bypass,
        canAccess: bypass || paidStages > 0,
      };
    }),

  // content snapshot import placeholder (TypeScript -> DB)
  import: adminProcedure
    .input(
      z.object({
        courseSlug: courseSlugSchema,
        content: z.any(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      requireDb(db);
      if (!ctx.user || ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
      }
      // Full import implemented by the content import script (Phase 1.8).
      return { courseSlug: input.courseSlug, imported: 0 };
    }),

  auditLog: adminProcedure.query(async () => {
    const db = await getDb();
    requireDb(db);

    const rows = await db
      .select({
        id: courseContentVersions.id,
        courseSlug: courseContentVersions.courseSlug,
        version: courseContentVersions.version,
        publishedByOpenId: courseContentVersions.publishedByOpenId,
        publishedByName: courseContentVersions.publishedByName,
        publishedAt: courseContentVersions.publishedAt,
        isActive: courseContentVersions.isActive,
      })
      .from(courseContentVersions)
      .orderBy(desc(courseContentVersions.publishedAt))
      .limit(100);

    return rows;
  }),
});
