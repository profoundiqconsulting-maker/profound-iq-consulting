/**
 * Read-only reconciliation report for Pre-University Mentorship progress.
 *
 * Compares, per user: legacy lesson completions, catalog lesson
 * completions, their union, the enrolment snapshot denominator, issued
 * certificates, and Milestone 7 status. Run before and after deploying
 * curriculum changes or the backfill script — acceptance is that no
 * user's union count decreases and nobody moves from complete to
 * incomplete.
 *
 * Usage:
 *   npx tsx scripts/reconcile-preuni-progress.ts
 */
import "dotenv/config";
import { eq } from "drizzle-orm";
import { getDb } from "../server/db";
import {
  courseCertificates,
  courseLearnerEnrollments,
  courseLessonProgress,
  preUniMentorshipEnrollments,
  preUniMentorshipLessonProgress,
  unipathMilestones,
} from "../drizzle/schema";
import { courseCatalog } from "../shared/courseCatalog";
import {
  assessLessonCompletion,
  collectCompletedRefs,
} from "../shared/courseProgressIds";

const SLUG = "pre-university-mentorship";

async function main() {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  const course = courseCatalog.find(entry => entry.slug === SLUG);
  if (!course) throw new Error(`Catalog course not found: ${SLUG}`);
  const requiredLessonIds = course.modules.flatMap(module =>
    module.lessons.map(lesson => lesson.id),
  );

  const legacyEnrollments = await db.select().from(preUniMentorshipEnrollments);
  const legacyProgress = await db
    .select()
    .from(preUniMentorshipLessonProgress);
  const catalogEnrollments = await db
    .select()
    .from(courseLearnerEnrollments)
    .where(eq(courseLearnerEnrollments.courseSlug, SLUG));
  const catalogProgress = await db.select().from(courseLessonProgress);
  const certificates = await db.select().from(courseCertificates);
  const milestones = await db
    .select()
    .from(unipathMilestones)
    .where(eq(unipathMilestones.milestone, 7));

  const catalogByUser = new Map(
    catalogEnrollments.map(row => [row.userOpenId, row]),
  );
  const milestone7ByUser = new Map(
    milestones.map(row => [row.userOpenId, row.status]),
  );
  const certificateEnrollmentIds = new Set(
    certificates.map(c => c.enrollmentId),
  );

  let wouldBlockWithoutUnion = 0;
  let missingSnapshots = 0;

  console.log(
    "user | legacy | catalog | union | required | complete(union) | complete(catalog-only) | snapshot | cert | milestone7",
  );
  for (const legacy of legacyEnrollments) {
    const catalog = catalogByUser.get(legacy.userOpenId);
    const legacyIds = legacyProgress
      .filter(p => p.enrollmentId === legacy.id)
      .map(p => p.lessonId);
    const catalogIds = catalog
      ? catalogProgress
          .filter(p => p.enrollmentId === catalog.id)
          .map(p => p.lessonId)
      : [];
    const unionCount = collectCompletedRefs([...legacyIds, ...catalogIds]).size;
    const unionAssessment = assessLessonCompletion({
      requiredLessonIds,
      completedIds: [...legacyIds, ...catalogIds],
      snapshotTotalLessons: catalog?.totalLessonsAtEnrolment,
    });
    const catalogOnlyAssessment = assessLessonCompletion({
      requiredLessonIds,
      completedIds: catalogIds,
      snapshotTotalLessons: catalog?.totalLessonsAtEnrolment,
    });
    if (unionAssessment.isComplete && !catalogOnlyAssessment.isComplete) {
      wouldBlockWithoutUnion++;
    }
    if (catalog && catalog.totalLessonsAtEnrolment == null) {
      missingSnapshots++;
    }
    console.log(
      [
        legacy.userOpenId,
        legacyIds.length,
        catalogIds.length,
        unionCount,
        unionAssessment.totalRequired,
        unionAssessment.isComplete ? "yes" : "no",
        catalogOnlyAssessment.isComplete ? "yes" : "no",
        catalog?.totalLessonsAtEnrolment ?? "none",
        catalog && certificateEnrollmentIds.has(catalog.id) ? "yes" : "no",
        milestone7ByUser.get(legacy.userOpenId) ?? "-",
      ].join(" | "),
    );
  }

  const allMissingSnapshots = (
    await db.select().from(courseLearnerEnrollments)
  ).filter(row => row.totalLessonsAtEnrolment == null).length;

  console.log(
    `\nlegacyUsers=${legacyEnrollments.length} catalogEnrollments=${catalogEnrollments.length} ` +
      `wouldBlockWithoutUnion=${wouldBlockWithoutUnion} ` +
      `preUniMissingSnapshots=${missingSnapshots} allCoursesMissingSnapshots=${allMissingSnapshots}`,
  );
  process.exit(0);
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
