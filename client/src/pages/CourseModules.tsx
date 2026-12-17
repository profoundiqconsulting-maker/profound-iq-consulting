/* Profound IQ — course modules index page.
 *
 * Reached from every "Back to modules" button in the course workspace
 * (lesson view, module view, and completion view), and directly at
 * /courses/:slug/modules. Lists every module as a dropdown; expanding a
 * module reveals its lesson list with live completion state, so a learner
 * can jump to any lesson they have unlocked from wherever they are.
 *
 * Completion merges the same evidence as the workspace: lessons recorded
 * locally (piq-course-progress-<slug>) plus server-recorded lessons from
 * course.state, under either lesson-id scheme. Lesson/module access
 * mirrors the workspace module page exactly — stage payment gate plus
 * sequential previous-module / previous-lesson completion — so a lesson
 * linked here is always openable there.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "wouter";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  ChevronDown,
  ListChecks,
  Lock,
  Play,
} from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import {
  COURSE_PASS_MARK,
  courseCatalog,
  type CourseDefinition,
  type CourseModule,
} from "@shared/courseCatalog";
import {
  formatStageModuleRange,
  requiredPaymentStageForModule,
} from "@shared/courseAccess";
import {
  collectCompletedRefs,
  completionPercent,
  countCompletedLessons,
  lessonRefKey,
  parseLessonRef,
} from "@shared/courseProgressIds";
import { isAssessmentComplete } from "@shared/assessmentPrerequisite";

const storageKey = (slug: string) => `piq-course-progress-${slug}`;

type LocalProgress = {
  lessons: string[];
  quizScores: Record<string, number>;
  lastLessonId: string | null;
};

function readLocalProgress(slug: string): LocalProgress {
  try {
    const saved = JSON.parse(
      window.localStorage.getItem(storageKey(slug)) || "{}"
    );
    return {
      lessons: Array.isArray(saved.lessons) ? saved.lessons : [],
      quizScores:
        saved.quizScores && typeof saved.quizScores === "object"
          ? (saved.quizScores as Record<string, number>)
          : {},
      lastLessonId:
        typeof saved.lastLessonId === "string" ? saved.lastLessonId : null,
    };
  } catch {
    return { lessons: [], quizScores: {}, lastLessonId: null };
  }
}

function hurdleStageLabel(
  requiredStage: number,
  totalModules: number
): string {
  return requiredStage === 0
    ? "Free"
    : `Unlock ${formatStageModuleRange(requiredStage, totalModules)}`;
}

export default function CourseModules() {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const course: CourseDefinition | undefined = courseCatalog.find(
    item => item.slug === slug
  );
  const { isAuthenticated } = useAuth();

  const [localProgress, setLocalProgress] = useState<LocalProgress>(() =>
    slug
      ? readLocalProgress(slug)
      : { lessons: [], quizScores: {}, lastLessonId: null }
  );
  const [openModuleId, setOpenModuleId] = useState<string | null>(null);
  const defaultedOpenRef = useRef(false);

  const courseState = trpc.course.state.useQuery(
    { courseSlug: slug ?? "" },
    { enabled: isAuthenticated && !!course }
  );

  // Refresh completion evidence when the learner returns to this tab after
  // finishing lessons elsewhere, so the lists always reflect the latest state.
  useEffect(() => {
    if (!slug) return;
    const refresh = () => {
      const next = readLocalProgress(slug);
      setLocalProgress(prev =>
        JSON.stringify(prev) === JSON.stringify(next) ? prev : next
      );
      void courseState.refetch();
    };
    window.addEventListener("focus", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("focus", refresh);
      window.removeEventListener("storage", refresh);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const record = courseState.data?.find(
    item => item.enrollment.courseSlug === slug
  );
  const serverLessonIds = useMemo(
    () => (record?.lessons ?? []).map(l => l.lessonId),
    [record]
  );

  const completedRefs = useMemo(
    () => collectCompletedRefs([...serverLessonIds, ...localProgress.lessons]),
    [serverLessonIds, localProgress.lessons]
  );

  const isLessonComplete = (lessonId: string) => {
    if (
      serverLessonIds.includes(lessonId) ||
      localProgress.lessons.includes(lessonId)
    ) {
      return true;
    }
    const ref = parseLessonRef(lessonId);
    return ref ? completedRefs.has(lessonRefKey(ref)) : false;
  };

  const paidStages = useMemo(
    () =>
      (record?.stages ?? []).filter(stage => stage.paymentStatus === "paid")
        .length,
    [record]
  );

  const moduleInfo = useMemo(() => {
    if (!course) return [];
    return course.modules.map((module: CourseModule, moduleIndex: number) => {
      const requiredStage = requiredPaymentStageForModule(
        moduleIndex,
        course.modules.length
      );
      const isFree = requiredStage === 0;
      const isPaid = paidStages >= requiredStage;
      const completedCount = module.lessons.filter(l =>
        isLessonComplete(l.id)
      ).length;
      const isComplete =
        module.lessons.length > 0 && completedCount === module.lessons.length;
      const prevModule = course.modules[moduleIndex - 1] ?? null;
      const prevModuleComplete =
        moduleIndex === 0 ||
        (prevModule !== null &&
          prevModule.lessons.length > 0 &&
          prevModule.lessons.every(l => isLessonComplete(l.id)));
      const canAccess = isPaid && (isComplete || prevModuleComplete);

      const attempts = (record?.quizAttempts ?? []).filter(
        attempt => attempt.moduleId === module.id
      );
      const serverBest = attempts.reduce(
        (best, attempt) => Math.max(best, attempt.score),
        0
      );
      const bestScore = Math.max(
        serverBest,
        localProgress.quizScores[module.id] ?? 0
      );
      const quizPassed =
        attempts.some(attempt => attempt.passed) ||
        bestScore >= COURSE_PASS_MARK;

      return {
        module,
        moduleIndex,
        requiredStage,
        isFree,
        isPaid,
        completedCount,
        isComplete,
        prevModuleComplete,
        canAccess,
        bestScore,
        quizPassed,
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [course, paidStages, completedRefs, serverLessonIds, localProgress.lessons, localProgress.quizScores, record]);

  const totalLessons = course?.modules.reduce(
    (sum, m) => sum + m.lessons.length,
    0
  ) ?? 0;
  const allLessonIds = course?.modules.flatMap(m => m.lessons.map(l => l.id)) ?? [];
  const completedLessons = countCompletedLessons(
    [...serverLessonIds, ...localProgress.lessons],
    allLessonIds
  );
  const courseProgress = completionPercent(completedLessons, totalLessons);
  const quizzesPassed = moduleInfo.filter(info => info.quizPassed).length;
  const allComplete =
    totalLessons > 0 && completedLessons >= totalLessons;

  // The first incomplete lesson the learner may open is the resume target;
  // its module is the default-open dropdown.
  const nextEntry = useMemo(() => {
    if (!course) return null;
    for (const info of moduleInfo) {
      for (let lessonIndex = 0; lessonIndex < info.module.lessons.length; lessonIndex++) {
        const lesson = info.module.lessons[lessonIndex];
        if (isLessonComplete(lesson.id)) continue;
        const prevLessonDone =
          lessonIndex === 0 ||
          isLessonComplete(info.module.lessons[lessonIndex - 1].id);
        const canOpen =
          info.isPaid && (info.prevModuleComplete && prevLessonDone);
        return { module: info.module, lesson, canOpen };
      }
    }
    return null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [course, moduleInfo, completedRefs]);

  useEffect(() => {
    if (defaultedOpenRef.current || !course) return;
    defaultedOpenRef.current = true;
    const paramModule = searchParams.get("module");
    if (paramModule && course.modules.some(m => m.id === paramModule)) {
      setOpenModuleId(paramModule);
      return;
    }
    if (nextEntry) {
      setOpenModuleId(nextEntry.module.id);
      return;
    }
    setOpenModuleId(course.modules[0]?.id ?? null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [course]);

  if (!course) {
    return (
      <div className="min-h-screen bg-[#f7f3e8] text-[#16243d]">
        <main className="container py-16">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow text-[#5d4613]">Course not found</p>
            <h1 className="display mt-4 text-4xl">
              The course you are looking for does not exist.
            </h1>
            <Link
              href="/courses"
              className="mt-8 inline-flex items-center gap-2 rounded-lg bg-[#16243d] px-6 py-4 text-[11px] font-black uppercase tracking-[.15em] text-[#f7f3e8] transition-all hover:shadow-md"
            >
              <ArrowLeft size={14} /> Browse all courses
            </Link>
          </div>
        </main>
      </div>
    );
  }

  /* Professional pathway prerequisite: the /assessment must be complete
     before a learner can undertake a professional pathway course. */
  if (course.pathway === "professional" && !isAssessmentComplete()) {
    return (
      <div className="min-h-screen bg-[#f7f3e8] text-[#16243d]">
        <main className="container py-20">
          <div className="mx-auto max-w-2xl">
            <div className="rounded-3xl border border-[var(--brand)]/40 bg-[#fffaf0]/60 p-8 sm:p-12 text-center shadow-sm">
              <Lock className="mx-auto mb-6 h-14 w-14 text-[var(--brand)]" />
              <h2 className="display mt-2 text-3xl tracking-tight text-[#16243d] sm:text-4xl">
                Complete the assessment first
              </h2>
              <p className="mt-5 max-w-md text-lg leading-8 text-[#4a566a] mx-auto">
                {course.title} is a professional pathway course. Before you
                begin, complete the free 100-question self-assessment so your
                results can shape your learning path.
              </p>
              <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href="/assessment"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#16243d] px-8 py-4 text-[11px] font-black uppercase tracking-[.14em] text-[#f7f3e8] transition hover:bg-[#243c60]"
                >
                  <ArrowRight size={14} aria-hidden="true" />
                  Go to assessment
                </Link>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const continueHref = allComplete
    ? `/courses/${course.slug}/complete`
    : nextEntry
      ? `/courses/${course.slug}?module=${nextEntry.module.id}&lesson=${nextEntry.lesson.id}`
      : `/courses/${course.slug}`;
  const continueLabel = allComplete
    ? "View completion summary"
    : nextEntry
      ? `Continue: ${nextEntry.lesson.title}`
      : "Open course workspace";

  return (
    <div className="min-h-screen bg-[#f7f3e8] text-[#16243d]">
      <main className="container py-8 sm:py-12">
        <div className="mx-auto max-w-5xl">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
            <Link
              href={`/courses/${course.slug}`}
              className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[.12em] text-[#5d4613] transition-colors hover:text-[var(--brand-light)]"
            >
              <ArrowLeft size={12} /> Back to course
            </Link>
            <Link
              href="/courses"
              className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[.12em] text-[#5d4613] transition-colors hover:text-[var(--brand-light)]"
            >
              All courses <ArrowRight size={12} />
            </Link>
          </div>

          <p className="eyebrow text-[#5d4613]">
            {course.duration} · {course.skillLevel} · {course.modules.length}{" "}
            modules · {totalLessons} lessons
          </p>
          <h1 className="display mt-3 text-4xl leading-[1.02] tracking-[-.03em] text-[#16243d] sm:text-5xl">
            {course.title} — modules
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-[#4a566a]">
            {course.description}
          </p>

          {/* Overall progress — updates from locally saved and server-side
              completions every time this page is shown or regains focus. */}
          <section
            aria-label="Overall course progress"
            className="mt-8 rounded-3xl border border-[#16243d]/15 bg-[var(--card)] p-6 shadow-sm sm:p-8"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-black uppercase tracking-[.12em] text-[#5d4613]">
                  Your progress
                </p>
                <p className="display mt-1 text-4xl tracking-[-.03em] text-[#16243d]">
                  {courseProgress}%
                </p>
              </div>
              <p className="text-right text-xs leading-5 text-[#5d4613]">
                {completedLessons} of {totalLessons} lessons complete
                <br />
                {quizzesPassed} of {course.modules.length} quizzes passed
              </p>
            </div>
            <div
              role="progressbar"
              aria-label="Overall course progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={courseProgress}
              className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#16243d]/10"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#8b5e14] to-[#16243d] transition-all duration-500"
                style={{ width: `${Math.min(courseProgress, 100)}%` }}
              />
            </div>
            <div className="mt-5">
              <Link
                href={continueHref}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#16243d] px-6 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[#f7f3e8] transition hover:bg-[#243c60]"
              >
                {allComplete ? (
                  <Award size={14} aria-hidden="true" />
                ) : (
                  <Play size={14} aria-hidden="true" />
                )}
                <span className="max-w-[420px] truncate">{continueLabel}</span>
              </Link>
            </div>
          </section>

          {!isAuthenticated && (
            <p className="mt-6 rounded-2xl border border-[var(--brand)]/40 bg-[#fffaf0] px-5 py-4 text-sm leading-6 text-[#4a566a]">
              Sign in to sync your lesson completions across devices.{" "}
              <Link
                href={`/auth?mode=login&returnTo=${encodeURIComponent(`/courses/${course.slug}/modules`)}`}
                className="font-black text-[#8b5e14] underline underline-offset-2"
              >
                Sign in
              </Link>{" "}
              — Module 1 is free on standard courses; later stages unlock as
              they are paid.
            </p>
          )}

          <div className="mt-10 space-y-4">
            {moduleInfo.map(info => {
              const { module } = info;
              const isOpen = openModuleId === module.id;
              const modulePct = completionPercent(
                info.completedCount,
                module.lessons.length
              );
              const statusLabel = info.isComplete
                ? "Complete"
                : !info.isPaid
                  ? hurdleStageLabel(info.requiredStage, course.modules.length)
                  : !info.prevModuleComplete
                    ? `Finish Module ${info.moduleIndex} first`
                    : info.completedCount > 0
                      ? "In progress"
                      : "Available";
              return (
                <section
                  key={module.id}
                  id={module.id}
                  aria-label={module.title}
                  className={`overflow-hidden rounded-3xl border shadow-sm transition-colors ${
                    isOpen
                      ? "border-[var(--brand)]/50 bg-[#fffdf7]"
                      : "border-[#16243d]/15 bg-[#fffaf0]"
                  }`}
                >
                  <h2>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`${module.id}-lessons`}
                      id={`${module.id}-toggle`}
                      onClick={() =>
                        setOpenModuleId(isOpen ? null : module.id)
                      }
                      className="flex w-full min-h-11 items-start gap-4 p-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] sm:p-6"
                    >
                      <span
                        aria-hidden="true"
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-xs font-black ${
                          info.isComplete
                            ? "border-[var(--brand)] bg-[var(--brand)] text-white"
                            : info.canAccess
                              ? "border-[var(--brand)]/40 bg-[#fffaf0] text-[var(--brand)]"
                              : "border-[#16243d]/15 bg-[#16243d]/5 text-[#4a566a]"
                        }`}
                      >
                        {info.isComplete ? (
                          <Check size={16} aria-hidden="true" />
                        ) : (
                          info.moduleIndex + 1
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[11px] font-black uppercase tracking-[.12em] text-[#5d4613]">
                          Module {info.moduleIndex + 1} of{" "}
                          {course.modules.length}
                        </span>
                        <span
                          className={`mt-1 block text-lg font-black tracking-tight ${info.canAccess ? "text-[#16243d]" : "text-[#4a566a]"}`}
                        >
                          {module.title}
                        </span>
                        <span className="mt-1 block text-sm leading-6 text-[#4a566a]">
                          {module.promise}
                        </span>
                        <span className="mt-3 block h-1.5 w-full overflow-hidden rounded-full bg-[#16243d]/10">
                          <span
                            className="block h-full bg-[#8b5e14] transition-all duration-500"
                            style={{ width: `${modulePct}%` }}
                          />
                        </span>
                      </span>
                      <span className="flex shrink-0 flex-col items-end gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-black uppercase tracking-[.08em] ${
                            info.isComplete
                              ? "bg-[var(--brand)]/15 text-[#8b5e14]"
                              : info.canAccess
                                ? "bg-[#ead9ae]/60 text-[#8b5e14]"
                                : "bg-[#16243d]/10 text-[#4a566a]"
                          }`}
                        >
                          {!info.canAccess && !info.isComplete ? (
                            <Lock size={11} aria-hidden="true" />
                          ) : null}
                          {statusLabel}
                        </span>
                        <span className="text-[11px] font-bold text-[#5d4613]">
                          {info.completedCount}/{module.lessons.length}{" "}
                          lessons
                        </span>
                        <ChevronDown
                          size={18}
                          aria-hidden="true"
                          className={`text-[#8b5e14] transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                        />
                      </span>
                    </button>
                  </h2>

                  {isOpen && (
                    <div
                      id={`${module.id}-lessons`}
                      role="region"
                      aria-labelledby={`${module.id}-toggle`}
                      className="border-t border-[#16243d]/10 px-5 pb-6 pt-4 sm:px-6"
                    >
                      <ol className="divide-y divide-[#16243d]/8">
                        {module.lessons.map((lesson, lessonIndex) => {
                          const complete = isLessonComplete(lesson.id);
                          const prevLessonDone =
                            lessonIndex === 0 ||
                            isLessonComplete(
                              module.lessons[lessonIndex - 1].id
                            );
                          const canOpen =
                            info.isPaid &&
                            (complete ||
                              (info.prevModuleComplete && prevLessonDone));
                          const isUpNext =
                            !complete &&
                            canOpen &&
                            nextEntry?.lesson.id === lesson.id;
                          const lockReason = !info.isPaid
                            ? hurdleStageLabel(
                                info.requiredStage,
                                course.modules.length
                              )
                            : !info.prevModuleComplete
                              ? `Finish Module ${info.moduleIndex} first`
                              : "Finish the previous lesson first";
                          const content = (
                            <>
                              <span
                                aria-hidden="true"
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-[11px] font-black ${
                                  complete
                                    ? "border-[var(--brand)] bg-[var(--brand)] text-white"
                                    : canOpen
                                      ? "border-[var(--brand)]/40 bg-[#fffaf0] text-[var(--brand)]"
                                      : "border-[#16243d]/15 bg-[#16243d]/5 text-[#4a566a]"
                                }`}
                              >
                                {complete ? (
                                  <Check size={14} aria-hidden="true" />
                                ) : canOpen ? (
                                  lessonIndex + 1
                                ) : (
                                  <Lock size={13} aria-hidden="true" />
                                )}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span
                                  className={`block text-sm font-bold leading-6 ${canOpen ? "text-[#16243d]" : "text-[#4a566a]"}`}
                                >
                                  {lesson.title}
                                </span>
                                <span className="mt-0.5 block text-[11px] font-bold uppercase tracking-[.08em] text-[#5d4613]">
                                  {complete
                                    ? "Complete"
                                    : canOpen
                                      ? isUpNext
                                        ? "Up next"
                                        : "Open lesson"
                                      : lockReason}
                                </span>
                              </span>
                              {canOpen && (
                                <ArrowRight
                                  size={16}
                                  aria-hidden="true"
                                  className="shrink-0 text-[#8b5e14]"
                                />
                              )}
                            </>
                          );
                          return (
                            <li key={lesson.id} id={lesson.id}>
                              {canOpen ? (
                                <Link
                                  href={`/courses/${course.slug}?module=${module.id}&lesson=${lesson.id}`}
                                  aria-label={`${complete ? "Revisit" : "Open"} lesson ${lessonIndex + 1}: ${lesson.title}`}
                                  className="flex min-h-11 items-center gap-3 rounded-xl px-2 py-3 transition-colors hover:bg-[#ead9ae]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]"
                                >
                                  {content}
                                </Link>
                              ) : (
                                <span
                                  aria-disabled="true"
                                  className="flex min-h-11 items-center gap-3 px-2 py-3 opacity-80"
                                >
                                  {content}
                                </span>
                              )}
                            </li>
                          );
                        })}
                      </ol>

                      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl bg-[#16243d]/5 px-4 py-3">
                        <ListChecks
                          size={16}
                          aria-hidden="true"
                          className="text-[#8b5e14]"
                        />
                        {info.quizPassed ? (
                          <span className="inline-flex items-center gap-2 text-sm font-bold text-[#16243d]">
                            Module quiz passed
                            {info.bestScore > 0
                              ? ` · best ${info.bestScore}%`
                              : ""}
                          </span>
                        ) : info.isComplete && info.canAccess ? (
                          <Link
                            href={`/courses/${course.slug}/quiz?module=${module.id}`}
                            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#16243d] px-5 py-2.5 text-[11px] font-black uppercase tracking-[.12em] text-[#f7f3e8] transition hover:bg-[#243c60]"
                          >
                            Take module quiz <ArrowRight size={13} />
                          </Link>
                        ) : (
                          <span className="text-sm text-[#4a566a]">
                            Module quiz unlocks when every lesson in this
                            module is complete.
                          </span>
                        )}
                        {info.canAccess && !info.isComplete && (
                          <Link
                            href={`/courses/${course.slug}?module=${module.id}`}
                            className="ml-auto inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#16243d]/25 px-5 py-2.5 text-[11px] font-black uppercase tracking-[.12em] text-[#16243d] transition hover:border-[var(--brand)] hover:text-[#8b5e14]"
                          >
                            Open module page
                          </Link>
                        )}
                      </div>
                    </div>
                  )}
                </section>
              );
            })}
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              href={continueHref}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#c9a34e] px-6 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[#16243d] transition hover:bg-[#b38e3f]"
            >
              {allComplete ? "View completion summary" : "Continue learning"}{" "}
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
            <Link
              href={`/courses/${course.slug}/complete`}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#16243d]/25 px-6 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[#16243d] transition hover:border-[var(--brand)] hover:text-[#8b5e14]"
            >
              Course completion page
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

