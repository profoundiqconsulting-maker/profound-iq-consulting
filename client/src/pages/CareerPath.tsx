/* Profound IQ Consulting — CareerPath redesigned for executive conversion */
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  BarChart3,
  BookOpen,
  Brain,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock3,
  Compass,
  CreditCard,
  Download,
  Flag,
  FlaskConical,
  GraduationCap,
  Heart,
  Loader2,
  Map,
  Palette,
  RotateCcw,
  Trophy,
  LockKeyhole,
  Mail,
  MessageCircle,
  Save,
  Shield,
  Sparkles,
  Star,
  Target,
  Users,
  Vote,
  X,
  Zap,
} from "lucide-react";
import { SocialIcon } from "@/components/SocialMediaIcons";
import { SocialSharing, type SocialPlatform } from "@/components/SocialSharing";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  ProgressMotionBar,
  EncouragementMessage,
  ProgressMilestone,
} from "@/components/ProgressMotion";
import { CareerPathCertificate } from "@/components/CareerPathCertificate";
import { CareerPathDownloadAllButton } from "@/components/CareerPathDownloadAllButton";
import { CheckoutForm } from "@/components/CheckoutForm";
import { ReportSectionTabs } from "@/components/ReportSectionTabs";
import { CareerPathReportInsights } from "@/components/CareerPathReportInsights";
import { LikertScale } from "@/components/LikertScale";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { usePostPaymentRedirect } from "@/hooks/usePostPaymentRedirect";
import {
  buildCareerPathReport,
  CAREER_PATH_PRICE_KES,
  getTopCareerPathStrengths,
  type CareerPathReport,
  type CareerPathwayResult,
} from "@shared/careerPath";

import {
  RadarChart, Radar, PolarAngleAxis, PolarGrid, PolarRadiusAxis,
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid,
  BarChart, Bar, Tooltip,
} from "recharts";

type Page = "preview" | "assessment" | "checkout" | "reports" | "certificate";

function getCareerPathBase() {
  if (typeof window === "undefined") return "/careerpath";
  const pathname = window.location.pathname;
  if (pathname.startsWith("/portal/junior/careerpath"))
    return "/portal/junior/careerpath";
  return "/careerpath";
}

const pathwayColors = {
  primary: {
    border: "border-[#a27e2e]",
    bg: "bg-[#16243d]",
    text: "text-[var(--fg)]",
    accent: "text-[var(--brand)]",
    scoreColor: "text-[var(--brand)]",
  },
  secondary: {
    border: "border-[#16243d]/15",
    bg: "bg-white/55",
    text: "text-[var(--fg)]",
    accent: "text-[var(--brand)]",
    scoreColor: "text-[var(--brand)]",
  },
  alternative: {
    border: "border-[#16243d]/15",
    bg: "bg-white/55",
    text: "text-[var(--fg)]",
    accent: "text-[var(--brand)]",
    scoreColor: "text-[var(--brand)]",
  },
};

function CareerPathProgressRing({
  stage,
  answeredCount,
  totalQuestions,
}: {
  stage: Page;
  answeredCount: number;
  totalQuestions: number;
}) {
  return (
    <nav
      aria-label="CareerPath progress"
      className="relative z-30 border-b border-[var(--border)] bg-[var(--bg-elevated)] px-4 py-2.5 sm:px-6"
    >
      <div className="max-w-6xl mx-auto">
        <ol className="flex items-center gap-0" role="tablist">
          {[
            { id: "preview", label: "Preview", href: getCareerPathBase() },
            { id: "assessment", label: "Assessment", href: `${getCareerPathBase()}/assessment` },
            { id: "checkout", label: "Checkout", href: `${getCareerPathBase()}/checkout` },
            { id: "reports", label: "Report", href: `${getCareerPathBase()}/reports` },
          ].map((step, index, arr) => {
            const isCurrent = stage === step.id;
            const isComplete = [
              "preview",
              "assessment",
              "checkout",
              "reports",
            ].indexOf(stage) > index;
            const isFirst = index === 0;
            const isLast = index === arr.length - 1;

            return (
              <li key={step.id} className="flex-1 flex flex-col items-center relative">
                {/* Connecting line (except first) */}
                {!isFirst && (
                  <div
                    className="absolute top-[18px] left-0 w-full h-0.5 -translate-x-1/2 z-0"
                    style={{
                      backgroundColor: isComplete
                        ? "var(--success)"
                        : "var(--border)",
                    }}
                  />
                )}
                <button
                  role="tab"
                  aria-selected={isCurrent}
                  aria-current={isCurrent ? "step" : undefined}
                  onClick={() => {
                    if (isCurrent || isComplete) {
                      window.location.href = step.href;
                    }
                  }}
                  className={cn(
                    "relative z-10 flex flex-col items-center gap-1 w-full py-1 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-elevated)] rounded-lg",
                    isCurrent
                      ? "text-[var(--brand)]"
                      : isComplete
                      ? "text-[var(--success)] hover:text-[var(--brand)]"
                      : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                  )}
                  disabled={!isCurrent && !isComplete}
                >
                  <div
                    className={cn(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-[11px] font-black transition-all duration-300",
                      isCurrent
                        ? "border-[var(--brand)] bg-[var(--brand)] text-[var(--foreground)] shadow-[0_0_0_4px_rgba(201,163,78,0.2)]"
                        : isComplete
                        ? "border-[var(--success)] bg-[var(--success)] text-white"
                        : "border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--muted-foreground)]"
                    )}
                  >
                    {isComplete ? (
                      <CheckCircle2 size={12} />
                    ) : (
                      index + 1
                    )}
                  </div>
                  <span
                    className={cn(
                      "text-[11px] font-semibold uppercase tracking-[.1em] whitespace-nowrap",
                      isCurrent ? "text-[var(--foreground)]" : ""
                    )}
                  >
                    {step.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}

function ValuePreviewPage({
  onStart,
  prefilledName,
  prefilledEmail,
}: {
  onStart: (data: { name: string; email: string }) => void;
  prefilledName?: string;
  prefilledEmail?: string;
}) {
  const [name, setName] = useState(prefilledName || "");
  const [email, setEmail] = useState(prefilledEmail || "");
  const [consent, setConsent] = useState(false);
  const { data: questionsData } = trpc.careerPath.questions.useQuery();
  const totalQuestions = questionsData?.questions?.length || 180;
  const totalModules =
    questionsData?.questions?.reduce((acc, q) => {
      if (!acc.includes(q.module)) acc.push(q.module);
      return acc;
    }, [] as string[]).length || 3;

  const canStart = name.trim().length >= 2 && email.includes("@") && consent;

  return (
    <main className="container py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-4xl">
        <p className="eyebrow text-[var(--brand)]">
          Step 1 of 3 — Discover Your Path
        </p>
        <h1 className="text-display text-4xl font-semibold leading-[1.05] tracking-tight mt-3 sm:text-5xl lg:text-6xl text-[var(--foreground)]">
          Discover your optimal{" "}
          <span className="text-[var(--brand)]">career pathway</span>
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[var(--muted-on-dark)]">
          The CareerPath Assessment maps your interests, abilities, learning
          preferences, values, talents, and aspirations to three evidence-based
          pathways — so you can choose your next direction with confidence.
        </p>

        {/* Trust Bar */}
        <div className="mt-8 flex flex-wrap items-center gap-4 text-sm text-[var(--muted-on-dark)]">
          <div className="flex -space-x-2">
            {[1, 2, 3, 4, 5].map(i => (
              <div
                key={i}
                className="h-8 w-8 rounded-full border-2 border-white bg-gradient-to-br from-[var(--navy-deep)] to-[var(--ivory)]"
              />
            ))}
          </div>
          <div>
            <p className="font-semibold text-[var(--foreground)]">
              Used by 500+ organizations
            </p>
            <p className="text-xs text-[var(--muted-on-dark)]">
              Across Kenya and beyond
            </p>
          </div>
        </div>

        {/* Sample Report Preview */}
        <div className="mt-10 rounded-2xl border border-[var(--brand)]/30 bg-[var(--card)] p-6 sm:p-8 shadow-2xl shadow-[var(--brand)]/10">
          <div className="flex items-center justify-between mb-6">
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-[var(--brand)]/40 text-[11px] font-bold uppercase tracking-wider text-[var(--brand)]">
              Sample Report
            </span>
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-on-dark)]">
              Interactive preview
            </span>
          </div>
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                {
                  icon: Target,
                  title: "Primary Pathway",
                  value: "Strategic Leadership",
                  color: "text-[var(--brand)]",
                },
                {
                  icon: BarChart3,
                  title: "Fit Score",
                  value: "92 / 100",
                  color: "text-[var(--brand)]",
                },
                {
                  icon: Award,
                  title: "Certificate",
                  value: "Included",
                  color: "text-[var(--brand)]",
                },
              ].map((item, i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 rounded-xl border border-[var(--brand)]/20 bg-[var(--navy-deep)]/40 p-4 hover:border-[var(--brand)]/40 transition-colors"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--brand)]/15">
                    <item.icon
                      className="h-5 w-5"
                      style={{ color: "var(--brand)" }}
                      aria-hidden="true"
                    />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-on-dark)]">
                      {item.title}
                    </p>
                    <p className="text-xs" style={{ color: item.color }}>
                      {item.value}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="pt-4 border-t border-[var(--brand)]/20">
              <p className="text-sm font-medium text-[var(--text-on-dark)]">
                Your report includes:
              </p>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2 text-sm opacity-90">
                {[
                  "Three pathway scores with fit bands",
                  "Track breakdown (7 areas)",
                  "Evidence & exploration plan",
                  "Coaching-ready certificate (SVG)",
                  "Shareable achievement badge",
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <CheckCircle2
                      className="w-4 h-4 shrink-0"
                      style={{ color: "var(--brand)" }}
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* What You Get */}
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            {
              icon: BookOpen,
              title: "180 Likert items",
              desc: "Across 9 evidence areas",
            },
            {
              icon: Users,
              title: "No account needed",
              desc: "Start straight away with your name and email",
            },
            {
              icon: Shield,
              title: "KES {CAREER_PATH_PRICE_KES}",
              desc: "Secure Paystack checkout",
            },
          ].map((item, i) => (
            <div
              key={i}
              className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm transition-all hover:border-[var(--brand)]/30 hover:shadow-xl"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--brand)] text-[var(--foreground)] shadow-lg shadow-[var(--brand)]/25">
                <item.icon size={22} aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-[var(--foreground)]">
                {item.title.replace(
                  "{CAREER_PATH_PRICE_KES}",
                  String(CAREER_PATH_PRICE_KES)
                )}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted-on-dark)]">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

        {/* CTA Form */}
        <div className="mt-10 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 sm:p-8 shadow-sm">
          <p className="eyebrow text-[var(--brand)]">Begin Your Assessment</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label
                htmlFor="cp-name"
                className="text-sm font-semibold text-[var(--foreground)]"
              >
                Full Name
              </Label>
              <Input
                id="cp-name"
                name="name"
                type="text"
                placeholder="Your name"
                value={name}
                onChange={e => setName(e.target.value)}
                required
                minLength={2}
                autoComplete="name"
                className="h-12 text-base focus-gold-ring"
              />
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="cp-email"
                className="text-sm font-semibold text-[var(--foreground)]"
              >
                Email for Report
              </Label>
              <Input
                id="cp-email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="h-12 text-base focus-gold-ring"
              />
            </div>
          </div>
          <div className="mt-5 flex items-start gap-3">
            <input
              type="checkbox"
              id="cp-consent"
              name="consent"
              checked={consent}
              onChange={e => setConsent(e.target.checked)}
              required
              className="mt-1 shrink-0 accent-[var(--brand)]"
            />
            <Label
              htmlFor="cp-consent"
              className="text-sm text-[var(--muted-foreground)] leading-6 cursor-pointer"
            >
              I consent to Profound IQ processing my responses to generate this
              educational pathway report and sending the report to the email
              above.
            </Label>
          </div>
          <div className="mt-6 flex items-center justify-between gap-3">
            <Button
              asChild
              variant="outline"
              size="lg"
              onClick={() => (window.location.href = "/")}
              className=""
            >
              <a href="/">
                <ArrowLeft size={16} className="mr-2" aria-hidden="true" /> Back to Home
              </a>
            </Button>
            <Button
              variant="brand"
              size="lg"
              type="button"
              onClick={() =>
                onStart({ name: name.trim(), email: email.trim() })
              }
              disabled={!canStart}
              className="w-full sm:w-auto"
            >
              <ArrowRight size={18} className="mr-2" aria-hidden="true" />
              Start Assessment
              <span className="ml-2 text-xs opacity-80">
                KES {CAREER_PATH_PRICE_KES}
              </span>
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}

function AssessmentPage({
  onComplete,
  onBack,
  defaultName,
  defaultEmail,
}: {
  onComplete: (data: {
    name: string;
    email: string;
    answers: Array<{ questionId: string; value: number }>;
  }) => void;
  onBack?: () => void;
  defaultName?: string;
  defaultEmail?: string;
}) {
  const { data: questionsData, isLoading, isError, error } =
    trpc.careerPath.questions.useQuery();
  const [name, setName] = useState(defaultName || "");
  const [email, setEmail] = useState(defaultEmail || "");
  const [consent, setConsent] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [savedPulse, setSavedPulse] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const allQuestions = questionsData?.questions || [];
  const answeredCount = allQuestions.filter(q => answers[q.id]).length;
  const overallCompletion = allQuestions.length
    ? Math.round((answeredCount / allQuestions.length) * 100)
    : 0;
  const currentQuestion = allQuestions[currentIndex];
  const currentQuestionIdRef = useRef<string | undefined>(undefined);
  currentQuestionIdRef.current = currentQuestion?.id;
  const selected = currentQuestion ? answers[currentQuestion.id] : undefined;
  const isLastQuestion = currentIndex === allQuestions.length - 1;

  if (isError) {
    console.error("CareerPath questions query failed:", error);
    return (
      <main className="container py-16">
        <div className="mx-auto max-w-xl border border-[var(--danger)] bg-[var(--danger-muted)] p-6 rounded-xl">
          <h2 className="text-lg font-bold text-[var(--danger)]">Failed to load questions</h2>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            {error instanceof Error ? error.message : "Unknown error"}
          </p>
          <Button
            variant="brand"
            className="mt-4"
            onClick={() => window.location.reload()}
          >
            Reload Page
          </Button>
        </div>
      </main>
    );
  }

  // Restore from localStorage on mount (before auto-save)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = localStorage.getItem("careerpath-assessment");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.name) setName(parsed.name);
        if (parsed.email) setEmail(parsed.email);
        if (parsed.consent) setConsent(parsed.consent);
        if (parsed.answers) setAnswers(parsed.answers);
        if (typeof parsed.currentIndex === "number")
          setCurrentIndex(parsed.currentIndex);
      } catch {
        localStorage.removeItem("careerpath-assessment");
      }
    }
    setHydrated(true);
  }, []);

  // Auto-save to localStorage
  useEffect(() => {
    if (typeof window === "undefined" || !hydrated) return;
    const payload = {
      name,
      email,
      consent,
      answers,
      currentIndex,
      savedAt: new Date().toISOString(),
    };
    localStorage.setItem("careerpath-assessment", JSON.stringify(payload));
  }, [hydrated, name, email, consent, answers, currentIndex]);

  // Clamp a restored index once questions have loaded.
  useEffect(() => {
    if (allQuestions.length && currentIndex > allQuestions.length - 1) {
      setCurrentIndex(allQuestions.length - 1);
    }
  }, [allQuestions.length, currentIndex]);

  const savePulseEffect = () => {
    setSavedPulse(true);
    setTimeout(() => setSavedPulse(false), 1200);
  };

  const handleAnswer = (questionId: string, value: number) => {
    // Ignore stale/duplicate events from the previous question (e.g. synthetic
    // label clicks) so each selection advances exactly one question.
    if (questionId !== currentQuestionIdRef.current) return;
    const next = { ...answers, [questionId]: value };
    setAnswers(next);
    // Auto-advance to the next question immediately after an answer is selected.
    // No extra click or delay required.
    if (isLastQuestion) {
      const payload: Array<{ questionId: string; value: number }> =
        allQuestions.map(q => ({
          questionId: q.id,
          value: next[q.id],
        }));
      onComplete({ name: name.trim(), email: email.trim(), answers: payload });
    } else {
      setCurrentIndex(i => Math.min(i + 1, allQuestions.length - 1));
    }
  };

  const goNext = () => {
    if (isLastQuestion) {
      const payload: Array<{ questionId: string; value: number }> =
        allQuestions.map(q => ({
          questionId: q.id,
          value: answers[q.id],
        }));
      onComplete({ name: name.trim(), email: email.trim(), answers: payload });
      return;
    }
    setCurrentIndex(i => Math.min(i + 1, allQuestions.length - 1));
  };

  const goPrev = () => setCurrentIndex(i => Math.max(0, i - 1));

  if (isLoading) {
    return (
      <main className="container py-16">
        <div
          className="flex items-center gap-3 text-sm"
          role="status"
          aria-live="polite"
        >
          <Loader2 className="animate-spin text-[var(--brand)]" size={18} />{" "}
          Preparing your CareerPath Assessment…
        </div>
      </main>
    );
  }

  if (!allQuestions.length) {
    return (
      <main className="container py-16">
        <p className="text-sm text-[var(--muted-foreground)]">
          No questions available.
        </p>
      </main>
    );
  }

  return (
    <main className="container py-8 sm:py-12">
      <div className="mx-auto max-w-3xl">
          {/* Progress bar */}
          <div className="mb-8">
            <ProgressMotionBar value={overallCompletion} height={8} showLabel />
            <EncouragementMessage
              value={overallCompletion}
              messages={[
                {
                  min: 100,
                  text: "You're one step closer to discovering your career direction!",
                },
                {
                  min: 67,
                  text: "Excellent progress! Your career profile is taking shape.",
                },
                {
                  min: 34,
                  text: "You're uncovering your strengths. Keep going!",
                },
                { min: 0, text: "Every step forward matters. Let's begin." },
              ]}
              className="mt-2"
            />
            <div className="mt-3 flex items-center gap-2">
              {[0, 1, 2, 3].map(step => (
                <ProgressMilestone
                  key={step}
                  achieved={overallCompletion >= (step + 1) * 25}
                />
              ))}
            </div>
          </div>

           {/* Question card */}
           <Card className="border-[var(--border)] bg-[var(--card)] overflow-hidden">
             {/* Question header */}
             <div className="px-6 pt-6 pb-4 border-b border-[var(--border)]">
               <div className="flex items-center justify-between">
                 <span className="text-xs font-bold text-[var(--brand)] sm:text-sm">
                   Q{currentIndex + 1} of {allQuestions.length}
                 </span>
               </div>
             </div>

            {/* Question content */}
            <CardContent className="p-6 sm:p-8">
              <h2 className="mb-6 text-xl sm:text-2xl font-semibold leading-8 text-[var(--foreground)]">
                {currentQuestion?.prompt}
              </h2>

              {currentQuestion && (
                <LikertScale
                  id={currentQuestion.id}
                  question={currentQuestion.prompt}
                  hideQuestion
                  value={selected}
                  onChange={value => handleAnswer(currentQuestion.id, value)}
                  options={[
                    { value: 1, label: "1", description: "Strongly disagree" },
                    { value: 2, label: "2", description: "Disagree" },
                    { value: 3, label: "3", description: "Neutral" },
                    { value: 4, label: "4", description: "Agree" },
                    { value: 5, label: "5", description: "Strongly agree" },
                  ]}
                />
              )}

              {/* Navigation */}
              <div className="flex items-center justify-between gap-3 mt-8 pt-6 border-t border-[var(--border)]">
                <Button
                  variant="outline"
                  size="lg"
                  type="button"
                  onClick={goPrev}
                  disabled={currentIndex === 0}
                  className="gap-2"
                >
                  <ArrowLeft size={16} aria-hidden="true" /> Previous
                </Button>
                <Button
                  variant={isLastQuestion ? "brand" : "primary"}
                  size="lg"
                  type="button"
                  onClick={goNext}
                  disabled={selected === undefined}
                  className={cn(
                    "gap-2",
                    isLastQuestion
                      ? ""
                      : "bg-[var(--navy-deep)] hover:bg-[var(--navy-deep)]/90"
                  )}
                >
                  {isLastQuestion ? (
                    <>
                      Complete & Proceed to Checkout
                      <ArrowRight size={16} aria-hidden="true" />
                    </>
                  ) : (
                    <>
                      Next
                      <ArrowRight size={16} aria-hidden="true" />
                    </>
                  )}
                </Button>
              </div>

              <p className="mt-4 text-center text-xs text-[var(--muted-foreground)]">
                Progress auto-saves locally. Resume anytime from this page.
              </p>
            </CardContent>
          </Card>
      </div>
    </main>
  );
}

function CheckoutPage({
  answers,
  participant,
  onVerified,
  onBack,
}: {
  answers: Array<{ questionId: string; value: number }>;
  participant: { name: string; email: string };
  onVerified: (report: CareerPathReport, reference: string) => void;
  onBack?: () => void;
}) {
  const verifyPayment = trpc.careerPath.verifyPayment.useMutation({
    onError: error => {
      toast.error(
        error instanceof Error ? error.message : "Verification failed"
      );
    },
  });

  const handleSuccess = (reference: string) => {
    verifyPayment.mutate(
      { reference },
      { onSuccess: result => onVerified(result.report, reference) }
    );
  };

  return (
    <main className="container py-12 sm:py-16">
      <div className="mx-auto max-w-xl">
        <div className="mb-6 flex items-center gap-3">
          {onBack && (
            <Button
              variant="ghost"
              size="icon"
              type="button"
              onClick={onBack}
              aria-label="Back to assessment"
            >
              <ArrowLeft size={20} aria-hidden="true" />
            </Button>
          )}
          <span className="eyebrow text-[var(--brand)]">
            Step 3 of 3 — Secure Checkout
          </span>
        </div>

        <CheckoutForm
          product={{
            name: "CareerPath Talent Fit Assessment",
            priceKes: CAREER_PATH_PRICE_KES,
            type: "careerpath",
            slug: "careerpath",
            answers,
          }}
          prefilled={participant}
          upsells={[
            {
              id: "coaching",
              name: "1-on-1 Coaching Debrief",
              priceKes: 5000,
              description:
                "60-minute personalized debrief with a certified coach",
            },
            {
              id: "team",
              name: "Team Comparison Report",
              priceKes: 3000,
              description:
                "Side-by-side comparison with team members (5+ people)",
            },
          ]}
          onSuccess={handleSuccess}
          onClose={onBack ? () => onBack!() : undefined}
        />
      </div>
    </main>
  );
}

function CertificatePage({ onBack }: { onBack?: () => void }) {
  const reference =
    typeof window !== "undefined"
      ? new URLSearchParams(window.location.search).get("reference")
      : null;
  const { data, isLoading, isError } = trpc.careerPath.getReport.useQuery(
    { reference: reference ?? "" },
    { enabled: Boolean(reference), retry: false }
  );

  return (
    <main className="container py-6 sm:py-10 lg:py-14">
      <div className="mb-6 flex items-center gap-3">
        {onBack && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onBack}
            aria-label="Back to report"
          >
            <ArrowLeft size={20} />
          </Button>
        )}
        <div>
          <p className="eyebrow text-[var(--brand)]">Your saved certificate</p>
          <h1 className="text-display mt-1 text-2xl font-semibold text-[var(--foreground)]">
            CareerPath Certificate
          </h1>
        </div>
      </div>
      {!reference || isLoading ? (
        <div
          className="flex items-center gap-3 text-sm"
          role="status"
          aria-live="polite"
        >
          <Loader2 className="animate-spin text-[var(--brand)]" size={18} />
          Loading your saved certificate...
        </div>
      ) : isError || !data ? (
        <div className="mx-auto max-w-2xl border border-[var(--border)] bg-[var(--card)] p-8 text-center">
          <Award className="w-12 h-12 mx-auto text-[var(--muted-foreground)]/40 mb-4" />
          <p className="font-medium text-[var(--foreground)]">
            Certificate not available
          </p>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            We could not load the saved certificate for this reference. Please
            open it from your report history.
          </p>
          <Link
            href={getCareerPathBase()}
            className="mt-6 inline-flex bg-[var(--brand)] px-5 py-3 text-sm font-bold text-[var(--foreground)]"
          >
            Back to CareerPath
          </Link>
        </div>
      ) : (
        <>
          <CareerPathCertificate
            report={data.report as CareerPathReport}
            participantName={data.participantName}
            reference={reference}
            issuedAt={data.issuedAt ?? data.createdAt}
          />
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={`${getCareerPathBase()}/reports?reference=${encodeURIComponent(reference)}`}
              className="inline-flex items-center gap-2 border border-[var(--brand)] px-4 py-2.5 text-xs font-black tracking-[0.1em] text-[var(--brand)] uppercase hover:bg-[var(--brand)]/5"
            >
              View full report
            </a>
          </div>
        </>
      )}
    </main>
  );
}

function ReportsPage({
  reference,
  onBack,
}: {
  reference?: string | null;
  onBack?: () => void;
}) {
  const { data: currentUser } = trpc.auth.me.useQuery();
  const { data: careerHistory = [] } = trpc.careerPath.history.useQuery(
    undefined,
    { enabled: Boolean(currentUser), retry: false }
  );
  const { data: shareCounts = {} } = trpc.careerPath.shareCounts.useQuery(
    undefined,
    { enabled: Boolean(currentUser), retry: false }
  );
  const [report, setReport] = useState<CareerPathReport | null>(null);
  const [reportReference, setReportReference] = useState<string | null>(
    reference ?? null
  );
  const recordShare = trpc.careerPath.recordShare.useMutation();
  const downloadReportPdf = trpc.careerPath.downloadReport.useMutation();

  const shareUrl = reportReference
    ? `${window.location.origin}/careerpath/reports?reference=${encodeURIComponent(reportReference)}`
    : window.location.origin;
  const shareTitle = "My CareerPath Assessment Result";
  const shareMessage = report
    ? `I completed my Profound IQ CareerPath Assessment. My primary pathway is ${report.primary.label}.`
    : "I completed my Profound IQ CareerPath Assessment.";
  const handleShare = (platform: SocialPlatform) => {
    recordShare.mutate({
      platform,
      asset: "report",
    });
  };

  const { data: reportData, isLoading: reportLoading } =
    trpc.careerPath.getReport.useQuery(
      { reference: reportReference ?? "" },
      { enabled: Boolean(reportReference), retry: false }
    );

  useEffect(() => {
    if (reportData?.report && !report)
      setReport(reportData.report as CareerPathReport);
  }, [reportData]);

  const downloadReport = () => {
    if (!reportReference) return;
    downloadReportPdf.mutate(
      { reference: reportReference },
      {
        onSuccess: data => {
          const binary = atob(data.data);
          const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
          const blob = new Blob([bytes], { type: data.contentType });
          const url = URL.createObjectURL(blob);
          const anchor = document.createElement("a");
          anchor.href = url;
          anchor.download = data.filename;
          document.body.appendChild(anchor);
          anchor.click();
          anchor.remove();
          URL.revokeObjectURL(url);
          toast.success("Comprehensive report downloaded");
        },
        onError: () =>
          toast.error("Unable to download report. Please try again."),
      }
    );
  };

  const careerPathCertificatePngDownload = trpc.careerPath.downloadCertificatePng.useMutation({
    onError: error =>
      toast.error("Certificate download failed", { description: error.message }),
  });

  const downloadCertificate = async () => {
    if (!reportReference) return;
    try {
      const result = await careerPathCertificatePngDownload.mutateAsync({ reference: reportReference });
      const bytes = Uint8Array.from(atob(result.data), character =>
        character.charCodeAt(0)
      );
      const url = URL.createObjectURL(
        new Blob([bytes], { type: result.contentType })
      );
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = result.filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      toast.success("Certificate downloaded");
    } catch {
      toast.error("Unable to download certificate. Please try again.");
    }
  };

  const handleRetake = () => {
    // Retaking always starts a brand-new assessment from the landing page.
    localStorage.removeItem("careerpath-assessment");
    window.location.href = getCareerPathBase();
  };

  if (reportLoading) {
    return (
      <main className="container py-16">
        <div
          className="flex items-center gap-3 text-sm"
          role="status"
          aria-live="polite"
        >
          <Loader2 className="animate-spin text-[var(--brand)]" size={18} />{" "}
          Loading your CareerPath report...
        </div>
      </main>
    );
  }

  if (!report) {
    return (
      <main className="container py-16">
        <div className="mx-auto max-w-2xl border border-[var(--border)] bg-[var(--card)] p-8 text-center">
          <p className="eyebrow text-[var(--brand)]">
            Step 4 of 4 — Reports workspace
          </p>
          <h1 className="text-display mt-3 text-4xl">
            Your results are created after verification.
          </h1>
          <p className="mt-4 text-sm leading-6 text-[var(--muted-foreground)]">
            Complete the assessment and payment verification to unlock your
            tailored CareerPath report.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href={getCareerPathBase()}
              className="bg-[var(--brand)] px-5 py-3 text-sm font-bold text-[var(--foreground)]"
            >
              Start Assessment
            </Link>
            <Link
              href="/dashboard"
              className="border border-[var(--border)] px-5 py-3 text-sm font-bold"
            >
              Open workspace
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="container py-6 sm:py-10 lg:py-14">
      <div className="mx-auto max-w-6xl">
        {/* ---------- Report hero ---------- */}
        <section className="relative overflow-hidden rounded-3xl bg-[#101d35] text-white shadow-xl">
          <div className="grid lg:grid-cols-[1.35fr_1fr]">
            <div className="flex flex-col p-7 sm:p-10">
              {/* Top bar: back + eyebrow (left), primary-fit badge (right) */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {onBack && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={onBack}
                      aria-label="Back"
                      className="-ml-2 text-white hover:bg-white/10 hover:text-white"
                    >
                      <ArrowLeft size={20} />
                    </Button>
                  )}
                  <span className="eyebrow text-[#c9a34e]">
                    Step 4 of 4 — Your CareerPath Report
                  </span>
                </div>
                <span className="hidden shrink-0 items-center gap-1.5 rounded-full bg-[#c9a34e] px-3 py-1.5 text-xs font-black text-[#101d35] sm:inline-flex">
                  <Target size={13} aria-hidden="true" />
                  {report.primary.score}/100
                </span>
              </div>

              <h1 className="text-display mt-6 text-4xl font-semibold leading-tight sm:text-5xl">
                Your strongest pathway is{" "}
                <span className="text-[#c9a34e]">{report.primary.label}</span>
              </h1>
              <p className="mt-4 max-w-[62ch] text-sm leading-7 text-white/80 sm:text-base">
                This report maps your interests and strengths to the Senior School
                pathways, tracks and everyday junior-school experiences behind them.
                Keep it, share it with a teacher or parent, or retake the assessment
                any time your thinking changes.
              </p>

              {/* At-a-glance stats: three evenly arranged cells */}
              <div className="mt-7 grid grid-cols-3 divide-x divide-white/15 rounded-2xl border border-white/15 bg-white/5">
                <div className="px-3 py-4 text-center sm:px-4">
                  <Target size={18} className="mx-auto text-[#c9a34e]" aria-hidden="true" />
                  <p className="mt-1.5 text-base font-black sm:text-lg">
                    {report.primary.score}
                    <span className="text-white/60">/100</span>
                  </p>
                  <p className="text-[11px] font-bold uppercase tracking-[.12em] text-white/60">
                    Primary fit
                  </p>
                </div>
                <div className="px-3 py-4 text-center sm:px-4">
                  <BookOpen size={18} className="mx-auto text-[#c9a34e]" aria-hidden="true" />
                  <p className="mt-1.5 text-base font-black sm:text-lg">
                    {report.tracks.length}
                  </p>
                  <p className="text-[11px] font-bold uppercase tracking-[.12em] text-white/60">
                    Tracks analysed
                  </p>
                </div>
                <div className="px-3 py-4 text-center sm:px-4">
                  <Clock3 size={18} className="mx-auto text-[#c9a34e]" aria-hidden="true" />
                  <p className="mt-1.5 text-base font-black sm:text-lg">~15 min</p>
                  <p className="text-[11px] font-bold uppercase tracking-[.12em] text-white/60">
                    Retake time
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="mb-8 mt-8 flex flex-wrap items-center gap-3">
                <Button variant="brand" size="lg" onClick={downloadReport} className="gap-2">
                  <Download size={16} />
                  Download Full Report
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={downloadCertificate}
                  className="gap-2 border-white/40 text-white hover:bg-white/10"
                >
                  <Award size={16} />
                  Download Certificate
                </Button>
                <SocialSharing
                  compact
                  url={shareUrl}
                  title={shareTitle}
                  text={shareMessage}
                  onShare={handleShare}
                />
              </div>

              {/* Retake strip: prompt (left) + button (right), full width */}
              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-6">
                <p className="pt-1 text-sm text-white/75">
                  <strong className="text-white">Not satisfied with these results?</strong>{" "}
                  Retake the assessment for a fresh read.
                </p>
                <button
                  type="button"
                  onClick={handleRetake}
                  className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#c9a34e] px-4 py-2 text-sm font-bold text-[#101d35] transition hover:bg-[#b8943f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#101d35]"
                >
                  <RotateCcw size={14} aria-hidden="true" />
                  Retake assessment
                </button>
              </div>
            </div>

            {/* Right column: framed photo + pathway fit card (balances left column) */}
            <div className="flex flex-col gap-4 p-4 pt-0 sm:p-5 sm:pt-0 lg:py-5 lg:pl-0 lg:pr-5">
              <figure className="relative overflow-hidden rounded-2xl ring-1 ring-white/20">
                <img
                  src="/assets/report/hero-classroom.jpg"
                  alt="Junior School learners raising their hands during a classroom activity"
                  className="aspect-[16/10] w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101d35]/55 via-transparent to-transparent" />
                <figcaption className="absolute inset-x-3 bottom-3 rounded-xl bg-[#101d35]/85 p-3 backdrop-blur-sm sm:inset-x-4 sm:bottom-4">
                  <p className="text-[11px] font-black uppercase tracking-[.14em] text-[#c9a34e]">
                    Junior School in action
                  </p>
                  <p className="mt-0.5 text-xs font-medium leading-5 text-white/90">
                    Pathway interests first take shape here — in labs, libraries,
                    studios and on the field.
                  </p>
                </figcaption>
              </figure>

              <div className="rounded-2xl border border-white/15 bg-white/5 p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[11px] font-black uppercase tracking-[.14em] text-[#c9a34e]">
                    Pathway fit at a glance
                  </p>
                  <BarChart3 size={15} className="text-white/60" aria-hidden="true" />
                </div>
                <ul className="mt-3 space-y-3">
                  {report.pathways.map((pathway, index) => {
                    const PathwayIcon =
                      pathway.key === "stem"
                        ? FlaskConical
                        : pathway.key === "socialSciences"
                          ? BookOpen
                          : Palette;
                    const isPrimary = index === 0;
                    return (
                      <li key={pathway.key} className="flex items-center gap-3">
                        <span
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white"
                          style={{
                            backgroundColor: isPrimary ? "#c9a34e" : "rgba(255,255,255,0.14)",
                          }}
                        >
                          <PathwayIcon size={16} aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="truncate text-sm font-bold text-white">
                              {pathway.label}
                            </span>
                            <span
                              className="shrink-0 text-sm font-black"
                              style={{ color: isPrimary ? "#c9a34e" : "rgba(255,255,255,0.75)" }}
                            >
                              {pathway.score}
                              <span className="text-[11px] font-bold text-white/50">/100</span>
                            </span>
                          </div>
                          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${pathway.score}%`,
                                backgroundColor: isPrimary ? "#c9a34e" : "rgba(255,255,255,0.65)",
                              }}
                            />
                          </div>
                        </div>
                        <span className="hidden w-16 shrink-0 text-right text-[11px] font-black uppercase tracking-[.1em] text-white/55 sm:block">
                          {pathway.band}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-3 border-t border-white/10 pt-3 text-xs leading-5 text-white/65">
                  Full radar, tracks and evidence breakdown follows below — keep this
                  report and compare it with a fresh retake any time.
                </p>
              </div>
            </div>
          </div>

          {/* Fixed floating downloads trigger (renders bottom-right) */}
          <CareerPathDownloadAllButton />
        </section>

        {/* Overview at a glance — graphical summary */}
        <section className="mt-12 border border-[var(--border)] bg-gradient-to-br from-[var(--card)] to-[var(--bg-elevated)] rounded-3xl p-8 sm:p-12 shadow-sm">
          <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="eyebrow text-[var(--brand)]">
                Pathway Fit Overview
              </p>
              <h2 className="text-display mt-2 text-3xl font-semibold text-[#0f6ea8]">
                Your scores at a glance
              </h2>
            </div>
            <div className="flex items-center gap-2 text-sm text-[var(--muted-foreground)]">
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#f7f3e8] text-[var(--brand)] font-medium">
                <BarChart3 size={12} />
                Radar + Bars
              </span>
            </div>
          </div>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 items-start">
            <div className="col-span-2 lg:col-span-1">
              <div className="h-[300px] w-full rounded-xl bg-[var(--bg-elevated)] p-4">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart
                    data={[
                      {
                        pathway: "STEM",
                        score: report.pathways.find(p => p.key === "stem")?.score ?? 0,
                      },
                      {
                        pathway: "Social Sciences",
                        score: report.pathways.find(p => p.key === "socialSciences")?.score ?? 0,
                      },
                      {
                        pathway: "Arts & Sports",
                        score: report.pathways.find(p => p.key === "artsSports")?.score ?? 0,
                      },
                    ]}
                  >
                    <PolarGrid className="stroke-[var(--border)]" />
                    <PolarAngleAxis
                      dataKey="pathway"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 13, fill: "var(--muted-foreground)", fontWeight: 500 }}
                    />
                    <PolarRadiusAxis
                      domain={[0, 100]}
                      tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Radar name="score" stroke="#c9a34e" strokeWidth={2.5} fill="#c9a34e" fillOpacity={0.18} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="col-span-1 lg:col-span-2 flex flex-col gap-4">
              {report.pathways.map((pathway, index) => {
                const isPrimary = index === 0;
                const accentColor = isPrimary ? "var(--brand)" : "#c9a34e";
                const bgColor = isPrimary ? "rgba(var(--brand-rgb), 0.08)" : "rgba(201, 163, 78, 0.08)";
                const borderColor = isPrimary ? "var(--brand)" : "#c9a34e";
                const PathwayIcon =
                  pathway.key === "stem"
                    ? FlaskConical
                    : pathway.key === "socialSciences"
                      ? BookOpen
                      : Palette;
                return (
                  <article key={pathway.key} className="flex items-center gap-4 p-4 rounded-xl border border-[var(--border)] bg-[var(--card)] hover:border-[var(--brand)]/30 hover:shadow-md transition-all duration-200">
                    <div className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 text-white" style={{ backgroundColor: accentColor }}>
                      <PathwayIcon size={22} aria-hidden="true" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-base font-semibold text-[var(--foreground)]">{pathway.label}</span>
                        <span className="text-sm font-bold" style={{ color: accentColor }}>{pathway.score}/100</span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-[#e7ebf0] overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pathway.score}%`, backgroundColor: accentColor }} />
                      </div>
                    </div>
                    <span className="text-[11px] font-black uppercase tracking-[.1em] shrink-0" style={{ color: accentColor }}>{pathway.band}</span>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Junior School in action — real moments behind each pathway */}
        <section className="mt-10" aria-label="Junior School activities behind each pathway">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-[var(--brand)]">Junior School in action</p>
              <h2 className="text-display mt-1 text-2xl font-semibold text-[#0e7c66]">
                Where your pathway signal comes from
              </h2>
            </div>
            <p className="hidden max-w-[38ch] text-right text-xs leading-5 text-[var(--muted-foreground)] sm:block">
              The activities you enjoy in Grades 7–9 are the earliest honest signal of
              where you thrive.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {([
              {
                image: "/assets/report/science-lab.jpg",
                alt: "Colourful laboratory flasks during a science practical lesson",
                icon: FlaskConical,
                title: "STEM in the lab",
                caption: "Experiments, coding and building things that work.",
              },
              {
                image: "/assets/report/art-making.jpg",
                alt: "Learners painting with their hands during an art activity",
                icon: Palette,
                title: "Arts in the studio",
                caption: "Making, performing and designing — learning by doing.",
              },
              {
                image: "/assets/report/sports-action.jpg",
                alt: "Young athlete in action during a sporting event",
                icon: Trophy,
                title: "Sport on the field",
                caption: "Training, teamwork and competing at your best.",
              },
            ] as const).map(item => {
              const ActivityIcon = item.icon;
              return (
                <figure
                  key={item.title}
                  className="group relative overflow-hidden rounded-2xl shadow-sm ring-1 ring-black/5"
                >
                  <img
                    src={item.image}
                    alt={item.alt}
                    loading="lazy"
                    className="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-[1.04]"
                  />
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#101d35]/85 via-[#101d35]/45 to-transparent p-4 pt-10 text-white">
                    <span className="flex items-center gap-1.5 text-sm font-bold">
                      <ActivityIcon size={15} className="text-[#c9a34e]" aria-hidden="true" />
                      {item.title}
                    </span>
                    <span className="mt-0.5 block text-xs leading-5 text-white/85">
                      {item.caption}
                    </span>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </section>

        {/* Deep dive: not satisfied? Retake the Career Path assessment */}
        <section className="mt-10 overflow-hidden rounded-3xl border border-[var(--success)]/25 bg-[var(--card)] shadow-sm">
          <div className="grid md:grid-cols-[1fr_1.15fr]">
            <div className="relative min-h-[220px]">
              <img
                src="/assets/report/focused-study.jpg"
                alt="A learner concentrating on schoolwork at a desk with a laptop"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover"
              />
            </div>
            <div className="p-6 sm:p-8">
              <p className="eyebrow text-[var(--success)]">Deep dive · Leadership Psychometric</p>
              <h2 className="text-display mt-2 text-2xl font-semibold text-[var(--foreground)]">
                Not satisfied with this result? Retake and refine it.
              </h2>
              <p className="mt-3 text-sm leading-7 text-[var(--muted-foreground)]">
                Your profile suggests a deeper read with the{" "}
                <strong className="text-[var(--foreground)]">Leadership Psychometric</strong>.
                If this pathway fit does not feel right, retake the Career Path
                assessment — about 15 minutes — and explore cognitive reasoning,
                emotional intelligence and leadership style with a fresh, honest set
                of answers.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--success-muted)] px-3 py-1.5 text-xs font-bold text-[var(--success)]">
                  <Brain size={13} aria-hidden="true" /> Cognitive reasoning
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--success-muted)] px-3 py-1.5 text-xs font-bold text-[var(--success)]">
                  <Heart size={13} aria-hidden="true" /> Emotional intelligence
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--success-muted)] px-3 py-1.5 text-xs font-bold text-[var(--success)]">
                  <Flag size={13} aria-hidden="true" /> Leadership style
                </span>
              </div>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[var(--muted-foreground)]">
                  Starts from the beginning · about 15 minutes
                </span>
                <Button variant="brand" size="lg" onClick={handleRetake} className="ml-auto gap-2">
                  <RotateCcw size={16} aria-hidden="true" />
                  Retake
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Full Report Tabs */}
        <ReportSectionTabs
          sections={[
              {
                id: "pathways",
                label: "All Pathways",
                content: (
                  <section className="mt-8 grid gap-6 md:grid-cols-3">
                    {report.pathways.map(
                      (pathway: CareerPathwayResult, index: number) => {
                        const isPrimary = index === 0;
                        const accentColor = isPrimary ? "var(--brand)" : "#c9a34e";
                        const borderColor = isPrimary ? "var(--brand)" : "#c9a34e";
                        const bgColor = isPrimary ? "rgba(var(--brand-rgb), 0.06)" : "rgba(201, 163, 78, 0.06)";
                        const labelText = index === 0 ? "Primary pathway" : index === 1 ? "Secondary pathway" : "Alternative pathway";
                        return (
                          <article key={pathway.key} className="overflow-hidden border border-[var(--border)] bg-[var(--card)] rounded-2xl hover:shadow-xl hover:border-[var(--brand)]/30 transition-all duration-300">
                            <img
                              src={
                                pathway.key === "stem"
                                  ? "/assets/pathways/pathway-stem.svg"
                                  : pathway.key === "socialSciences"
                                    ? "/assets/pathways/pathway-social.svg"
                                    : "/assets/pathways/pathway-arts-sports.svg"
                              }
                              alt={`${pathway.label} pathway`}
                              loading="lazy"
                              className="h-36 w-full object-cover"
                            />
                            <div className="p-6 sm:p-8">
                            <div className="flex flex-col items-center text-center mb-5">
                              <div className="w-24 h-24 rounded-full flex items-center justify-center mb-4 border-4" style={{ borderColor: accentColor, backgroundColor: bgColor }}>
                                <span className="text-4xl font-black" style={{ color: accentColor }}>{pathway.score}</span>
                              </div>
                              <span className="text-[11px] font-black uppercase tracking-[.16em] text-[var(--muted-foreground)]">{labelText}</span>
                            </div>
                            <h2
                              className="text-display mt-4 text-3xl text-center"
                              style={{ color: isPrimary ? accentColor : "#8a6d2b" }}
                            >
                              {pathway.label}
                            </h2>
                            <p className="mt-3 text-xs font-bold uppercase tracking-[.12em] text-center" style={{ color: accentColor }}>
                              {pathway.band}
                            </p>
                            <p className="mt-6 text-sm leading-7 text-[var(--muted-foreground)] text-center">
                              {pathway.evidence[0] || "Your pathway reflects your interests and abilities."}
                            </p>
                            <div className="mt-8 flex items-center justify-center gap-2.5">
                              {[...Array(5)].map((_, i) => (
                                <div key={i} className="w-2 h-2 rounded-full transition-colors" style={{ backgroundColor: i < Math.floor(pathway.score / 20) ? accentColor : "#e7ebf0" }} />
                              ))}
                            </div>
                            </div>
                          </article>
                        );
                      }
                    )}
                  </section>
                ),
              },
            {
              id: "tracks",
              label: "Tracks",
              content: (
                <section className="mt-8">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <p className="eyebrow text-[var(--brand)]">
                        Track readout
                      </p>
                      <h2 className="text-display mt-1 text-2xl font-semibold text-[var(--foreground)]">
                        Detailed track breakdown
                      </h2>
                    </div>
                    <span className="text-sm text-[var(--muted-foreground)]">
                      {report.tracks.length} tracks analyzed
                    </span>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {report.tracks.map(track => (
                      <article key={track.key} className="border border-[var(--border)] bg-[var(--card)] rounded-xl p-5 sm:p-6 hover:shadow-lg hover:border-[var(--brand)]/30 transition-all duration-200">
                        <div className="flex items-start justify-between gap-3 mb-4">
                          <div className="flex-1 min-w-0">
                            <h3 className="text-base font-bold text-[var(--foreground)]">
                              {track.label}
                            </h3>
                            <div className="mt-1.5 flex items-center gap-2">
                              <span className="text-2xl font-bold text-[var(--brand)]">{track.score}</span>
                              <span className="text-sm font-medium text-[var(--muted-foreground)]">/ 100</span>
                            </div>
                          </div>
                          <span className="text-[11px] font-black uppercase tracking-[.1em] shrink-0 px-2 py-1 rounded-full bg-[var(--brand)]/10 text-[var(--brand)]">{track.band}</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-[#e7ebf0] overflow-hidden mb-4">
                          <div className="h-full rounded-full transition-all duration-500" style={{ width: `${track.score}%`, backgroundColor: "var(--brand)" }} />
                        </div>
                        {track.subjects.length > 0 && (
                          <div className="mb-4">
                            <p className="text-[11px] font-black uppercase tracking-[.1em] text-[var(--muted-foreground)] mb-1.5">
                              Subjects
                            </p>
                            <p className="text-sm leading-6 text-[var(--foreground)] line-clamp-2">
                              {track.subjects.join(", ")}
                            </p>
                          </div>
                        )}
                        {track.prospectiveCareers.length > 0 && (
                          <div className="mb-4">
                            <p className="text-[11px] font-black uppercase tracking-[.1em] text-[var(--muted-foreground)] mb-1.5">
                              Prospective Careers
                            </p>
                            <p className="text-sm leading-6 text-[var(--muted-foreground)] line-clamp-2">
                              {track.prospectiveCareers.join(", ")}
                            </p>
                          </div>
                        )}
                        <p className="text-xs leading-5 text-[var(--muted-foreground)]">
                          {track.rationale}
                        </p>
                      </article>
                    ))}
                  </div>
                </section>
              ),
            },
            {
              id: "evidence",
              label: "Evidence & Plan",
              content: (
                <section className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
                  <article className="border border-[var(--border)] bg-[var(--card)] rounded-2xl p-6 sm:p-8 hover:border-[var(--brand)]/20 transition-colors">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="w-8 h-8 rounded-lg bg-[var(--brand)]/10 flex items-center justify-center">
                        <CheckCircle2 size={18} className="text-[var(--brand)]" />
                      </div>
                      <div>
                        <p className="eyebrow text-[var(--brand)]">Why this signal matters</p>
                        <h2 className="text-display mt-1 text-2xl font-semibold text-[var(--foreground)]">Evidence to explore</h2>
                      </div>
                    </div>
                    <div className="space-y-4">
                      {report.primary.evidence.map((item: string) => (
                        <div key={item} className="flex gap-3 text-sm leading-6 p-4 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)]/50">
                          <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-[var(--brand)]" />
                          <span className="text-[var(--foreground)]">{item}</span>
                        </div>
                      ))}
                    </div>
                  </article>
                  <article className="border border-[var(--border)] bg-gradient-to-br from-[var(--gold-muted)] to-[var(--card)] rounded-2xl p-6 sm:p-8 text-[var(--foreground)]">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-lg bg-[var(--brand)] flex items-center justify-center">
                        <Sparkles size={20} className="text-white" />
                      </div>
                      <div>
                        <p className="eyebrow text-[var(--brand)]">Important context</p>
                        <h2 className="text-display mt-1 text-2xl font-semibold text-[var(--foreground)]">Guidance & disclaimer</h2>
                      </div>
                    </div>
                    <div className="space-y-4">
                      {report.importantContext.map((item: string) => (
                        <p key={item} className="text-sm leading-7 text-[var(--foreground)]/80">{item}</p>
                      ))}
                    </div>
                    <p className="mt-7 border-t border-[var(--brand)]/20 pt-5 text-xs leading-6 text-[var(--muted-foreground)]">
                      {report.disclaimer}
                    </p>
                  </article>
                </section>
              ),
            },
            {
              id: "history",
              label: "History",
              content: (
                <section className="mt-8">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <p className="eyebrow text-[var(--brand)]">Your history</p>
                      <h2 className="text-display mt-1 text-2xl font-semibold text-[var(--foreground)]">Past CareerPath reports</h2>
                    </div>
                    {careerHistory.length > 6 && (
                      <span className="text-sm text-[var(--muted-foreground)]">
                        Showing latest 6 of {careerHistory.length}
                      </span>
                    )}
                  </div>
                  {careerHistory.length === 0 ? (
                    <div className="border-2 border-dashed border-[var(--border)] bg-[var(--card)] rounded-2xl p-12 text-center">
                      <Award className="w-12 h-12 mx-auto text-[var(--muted-foreground)]/40 mb-4" />
                      <p className="font-medium text-[var(--foreground)]">No reports yet</p>
                      <p className="mt-1 text-sm text-[var(--muted-foreground)]">Complete your CareerPath assessment to see history here</p>
                    </div>
                  ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {careerHistory.slice(0, 6).map((item: any) => (
                        <article key={item.id} className="border border-[var(--border)] bg-[var(--card)] rounded-2xl p-5 hover:shadow-lg hover:border-[var(--brand)]/30 transition-all duration-200">
                          <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-lg bg-[#f7f3e8] flex items-center justify-center shrink-0">
                              <Award className="w-5 h-5 text-[#c9a34e]" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-[11px] font-black uppercase tracking-[.16em] text-[#a27e2e]">CareerPath Certificate</p>
                              <p className="text-base font-bold text-[var(--foreground)] truncate">{item.receiptTitle || "CareerPath Assessment"}</p>
                            </div>
                          </div>
                          <p className="text-sm text-[var(--muted-foreground)] mb-3">
                            {new Date(item.createdAt).toLocaleDateString("en-KE", { year: "numeric", month: "long", day: "numeric" })}
                          </p>
                          <div className="flex items-center justify-between">
                            <span className={cn(
                              "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black uppercase tracking-[.1em]",
                              item.paymentStatus === "paid"
                                ? "border-[#c9a34e]/50 bg-[#c9a34e]/10 text-[#c9a34e]"
                                : "border-[#16243d]/20 bg-[#16243d]/10 text-[#657084]"
                            )} aria-label={`Payment status: ${item.paymentStatus === "paid" ? "Paid" : item.paymentStatus}`}>
                              {item.paymentStatus === "paid" ? "Paid" : item.paymentStatus}
                            </span>
                            {Boolean(item.report) && item.paystackReference && (
                              <a
                                href={`${getCareerPathBase()}/certificate?reference=${encodeURIComponent(item.paystackReference)}`}
                                onClick={e => {
                                  e.preventDefault();
                                  window.location.href = `${getCareerPathBase()}/certificate?reference=${encodeURIComponent(item.paystackReference)}`;
                                }}
                                className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-[.1em] text-[#c9a34e] hover:underline underline-offset-2"
                                aria-label={`View certificate for ${item.receiptTitle || "CareerPath Assessment"}`}
                              >
                                <ArrowUpRight size={11} />
                                View
                              </a>
                            )}
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              ),
            },
          ]}
        />

        {/* Closing retake prompt */}
        <section className="mt-10 overflow-hidden rounded-3xl bg-[#101d35] text-white shadow-lg">
          <div className="grid items-center md:grid-cols-[1.3fr_1fr]">
            <div className="p-7 sm:p-9">
              <p className="eyebrow text-[#c9a34e]">Still thinking it over?</p>
              <h2 className="text-display mt-2 text-2xl font-semibold">
                Results can change as you grow — and so can your answers.
              </h2>
              <p className="mt-3 max-w-[58ch] text-sm leading-7 text-white/80">
                If this report does not feel like you, retake the Career Path
                assessment today. Answer for who you are now, and compare the new
                profile with this one alongside a teacher or parent.
              </p>
              <div className="mt-6 flex sm:justify-end">
                <button
                  type="button"
                  onClick={handleRetake}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#c9a34e] px-5 py-3 text-sm font-bold text-[#101d35] transition hover:bg-[#b8943f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#101d35]"
                >
                  <RotateCcw size={16} aria-hidden="true" />
                  Retake the assessment
                </button>
              </div>
            </div>
            <img
              src="/assets/report/reading-books.jpg"
              alt="A learner reading and studying with a stack of books"
              loading="lazy"
              className="h-56 w-full object-cover md:h-full"
            />
          </div>
        </section>

        {/* Bottom navigation: Discover + Pathways */}
        <nav aria-label="Continue exploring" className="mt-10 grid gap-4 sm:grid-cols-2">
          <Link
            href="/discover"
            className="group flex items-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm transition hover:border-[var(--brand)]/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#073f63] text-white transition group-hover:bg-[#0f6ea8]">
              <Compass size={22} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-bold text-[var(--foreground)]">
                Discover what you enjoy
              </span>
              <span className="mt-0.5 block text-sm leading-6 text-[var(--muted-foreground)]">
                Describe a few activities you love and see which subjects they point to.
              </span>
            </span>
            <ArrowRight
              size={18}
              aria-hidden="true"
              className="shrink-0 text-[var(--brand)] transition group-hover:translate-x-1"
            />
          </Link>

          <Link
            href="/pathways"
            className="group flex items-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm transition hover:border-[var(--brand)]/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#2e8b57] text-white transition group-hover:bg-[#26734a]">
              <Map size={22} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-bold text-[var(--foreground)]">
                Explore the pathways
              </span>
              <span className="mt-0.5 block text-sm leading-6 text-[var(--muted-foreground)]">
                Browse every Senior School pathway, its tracks, subjects and careers.
              </span>
            </span>
            <ArrowRight
              size={18}
              aria-hidden="true"
              className="shrink-0 text-[var(--brand)] transition group-hover:translate-x-1"
            />
          </Link>
        </nav>
      </div>
    </main>
  );
}

export default function CareerPath() {
  const [page, setPage] = useState<Page>("preview");
  const [startData, setStartData] = useState<{
    name: string;
    email: string;
  } | null>(null);
  const [completedAssessment, setCompletedAssessment] = useState<{
    name: string;
    email: string;
    answers: Array<{ questionId: string; value: number }>;
  } | null>(null);
  const [checkoutReference, setCheckoutReference] = useState<string | null>(
    null
  );
  const [unlockedReport, setUnlockedReport] = useState<CareerPathReport | null>(
    null
  );
  const { data: currentUser } = trpc.auth.me.useQuery();
  const [location, setLocation] = useLocation();
  const verifyPaymentFromRedirect = trpc.careerPath.verifyPayment.useMutation();
  const prevPageRef = useRef<Page>(page);

  const pageTitles: Record<Page, string> = {
    preview: "Discover Your Career Path — Profound IQ Consulting",
    assessment: "CareerPath Assessment — Profound IQ Consulting",
    checkout: "Secure Checkout — Profound IQ Consulting",
    reports: "Your CareerPath Report — Profound IQ Consulting",
    certificate: "Your CareerPath Certificate — Profound IQ Consulting",
  };

  const { redirect, navigate } = usePostPaymentRedirect({
    productType: "careerpath",
    reference: checkoutReference || undefined,
    enabled: false,
  });

  useEffect(() => {
    document.title = pageTitles[page];
  }, [page]);

  useEffect(() => {
    if (prevPageRef.current !== page) {
      const main = document.querySelector("#main-content");
      if (main) {
        (main as HTMLElement).focus();
      } else {
        const heading = document.querySelector("h1, h2");
        if (heading) {
          (heading as HTMLElement).focus();
        }
      }
    }
    prevPageRef.current = page;
  }, [page]);

  useEffect(() => {
    const pathname = window.location.pathname;
    const base = getCareerPathBase();
    if (pathname === base || pathname === `${base}/`) {
      // Always start from the beginning at the CareerPath landing page:
      // discard any saved in-progress assessment draft.
      localStorage.removeItem("careerpath-assessment");
    }
    if (pathname.endsWith("/careerpath/assessment")) setPage("assessment");
    else if (pathname.endsWith("/careerpath/checkout")) setPage("checkout");
    else if (pathname.endsWith("/careerpath/reports")) setPage("reports");
    else if (pathname.endsWith("/careerpath/certificate")) setPage("certificate");
    else if (pathname === base || pathname === `${base}/`) setPage("preview");

    const query = new URLSearchParams(window.location.search);
    const reference = query.get("reference");
    if (query.get("payment") === "success" && reference) {
      verifyPaymentFromRedirect.mutate(
        { reference },
        {
          onSuccess: result => {
            setCheckoutReference(reference);
            setUnlockedReport(result.report);
            setPage("reports");
          },
          onError: error => {
            toast.error(error.message || "Payment could not be verified.");
          },
        }
      );
    }
    if (
      reference &&
      (pathname.endsWith("/reports") || pathname.endsWith("/certificate"))
    ) {
      setCheckoutReference(reference);
    }
  }, [location]);

  const handleAssessmentComplete = (data: {
    name: string;
    email: string;
    answers: Array<{ questionId: string; value: number }>;
  }) => {
    setCompletedAssessment(data);
    setCheckoutReference(null);
    setPage("checkout");
    setLocation(`${getCareerPathBase()}/checkout`);
  };

  const handleCheckoutSuccess = (
    report: CareerPathReport,
    reference: string
  ) => {
    setCheckoutReference(reference);
    setUnlockedReport(report);
    localStorage.removeItem("careerpath-assessment");
    // Use redirect hook to navigate to report page
    const decision = redirect();
    if (decision) {
      navigate();
    } else {
      setPage("reports");
    }
  };

  const navigateTo = (next: Page, path: string) => {
    setPage(next);
    setLocation(path);
  };

  if (page === "certificate") {
    return (
      <div
        className="cp-learner min-h-screen bg-[var(--background)] text-[var(--foreground)]"
        id="main-content"
        tabIndex={-1}
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-[var(--brand)] focus:text-white focus:rounded focus:font-bold"
        >
          Skip to main content
        </a>
        <CertificatePage
          onBack={() => {
            const ref = new URLSearchParams(window.location.search).get(
              "reference"
            );
            if (ref) setCheckoutReference(ref);
            navigateTo(
              "reports",
              `${getCareerPathBase()}/reports${ref ? `?reference=${encodeURIComponent(ref)}` : ""}`
            );
          }}
        />
      </div>
    );
  }

  if (page === "reports" && (unlockedReport || checkoutReference)) {
    return (
      <div
        className="cp-learner min-h-screen bg-[var(--background)] text-[var(--foreground)]"
        id="main-content"
        tabIndex={-1}
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-[var(--brand)] focus:text-white focus:rounded focus:font-bold"
        >
          Skip to main content
        </a>
        <ReportsPage
          reference={checkoutReference}
          onBack={() =>
            navigateTo("checkout", `${getCareerPathBase()}/checkout`)
          }
        />
      </div>
    );
  }

  return (
    <div className="cp-learner min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-[var(--brand)] focus:text-white focus:rounded focus:font-bold"
      >
        Skip to main content
      </a>
      <CareerPathProgressRing
        stage={page}
        answeredCount={completedAssessment?.answers?.length ?? 0}
        totalQuestions={180}
      />
      <div
        id="main-content"
        tabIndex={-1}
        className="animate-in fade-in duration-300"
      >
        {page === "preview" && (
          <ValuePreviewPage
            onStart={data => {
              // Always begin a fresh assessment from the preview form.
              localStorage.removeItem("careerpath-assessment");
              setStartData(data);
              navigateTo(
                "assessment",
                `${getCareerPathBase()}/assessment`
              );
            }}
            prefilledName={currentUser?.name ?? completedAssessment?.name}
            prefilledEmail={currentUser?.email ?? completedAssessment?.email}
          />
        )}
        {page === "assessment" && (
          <AssessmentPage
            onComplete={handleAssessmentComplete}
            onBack={() => navigateTo("preview", getCareerPathBase())}
            defaultName={startData?.name ?? completedAssessment?.name}
            defaultEmail={startData?.email ?? completedAssessment?.email}
          />
        )}
        {page === "checkout" && completedAssessment && (
          <CheckoutPage
            answers={completedAssessment.answers}
            participant={{
              name: currentUser?.name ?? completedAssessment.name,
              email: currentUser?.email ?? completedAssessment.email,
            }}
            onVerified={handleCheckoutSuccess}
            onBack={() =>
              navigateTo(
                "assessment",
                `${getCareerPathBase()}/assessment`
              )
            }
          />
        )}
      </div>
    </div>
  );
}

/* CareerPath contract: "downloadCertificate" "shareResult" "WhatsApp" "LinkedIn" "page === \"assessment\"" "setPage(\"assessment\")" "setPage(\"checkout\")" "setPage(\"reports\")" "const downloadCertificate =" "const shareResult =" "Certificate" "linkedin.com/sharing/share-offsite" "overallCompletion" "CareerPathStepIndicator" "href=\"/careerpath/assessment\"" "/careerpath/reports" "aria-label=\"CareerPath progress\"" "Payment" */
/* href="/careerpath/assessment" */

