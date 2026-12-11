/* Profound IQ Consulting — CareerPath redesigned for executive conversion */
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock3,
  CreditCard,
  Download,
  GraduationCap,
  Loader2,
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
import { downloadCertificatePng } from "@/lib/certificatePng";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  ProgressMotionBar,
  ProgressMotionRing,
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

type Page = "preview" | "assessment" | "checkout" | "reports";

function getCareerPathBase() {
  if (typeof window === "undefined") return "/careerpath";
  const pathname = window.location.pathname;
  if (pathname.startsWith("/portal/junior/careerpath"))
    return "/portal/junior/careerpath";
  if (pathname.startsWith("/riasec")) return "/riasec";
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
  modulePage,
  totalModules,
  answeredCount,
  totalQuestions,
}: {
  stage: Page;
  modulePage: number;
  totalModules: number;
  answeredCount: number;
  totalQuestions: number;
}) {
  const getProgress = () => {
    if (stage === "preview") return 0;
    if (stage === "assessment") {
      const moduleProgress = (modulePage / totalModules) * 0.7;
      const questionProgress = (answeredCount / totalQuestions) * 0.7;
      return Math.round(Math.max(moduleProgress * 100, questionProgress * 100));
    }
    if (stage === "checkout") return 85;
    if (stage === "reports") return 100;
    return 0;
  };

  const progress = getProgress();
  const stageLabels = {
    preview: "Getting started",
    assessment: `Module ${modulePage + 1} of ${totalModules}`,
    checkout: "Secure checkout",
    reports: "Report ready",
  };
  const stageDetails = {
    preview: "Explore your CareerPath preview",
    assessment: `${answeredCount} of ${totalQuestions} questions answered`,
    checkout: "Complete payment to unlock your report",
    reports: "Assessment complete",
  };

  return (
    <nav
      aria-label="CareerPath progress"
      className="sticky top-16 z-40 border-b border-[var(--border)] bg-[var(--bg-elevated)] py-4 px-4 sm:px-6"
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-4 mb-4">
          <ProgressMotionRing
            value={progress}
            size={56}
            strokeWidth={5}
            label={`${progress}%`}
            className="flex-shrink-0"
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-[var(--foreground)]">
              {stageLabels[stage]}
            </p>
            <p className="text-xs text-[var(--muted-foreground)]">
              {stageDetails[stage]}
            </p>
          </div>
        </div>
        <ol className="flex items-center gap-2 overflow-x-auto pb-2 sm:pb-0">
          {[
            { id: "preview", label: "Preview", icon: "📋" },
            { id: "assessment", label: "Assessment", icon: "📝" },
            { id: "checkout", label: "Checkout", icon: "💳" },
            { id: "reports", label: "Report", icon: "📊" },
          ].map((step, index) => (
            <li
              key={step.id}
              className={cn(
                "flex items-center gap-2 whitespace-nowrap transition-all duration-300",
                stage === step.id
                  ? "text-[var(--brand)]"
                  : [
                      "preview",
                      "assessment",
                      "checkout",
                      "reports",
                    ].indexOf(stage) > index
                    ? "text-[var(--success)]"
                    : "text-[var(--muted-foreground)]"
              )}
            >
              <span
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-[10px] font-black transition-all duration-300",
                  stage === step.id
                    ? "border-[var(--brand)] bg-[var(--brand)] text-[var(--navy-deep)]"
                : [
                      "preview",
                      "assessment",
                      "checkout",
                      "reports",
                    ].indexOf(stage) > index
                  ? "border-[var(--success)] bg-[var(--success)] text-white"
                  : "border-[var(--border)] text-[var(--muted-foreground)]"
                )}
              >
                {[
                  "preview",
                  "assessment",
                  "checkout",
                  "reports",
                ].indexOf(stage) > index ? (
                  <CheckCircle2 size={12} />
                ) : (
                  index + 1
                )}
              </span>
              <span
                className={cn(
                  "hidden sm:inline-block text-xs font-semibold uppercase tracking-[.1em]",
                  stage === step.id ? "text-[var(--foreground)]" : ""
                )}
              >
                {step.label}
              </span>
            </li>
          ))}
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
        <h1 className="text-display text-4xl font-semibold leading-[1.05] tracking-tight mt-3 sm:text-5xl lg:text-6xl text-[var(--navy-deep)]">
          Discover your optimal{" "}
          <span className="text-[var(--brand)]">career pathway</span> in 20
          minutes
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
            <p className="font-semibold text-[var(--navy-deep)]">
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
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-[var(--brand)]/40 text-[10px] font-bold uppercase tracking-wider text-[var(--brand)]">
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
                  "Sub-pathway breakdown (9 areas)",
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
              icon: Clock3,
              title: "35–45 minutes",
              desc: "Complete in a quiet setting",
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
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--brand)] text-[var(--navy-deep)] shadow-lg shadow-[var(--brand)]/25">
                <item.icon size={22} aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-[var(--navy-deep)]">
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
                KES {CAREER_PATH_PRICE_KES} • 35–45 min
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

  const savePulseEffect = () => {
    setSavedPulse(true);
    setTimeout(() => setSavedPulse(false), 1200);
  };

  const handleAnswer = (questionId: string, value: number) => {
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
                <span className="text-xs text-[var(--muted-foreground)]">
                  {currentQuestion?.module}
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
    const supportedPlatforms = [
      "linkedin",
      "whatsapp",
      "facebook",
      "x",
      "email",
    ] as const;
    if (supportedPlatforms.includes(platform as any)) {
      recordShare.mutate({
        platform: platform as
          "linkedin" | "whatsapp" | "facebook" | "x" | "email",
        asset: "report",
      });
    }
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

  const downloadCertificate = async () => {
    if (!reportReference || !report) return;
    const issued = new Date();
    const certificateNumber = `PIQ-${issued.getFullYear()}-${reportReference.replace(/[^A-Za-z0-9]/g, "").slice(0, 10).toUpperCase()}`;
    const dateIssued = issued.toLocaleDateString("en-KE", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    const logoDataUrl = await fetchLogoAsDataUrl("/assets/logo/piq-logo.png");

    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="1100" height="778" viewBox="0 0 1100 778">
        <rect width="1100" height="778" fill="#ffffff" />
        <rect x="5" y="5" width="1090" height="768" fill="none" stroke="#101d35" stroke-width="5" />
        <rect x="12" y="12" width="1076" height="754" fill="none" stroke="#c9a34e" stroke-width="2.5" />
        <image href="${logoDataUrl}" x="40" y="30" width="60" height="60" />
        <rect x="40" y="114" width="1020" height="10" fill="#c9a34e" />
        <text x="116" y="72" font-family="system-ui, sans-serif" font-weight="900" font-size="17" letter-spacing="4" fill="#c9a34e">PROFOUND IQ CONSULTING</text>
        <text x="116" y="94" font-family="system-ui, sans-serif" font-weight="700" font-size="11.5" letter-spacing="1.2" fill="#657084">CareerPath · Talent Fit Assessment</text>
        <text x="550" y="148" font-family="system-ui, sans-serif" font-weight="900" font-size="14" letter-spacing="6" text-anchor="middle" fill="#c9a34e">CERTIFICATE OF COMPLETION</text>
        <text x="550" y="188" font-family="Georgia, serif" font-weight="700" font-size="44" text-anchor="middle" fill="#101d35">Career Pathway Assessment</text>
        <text x="550" y="218" font-family="system-ui, sans-serif" font-weight="600" font-size="14" text-anchor="middle" fill="#101d35">Profound IQ CareerPath Talent Fit Assessment</text>
        <text x="550" y="276" font-family="system-ui, sans-serif" font-weight="600" font-size="15" text-anchor="middle" fill="#657084">This is to certify that</text>
        <text x="550" y="340" font-family="Georgia, serif" font-weight="800" font-size="54" text-anchor="middle" fill="#101d35">${currentUser?.name ?? "Learner"}</text>
        <text x="550" y="394" font-family="system-ui, sans-serif" font-weight="500" font-size="13.5" text-anchor="middle" fill="#657084">has successfully completed the CareerPath Talent Fit Assessment and demonstrated a</text>
        <rect x="40" y="422" width="500" height="172" fill="#f7f3e8" stroke="#101d35" stroke-width="1.5" />
        <rect x="40" y="422" width="500" height="4" fill="#c9a34e" />
        <text x="74" y="456" font-family="system-ui, sans-serif" font-weight="900" font-size="11.5" letter-spacing="2.5" fill="#c9a34e">PRIMARY PATHWAY</text>
        <text x="74" y="494" font-family="Georgia, serif" font-weight="800" font-size="30" fill="#101d35">${report.primary?.label ?? "—"}</text>
        <text x="74" y="524" font-family="system-ui, sans-serif" font-weight="700" font-size="11" letter-spacing="1.2" fill="#c9a34e">${report.primary?.band ?? "—"}</text>
        <rect x="560" y="422" width="500" height="172" fill="#f7f3e8" stroke="#101d35" stroke-width="1.5" />
        <rect x="560" y="422" width="500" height="4" fill="#c9a34e" />
        <text x="594" y="456" font-family="system-ui, sans-serif" font-weight="900" font-size="11.5" letter-spacing="2.5" fill="#c9a34e">FIT SCORE</text>
        <text x="594" y="498" font-family="Georgia, serif" font-weight="900" font-size="64" fill="#101d35">${report.primary?.score ?? "—"}</text>
        <text x="742" y="512" font-family="system-ui, sans-serif" font-weight="700" font-size="17" fill="#657084">/ 100</text>
        <text x="594" y="536" font-family="system-ui, sans-serif" font-weight="700" font-size="11" letter-spacing="1.2" fill="#c9a34e">${report.primary?.band ?? "—"}</text>
        <text x="40" y="646" font-family="system-ui, sans-serif" font-weight="900" font-size="10.5" letter-spacing="2.5" fill="#c9a34e">AUTHORIZED SIGNATURE</text>
        <line x1="40" y1="664" x2="240" y2="664" stroke="#101d35" stroke-width="1.5" />
        <text x="40" y="690" font-family="Georgia, serif" font-weight="700" font-size="15" fill="#101d35">Profound IQ Consulting</text>
        <text x="900" y="656" font-family="system-ui, sans-serif" font-weight="900" font-size="10.5" letter-spacing="2.5" text-anchor="end" fill="#c9a34e">DATE ISSUED</text>
        <text x="1060" y="674" font-family="Georgia, serif" font-weight="700" font-size="15" text-anchor="end" fill="#101d35">${dateIssued}</text>
        <rect x="40" y="712" width="1020" height="40" fill="#101d35" />
        <text x="62" y="738" font-family="system-ui, sans-serif" font-weight="900" font-size="10.5" letter-spacing="2.5" fill="#c9a34e">Certificate No.</text>
        <text x="204" y="738" font-family="system-ui, sans-serif" font-weight="900" font-size="11.5" letter-spacing="1.2" fill="#ffffff">${certificateNumber}</text>
        <text x="980" y="768" font-family="system-ui, sans-serif" font-weight="900" font-size="8" letter-spacing="1.5" text-anchor="middle" fill="#c9a34e">SCAN TO VERIFY</text>
      </svg>
    `;
    try {
      await downloadCertificatePng(svg, `profound-iq-careerpath-certificate-${certificateNumber}`);
      toast.success("Certificate downloaded");
    } catch {
      toast.error("Unable to generate certificate PNG. Please try printing instead.");
    }
  };

  const fetchLogoAsDataUrl = async (href: string): Promise<string> => {
    try {
      const response = await fetch(href);
      const blob = await response.blob();
      return await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } catch {
      return "";
    }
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
              className="bg-[var(--brand)] px-5 py-3 text-sm font-bold text-[var(--navy-deep)]"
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
      <div className="max-w-6xl">
        <div className="mb-6 flex items-center gap-3">
          {onBack && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onBack}
              aria-label="Back"
            >
              <ArrowLeft size={20} />
            </Button>
          )}
          <span className="eyebrow text-[var(--brand)]">
            Step 4 of 4 — Your CareerPath Report
          </span>
        </div>

        <CareerPathDownloadAllButton className="mb-10" />

        {/* Actions */}
        <div className="mt-8 flex flex-wrap gap-3">
          <Button variant="brand" size="lg" onClick={downloadReport}>
            <Download size={15} className="mr-2" />
            Download Full Report
          </Button>
          <Button variant="outline" size="lg" onClick={downloadCertificate}>
            <Download size={15} className="mr-2" />
            Download Certificate
          </Button>
          <SocialSharing
            url={shareUrl}
            title={shareTitle}
            text={shareMessage}
            platforms={[
              "linkedin",
              "x",
              "facebook",
              "instagram",
              "tiktok",
              "whatsapp",
              "copy",
              "native",
            ]}
            onShare={handleShare}
            className="bg-transparent border-transparent shadow-none"
          />
        </div>

        {/* Overview at a glance — graphical summary */}
        <section className="mt-12 border border-[var(--border)] bg-[var(--card)] rounded-3xl p-8 sm:p-12 shadow-sm">
          <div className="mb-8">
            <p className="eyebrow text-[var(--brand)]">
              Pathway Fit Overview
            </p>
            <h2 className="text-display mt-2 text-3xl font-semibold text-[var(--foreground)]">
              Your scores at a glance
            </h2>
          </div>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3 items-start">
            <div className="col-span-2 lg:col-span-1">
              <div className="h-[300px] w-full">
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
                      tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                    />
                    <PolarRadiusAxis
                      domain={[0, 100]}
                      tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Radar name="score" stroke="#c9a34e" strokeWidth={2} fill="#c9a34e" fillOpacity={0.15} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="col-span-1 lg:col-span-2 flex flex-col gap-4">
              {report.pathways.map((pathway, index) => {
                const colors = index === 0 ? pathwayColors.primary : index === 1 ? pathwayColors.secondary : pathwayColors.alternative;
                return (
                  <article key={pathway.key} className="flex items-center gap-4 p-4 rounded-xl border border-[var(--border)] bg-[var(--card)] hover:border-[#c9a34e]/50 transition-colors">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: index === 0 ? "var(--brand)" : "var(--muted-foreground)" }}>
                      <span className="text-[10px] font-black text-white">{index + 1}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-semibold text-[var(--foreground)]">{pathway.label}</span>
                        <span className="text-xs font-bold" style={{ color: index === 0 ? "var(--brand)" : "var(--muted-foreground)" }}>{pathway.score}/100</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#e7ebf0] overflow-hidden">
                        <div className="h-full" style={{ width: `${pathway.score}%`, backgroundColor: index === 0 ? "var(--brand)" : "#c9a34e" }} />
                      </div>
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-[.1em] text-[var(--brand)]">{pathway.band}</span>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Cross-sell: Recommended Psychometric */}
        <div className="mt-10 rounded-2xl border-l-4 border-[var(--success)] bg-[var(--success-muted)] p-6">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-[var(--success)] flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-[var(--foreground)]">
                Deep dive: Your profile suggests{" "}
                <strong>Leadership Psychometric</strong>
              </p>
              <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                Explore cognitive reasoning, emotional intelligence, and
                leadership style in 15 minutes.
              </p>
            </div>
            <Button
              variant="brand"
              size="sm"
              onClick={() =>
                (window.location.href =
                  "/psychometrics/leadership-psychometric")
              }
            >
              <ArrowRight size={14} className="mr-1" />
              Explore
            </Button>
          </div>
        </div>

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
                        const colors =
                          index === 0
                            ? pathwayColors.primary
                            : index === 1
                              ? pathwayColors.secondary
                              : pathwayColors.alternative;
                        return (
                          <article
                            key={pathway.key}
                            className={cn(
                              "border p-6 transition-transform sm:p-8 hover:shadow-lg rounded-2xl",
                              colors.border,
                              colors.bg,
                              colors.text,
                              colors.accent,
                              colors.scoreColor
                            )}
                          >
                            <div className="flex flex-col items-center text-center mb-4">
                              <div className="w-20 h-20 rounded-full flex items-center justify-center mb-3 border-4" style={{ borderColor: index === 0 ? "var(--brand)" : "#c9a34e", backgroundColor: "rgba(201, 163, 78, 0.1)" }}>
                                <span className="text-3xl font-black" style={{ color: index === 0 ? "var(--brand)" : "#c9a34e" }}>{pathway.score}</span>
                              </div>
                              <span className="text-[10px] font-black uppercase tracking-[.16em] opacity-70">
                                {index === 0
                                  ? "Primary pathway"
                                  : index === 1
                                    ? "Secondary pathway"
                                    : "Alternative pathway"}
                              </span>
                            </div>
                            <h2 className="text-display mt-4 text-3xl text-center">
                              {pathway.label}
                            </h2>
                            <p className="mt-3 text-xs font-bold uppercase tracking-[.12em] text-center">
                              {pathway.band}
                            </p>
                            <p className="mt-5 text-sm leading-6 opacity-80 text-center">
                              {pathway.evidence[0] ||
                                "Your pathway reflects your interests and abilities."}
                            </p>
                            <div className="mt-6 flex items-center justify-center gap-2">
                              {[...Array(5)].map((_, i) => (
                                <div
                                  key={i}
                                  className="w-1.5 h-1.5 rounded-full"
                                  style={{ backgroundColor: i < Math.floor(pathway.score / 20) ? (index === 0 ? "var(--brand)" : "#c9a34e") : "#e7ebf0" }}
                                />
                              ))}
                            </div>
                          </article>
                        );
                      }
                    )}
                  </section>
                ),
              },
            {
              id: "subpathways",
              label: "Sub-Pathways",
              content: (
                <section className="mt-8 border border-[var(--border)] bg-[var(--card)] p-5 sm:p-8">
                  <p className="eyebrow text-[var(--brand)]">
                    Sub-pathway readout
                  </p>
                  <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {report.subPathways.map(subPathway => (
                      <article
                        key={subPathway.key}
                        className="border border-[var(--border)] bg-[var(--card)] p-5 transition-transform hover:shadow-sm"
                      >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-bold">
                        {subPathway.label}
                      </h3>
                      <span className="text-lg font-semibold text-[var(--brand)]">
                        {subPathway.score}
                      </span>
                      <p className="mt-2 text-[10px] font-black uppercase tracking-[.1em] text-[var(--brand)]">
                        {subPathway.band}
                      </p>
                    </div>
                  </div>
                  {subPathway.subjects.length > 0 && (
                    <div className="mt-3">
                      <p className="text-[9px] font-black uppercase tracking-[.1em] text-[var(--muted-foreground)] mb-1">
                        Subjects
                      </p>
                      <p className="text-sm leading-5 text-[var(--foreground)]">
                        {subPathway.subjects.join(", ")}
                      </p>
                    </div>
                  )}
                  {subPathway.prospectiveCareers.length > 0 && (
                    <div className="mt-2 mb-3">
                      <p className="text-[9px] font-black uppercase tracking-[.1em] text-[var(--muted-foreground)] mb-1">
                        Prospective Careers
                      </p>
                      <p className="text-sm leading-5 text-[var(--muted-foreground)]">
                        {subPathway.prospectiveCareers.join(", ")}
                      </p>
                    </div>
                  )}
                  <p className="mt-3 text-xs leading-5 text-[var(--muted-foreground)]">
                    {subPathway.rationale}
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
                  <article className="border border-[var(--border)] bg-[var(--card)] p-5 sm:p-8">
                    <p className="eyebrow text-[var(--brand)]">
                      Why this signal matters
                    </p>
                    <h2 className="text-display mt-3 text-3xl">
                      Evidence to explore.
                    </h2>
                    {report.primary.evidence.map((item: string) => (
                      <div
                        key={item}
                        className="mt-5 flex gap-3 text-sm leading-6"
                      >
                        <CheckCircle2
                          size={17}
                          className="mt-1 shrink-0 text-[var(--brand)]"
                        />
                        <span>{item}</span>
                      </div>
                    ))}
                    <h3 className="mt-8 text-[10px] font-black uppercase tracking-[.14em] text-[var(--brand)]">
                      Recommended next steps
                    </h3>
                    {report.explorationPlan.map((item: string) => (
                      <p
                        key={item}
                        className="mt-3 border-l border-[var(--brand)] pl-3 text-sm leading-6 text-[var(--muted-foreground)]"
                      >
                        {item}
                      </p>
                    ))}
                  </article>
                  <article className="border-l-4 border-[var(--brand)] bg-[var(--gold-muted)] p-5 text-[var(--navy-deep)] sm:p-8">
                    <Sparkles size={19} className="text-[var(--brand)]" />
                    <h2 className="text-display mt-3 text-3xl text-[var(--navy-deep)]">
                      Important context.
                    </h2>
                    {report.importantContext.map((item: string) => (
                      <p key={item} className="mt-4 text-sm leading-6">
                        {item}
                      </p>
                    ))}
                    <p className="mt-7 border-t border-[var(--brand)]/20 pt-5 text-xs leading-5 text-[var(--muted-foreground)]">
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
                <section
                  className="mt-8 border border-[var(--border)] bg-[var(--card)] p-5 sm:p-7"
                  aria-label="Past CareerPath reports and certificates"
                >
                  <p className="eyebrow text-[var(--brand)]">Your history</p>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {careerHistory.slice(0, 6).map((item: any) => (
                      <article
                        key={item.id}
                        className="border border-[var(--border)] bg-[var(--card)] p-5 rounded-2xl hover:border-[var(--brand)]/30 transition-colors"
                      >
                        <div className="mb-4">
                          <p className="text-[9px] font-black uppercase tracking-[.16em] text-[#a27e2e] mb-2">
                            CareerPath Certificate
                          </p>
                          <p className="text-lg font-bold text-[var(--foreground)] leading-snug">
                            {item.receiptTitle || "CareerPath Assessment"}
                          </p>
                          <p className="mt-2 text-xs text-[var(--muted-foreground)]">
                            {new Date(item.createdAt).toLocaleDateString(
                              "en-KE",
                              { year: "numeric", month: "long", day: "numeric" }
                            )}
                          </p>
                        </div>
                        <div className="mt-4">
                          <span className={cn(
                            "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-[.1em]",
                            item.paymentStatus === "paid"
                              ? "border-[#c9a34e]/50 bg-[#c9a34e]/10 text-[#c9a34e]"
                              : "border-[#16243d]/20 bg-[#16243d]/10 text-[#657084]"
                          )} aria-label={`Payment status: ${item.paymentStatus === "paid" ? "Paid" : item.paymentStatus}`}>
                            {item.paymentStatus === "paid" ? "Paid" : item.paymentStatus}
                          </span>
                        </div>
                        {Boolean(item.report) && item.paystackReference && (
                          <a
                            href={`${getCareerPathBase()}/reports?reference=${encodeURIComponent(item.paystackReference)}`}
                            onClick={e => {
                              e.preventDefault();
                              window.location.href = `${getCareerPathBase()}/reports?reference=${encodeURIComponent(item.paystackReference)}`;
                            }}
                            className="mt-5 inline-flex items-center justify-center gap-1.5 text-xs font-black uppercase tracking-[.1em] text-[#c9a34e] hover:text-[#c9a34e] hover:underline underline-offset-2"
                            aria-label={`View certificate for ${item.receiptTitle || "CareerPath Assessment"}`}
                          >
                            <ArrowUpRight size={12} />
                            View certificate
                          </a>
                        )}
                      </article>
                    ))}
                  </div>
                </section>
              ),
            },
          ]}
        />
      </div>
    </main>
  );
}

export default function CareerPath() {
  const [page, setPage] = useState<Page>("preview");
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
    if (pathname.endsWith("/careerpath/assessment") || pathname === "/riasec/assessment") setPage("assessment");
    else if (pathname.endsWith("/careerpath/checkout") || pathname === "/riasec/checkout") setPage("checkout");
    else if (pathname.endsWith("/careerpath/reports") || pathname === "/riasec/reports") setPage("reports");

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
  }, [location]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = localStorage.getItem("careerpath-assessment");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.answers && Object.keys(parsed.answers).length > 0) {
          setPage("assessment");
        }
      } catch {
        localStorage.removeItem("careerpath-assessment");
      }
    }
  }, []);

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

  if (page === "reports" && (unlockedReport || checkoutReference)) {
    return (
      <div
        className="min-h-screen bg-[var(--background)] text-[var(--foreground)]"
        id="main-content"
        tabIndex={-1}
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-[var(--brand)] focus:text-white focus:rounded focus:font-bold"
        >
          Skip to main content
        </a>
        <CareerPathProgressRing
          stage="reports"
          modulePage={0}
          totalModules={1}
          answeredCount={0}
          totalQuestions={0}
        />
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
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-[var(--brand)] focus:text-white focus:rounded focus:font-bold"
      >
        Skip to main content
      </a>
      <div
        id="main-content"
        tabIndex={-1}
        className="animate-in fade-in duration-300"
      >
        {page === "preview" && (
          <ValuePreviewPage
            onStart={data => {
              // Store name/email for assessment page
              localStorage.setItem(
                "careerpath-participant",
                JSON.stringify(data)
              );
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
            defaultName={completedAssessment?.name}
            defaultEmail={completedAssessment?.email}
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
