/* Profound IQ — standalone end-of-module quiz page.
 *
 * Reached after a learner finishes the last lesson of a module (the
 * lesson view's Next button), from the module page's quiz card, or by
 * direct link: /courses/:slug/quiz?module=<moduleId>.
 *
 * The quiz lives on its own page — never embedded below lesson content —
 * so taking it feels like a distinct assessment moment. Gating mirrors
 * the workspace flow and the server rules: the learner must be signed
 * in, enrolled, have paid the stage that unlocks the module, and have
 * completed every lesson in the module. Scores are computed server-side
 * (course.submitQuiz); the best score is kept in local progress and the
 * course-state / roadmap queries are invalidated so dashboards and
 * analytics update immediately. Passing unlocks the continue step to
 * the next module (or the course-complete page for the final module).
 */
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams, useSearchParams } from "wouter";
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  Check,
  CheckCircle2,
  Loader2,
  Lock,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import {
  COURSE_PASS_MARK,
  courseCatalog,
  type CourseModule,
} from "@shared/courseCatalog";
import {
  formatStageModuleRange,
  requiredPaymentStageForModule,
} from "@shared/courseAccess";
import {
  collectCompletedRefs,
  lessonRefKey,
  parseLessonRef,
} from "@shared/courseProgressIds";
import { ModuleQuiz, type ModuleQuizResult } from "@/components/course/ModuleQuiz";

const storageKey = (slug: string) => `piq-course-progress-${slug}`;

function readLocalProgress(slug: string): {
  lessons: string[];
  quizScores: Record<string, number>;
} {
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
    };
  } catch {
    return { lessons: [], quizScores: {} };
  }
}

function writeLocalQuizScore(slug: string, moduleId: string, score: number) {
  try {
    const raw = window.localStorage.getItem(storageKey(slug));
    const saved = raw ? JSON.parse(raw) : {};
    const previous = saved.quizScores?.[moduleId] ?? 0;
    saved.quizScores = {
      ...(saved.quizScores ?? {}),
      [moduleId]: Math.max(previous, score),
    };
    window.localStorage.setItem(storageKey(slug), JSON.stringify(saved));
  } catch {
    // localStorage may be unavailable in private mode; the server-side
    // attempt record remains the source of truth.
  }
}

function isTrueFalse(question: CourseModule["quiz"][number]): boolean {
  return (
    question.format === "trueFalse" ||
    (!question.format && question.options.length === 2)
  );
}

const navButtonClass =
  "inline-flex items-center gap-2 rounded-xl bg-[#16243d] px-6 py-3.5 text-[11px] font-black uppercase tracking-[.12em] text-[#f7f3e8] transition hover:bg-[#243c60]";
const goldButtonClass =
  "inline-flex items-center gap-2 rounded-xl bg-[#c9a34e] px-6 py-3.5 text-[11px] font-black uppercase tracking-[.12em] text-[#16243d] transition hover:bg-[#b38e3f]";

export default function CourseQuizPage() {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const moduleParam = searchParams.get("module");
  const course = courseCatalog.find(item => item.slug === slug);
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();
  const [result, setResult] = useState<ModuleQuizResult | null>(null);
  const [autoNavCancelled, setAutoNavCancelled] = useState(false);

  const courseState = trpc.course.state.useQuery(
    { courseSlug: slug ?? "" },
    { enabled: isAuthenticated && !!course }
  );
  const submitQuiz = trpc.course.submitQuiz.useMutation();

  const localProgress = useMemo(
    () => (slug ? readLocalProgress(slug) : { lessons: [], quizScores: {} }),
    [slug]
  );

  const record = courseState.data?.find(
    item => item.enrollment.courseSlug === slug
  );
  const enrollmentId = record?.enrollment.id ?? null;
  const hasAccessGrant = Boolean(
    (record as { accessGrant?: boolean } | undefined)?.accessGrant
  );

  const serverLessonIds = (record?.lessons ?? []).map(l => l.lessonId);
  const completedRefs = collectCompletedRefs([
    ...serverLessonIds,
    ...localProgress.lessons,
  ]);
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

  const moduleStatus = (module: CourseModule, moduleIndex: number) => {
    const completedCount = module.lessons.filter(l =>
      isLessonComplete(l.id)
    ).length;
    const lessonsComplete = completedCount >= module.lessons.length;
    const attempts = (record?.quizAttempts ?? []).filter(
      attempt => attempt.moduleId === module.id
    );
    const serverBest = attempts.reduce(
      (best, attempt) => Math.max(best, attempt.score),
      0
    );
    const bestScore = Math.max(serverBest, localProgress.quizScores[module.id] ?? 0);
    const passed =
      attempts.some(attempt => attempt.passed) || bestScore >= COURSE_PASS_MARK;
    const requiredStage = requiredPaymentStageForModule(
      moduleIndex,
      course?.modules.length ?? moduleIndex + 1
    );
    const stagePaid =
      requiredStage === 0 ||
      hasAccessGrant ||
      (record?.stages ?? []).some(
        stage => stage.stage === requiredStage && stage.paymentStatus === "paid"
      );
    return { completedCount, lessonsComplete, bestScore, passed, requiredStage, stagePaid };
  };

  const moduleIndex = course?.modules.findIndex(m => m.id === moduleParam) ?? -1;
  const selectedModule =
    course && moduleIndex >= 0 ? course.modules[moduleIndex] : null;
  const selectedStatus = selectedModule
    ? moduleStatus(selectedModule, moduleIndex)
    : null;

  const nextModuleForNav =
    course && moduleIndex >= 0 && moduleIndex < course.modules.length - 1
      ? course.modules[moduleIndex + 1]
      : null;
  // Auto-continue only ever targets the next module. The final module's
  // quiz deliberately has no navigation to the course completion page —
  // the learner stays here and chooses where to go next.
  const autoNavTarget =
    course && nextModuleForNav
      ? `/courses/${course.slug}?workspace=1&module=${nextModuleForNav.id}`
      : null;

  // Switching modules resets any previous attempt state on this page.
  useEffect(() => {
    setResult(null);
    setAutoNavCancelled(false);
  }, [slug, moduleParam]);

  // After a pass, automatically continue to the next module unless the
  // learner chooses to stay and review (or starts a retake, which
  // re-arms the timer on submit). Final-module passes never auto-navigate.
  useEffect(() => {
    if (!result?.passed || autoNavCancelled || !autoNavTarget) return;
    const timer = window.setTimeout(() => {
      navigate(autoNavTarget);
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [result, autoNavCancelled, autoNavTarget, navigate]);

  const handleSubmit = async (answers: Record<string, number>) => {
    if (!enrollmentId || !selectedModule) {
      throw new Error("Enrollment not found. Please enroll in the course first.");
    }
    const outcome = await submitQuiz.mutateAsync({
      enrollmentId,
      moduleId: selectedModule.id,
      answers,
    });
    if (slug) writeLocalQuizScore(slug, selectedModule.id, outcome.score);
    setAutoNavCancelled(false);
    setResult(outcome);
    toast.success(outcome.passed ? "Quiz passed" : "Quiz submitted", {
      description: outcome.passed
        ? `Score ${outcome.score}% — saved to your dashboard.`
        : `Score ${outcome.score}% — review the explanations and try again.`,
    });
    void utils.course.state.invalidate();
    void utils.unipath.list.invalidate().catch(() => undefined);
    return outcome;
  };

  if (!course) {
    return (
      <div className="min-h-screen bg-[#f7f3e8] text-[#16243d]">
        <main className="container py-16">
          <div className="mx-auto max-w-xl rounded-3xl border border-[#16243d]/15 bg-white/70 p-8 text-center shadow-xl">
            <h1 className="display text-3xl">Course not found</h1>
            <p className="mt-3 text-sm leading-6 text-[#4a566a]">
              This course could not be found. Browse the catalog to find your
              next programme.
            </p>
            <Link href="/courses" className={`mt-6 ${navButtonClass}`}>
              <ArrowLeft size={13} aria-hidden="true" /> All courses
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const quizPath = `/courses/${course.slug}/quiz${moduleParam ? `?module=${moduleParam}` : ""}`;
  const backToCourse = (
    <Link
      href={`/courses/${course.slug}`}
      className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[.14em] text-[#5d4613] transition-colors hover:text-[var(--brand-light)]"
    >
      <ArrowLeft size={14} aria-hidden="true" /> Back to course
    </Link>
  );

  if (authLoading || (isAuthenticated && courseState.isLoading)) {
    return (
      <div className="min-h-screen bg-[#f7f3e8] text-[#16243d]">
        <main className="container py-10 sm:py-16">
          <div className="mx-auto max-w-3xl">
            {backToCourse}
            <div className="mt-10 rounded-3xl border border-[#16243d]/15 bg-white/70 p-10 text-center shadow-xl">
              <Loader2
                className="mx-auto animate-spin text-[var(--brand-light)]"
                size={32}
                aria-hidden="true"
              />
              <p className="eyebrow mt-5 text-[#5d4613]">Loading your quiz</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#f7f3e8] text-[#16243d]">
        <main className="container py-10 sm:py-16">
          <div className="mx-auto max-w-3xl">
            {backToCourse}
            <div className="mt-10 rounded-3xl border border-[#16243d]/15 bg-white/70 p-8 text-center shadow-xl sm:p-10">
              <Brain
                className="mx-auto text-[var(--brand)]"
                size={40}
                aria-hidden="true"
              />
              <h1 className="display mt-4 text-4xl">Sign in to take the quiz</h1>
              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#4a566a]">
                Sign in with the account you used for {course.title} so your
                module quiz score is saved to your dashboard.
              </p>
              <Link
                href={`/auth?mode=login&returnTo=${encodeURIComponent(quizPath)}`}
                className={`mt-6 ${goldButtonClass}`}
              >
                Sign in <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const workspaceLessonHref = (module: CourseModule, lessonId: string) =>
    `/courses/${course.slug}?workspace=1&module=${module.id}&lesson=${lessonId}`;
  const workspaceModuleHref = (module: CourseModule) =>
    `/courses/${course.slug}?workspace=1&module=${module.id}`;

  /* No (or unknown) module selected: module picker with per-module status. */
  if (!selectedModule || !selectedStatus) {
    return (
      <div className="min-h-screen bg-[#f7f3e8] text-[#16243d]">
        <main className="container py-8 sm:py-12">
          <div className="mx-auto max-w-4xl">
            {backToCourse}
            <section
              aria-labelledby="quiz-picker-heading"
              className="mt-6 overflow-hidden rounded-3xl bg-[#16243d] p-8 text-[#f7f3e8] shadow-xl sm:p-10"
            >
              <p className="eyebrow text-[#e8c97a]">Module quizzes</p>
              <h1 id="quiz-picker-heading" className="display mt-2 text-3xl sm:text-4xl">
                {course.title}
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-7 text-[#d7deea]">
                Each module ends with its own quiz page. Finish every lesson
                in a module, then take its quiz — pass mark{" "}
                {COURSE_PASS_MARK}% and your best score counts.
              </p>
            </section>

            {!record ? (
              <div className="mt-8 rounded-3xl border border-[#16243d]/15 bg-[var(--card)] p-8 text-center shadow-xl">
                <h2 className="display text-2xl">Enroll to take a quiz</h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#4a566a]">
                  Module quizzes are saved to your learner dashboard. Enroll
                  in the course first, then come back here.
                </p>
                <Link href={`/courses/${course.slug}`} className={`mt-5 ${navButtonClass}`}>
                  Go to the course page <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <ol className="mt-8 space-y-3">
                {course.modules.map((module, index) => {
                  const status = moduleStatus(module, index);
                  const ready = status.lessonsComplete && status.stagePaid;
                  return (
                    <li
                      key={module.id}
                      className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#16243d]/15 bg-[var(--card)] p-5 shadow-sm"
                    >
                      <span
                        aria-hidden="true"
                        className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-black ${
                          status.passed
                            ? "bg-[var(--success)] text-white"
                            : "bg-[#16243d]/10 text-[#16243d]"
                        }`}
                      >
                        {status.passed ? <Check size={16} /> : index + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-[#16243d]">
                          Module {index + 1}: {module.title}
                        </p>
                        <p className="text-xs text-[#4a566a]">
                          {status.completedCount} of {module.lessons.length}{" "}
                          lessons complete · {module.quiz.length} questions
                          {status.bestScore > 0
                            ? ` · Best score ${status.bestScore}%`
                            : ""}
                          {status.passed ? " · Passed" : ""}
                        </p>
                      </div>
                      {ready ? (
                        <Link
                          href={`/courses/${course.slug}/quiz?module=${module.id}`}
                          className="inline-flex items-center gap-2 rounded-xl bg-[#c9a34e] px-4 py-2.5 text-[11px] font-black uppercase tracking-[.1em] text-[#16243d] transition hover:bg-[#b38e3f]"
                        >
                          {status.passed ? "Retake quiz" : "Take quiz"}{" "}
                          <ArrowRight size={13} aria-hidden="true" />
                        </Link>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#16243d]/20 px-3 py-1.5 text-[11px] font-black uppercase tracking-[.1em] text-[#4a566a]">
                          <Lock size={11} aria-hidden="true" />
                          {!status.stagePaid
                            ? `Stage ${status.requiredStage}`
                            : "Lessons first"}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ol>
            )}
            <nav
              aria-label="Quiz navigation"
              className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#16243d]/15 pt-6"
            >
              <Link href={`/courses/${course.slug}`} className={navButtonClass}>
                <ArrowLeft size={14} aria-hidden="true" /> Back to course
              </Link>
              <Link
                href={`/courses/${course.slug}?workspace=1`}
                className="inline-flex items-center gap-2 rounded-xl border border-[#16243d]/25 bg-white px-5 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[#16243d] transition hover:border-[#c9a34e]"
              >
                Open course workspace <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </nav>
          </div>
        </main>
      </div>
    );
  }

  const module = selectedModule;
  const status = selectedStatus;
  const trueFalseCount = module.quiz.filter(isTrueFalse).length;
  const mcqCount = module.quiz.length - trueFalseCount;
  const firstIncompleteLesson = module.lessons.find(
    lesson => !isLessonComplete(lesson.id)
  );
  const lastLesson = module.lessons[module.lessons.length - 1];
  const nextModule =
    moduleIndex < course.modules.length - 1
      ? course.modules[moduleIndex + 1]
      : null;
  const continueHref = nextModule
    ? workspaceModuleHref(nextModule)
    : workspaceModuleHref(module);
  const continueLabel = nextModule
    ? `Continue to Module ${moduleIndex + 2}`
    : "Back to module lessons";

  return (
    <div className="min-h-screen bg-[#f7f3e8] text-[#16243d]">
      <main className="container py-8 sm:py-12">
        <div className="mx-auto max-w-4xl">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
            <Link
              href={workspaceModuleHref(module)}
              className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[.14em] text-[#5d4613] transition-colors hover:text-[var(--brand-light)]"
            >
              <ArrowLeft size={14} aria-hidden="true" /> Back to module
            </Link>
            <span className="rounded-full border border-[var(--brand)]/40 bg-[#fffaf0] px-3 py-1 text-[11px] font-black uppercase tracking-[.10em] text-[#8b5e14]">
              {status.passed
                ? `Passed · best ${status.bestScore}%`
                : status.bestScore > 0
                  ? `Best so far ${status.bestScore}%`
                  : "Not attempted yet"}
            </span>
          </div>

          <section
            aria-labelledby="module-quiz-page-heading"
            className="mt-6 overflow-hidden rounded-3xl bg-[#16243d] p-8 text-[#f7f3e8] shadow-xl sm:p-10"
          >
            <div className="flex flex-wrap items-center gap-4">
              <span
                aria-hidden="true"
                className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-[var(--brand)]"
              >
                <Brain size={30} className="text-[#16243d]" />
              </span>
              <div className="min-w-0">
                <p className="eyebrow text-[#e8c97a]">
                  Module {moduleIndex + 1} of {course.modules.length} · Quiz
                </p>
                <h1
                  id="module-quiz-page-heading"
                  className="display mt-1 text-3xl sm:text-4xl"
                >
                  {module.title}
                </h1>
              </div>
            </div>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-[#d7deea]">
              {module.quiz.length} questions:{" "}
              {mcqCount > 0
                ? `${mcqCount} multiple-choice with one correct answer`
                : ""}
              {mcqCount > 0 && trueFalseCount > 0 ? ", plus " : ""}
              {trueFalseCount > 0
                ? `${trueFalseCount} true/false statement${trueFalseCount === 1 ? "" : "s"} to judge`
                : ""}
              . Pass mark {COURSE_PASS_MARK}% — your score is saved to your
              dashboard and analytics.
            </p>
          </section>

          {!record ? (
            <section
              aria-labelledby="quiz-enroll-heading"
              className="mt-8 rounded-3xl border border-[#16243d]/15 bg-[var(--card)] p-8 text-center shadow-xl"
            >
              <h2 id="quiz-enroll-heading" className="display text-2xl">
                Enroll to take this quiz
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#4a566a]">
                Your quiz score is saved to your learner dashboard. Enroll in{" "}
                {course.title} first, then return to this page.
              </p>
              <Link href={`/courses/${course.slug}`} className={`mt-5 ${navButtonClass}`}>
                Go to the course page <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </section>
          ) : !status.stagePaid ? (
            <section
              aria-labelledby="quiz-locked-heading"
              className="mt-8 rounded-3xl border border-[#16243d]/15 bg-[var(--card)] p-8 text-center shadow-xl"
            >
              <Lock className="mx-auto text-[var(--brand)]" size={36} aria-hidden="true" />
              <h2 id="quiz-locked-heading" className="display mt-3 text-2xl">
                Unlock this module first
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#4a566a]">
                This quiz belongs to{" "}
                {formatStageModuleRange(
                  status.requiredStage,
                  course.modules.length
                )}
                . Pay stage {status.requiredStage} from the module page to
                unlock it.
              </p>
              <Link href={workspaceModuleHref(module)} className={`mt-5 ${goldButtonClass}`}>
                Go to the module page <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </section>
          ) : !status.lessonsComplete ? (
            <section
              aria-labelledby="quiz-lessons-heading"
              className="mt-8 rounded-3xl border border-[#16243d]/15 bg-[var(--card)] p-8 shadow-xl"
            >
              <h2 id="quiz-lessons-heading" className="display text-2xl">
                Finish the module lessons first
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#4a566a]">
                You have completed {status.completedCount} of{" "}
                {module.lessons.length} lessons in this module. The quiz
                checks all of them — pick up where you left off:
              </p>
              <div
                role="progressbar"
                aria-valuenow={status.completedCount}
                aria-valuemin={0}
                aria-valuemax={module.lessons.length}
                aria-label={`Module lessons: ${status.completedCount} of ${module.lessons.length} complete`}
                className="mt-5 h-2.5 w-full rounded-full bg-[#16243d]/10"
              >
                <div
                  className="h-full rounded-full bg-[var(--brand)]"
                  style={{
                    width: `${module.lessons.length > 0 ? (status.completedCount / module.lessons.length) * 100 : 0}%`,
                  }}
                />
              </div>
              <ul className="mt-5 space-y-2">
                {module.lessons
                  .filter(lesson => !isLessonComplete(lesson.id))
                  .map(lesson => (
                    <li key={lesson.id}>
                      <Link
                        href={workspaceLessonHref(module, lesson.id)}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[#16243d]/15 bg-white/70 px-4 py-3 text-sm font-semibold text-[#16243d] transition hover:border-[#c9a34e]"
                      >
                        {lesson.title}
                        <ArrowRight size={14} aria-hidden="true" className="shrink-0" />
                      </Link>
                    </li>
                  ))}
              </ul>
              {firstIncompleteLesson && (
                <Link
                  href={workspaceLessonHref(module, firstIncompleteLesson.id)}
                  className={`mt-5 ${goldButtonClass}`}
                >
                  Continue Module {moduleIndex + 1}{" "}
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              )}
            </section>
          ) : (
            <>
              <div
                className="mt-8"
                onPointerDownCapture={() => {
                  // Interacting with the quiz (e.g. starting a retake)
                  // pauses auto-continue so the learner is never pulled
                  // away mid-review; submitting again re-arms it.
                  if (result?.passed) setAutoNavCancelled(true);
                }}
              >
                <ModuleQuiz
                  questions={module.quiz}
                  passMark={COURSE_PASS_MARK}
                  previousBest={status.bestScore > 0 ? status.bestScore : undefined}
                  onSubmit={handleSubmit}
                  isSubmitting={submitQuiz.isPending}
                />
              </div>

              {result?.passed && (
                <section
                  aria-label="After the quiz"
                  className="mt-6 rounded-3xl bg-[#16243d] px-6 py-5"
                >
                  <p className="inline-flex items-center gap-2 text-sm font-bold text-[#f7f3e8]">
                    <CheckCircle2 size={18} aria-hidden="true" className="text-[#e8c97a]" />
                    {nextModule ? (
                      <>
                        Module {moduleIndex + 1} complete — quiz passed at{" "}
                        {result.score}%.
                      </>
                    ) : (
                      <>
                        Final module complete — quiz passed at {result.score}%
                        . Well done!
                      </>
                    )}
                  </p>
                  {nextModule ? (
                    <p className="mt-1 text-sm text-[#d7deea]" aria-live="polite">
                      {autoNavCancelled
                        ? "Auto-continue is paused — use the button when you're ready to move on."
                        : `Taking you to Module ${moduleIndex + 2} in a few seconds…`}
                    </p>
                  ) : (
                    <p className="mt-1 text-sm text-[#d7deea]">
                      That was the final module — every lesson and quiz is
                      complete.
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap gap-3">
                    <Link href={continueHref} className={goldButtonClass}>
                      {continueLabel} <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                    {nextModule ? (
                      autoNavCancelled ? (
                        <button
                          type="button"
                          onClick={() => setAutoNavCancelled(false)}
                          className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-5 py-3.5 text-[11px] font-black uppercase tracking-[.12em] text-[#f7f3e8] transition hover:bg-white/10"
                        >
                          Resume auto-continue
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setAutoNavCancelled(true)}
                          className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-5 py-3.5 text-[11px] font-black uppercase tracking-[.12em] text-[#f7f3e8] transition hover:bg-white/10"
                        >
                          Stay and review
                        </button>
                      )
                    ) : (
                      <Link
                        href={`/courses/${course.slug}`}
                        className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-5 py-3.5 text-[11px] font-black uppercase tracking-[.12em] text-[#f7f3e8] transition hover:bg-white/10"
                      >
                        <ArrowLeft size={14} aria-hidden="true" /> Back to course
                      </Link>
                    )}
                  </div>
                </section>
              )}

              {result && !result.passed && lastLesson && (
                <section
                  aria-label="After the quiz"
                  className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#16243d]/15 bg-[#fffaf0] px-6 py-5"
                >
                  <p className="text-sm text-[#4a566a]">
                    <span className="font-bold text-[#16243d]">Not passed yet.</span>{" "}
                    Revisit the lessons, then retake — your best score counts.
                  </p>
                  <Link href={workspaceModuleHref(module)} className={navButtonClass}>
                    Back to module lessons <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </section>
              )}
            </>
          )}

          <nav
            aria-label="Quiz navigation"
            className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#16243d]/15 pt-6"
          >
            {lastLesson ? (
              <Link
                href={workspaceLessonHref(module, lastLesson.id)}
                className="inline-flex items-center gap-2 rounded-xl border border-[#16243d]/25 bg-white px-5 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[#16243d] transition hover:border-[#c9a34e]"
              >
                <ArrowLeft size={14} aria-hidden="true" /> Back to last lesson
              </Link>
            ) : (
              <span aria-hidden="true" />
            )}
            <div className="flex flex-wrap gap-3">
              <Link
                href={workspaceModuleHref(module)}
                className="inline-flex items-center gap-2 rounded-xl border border-[#16243d]/25 bg-white px-5 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[#16243d] transition hover:border-[#c9a34e]"
              >
                Back to module lessons
              </Link>
              <Link href={`/courses/${course.slug}`} className={navButtonClass}>
                Back to course <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </nav>

          <p className="mt-6 text-center text-[11px] font-black uppercase tracking-[.14em] text-[#5d4613]">
            Signed in as {user?.name ?? user?.email ?? "learner"} ·{" "}
            {course.title}
          </p>
        </div>
      </main>
    </div>
  );
}

