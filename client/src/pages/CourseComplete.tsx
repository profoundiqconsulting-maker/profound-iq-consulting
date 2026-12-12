/* Profound IQ — standalone "Course complete / Well done" page.
 *
 * Reached from the final lesson's "Complete course" button (same
 * navigation pattern as "Next module"). Shows completion status plus
 * the staged-payment plan for the course: every stage with its amount
 * and Paid/Free/Pending status. When stages are still outstanding the
 * learner can finish paying here — pay the next stage, or settle all
 * remaining stages in one checkout — after which certificate
 * generation unlocks.
 */
import { useState } from "react";
import { Link, useParams } from "wouter";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BarChart3,
  Check,
  CheckCircle2,
  Circle,
  CreditCard,
  Download,
  Loader2,
  Trophy,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { courseCatalog } from "@shared/courseCatalog";
import { formatStageModuleRange } from "@shared/courseAccess";
import {
  collectCompletedRefs,
  lessonRefKey,
  parseLessonRef,
} from "@shared/courseProgressIds";
import PaystackInlineModal, {
  type PaystackInlineProduct,
} from "@/components/PaystackInlineModal";
import { SocialIcon } from "@/components/SocialMediaIcons";

const fmtKes = (amount: number) => `KES ${amount.toLocaleString()}`;

export default function CourseComplete() {
  const { slug } = useParams<{ slug: string }>();
  const course = courseCatalog.find(item => item.slug === slug);
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [paymentProduct, setPaymentProduct] =
    useState<PaystackInlineProduct | null>(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);

  const courseState = trpc.course.state.useQuery(
    { courseSlug: slug ?? "" },
    { enabled: isAuthenticated && !!course }
  );
  const initializeStage = trpc.course.initializeStageInlinePayment.useMutation();
  const initializeRemaining =
    trpc.course.initializeRemainingStagesInlinePayment.useMutation();
  const verifyStage = trpc.course.verifyStagePayment.useMutation();
  const requestCertificate = trpc.course.requestCertificate.useMutation();
  const downloadCertificatePdf = trpc.course.downloadCertificatePdf.useMutation({
    onError: error =>
      toast.error("Certificate download failed", {
        description: error.message,
      }),
  });

  const record = courseState.data?.find(
    item => item.enrollment.courseSlug === slug
  );
  const enrollmentId = record?.enrollment.id ?? null;
  const sortedStages = [...(record?.stages ?? [])]
    .sort((a, b) => a.stage - b.stage)
    .slice(0, course?.stageAmountsKes?.length || undefined);
  const hasAccessGrant = Boolean(
    (record as { accessGrant?: boolean } | undefined)?.accessGrant
  );
  const stageTotalKes = sortedStages.reduce((sum, s) => sum + s.amountKes, 0);
  const paidStageAmountKes = sortedStages
    .filter(s => s.paymentStatus === "paid")
    .reduce((sum, s) => sum + s.amountKes, 0);
  const remainingStageAmountKes = Math.max(
    stageTotalKes - paidStageAmountKes,
    0
  );
  const nextUnpaidStage = sortedStages.find(s => s.paymentStatus !== "paid");
  const unpaidStageCount = sortedStages.filter(
    s => s.paymentStatus !== "paid"
  ).length;
  const allStagesPaid =
    hasAccessGrant ||
    sortedStages.length === 0 ||
    sortedStages.every(s => s.paymentStatus === "paid");

  const completedLessonIds = (record?.lessons ?? []).map(l => l.lessonId);
  const completedRefs = collectCompletedRefs(completedLessonIds);
  const isLessonComplete = (lessonId: string) => {
    if (completedLessonIds.includes(lessonId)) return true;
    const ref = parseLessonRef(lessonId);
    return ref ? completedRefs.has(lessonRefKey(ref)) : false;
  };
  const totalLessons =
    course?.modules.reduce((sum, m) => sum + m.lessons.length, 0) ?? 0;
  const completedLessons = course
    ? course.modules.reduce(
        (sum, m) =>
          sum + m.lessons.filter(l => isLessonComplete(l.id)).length,
        0
      )
    : 0;
  const completedModules = course
    ? course.modules.filter(m => m.lessons.every(l => isLessonComplete(l.id)))
        .length
    : 0;
  const lessonsComplete = totalLessons > 0 && completedLessons >= totalLessons;
  const quizzesPassed = new Set(
    (record?.quizAttempts ?? [])
      .filter(attempt => attempt.passed)
      .map(attempt => attempt.moduleId)
  ).size;
  const existingCertificate = record?.certificates?.[0] ?? null;
  const canGenerateCertificate = Boolean(
    enrollmentId && lessonsComplete && allStagesPaid && !existingCertificate
  );

  const pageUrl =
    typeof window !== "undefined" && course
      ? `${window.location.origin}/courses/${course.slug}`
      : `/courses/${course?.slug ?? ""}`;
  const shareText = `I completed ${course?.title ?? "this course"} on Profound IQ!`;
  const shareLinks = [
    {
      label: "Share on Facebook",
      shortLabel: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pageUrl)}&quote=${encodeURIComponent(shareText)}`,
      platform: "facebook",
    },
    {
      label: "Share on WhatsApp",
      shortLabel: "WhatsApp",
      href: `https://wa.me/?text=${encodeURIComponent(`${shareText} ${pageUrl}`)}`,
      platform: "whatsapp",
    },
    {
      label: "Share on TikTok",
      shortLabel: "TikTok",
      href: `https://www.tiktok.com/share/video?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(shareText)}`,
      platform: "tiktok",
    },
    {
      label: "Share on LinkedIn",
      shortLabel: "LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(pageUrl)}`,
      platform: "linkedin",
    },
  ];

  const openPayment = (payment: {
    accessCode?: string;
    reference?: string | null;
    amountKes?: number;
    productName?: string;
    productType?: string;
    enrollmentId?: number;
    courseSlug?: string;
    stage?: number;
  }) => {
    setPaymentProduct({
      accessCode: payment.accessCode ?? "",
      reference: payment.reference ?? "",
      amountKes: payment.amountKes ?? 0,
      productName: payment.productName ?? "Course",
      productType: payment.productType as PaystackInlineProduct["productType"],
      enrollmentId: payment.enrollmentId,
      courseSlug: payment.courseSlug,
      stage: payment.stage,
    });
    setPaymentModalOpen(true);
  };

  const handlePayStage = async (stage: number) => {
    if (!enrollmentId || !user?.email) {
      toast.error("Enrollment not found", {
        description: "Please enroll in the course first.",
      });
      return;
    }
    try {
      openPayment(
        await initializeStage.mutateAsync({ enrollmentId, stage })
      );
    } catch (error) {
      toast.error("Payment could not be started", {
        description:
          (error as { message?: string })?.message ?? "Please try again.",
      });
    }
  };

  const handlePayAllRemaining = async () => {
    if (!enrollmentId || !user?.email) {
      toast.error("Enrollment not found", {
        description: "Please enroll in the course first.",
      });
      return;
    }
    try {
      const payment = await initializeRemaining.mutateAsync({ enrollmentId });
      if ((payment as { paid?: boolean }).paid) {
        toast.success("All stages are already paid", {
          description: "Every module in this course is unlocked.",
        });
        void courseState.refetch();
        return;
      }
      openPayment(payment);
    } catch (error) {
      toast.error("Payment could not be started", {
        description:
          (error as { message?: string })?.message ?? "Please try again.",
      });
    }
  };

  const handleGenerateCertificate = () => {
    if (!enrollmentId) return;
    requestCertificate.mutate(
      { enrollmentId },
      {
        onSuccess: () => {
          toast.success("Certificate generated", {
            description:
              "Your certificate of completion is saved under My certificates.",
          });
          void courseState.refetch();
        },
        onError: error =>
          toast.error("Certificate could not be generated", {
            description: error.message,
          }),
      }
    );
  };

  const handleDownloadCertificate = async () => {
    if (!enrollmentId) return;
    try {
      const result = await downloadCertificatePdf.mutateAsync({
        enrollmentId,
      });
      const bytes = Uint8Array.from(atob(result.data), c => c.charCodeAt(0));
      const url = URL.createObjectURL(
        new Blob([bytes], { type: result.contentType })
      );
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = result.filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      // Surfaced via the mutation error toast.
    }
  };

  const paymentModal = (
    <PaystackInlineModal
      open={paymentModalOpen}
      product={paymentProduct}
      customerEmail={user?.email ?? ""}
      onClose={() => setPaymentModalOpen(false)}
      onSuccess={reference => {
        verifyStage.mutate(
          { reference },
          {
            onSuccess: () => {
              toast.success("Payment confirmed", {
                description:
                  "Stage payment received - your course is now unlocked.",
              });
              void courseState.refetch();
              setPaymentModalOpen(false);
              setPaymentProduct(null);
            },
            onError: error => {
              setPaymentModalOpen(false);
              setPaymentProduct(null);
              toast.error("Payment verification failed", {
                description: error.message,
              });
            },
          }
        );
      }}
      onError={() => {
        setPaymentModalOpen(false);
        setPaymentProduct(null);
      }}
    />
  );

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
            <Link
              href="/courses"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#16243d] px-5 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[#f7f3e8] transition hover:bg-[#243c60]"
            >
              <ArrowLeft size={13} aria-hidden="true" /> All courses
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const backLink = (
    <Link
      href={`/courses/${course.slug}`}
      className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[.14em] text-[#5d4613] transition-colors hover:text-[var(--brand-light)]"
    >
      <ArrowLeft size={14} aria-hidden="true" /> Back to course
    </Link>
  );

  if (authLoading || (isAuthenticated && courseState.isLoading)) {
    return (
      <div className="min-h-screen bg-[#f7f3e8] text-[#16243d]">
        <main className="container py-10 sm:py-16">
          <div className="mx-auto max-w-3xl">
            {backLink}
            <div className="mt-10 rounded-3xl border border-[#16243d]/15 bg-white/70 p-10 text-center shadow-xl">
              <Loader2
                className="mx-auto animate-spin text-[var(--brand-light)]"
                size={32}
                aria-hidden="true"
              />
              <p className="eyebrow mt-5 text-[#5d4613]">
                Loading your completion status
              </p>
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
            {backLink}
            <div className="mt-10 rounded-3xl border border-[#16243d]/15 bg-white/70 p-8 text-center shadow-xl sm:p-10">
              <Trophy
                className="mx-auto text-[var(--brand)]"
                size={40}
                aria-hidden="true"
              />
              <h1 className="display mt-4 text-4xl">Sign in to continue</h1>
              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#4a566a]">
                Sign in with the account you used for {course.title} to see
                your completion status, staged payments and certificate.
              </p>
              <Link
                href={`/auth?mode=login&returnTo=${encodeURIComponent(`/courses/${course.slug}/complete`)}`}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#c9a34e] px-6 py-3.5 text-[11px] font-black uppercase tracking-[.12em] text-[#16243d] transition hover:bg-[#b38e3f]"
              >
                Sign in <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const nextHref =
    course.slug === "pre-university-mentorship"
      ? "/portal/senior?view=roadmap"
      : "/courses";
  const nextLabel =
    course.slug === "pre-university-mentorship"
      ? "Roadmap overview"
      : "Browse more courses";

  return (
    <div className="min-h-screen bg-[#f7f3e8] text-[#16243d]">
      <main className="container py-8 sm:py-12">
        <div className="mx-auto max-w-5xl">
          <div className="mb-2 flex items-center justify-between">
            {backLink}
            <span className="rounded-full border border-[var(--brand)]/40 bg-[#fffaf0] px-3 py-1 text-[10px] font-black uppercase tracking-[.10em] text-[#8b5e14]">
              {lessonsComplete
                ? "100% complete"
                : `${completedLessons} of ${totalLessons} lessons`}
            </span>
          </div>

          {/* Well done hero */}
          <section
            aria-labelledby="course-complete-heading"
            className="mt-6 overflow-hidden rounded-3xl bg-[#16243d] p-8 text-center text-[#f7f3e8] shadow-xl sm:p-12"
          >
            <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[var(--brand)]">
              <Trophy size={38} className="text-[#16243d]" aria-hidden="true" />
            </div>
            <p className="eyebrow mt-6 text-[#e8c97a]">
              {lessonsComplete ? "Course complete" : "Course progress"}
            </p>
            <h1
              id="course-complete-heading"
              className="display mt-2 text-4xl sm:text-5xl"
            >
              {lessonsComplete ? "Well done!" : "Almost there"}
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-[#d7deea]">
              {lessonsComplete
                ? `You finished every lesson in ${course.title}.`
                : `You have completed ${completedLessons} of ${totalLessons} lessons in ${course.title}. Finish the remaining lessons to complete the course.`}
            </p>
            <dl className="mx-auto mt-8 grid max-w-2xl grid-cols-3 gap-4">
              <div>
                <dt className="text-[10px] font-black uppercase tracking-[.12em] text-[#93a5bd]">
                  Lessons
                </dt>
                <dd className="display mt-1 text-2xl">
                  {completedLessons}
                  <span className="text-base text-[#93a5bd]">/{totalLessons}</span>
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-black uppercase tracking-[.12em] text-[#93a5bd]">
                  Modules
                </dt>
                <dd className="display mt-1 text-2xl">
                  {completedModules}
                  <span className="text-base text-[#93a5bd]">
                    /{course.modules.length}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-black uppercase tracking-[.12em] text-[#93a5bd]">
                  Quizzes passed
                </dt>
                <dd className="display mt-1 text-2xl">
                  {quizzesPassed}
                  <span className="text-base text-[#93a5bd]">
                    /{course.modules.length}
                  </span>
                </dd>
              </div>
            </dl>
          </section>

          {/* Journey checklist — every module and lesson with its status */}
          {record && (
            <section
              aria-labelledby="journey-heading"
              className="mt-8 rounded-3xl border border-[#16243d]/15 bg-[var(--card)] p-6 shadow-xl sm:p-8"
            >
              <p className="eyebrow text-[#5d4613]">Course completion summary</p>
              <h2
                id="journey-heading"
                className="display mt-1 text-2xl text-[#16243d]"
              >
                Your journey, module by module
              </h2>
              <p className="mt-1 text-sm text-[#4a566a]">
                Every lesson in {course.title} with its completion status —
                tap any completed lesson to revisit it.
              </p>
              <div className="mt-6 space-y-4">
                {course.modules.map((module, moduleIndex) => {
                  const doneInModule = module.lessons.filter(lesson =>
                    isLessonComplete(lesson.id)
                  ).length;
                  const moduleDone =
                    doneInModule === module.lessons.length &&
                    module.lessons.length > 0;
                  const moduleStatus = moduleDone
                    ? "Complete"
                    : doneInModule > 0
                      ? `In progress · ${doneInModule}/${module.lessons.length}`
                      : "Not started";
                  return (
                    <div
                      key={module.id}
                      className="rounded-2xl border border-[#16243d]/10 bg-white/80 p-4 sm:p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-bold text-[#16243d]">
                          Module {moduleIndex + 1}: {module.title}
                        </h3>
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-black uppercase tracking-wide ${
                            moduleDone
                              ? "bg-emerald-100 text-emerald-800"
                              : doneInModule > 0
                                ? "bg-amber-100 text-amber-800"
                                : "bg-[#16243d]/5 text-[#4a566a]"
                          }`}
                        >
                          {moduleStatus}
                        </span>
                      </div>
                      <ul className="mt-3 space-y-1.5">
                        {module.lessons.map((lesson, lessonIndex) => {
                          const complete = isLessonComplete(lesson.id);
                          const row = (
                            <>
                              {complete ? (
                                <CheckCircle2
                                  size={16}
                                  className="mt-0.5 shrink-0 text-emerald-600"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Circle
                                  size={16}
                                  className="mt-0.5 shrink-0 text-[#4a566a]/50"
                                  aria-hidden="true"
                                />
                              )}
                              <span className="min-w-0">
                                <span className="block text-sm font-medium text-[#16243d]">
                                  Lesson {lessonIndex + 1}: {lesson.title}
                                </span>
                                <span className="sr-only">
                                  {complete ? "completed" : "not completed"}
                                </span>
                              </span>
                            </>
                          );
                          return (
                            <li key={lesson.id} className="flex">
                              {complete ? (
                                <Link
                                  href={`/courses/${course.slug}?module=${module.id}&lesson=${lesson.id}`}
                                  className="flex min-h-11 flex-1 items-start gap-2 rounded-lg px-2 py-1.5 transition hover:bg-[#f7f3e8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e]"
                                  aria-label={`Revisit lesson ${lessonIndex + 1}: ${lesson.title} (completed)`}
                                >
                                  {row}
                                </Link>
                              ) : (
                                <span className="flex flex-1 items-start gap-2 px-2 py-1.5">
                                  {row}
                                </span>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Staged payments status + checkout */}
          <section
            aria-labelledby="staged-payments-heading"
            className="mt-8 rounded-3xl border border-[#16243d]/15 bg-[var(--card)] p-6 shadow-xl sm:p-8"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="eyebrow text-[#5d4613]">Staged payments</p>
                <h2
                  id="staged-payments-heading"
                  className="display mt-1 text-2xl text-[#16243d]"
                >
                  {allStagesPaid
                    ? "Payments complete"
                    : "Payments outstanding"}
                </h2>
                <p className="mt-1 text-sm text-[#4a566a]">
                  {hasAccessGrant
                    ? "All stages are unlocked for your account."
                    : allStagesPaid
                      ? "Every stage is paid - the full course is unlocked, including your certificate."
                      : record
                        ? "Finish the outstanding stages below to unlock every module and your certificate."
                        : "Enroll in the course to start paying by stage."}
                </p>
              </div>
              {record && (
                <div className="text-right">
                  <p className="text-[10px] font-black uppercase tracking-[.12em] text-[#5d4613]">
                    Paid so far
                  </p>
                  <p className="display text-2xl text-[#16243d]">
                    {fmtKes(paidStageAmountKes)}
                    <span className="text-base text-[#4a566a]">
                      {" "}
                      / {fmtKes(stageTotalKes)}
                    </span>
                  </p>
                </div>
              )}
            </div>

            {record && (
              <div
                role="progressbar"
                aria-valuenow={
                  stageTotalKes > 0
                    ? Math.round((paidStageAmountKes / stageTotalKes) * 100)
                    : 100
                }
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`Staged payments: ${fmtKes(paidStageAmountKes)} of ${fmtKes(stageTotalKes)} paid`}
                className="mt-5 h-2.5 w-full rounded-full bg-[#16243d]/10"
              >
                <div
                  className="h-full rounded-full bg-[var(--brand)]"
                  style={{
                    width: `${stageTotalKes > 0 ? (paidStageAmountKes / stageTotalKes) * 100 : 100}%`,
                  }}
                />
              </div>
            )}

            <ol className="mt-5 divide-y divide-[#16243d]/10">
              {(record
                ? sortedStages.map(s => ({
                    stage: s.stage,
                    amountKes: s.amountKes,
                    paid: s.paymentStatus === "paid",
                  }))
                : course.stageAmountsKes.map((amountKes, i) => ({
                    stage: i + 1,
                    amountKes,
                    paid: false,
                  }))
              ).map(row => {
                const isNext = nextUnpaidStage?.stage === row.stage && !!record;
                return (
                  <li key={row.stage} className="flex flex-wrap items-center gap-3 py-3">
                    <span
                      aria-hidden="true"
                      className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-black ${
                        row.paid
                          ? "bg-[var(--success)] text-white"
                          : "bg-[#16243d]/10 text-[#16243d]"
                      }`}
                    >
                      {row.paid ? <Check size={16} /> : row.stage}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-[#16243d]">
                        Stage {row.stage} ·{" "}
                        {formatStageModuleRange(row.stage, course.modules.length)}
                      </p>
                      <p className="text-xs text-[#4a566a]">
                        {row.amountKes === 0
                          ? "Free stage"
                          : fmtKes(row.amountKes)}
                        {!row.paid && isNext ? " · Pay this stage next" : null}
                        {!row.paid && record && !isNext
                          ? " · Unlocks after the previous stage"
                          : null}
                      </p>
                    </div>
                    {row.paid ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[var(--success)] bg-[var(--success)]/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-[.1em] text-[var(--success-hover)]">
                        <Check size={12} aria-hidden="true" /> Paid
                      </span>
                    ) : record && isNext && !hasAccessGrant ? (
                      <button
                        type="button"
                        onClick={() => void handlePayStage(row.stage)}
                        disabled={initializeStage.isPending}
                        aria-label={`Pay stage ${row.stage}, ${fmtKes(row.amountKes)}`}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#c9a34e] px-4 py-2.5 text-[11px] font-black uppercase tracking-[.1em] text-[#16243d] transition hover:bg-[#b38e3f] disabled:opacity-60"
                      >
                        <CreditCard size={14} aria-hidden="true" />
                        Pay {fmtKes(row.amountKes)}
                      </button>
                    ) : (
                      <span className="rounded-full border border-[#16243d]/20 px-2.5 py-1 text-[10px] font-black uppercase tracking-[.1em] text-[#4a566a]">
                        Pending
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>

            {!record ? (
              <Link
                href={`/courses/${course.slug}`}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#16243d] px-5 py-3.5 text-[11px] font-black uppercase tracking-[.12em] text-[#f7f3e8] transition hover:bg-[#243c60]"
              >
                Enroll to start paying by stage <ArrowRight size={14} aria-hidden="true" />
              </Link>
            ) : !allStagesPaid && !hasAccessGrant ? (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#16243d] px-5 py-4">
                <p className="text-sm text-[#f7f3e8]">
                  <span className="font-bold">Finish paying now.</span>{" "}
                  {unpaidStageCount > 1
                    ? `Settle all ${unpaidStageCount} remaining stages (${fmtKes(remainingStageAmountKes)}) in one checkout and unlock everything, including your certificate.`
                    : `Settle the last stage (${fmtKes(remainingStageAmountKes)}) to unlock your certificate.`}
                </p>
                <div className="flex flex-wrap gap-2">
                  {nextUnpaidStage && (
                    <button
                      type="button"
                      onClick={() => void handlePayStage(nextUnpaidStage.stage)}
                      disabled={initializeStage.isPending}
                      className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-5 py-3 text-[11px] font-black uppercase tracking-[.1em] text-white transition hover:bg-white/10 disabled:opacity-60"
                    >
                      <CreditCard size={14} aria-hidden="true" />
                      Pay next stage · {fmtKes(nextUnpaidStage.amountKes)}
                    </button>
                  )}
                  {unpaidStageCount > 1 && (
                    <button
                      type="button"
                      onClick={() => void handlePayAllRemaining()}
                      disabled={initializeRemaining.isPending}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#c9a34e] px-5 py-3 text-[11px] font-black uppercase tracking-[.1em] text-[#16243d] transition hover:bg-[#b38e3f] disabled:opacity-60"
                    >
                      <CreditCard size={14} aria-hidden="true" />
                      Pay all remaining · {fmtKes(remainingStageAmountKes)}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <p className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[var(--success-hover)]">
                <Check size={16} aria-hidden="true" /> All stages paid - every
                module is unlocked.
              </p>
            )}
          </section>

          {/* Certificate */}
          <section
            aria-labelledby="certificate-heading"
            className="mt-8 rounded-3xl border border-[#c9a34e]/40 bg-[#fffaf0] p-6 shadow-sm sm:p-8"
          >
            <h2
              id="certificate-heading"
              className="display flex items-center gap-2 text-2xl text-[#16243d]"
            >
              <Award size={22} className="text-[#8b5e14]" aria-hidden="true" />
              Certificate of completion
            </h2>
            {existingCertificate ? (
              <>
                <p className="mt-2 text-sm leading-7 text-[#4a566a]">
                  Your certificate{" "}
                  <span className="font-bold text-[#16243d]">
                    {existingCertificate.certificateNumber}
                  </span>{" "}
                  has been generated and saved. Download it any time, or find
                  it under My certificates.
                  {course.slug === "pre-university-mentorship"
                    ? " It is also reflected in your analytics dashboard."
                    : ""}
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => void handleDownloadCertificate()}
                    disabled={downloadCertificatePdf.isPending}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#c9a34e] px-5 py-3.5 text-[11px] font-black uppercase tracking-[.12em] text-[#16243d] transition hover:bg-[#b38e3f] disabled:opacity-60"
                  >
                    <Download size={14} aria-hidden="true" />
                    {downloadCertificatePdf.isPending
                      ? "Preparing PDF..."
                      : "Download certificate (PDF)"}
                  </button>
                  <Link
                    href="/dashboard/certificates"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#16243d]/25 bg-white px-5 py-3.5 text-[11px] font-black uppercase tracking-[.12em] text-[#16243d] transition hover:border-[#16243d]"
                  >
                    <Award size={14} aria-hidden="true" /> My certificates
                  </Link>
                </div>
              </>
            ) : canGenerateCertificate ? (
              <>
                <p className="mt-2 text-sm leading-7 text-[#4a566a]">
                  You have completed every lesson and every payment stage.
                  Generate your certificate now - it will be saved to your
                  account and available under My certificates.
                </p>
                <button
                  type="button"
                  onClick={handleGenerateCertificate}
                  disabled={requestCertificate.isPending}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#16243d] px-6 py-3.5 text-[11px] font-black uppercase tracking-[.12em] text-[#f7f3e8] transition hover:bg-[#243c60] disabled:opacity-60"
                >
                  <Award size={14} aria-hidden="true" />
                  {requestCertificate.isPending
                    ? "Generating..."
                    : "Generate my certificate"}
                </button>
              </>
            ) : (
              <p className="mt-2 text-sm leading-7 text-[#4a566a]">
                {!record
                  ? "Enroll and complete the course to earn your certificate of completion."
                  : !lessonsComplete
                    ? `Complete the remaining ${totalLessons - completedLessons} lesson${totalLessons - completedLessons === 1 ? "" : "s"} to unlock your certificate.`
                    : "Finish the outstanding payment stages above to unlock certificate generation."}
              </p>
            )}
            {lessonsComplete && (
              <div className="mt-8 border-t border-[#c9a34e]/30 pt-5">
                <p className="text-[10px] font-black uppercase tracking-[.14em] text-[#5d4613]">
                  Share your achievement
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {shareLinks.map(({ label, shortLabel, href, platform }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      title={label}
                      className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#16243d]/15 bg-white px-4 py-2 text-sm font-bold text-[#16243d] transition hover:border-[#c9a34e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e]"
                    >
                      <SocialIcon platform={platform} size={16} /> {shortLabel}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Next steps */}
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={`/courses/${course.slug}`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#16243d] px-5 py-3.5 text-[11px] font-black uppercase tracking-[.12em] text-[#f7f3e8] transition hover:bg-[#243c60]"
            >
              <ArrowLeft size={14} aria-hidden="true" /> Back to course
            </Link>
            <Link
              href={nextHref}
              className="inline-flex items-center gap-2 rounded-xl bg-[#c9a34e] px-5 py-3.5 text-[11px] font-black uppercase tracking-[.12em] text-[#16243d] transition hover:bg-[#b38e3f]"
            >
              {nextLabel} <ArrowRight size={14} aria-hidden="true" />
            </Link>
            {course.slug === "pre-university-mentorship" && (
              <Link
                href="/portal/senior/analytics"
                className="inline-flex items-center gap-2 rounded-xl bg-[#16243d] px-5 py-3.5 text-[11px] font-black uppercase tracking-[.12em] text-[#f7f3e8] transition hover:bg-[#243c60]"
              >
                <BarChart3 size={14} aria-hidden="true" /> Analytics dashboard
              </Link>
            )}
            {!lessonsComplete && record && (
              <Link
                href={`/courses/${course.slug}?workspace=1`}
                className="inline-flex items-center gap-2 rounded-xl border border-[#16243d]/25 bg-white px-5 py-3.5 text-[11px] font-black uppercase tracking-[.12em] text-[#16243d] transition hover:border-[#16243d]"
              >
                Continue learning <ArrowRight size={14} aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </main>
      {paymentModal}
    </div>
  );
}
