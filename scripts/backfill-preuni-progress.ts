/**
 * Backfill legacy Pre-University Mentorship progress into the catalog
 * course-progress table so completions recorded under the legacy id scheme
 * (`pre-uni-m{n}-lesson-{n}`) count toward catalog completion
 * (`pre-university-mentorship-module-{n}-lesson-{n}`) and certificates.
 *
 * Safe to run repeatedly: inserts only missing rows and only upgrades
 * payment-stage/snapshot state — it never deletes or rewrites progress.
 *
 * Usage:
 *   npx tsx scripts/backfill-preuni-progress.ts           # dry run (plan only)
 *   npx tsx scripts/backfill-preuni-progress.ts --apply   # write changes
 */
import "dotenv/config";
import { and, eq } from "drizzle-orm";
import { getDb, getOrCreateCourseEnrollment } from "../server/db";
import {
  courseLearnerEnrollments,
  courseLessonProgress,
  coursePaymentStages,
  preUniMentorshipEnrollments,
  preUniMentorshipLessonProgress,
  preUniMentorshipPaymentStages,
} from "../drizzle/schema";
import { courseCatalog } from "../shared/courseCatalog";
import {
  catalogLessonId,
  courseSnapshot,
  parseLessonRef,
} from "../shared/courseProgressIds";

const SLUG = "pre-university-mentorship";
const STAGE_UNLOCK_THRESHOLDS = [1, 4, 6]; // stages unlock modules 1-2, 3-5, 6-7 (0-based max index)
const APPLY = process.argv.includes("--apply");

async function main() {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  const course = courseCatalog.find(entry => entry.slug === SLUG);
  if (!course) throw new Error(`Catalog course not found: ${SLUG}`);
  const snapshot = courseSnapshot(course.modules);

  const legacyEnrollments = await db.select().from(preUniMentorshipEnrollments);
  const legacyProgress = await db
    .select()
    .from(preUniMentorshipLessonProgress);
  const legacyStages = await db
    .select()
    .from(preUniMentorshipPaymentStages);
  const catalogEnrollments = await db
    .select()
    .from(courseLearnerEnrollments)
    .where(eq(courseLearnerEnrollments.courseSlug, SLUG));
  const catalogProgress = await db.select().from(courseLessonProgress);
  const catalogStages = await db.select().from(coursePaymentStages);
  const allCatalogEnrollments = await db
    .select()
    .from(courseLearnerEnrollments);

  const catalogByUser = new Map(
    catalogEnrollments.map(row => [row.userOpenId, row]),
  );
  const catalogProgressByEnrollment = new Map<number, Set<string>>();
  for (const row of catalogProgress) {
    const set =
      catalogProgressByEnrollment.get(row.enrollmentId) ?? new Set<string>();
    set.add(row.lessonId);
    catalogProgressByEnrollment.set(row.enrollmentId, set);
  }
  const catalogStagesByEnrollment = new Map<number, typeof catalogStages>();
  for (const row of catalogStages) {
    const list = catalogStagesByEnrollment.get(row.enrollmentId) ?? [];
    list.push(row);
    catalogStagesByEnrollment.set(row.enrollmentId, list);
  }

  let enrollmentsToCreate = 0;
  let lessonRowsToInsert = 0;
  let stageUpgrades = 0;
  let snapshotsToSet = 0;

  for (const legacy of legacyEnrollments) {
    const existingCatalog = catalogByUser.get(legacy.userOpenId);
    const catalogEnrollmentId = existingCatalog?.id ?? null;
    if (!catalogEnrollmentId) enrollmentsToCreate++;

    // Lessons: map legacy completions to catalog ids, insert only missing.
    const existingLessonIds =
      (catalogEnrollmentId &&
        catalogProgressByEnrollment.get(catalogEnrollmentId)) ||
      new Set<string>();
    const missingLessons: Array<{ lessonId: string; completedAt: Date }> = [];
    for (const row of legacyProgress.filter(
      p => p.enrollmentId === legacy.id,
    )) {
      const ref = parseLessonRef(row.lessonId) ?? {
        moduleIndex: row.moduleIndex,
        lessonIndex: row.lessonIndex,
      };
      const catalogId = catalogLessonId(SLUG, ref);
      if (!existingLessonIds.has(catalogId)) {
        missingLessons.push({
          lessonId: catalogId,
          completedAt: row.completedAt,
        });
        existingLessonIds.add(catalogId);
      }
    }
    lessonRowsToInsert += missingLessons.length;

    // Stages: catalog stage is paid when a paid legacy stage unlocked at
    // least as far.
    const legacyPaidUnlockedMax = Math.max(
      0,
      ...legacyStages
        .filter(
          s => s.enrollmentId === legacy.id && s.paymentStatus === "paid",
        )
        .map(s => s.unlockedModule),
    );
    const plannedPaidStages = STAGE_UNLOCK_THRESHOLDS.map(
      threshold => legacyPaidUnlockedMax >= threshold,
    );
    const existingStageRows = catalogEnrollmentId
      ? (catalogStagesByEnrollment.get(catalogEnrollmentId) ?? [])
      : [];
    plannedPaidStages.forEach((paid, index) => {
      if (!paid) return;
      const current = existingStageRows.find(s => s.stage === index + 1);
      if (current?.paymentStatus !== "paid") stageUpgrades++;
    });

    if (existingCatalog?.totalLessonsAtEnrolment == null) snapshotsToSet++;

    console.log(
      `user ${legacy.userOpenId}: legacyLessons=${legacyProgress.filter(p => p.enrollmentId === legacy.id).length} ` +
        `catalogEnrollment=${catalogEnrollmentId ?? "CREATE"} ` +
        `missingLessons=${missingLessons.length} paidStages=${plannedPaidStages.map(p => (p ? "paid" : "pending")).join("/")} ` +
        `snapshot=${existingCatalog?.totalLessonsAtEnrolment ?? "SET"}`,
    );

    if (!APPLY) continue;

    const catalogEnrollment =
      existingCatalog ??
      (await getOrCreateCourseEnrollment({
        userOpenId: legacy.userOpenId,
        courseSlug: SLUG,
        name: legacy.name,
        email: legacy.email,
        amountKes: 1333,
        stageAmountsKes: [1333, 1333, 1333],
      }));

    for (const planned of plannedPaidStages.entries()) {
      const [index, paid] = planned;
      if (!paid) continue;
      await db
        .update(coursePaymentStages)
        .set({ paymentStatus: "paid", paidAt: new Date() })
        .where(
          and(
            eq(coursePaymentStages.enrollmentId, catalogEnrollment.id),
            eq(coursePaymentStages.stage, index + 1),
          ),
        );
    }

    if (missingLessons.length > 0) {
      await db.insert(courseLessonProgress).values(
        missingLessons.map(lesson => ({
          enrollmentId: catalogEnrollment.id,
          lessonId: lesson.lessonId,
          completedAt: lesson.completedAt,
        })),
      );
    }

    if (catalogEnrollment.totalLessonsAtEnrolment == null) {
      await db
        .update(courseLearnerEnrollments)
        .set({
          courseVersion: snapshot.courseVersion,
          totalLessonsAtEnrolment: snapshot.totalLessons,
        })
        .where(eq(courseLearnerEnrollments.id, catalogEnrollment.id));
    }
  }

  // Snapshot backfill for every other catalog enrollment (any course).
  let otherSnapshots = 0;
  for (const enrollment of allCatalogEnrollments) {
    if (enrollment.totalLessonsAtEnrolment != null) continue;
    if (catalogByUser.has(enrollment.userOpenId)) continue; // handled above
    const entry = courseCatalog.find(c => c.slug === enrollment.courseSlug);
    if (!entry) continue;
    const courseSnap = courseSnapshot(entry.modules);
    otherSnapshots++;
    if (APPLY) {
      await db
        .update(courseLearnerEnrollments)
        .set({
          courseVersion: courseSnap.courseVersion,
          totalLessonsAtEnrolment: courseSnap.totalLessons,
        })
        .where(eq(courseLearnerEnrollments.id, enrollment.id));
    }
  }
  snapshotsToSet += otherSnapshots;

  console.log(
    `\n${APPLY ? "APPLIED" : "DRY RUN (no writes)"}: enrollmentsToCreate=${enrollmentsToCreate} ` +
      `lessonRowsToInsert=${lessonRowsToInsert} stageUpgrades=${stageUpgrades} snapshotsToSet=${snapshotsToSet}`,
  );
  process.exit(0);
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
