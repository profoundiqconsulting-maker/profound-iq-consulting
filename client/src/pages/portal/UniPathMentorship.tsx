/* Profound IQ — Senior Portal UniPath Mentorship (Milestone 7) */
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { SeniorHomeButton } from "@/components/portal/SeniorHomeButton";
import {
  Award,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Layers,
  ShieldAlert,
  UserPlus,
  Users,
} from "lucide-react";

const MODULES = [
  { title: "Money & Budgeting Skills: Spend, Save, and Plan Well", stage: 1 },
  {
    title: "Personal Healthcare & Basic First Aid: Care for Yourself Well",
    stage: 1,
  },
  { title: "Social Skills & Manners: Relationships That Work", stage: 2 },
  {
    title: "Organization & Presentation Skills: Order, Care, and Courage",
    stage: 2,
  },
  { title: "Communication & Behavioral Skills: Speak Well, Act Rightly", stage: 2 },
  { title: "Coping with Emotions: Feel Fully, Act Wisely", stage: 3 },
  { title: "Problem-Solving Skills: Face It, Solve It, Learn from It", stage: 3 },
] as const;

const OUTCOMES = [
  "One-month personal budget and savings plan",
  "Personal health card and home first-aid kit checklist",
  "Social confidence and friendship plan",
  "Personal organization system and presentation routine",
  "Communication and character commitments card",
  "Personal emotional coping toolkit",
  "Worked problem-solving portfolio",
] as const;

const STAGES = [
  { label: "Stage 1", unlocks: "Modules 1–2", amount: "KES 1,333" },
  { label: "Stage 2", unlocks: "Modules 3–5", amount: "KES 1,333" },
  { label: "Stage 3", unlocks: "Modules 6–7 + certificate", amount: "KES 1,333" },
] as const;

const TOTAL_LESSONS = 49;

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e] focus-visible:ring-offset-2";

export default function UniPathMentorship() {
  const { user } = useAuth();
  const [gating, setGating] = useState<{ ok: boolean; msg?: string } | null>(
    null
  );

  const liveQueryOptions = {
    enabled: Boolean(user),
    retry: false,
    refetchInterval: 15_000,
    refetchOnWindowFocus: true,
  };
  const milestones = trpc.unipath.list.useQuery(undefined, liveQueryOptions);
  const courseState = trpc.course.state.useQuery(undefined, liveQueryOptions);
  const preUniState = trpc.preUniMentorship.state.useQuery(
    undefined,
    liveQueryOptions,
  );
  const completeMilestone = trpc.unipath.completeMilestone.useMutation();
  const requestCertificate = trpc.course.requestCertificate.useMutation();
  const issueLegacyCertificate =
    trpc.preUniMentorship.issueCertificate.useMutation();
  const certificateProcessingRef = useRef(false);
  const [awardMsg, setAwardMsg] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  const courseEnrollment = (courseState.data ?? []).find(
    record => record.enrollment.courseSlug === "pre-university-mentorship",
  );
  const courseEnrollmentId = courseEnrollment?.enrollment.id ?? null;
  const legacyEnrolled = Boolean(preUniState.data?.enrolled);
  const legacyProgress = legacyEnrolled
    ? preUniState.data?.progress
    : null;

  // Lesson completion is recorded in two systems (legacy mentorship state
  // with `pre-uni-m{n}-lesson-{n}` ids, catalog course progress with
  // `…module-{n}-lesson-{n}` ids) — union both so either entry point counts.
  const completedLessonRefs = new Set<string>();
  const addCompletedLesson = (id: string) => {
    const match =
      id.match(/module-(\d+)-lesson-(\d+)/) ??
      id.match(/-m(\d+)-lesson-(\d+)/);
    if (match) {
      completedLessonRefs.add(`${Number(match[1])}:${Number(match[2])}`);
    }
  };
  for (const id of legacyProgress?.completedLessons ?? []) {
    addCompletedLesson(id);
  }
  for (const row of courseEnrollment?.lessons ?? []) {
    addCompletedLesson(row.lessonId);
  }
  const completedLessonCount = completedLessonRefs.size;
  const allLessonsComplete = completedLessonCount >= TOTAL_LESSONS;
  const existingCertificateNumber =
    courseEnrollment?.certificates?.[0]?.certificateNumber ??
    (legacyEnrolled
      ? preUniState.data?.certificate?.certificateNumber
      : undefined);
  const certificateProcessing =
    requestCertificate.isPending ||
    issueLegacyCertificate.isPending ||
    completeMilestone.isPending;

  // Process the certificate: the server verifies every lesson is complete
  // (and stages paid) before issuing, then Milestone 7 is completed.
  const processCertificate = async () => {
    if (certificateProcessingRef.current) return;
    certificateProcessingRef.current = true;
    setAwardMsg(null);
    try {
      let certificateNumber: string | undefined;
      if (courseEnrollmentId) {
        const result = await requestCertificate.mutateAsync({
          enrollmentId: courseEnrollmentId,
        });
        certificateNumber = result.certificateNumber ?? undefined;
      } else if (legacyEnrolled) {
        const result = await issueLegacyCertificate.mutateAsync();
        certificateNumber = result.certificateNumber;
      } else {
        certificateProcessingRef.current = false;
        setAwardMsg({
          kind: "error",
          text: "Enrol in the Pre-University Mentorship course first — your certificate will be processed automatically once every lesson is marked complete.",
        });
        return;
      }
      try {
        await completeMilestone.mutateAsync({ milestone: 7 });
      } catch {
        // Milestone 7 may already be completed — the certificate is processed.
      }
      setAwardMsg({
        kind: "success",
        text: certificateNumber
          ? `Certificate processed: ${certificateNumber}. It is saved in your analytics dashboard.`
          : "Certificate processed. It is saved in your analytics dashboard.",
      });
      setGating({ ok: true, msg: "Already completed." });
      void courseState.refetch();
      void preUniState.refetch();
      void milestones.refetch();
    } catch (error) {
      certificateProcessingRef.current = false;
      setAwardMsg({
        kind: "error",
        text:
          error instanceof Error
            ? error.message
            : "Could not process your certificate yet. Please try again.",
      });
    }
  };

  useEffect(() => {
    const data = milestones.data ?? [];
    const m6 = data.find(m => m.milestone === 6);
    const m7 = data.find(m => m.milestone === 7);

    if (m7?.status === "completed") {
      setGating({ ok: true, msg: "Already completed." });
      return;
    }
    if (!m6 || m6.status !== "completed") {
      setGating({
        ok: false,
        msg: "Complete Reports & Analytics (Milestone 6) before accessing the mentorship course.",
      });
      return;
    }
    setGating({ ok: true });
  }, [milestones.data]);

  const handleComplete = () => {
    if (!allLessonsComplete) {
      const remaining = TOTAL_LESSONS - completedLessonCount;
      setAwardMsg({
        kind: "error",
        text: `${remaining} lesson${remaining === 1 ? "" : "s"} remaining — ${completedLessonCount}/${TOTAL_LESSONS} complete. Mark every lesson complete and your certificate will be processed automatically.`,
      });
      return;
    }
    void processCertificate();
  };

  // As soon as every lesson is marked complete, process the certificate
  // automatically (once). Manual processing remains available via the button.
  useEffect(() => {
    if (!gating?.ok || gating.msg === "Already completed.") return;
    if (!allLessonsComplete || existingCertificateNumber) return;
    if (!courseEnrollmentId && !legacyEnrolled) return;
    void processCertificate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    gating,
    allLessonsComplete,
    existingCertificateNumber,
    courseEnrollmentId,
    legacyEnrolled,
    completedLessonCount,
  ]);

  if (!gating) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center">
        <div
          className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#c9a34e]"
          role="status"
          aria-label="Loading mentorship programme"
        />
      </div>
    );
  }

  if (!gating.ok) {
    return (
      <div className="min-h-screen bg-[var(--bg)]">
        <main className="container mx-auto px-4 py-10 sm:px-6 sm:py-16 max-w-2xl">
          <Card className="rounded-2xl p-6 text-center shadow-sm sm:p-10">
            <ShieldAlert
              className="mb-4 h-12 w-12 mx-auto text-[#b3261e]"
              aria-hidden="true"
            />
            <h1 className="mb-3 text-2xl font-extrabold text-[#16243d] sm:text-3xl">
              Mentorship Course Locked
            </h1>
            <p className="mx-auto mb-8 max-w-md text-base leading-relaxed text-[#33415c]">
              {gating.msg}
            </p>
            <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/portal/senior/analytics"
                className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#16243d] px-6 text-base font-semibold text-white transition-colors hover:bg-[#22365a] ${FOCUS_RING}`}
              >
                Go to Reports &amp; Analytics <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/portal/senior?view=roadmap"
                className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#16243d]/25 bg-white px-6 text-base font-semibold text-[#16243d] transition-colors hover:bg-[#f7f3e8] ${FOCUS_RING}`}
              >
                Back to Roadmap
              </Link>
            </div>
          </Card>
        </main>
      </div>
    );
  }

  if (gating.msg === "Already completed.") {
    return (
      <div className="min-h-screen bg-[var(--bg)]">
        <main className="container mx-auto px-4 py-10 sm:px-6 sm:py-16 max-w-2xl">
          <Card className="rounded-2xl border-[#2d6a4f]/40 bg-[#2d6a4f]/10 p-6 text-center shadow-sm sm:p-10">
            <CheckCircle2
              className="mb-4 h-12 w-12 mx-auto text-[#2d6a4f]"
              aria-hidden="true"
            />
            <h1 className="mb-3 text-2xl font-extrabold text-[#16243d] sm:text-3xl">
              Certificate Awarded
            </h1>
            <p className="mx-auto mb-8 max-w-md text-base leading-relaxed text-[#33415c]">
              You have completed the Mentoring Course: Essential Life Skills
              programme. Your certificate has been issued.
            </p>
            <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/portal/senior/analytics"
                className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#16243d] px-6 text-base font-semibold text-white transition-colors hover:bg-[#22365a] ${FOCUS_RING}`}
              >
                View analytics &amp; certificates <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/portal/senior?view=roadmap"
                className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#16243d]/25 bg-white px-6 text-base font-semibold text-[#16243d] transition-colors hover:bg-[#f7f3e8] ${FOCUS_RING}`}
              >
                Back to Roadmap
              </Link>
            </div>
          </Card>
        </main>
      </div>
    );
  }

  const primaryActionClass = `group flex min-h-14 items-center gap-3 rounded-2xl border-2 border-[#16243d] bg-[#16243d] p-4 text-left text-white shadow-sm transition-colors hover:bg-[#22365a] motion-safe:hover:-translate-y-0.5 ${FOCUS_RING}`;
  const secondaryActionClass = `group flex min-h-14 items-center gap-3 rounded-2xl border-2 border-[#16243d]/20 bg-white p-4 text-left text-[#16243d] transition-colors hover:border-[#16243d]/45 hover:bg-[#f7f3e8] motion-safe:hover:-translate-y-0.5 ${FOCUS_RING}`;

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <a
        href="#mentorship-actions"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#16243d] focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to mentorship actions
      </a>
      <main className="container mx-auto px-4 pb-28 pt-6 sm:px-6 sm:pb-16 sm:pt-8 max-w-4xl">
        <div className="mb-6 flex items-center justify-between gap-3">
          <Link
            href="/portal/senior?view=roadmap"
            className={`-ml-2 inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-medium text-[#16243d] transition-colors hover:bg-white/70 ${FOCUS_RING}`}
          >
            <ArrowRight className="h-4 w-4 rotate-180" aria-hidden="true" /> Back
            to Roadmap
          </Link>
          <SeniorHomeButton />
        </div>

        {/* Hero */}
        <Card className="rounded-2xl p-6 shadow-sm sm:p-10">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#16243d] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#f0d48a]">
            <Award className="h-3.5 w-3.5" aria-hidden="true" />
            Milestone 7 of 7 · Certificate programme
          </p>
          <h1 className="text-3xl font-extrabold leading-tight text-[#16243d] sm:text-4xl">
            Mentoring Course: Essential Life Skills
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#33415c] sm:text-lg sm:leading-relaxed">
            A seven-module mentoring course in the essential life skills
            every Kenyan teenager needs — money and budgeting, healthcare
            and first aid, social skills and manners, organization and
            presentation, communication and behaviour, coping with
            emotions, and problem-solving.
          </p>

          <ul
            className="mt-6 flex flex-wrap gap-2"
            aria-label="Programme at a glance"
          >
            {[
              { icon: Layers, label: "7 modules" },
              { icon: BookOpen, label: "49 lessons" },
              { icon: ClipboardCheck, label: "7 applied quizzes" },
              { icon: Award, label: "Certificate included" },
            ].map(({ icon: Icon, label }) => (
              <li
                key={label}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#16243d]/15 bg-[#f7f3e8] px-3 py-1.5 text-sm font-semibold text-[#16243d]"
              >
                <Icon className="h-4 w-4 text-[#8b5e14]" aria-hidden="true" />
                {label}
              </li>
            ))}
          </ul>

          <h2 className="mt-8 text-base font-bold text-[#16243d]">
            What you will produce
          </h2>
          <ul className="mt-3 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
            {OUTCOMES.map(outcome => (
              <li key={outcome} className="flex items-start gap-2.5 text-[15px] leading-snug text-[#33415c]">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#2d6a4f]"
                  aria-hidden="true"
                />
                {outcome}
              </li>
            ))}
          </ul>
        </Card>

        {/* Primary actions */}
        <section id="mentorship-actions" aria-labelledby="mentorship-actions-heading" className="mt-8 scroll-mt-6">
          <h2 id="mentorship-actions-heading" className="text-lg font-bold text-[#16243d]">
            Start here
          </h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <Link href="/courses/pre-university-mentorship" className={primaryActionClass}>
              <BookOpen className="h-6 w-6 shrink-0 text-[#f0d48a]" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block text-base font-bold">Browse the programme</span>
                <span className="block text-sm text-white/80">
                  Modules, fees &amp; enrolment · KES 3,999
                </span>
              </span>
              <ArrowRight className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
            <Link
              href="/courses/pre-university-mentorship?workspace=1&lesson=pre-university-mentorship-module-7-lesson-2"
              className={secondaryActionClass}
            >
              <Users className="h-6 w-6 shrink-0 text-[#8b5e14]" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block text-base font-bold">Find a mentor</span>
                <span className="block text-sm text-[#33415c]">
                  Module 7 · Finding &amp; approaching your mentor
                </span>
              </span>
              <ArrowRight className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
            <Link href="/contact" className={secondaryActionClass}>
              <UserPlus className="h-6 w-6 shrink-0 text-[#8b5e14]" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block text-base font-bold">Become a mentor</span>
                <span className="block text-sm text-[#33415c]">
                  Register interest — mentors onboard per cohort
                </span>
              </span>
              <ArrowRight className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
            <Button
              onClick={handleComplete}
              disabled={certificateProcessing}
              variant="outline"
              className="min-h-12 rounded-xl px-5 text-base font-semibold"
              aria-describedby="award-certificate-help"
            >
              {certificateProcessing
                ? "Processing your certificate…"
                : allLessonsComplete
                  ? "All lessons complete — process my certificate"
                  : `Award certificate (${completedLessonCount}/${TOTAL_LESSONS} lessons complete)`}
            </Button>
            <p id="award-certificate-help" className="text-sm leading-snug text-[#33415c]">
              {allLessonsComplete
                ? "Every lesson is marked complete — your certificate is processed automatically."
                : `${TOTAL_LESSONS - completedLessonCount} lesson${TOTAL_LESSONS - completedLessonCount === 1 ? "" : "s"} remaining before your certificate can be processed.`}
            </p>
          </div>
          {awardMsg && (
            <p
              className={`mt-3 rounded-xl p-3 text-sm ${
                awardMsg.kind === "success"
                  ? "bg-[#2d6a4f]/10 text-[#1d4a38]"
                  : "bg-red-50 text-red-800"
              }`}
              role={awardMsg.kind === "success" ? "status" : "alert"}
            >
              {awardMsg.text}
            </p>
          )}
        </section>

        {/* Fees + modules */}
        <div className="mt-8 grid gap-4 lg:grid-cols-[2fr_3fr]">
          <Card className="rounded-2xl p-6 shadow-sm sm:p-7">
            <h2 className="text-lg font-bold text-[#16243d]">Programme fee &amp; stages</h2>
            <dl className="mt-4 space-y-1">
              <div className="flex min-h-12 items-center justify-between gap-3 border-b border-[#16243d]/10 pb-3">
                <dt className="text-[15px] font-semibold text-[#16243d]">Total fee</dt>
                <dd className="text-lg font-extrabold text-[#16243d]">KES 3,999</dd>
              </div>
              {STAGES.map(stage => (
                <div
                  key={stage.label}
                  className="flex min-h-12 items-center justify-between gap-3 border-b border-[#16243d]/10 py-2 last:border-b-0"
                >
                  <dt className="text-[15px] text-[#33415c]">
                    <span className="font-semibold text-[#16243d]">{stage.label}</span>
                    <span className="block text-sm">{stage.unlocks}</span>
                  </dt>
                  <dd className="text-[15px] font-bold text-[#16243d]">{stage.amount}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-sm leading-relaxed text-[#33415c]">
              Three equal installments. Each stage unlocks its modules; the
              final stage also issues your certificate.
            </p>
          </Card>

          <Card className="rounded-2xl p-6 shadow-sm sm:p-7">
            <h2 className="text-lg font-bold text-[#16243d]">The 7 modules</h2>
            <ol className="mt-4 space-y-3">
              {MODULES.map((mod, i) => (
                <li key={mod.title} className="flex items-start gap-3">
                  <span
                    className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#16243d] text-xs font-bold text-white"
                    aria-hidden="true"
                  >
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1 text-[15px] leading-snug text-[#33415c]">
                    {mod.title}
                    <span className="mt-1 block text-xs font-semibold uppercase tracking-wide text-[#8b5e14]">
                      Stage {mod.stage}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </Card>
        </div>

        <nav
          aria-label="Milestone navigation"
          className="mt-8 flex flex-col gap-3 border-t border-[#16243d]/10 pt-6 sm:flex-row sm:items-center sm:justify-between"
        >
          <Link
            href="/portal/senior/analytics"
            className={`group inline-flex min-h-12 items-center gap-3 rounded-xl border border-[#16243d]/25 bg-white px-4 py-2 text-[#16243d] transition-colors hover:bg-[#f7f3e8] ${FOCUS_RING}`}
          >
            <ArrowRight className="h-5 w-5 rotate-180 shrink-0" aria-hidden="true" />
            <span>
              <span className="block text-[11px] font-bold uppercase tracking-wide text-[#8b5e14]">
                Previous milestone
              </span>
              <span className="block text-[15px] font-bold">
                Milestone 6 · Reports &amp; Analytics
              </span>
            </span>
          </Link>
          <p className="hidden text-sm font-medium text-[#33415c] lg:block">
            Milestone 7 of 7 — final milestone
          </p>
          <Link
            href="/portal/senior?view=roadmap"
            className={`group inline-flex min-h-12 items-center gap-3 rounded-xl bg-[#16243d] px-4 py-2 text-white transition-colors hover:bg-[#22365a] ${FOCUS_RING}`}
          >
            <span>
              <span className="block text-[11px] font-bold uppercase tracking-wide text-[#f0d48a]">
                Next
              </span>
              <span className="block text-[15px] font-bold">Roadmap overview</span>
            </span>
            <ArrowRight
              className="h-5 w-5 shrink-0 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </nav>
      </main>

      {/* Mobile sticky primary action */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#16243d]/10 bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur sm:hidden">
        <Link
          href="/courses/pre-university-mentorship"
          className={`flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#c9a34e] px-4 py-3 text-base font-bold text-[#16243d] transition-colors hover:bg-[#b2701e] ${FOCUS_RING}`}
        >
          <BookOpen className="h-5 w-5" aria-hidden="true" />
          Browse the programme · KES 3,999
        </Link>
      </div>
    </div>
  );
}
