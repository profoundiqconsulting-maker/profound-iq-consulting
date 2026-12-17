/* Profound IQ — DB-driven course player.
 *
 * Renders course content authored through the admin authoring UI and stored
 * in MySQL (course_modules, course_lessons, lesson_sections, lesson_exercises,
 * lesson_quizzes, lesson_simulations). Legacy TypeScript courses keep the
 * existing CourseWorkspace player; this player is reached at
 * /courses/:slug/player and renders whenever a DB-backed published course
 * exists for the slug.
 *
 * Phase 4 wiring:
 * - content.resume  -> resume where the learner left off (course_active_positions)
 * - content.pathNext -> adaptive next step (resume > failed-quiz retry > next)
 */
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams, useSearchParams } from "wouter";
import { ArrowLeft, ArrowRight, Loader2, Lock, Play } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import ModuleSidebar from "./ModuleSidebar";
import LessonView from "./LessonView";
import ProgressTracker from "./ProgressTracker";

interface LessonRow {
  id: number;
  moduleId: number;
  title: string;
  summary: string | null;
  outcome: string | null;
  durationMinutes: number;
  objectives: string[];
  position: number;
}

interface ModuleRow {
  id: number;
  courseSlug: string;
  title: string;
  promise: string | null;
  position: number;
  lessons: LessonRow[];
}

export default function CoursePlayer() {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const [, navigate] = useLocation();
  const { user, isAuthenticated, loading: authLoading } = useAuth({
    redirectOnUnauthenticated: true,
    redirectPath: `/courses/${slug ?? ""}/player`,
  });

  const lessonIdParam = searchParams.get("lesson");
  const moduleIdParam = searchParams.get("module");

  const courseQuery = trpc.content.coursesGet.useQuery(slug ?? "", {
    enabled: Boolean(slug),
  });

  const course = courseQuery.data?.course;
  const modules: ModuleRow[] =
    (courseQuery.data?.modules ?? []) as unknown as ModuleRow[];

  const recordProgress = trpc.content.progressRecord.useMutation({
    onSuccess: () => {
      courseQuery.refetch();
      pathNextQuery.refetch();
    },
    onError: err => toast.error(err.message),
  });

  const courseStateQuery = trpc.content.courseState.useQuery(
    { courseSlug: course?.slug ?? "" },
    { enabled: Boolean(course) && isAuthenticated }
  );

  const enrollmentStateQuery = trpc.content.enrollmentState.useQuery(
    { courseSlug: course?.slug ?? "" },
    { enabled: Boolean(course) && isAuthenticated }
  );

  // All hooks must run unconditionally, before any early return, so React's
  // rules of hooks are satisfied across renders.

  const [issuedCertificate, setIssuedCertificate] = useState<{
    certificateNumber: string;
    certificateSvg: string;
  } | null>(null);

  const resumeQuery = trpc.content.resume.useQuery(
    { courseSlug: course?.slug ?? "" },
    { enabled: Boolean(course) && isAuthenticated }
  );

  const pathNextQuery = trpc.content.pathNext.useQuery(
    { courseSlug: course?.slug ?? "" },
    { enabled: Boolean(course) && isAuthenticated }
  );

  const completeCourse = trpc.content.completeCourse.useMutation({
    onSuccess: data => {
      if (!data.alreadyIssued && data.certificateSvg) {
        setIssuedCertificate({
          certificateNumber: data.certificateNumber,
          certificateSvg: data.certificateSvg,
        });
      }
      courseStateQuery.refetch();
      pathNextQuery.refetch();
    },
    onError: err => toast.error(err.message),
  });

  const activeLessonId = useMemo(() => {
    if (lessonIdParam) return Number(lessonIdParam);
    if (moduleIdParam) {
      const module = modules.find(m => String(m.id) === moduleIdParam);
      if (module?.lessons?.length) return Number(module.lessons[0].id);
    }
    if (resumeQuery.isSuccess && resumeQuery.data?.lessonId != null)
      return resumeQuery.data.lessonId;
    const first = modules.find(m => m.lessons?.length);
    return first?.lessons?.[0]?.id ?? null;
  }, [
    modules,
    lessonIdParam,
    moduleIdParam,
    resumeQuery.isSuccess,
    resumeQuery.data?.lessonId,
  ]);

  // When entering with no explicit lesson, deep-link to the resume position so
  // the URL reflects where the learner left off. Run once on mount.
  useEffect(() => {
    if (lessonIdParam || moduleIdParam) return;
    if (!resumeQuery.isSuccess || !resumeQuery.data?.lessonId) return;
    navigate(`/courses/${course?.slug ?? ""}/player?lesson=${resumeQuery.data.lessonId}`, {
      replace: true,
    });
  }, [
    course?.slug ?? "",
    lessonIdParam,
    moduleIdParam,
    resumeQuery.isSuccess,
    resumeQuery.data?.lessonId,
    navigate,
  ]);

  const lessonQuery = trpc.content.lessonsGet.useQuery(
    { lessonId: activeLessonId ?? 0 },
    { enabled: Boolean(activeLessonId) }
  );

  const allLessons = useMemo(() => {
    const list: Array<{ moduleId: number; lesson: LessonRow }> = [];
    for (const module of modules) {
      for (const lesson of module.lessons ?? []) {
        list.push({ moduleId: Number(module.id), lesson });
      }
    }
    return list;
  }, [modules]);

  const currentLessonIndex = useMemo(() => {
    if (activeLessonId === null) return null;
    let index = 0;
    for (const entry of allLessons) {
      if (entry.lesson.id === activeLessonId) return index;
      index++;
    }
    return null;
  }, [allLessons, activeLessonId]);

  const current = allLessons[currentLessonIndex ?? -1];
  const prev =
    currentLessonIndex === null ? null : allLessons[currentLessonIndex - 1];

  const completedCount = currentLessonIndex === null ? 0 : currentLessonIndex;
  const totalLessons = allLessons.length;
  const progressPercent =
    totalLessons === 0 ? 0 : Math.round((completedCount / totalLessons) * 100);

  const pathNext = pathNextQuery.data;

  const handleComplete = useCallback(() => {
    if (!current) return;
    recordProgress.mutate({
      lessonId: current.lesson.id,
      courseSlug: course?.slug ?? "",
    });
  }, [current, course?.slug ?? "", recordProgress]);

  const handleGenerateCertificate = useCallback(() => {
    completeCourse.mutate({ courseSlug: course?.slug ?? "" });
  }, [course?.slug ?? "", completeCourse]);

  const handleNext = useCallback(() => {
    if (!pathNext?.lessonId) return;
    navigate(`/courses/${course?.slug ?? ""}/player?lesson=${pathNext.lessonId}`, {
      replace: true,
    });
  }, [course?.slug ?? "", pathNext?.lessonId, navigate]);

  const handlePrev = useCallback(() => {
    if (!prev) return;
    navigate(`/courses/${course?.slug ?? ""}/player?lesson=${prev.lesson.id}`, {
      replace: true,
    });
  }, [prev, course?.slug ?? "", navigate]);

  const enrollmentState = enrollmentStateQuery.data;

  // Gate: not enrolled → redirect to enrollment page.
  if (course && isAuthenticated && enrollmentStateQuery.isSuccess && !enrollmentState) {
    navigate(`/courses/${course.slug}/enroll`, { replace: true });
    return null;
  }

  // Gate: enrolled but cannot access paid content → show payment gate.
  if (
    course &&
    isAuthenticated &&
    enrollmentState &&
    !enrollmentState.canAccess
  ) {
    return (
      <div className="min-h-screen bg-[#f7f3e8] text-[var(--fg)]">
        <header className="border-b border-[#16243d]/10 bg-white/80 backdrop-blur sticky top-0 z-20">
          <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(`/courses/${course.slug}`, { replace: true })}
              >
                <ArrowLeft size={16} /> Back to course
              </Button>
            </div>
          </div>
        </header>
        <div className="max-w-6xl mx-auto px-4 py-12">
          <div className="rounded-3xl border border-[#16243d]/15 bg-white/70 p-8 sm:p-12 text-center shadow-xl mx-auto max-w-2xl">
            <h2 className="text-[var(--fg)] text-2xl font-bold mb-4">Unlock this course</h2>
            <p className="text-[var(--fg-muted)] text-sm mb-8">
              You are enrolled but need to complete payment to access the lessons.
            </p>
            {enrollmentState.stages.map((stage: any) => (
              <div
                key={stage.stage}
                className="flex items-center justify-between py-3 border-b border-[#16243d]/5 last:border-0"
              >
                <span className="text-sm text-[var(--fg-muted)]">
                  Stage {stage.stage} · {stage.amountKes === 0 ? "Free" : `KES ${stage.amountKes.toLocaleString()}`}
                </span>
                <span className="text-sm font-medium">
                  {stage.paymentStatus === "paid"
                    ? "Paid"
                    : stage.paymentStatus === "pending"
                      ? "Pending"
                    : "Unpaid"}
                </span>
              </div>
            ))}
            <div className="mt-8">
              <Button
                variant="brand"
                size="sm"
                onClick={() => navigate(`/courses/${course.slug}/enroll`, { replace: true })}
              >
                Go to enrollment & payment
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f3e8]">
        <Loader2 className="h-10 w-10 animate-spin text-[#16243d]" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-[var(--fg-muted)]">
        <h2 className="text-[var(--fg)] text-lg font-bold">Course not found</h2>
        <p className="mt-2">No published course matches that slug.</p>
        <Button asChild>
          <Link href="/courses">Browse courses</Link>
        </Button>
      </div>
    );
  }

  if (courseQuery.isError) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-[var(--fg-danger)]">
        <h2 className="text-[var(--fg)] text-lg font-bold">
          Unable to load course
        </h2>
        <p className="mt-2">
          {String(courseQuery.error?.message ?? courseQuery.error)}
        </p>
      </div>
    );
  }

  const lessonData = lessonQuery.data;

  const handleSelectLesson = (lessonId: number) => {
    navigate(`/courses/${course.slug}/player?lesson=${lessonId}`, {
      replace: true,
    });
  };

  const courseState = courseStateQuery.data;
  const isComplete = Boolean(courseState?.isComplete);
  const existingCertificate = courseState?.certificate ?? null;

  return (
    <div className="min-h-screen bg-[#f7f3e8] text-[var(--fg)]">
      <header className="border-b border-[#16243d]/10 bg-white/80 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate(`/courses/${course.slug}`, { replace: true })}
            >
              <ArrowLeft size={16} /> Back to course
            </Button>
          </div>
          <div className="flex-1 lg:flex-none lg:w-[260px]">
            <ProgressTracker
              percent={progressPercent}
              completed={completedCount}
              total={totalLessons}
            />
          </div>
          <div className="text-right text-[var(--fg-muted)] text-sm">
            {user
              ? `Signed in as ${user.name ?? user.openId}`
              : "Not signed in"}
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-6">
          <aside className="lg:w-[280px] flex-shrink-0">
            <ModuleSidebar
              courseSlug={course.slug}
              modules={modules}
              activeLessonId={activeLessonId}
              completedCount={completedCount}
              onSelectLesson={handleSelectLesson}
            />
          </aside>

          <main className="flex-1 min-w-0">
            <div className="mb-6">
              <h1 className="text-[var(--fg)] text-2xl font-bold tracking-tight">
                {course.title}
              </h1>
              <p className="text-[var(--fg-muted)] text-sm mt-1">
                {course.strapline}
              </p>
            </div>

            {current ? (
              <LessonView
                lesson={current.lesson}
                sections={lessonData?.sections ?? []}
                exercises={(lessonData?.exercises ?? []).map(ex => ({
                  ...ex,
                  items: ex.items ?? [],
                  options: ex.options ?? [],
                }))}
                quizzes={lessonData?.quizzes ?? []}
                simulations={lessonData?.simulations ?? []}
                moduleId={current.moduleId}
                courseSlug={course.slug}
                courseTitle={course.title}
                lessonTitle={current.lesson.title}
                userId={user?.openId}
                onComplete={handleComplete}
              />
            ) : (
              <div className="rounded-xl border border-[#16243d]/10 bg-white/60 p-12 text-center text-[var(--fg-muted)]">
                <p>No lessons in this course yet.</p>
              </div>
            )}

            {current && (
              <div className="mt-8 flex justify-between items-center border-t border-[#16243d]/10 pt-6">
                <div className="flex items-center gap-2">
                  {prev ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handlePrev}
                      disabled={recordProgress.isPending}
                    >
                      <ArrowLeft size={16} /> Previous
                    </Button>
                  ) : (
                    <Button variant="outline" size="sm" disabled>
                      <Lock size={16} /> Previous
                    </Button>
                  )}
                </div>
                <div className="text-[var(--fg-muted)] text-sm">
                  {currentLessonIndex === null
                    ? "—"
                    : `${currentLessonIndex + 1} of ${totalLessons}`}
                </div>
                <div className="flex items-center gap-2">
                  {isComplete ? (
                    issuedCertificate || existingCertificate ? (
                      <>
                        {issuedCertificate ? (
                          <>
                            <div
                              className="mt-2 mb-3"
                              dangerouslySetInnerHTML={{
                                __html: issuedCertificate.certificateSvg,
                              }}
                            />
                            <div className="flex flex-wrap items-center gap-3">
                              <span className="text-[var(--fg-muted)] text-sm">
                                Certificate {issuedCertificate.certificateNumber}
                              </span>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  const svg = issuedCertificate.certificateSvg;
                                  const blob = new Blob([svg], {
                                    type: "image/svg+xml",
                                  });
                                  const url = URL.createObjectURL(blob);
                                  const anchor = document.createElement("a");
                                  anchor.href = url;
                                  anchor.download = `${issuedCertificate.certificateNumber}.svg`;
                                  document.body.appendChild(anchor);
                                  anchor.click();
                                  anchor.remove();
                                  URL.revokeObjectURL(url);
                                }}
                              >
                                Download SVG
                              </Button>
                            </div>
                          </>
                        ) : existingCertificate ? (
                          <span className="text-[var(--fg-muted)] text-sm">
                            Certificate {existingCertificate.certificateNumber}
                          </span>
                        ) : null}
                      </>
                    ) : (
                      <Button
                        variant="brand"
                        size="sm"
                        onClick={handleGenerateCertificate}
                        disabled={completeCourse.isPending}
                      >
                        {completeCourse.isPending
                          ? "Generating..."
                          : "Generate certificate"}
                      </Button>
                    )
                  ) : (
                    pathNext?.lessonId ? (
                      <Button
                        variant="brand"
                        size="sm"
                        onClick={handleNext}
                        disabled={
                          recordProgress.isPending ||
                          pathNextQuery.isPending
                        }
                      >
                        Next <ArrowRight size={16} />
                      </Button>
                    ) : (
                      <Button variant="brand" size="sm" disabled>
                        Complete <Play size={16} />
                      </Button>
                    )
                  )}
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
