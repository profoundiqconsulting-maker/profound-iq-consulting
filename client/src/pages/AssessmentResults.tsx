/* Profound IQ Consulting - Assessment Results with Recommendations
 *
 * Free assessment results page with personalized recommendations for:
 * - Courses based on capability gaps
 * - Psychometric assessments for deeper insights
 * - Personal consulting services
 */

import { useEffect, useMemo, useState, type KeyboardEvent } from "react";
import {
  ArrowRight,
  Award,
  BookOpen,
  Bookmark,
  Brain,
  Briefcase,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  Crown,
  Download,
  ExternalLink,
  Eye,
  GraduationCap,
  Heart,
  Link2,
  ListOrdered,
  Loader2,
  Megaphone,
  MessagesSquare,
  RefreshCw,
  RotateCcw,
  Shield,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  Trophy,
  Users,
  Zap,
} from "lucide-react";
import { Link, useLocation, useRoute } from "wouter";
import { toast } from "sonner";
import { SocialSharing, type SocialPlatform } from "@/components/SocialSharing";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProgressRing } from "@/components/ui/progress-ring";
import { cn } from "@/lib/utils";
import { assessmentCopy } from "@shared/assessmentLocalization";
import { dimensions } from "@shared/assessment";
import { courseCatalog } from "@shared/courseCatalog";
import { psychometricTests } from "@shared/psychometrics";
import { trpc } from "@/lib/trpc";
import { BrandLogo } from "@/components/BrandLogo";
import { ProgressPageTransition } from "@/components/ProgressMotion";
import { Badge } from "@/components/ui/badge";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

type AssessmentResultsProps = {
  report?: any;
  reference?: string | null;
  name?: string;
  email?: string;
  answers?: any;
};

interface CourseRecommendation {
  course: (typeof courseCatalog)[0];
  matchScore: number;
  reason: string;
  priority: "high" | "medium" | "low";
}

interface PsychometricRecommendation {
  test: {
    slug: string;
    title: string;
    description: string;
    estimatedMinutes: number;
    questionCount: number;
  };
  matchScore: number;
  reason: string;
  priority: "high" | "medium" | "low";
}

interface ConsultingRecommendation {
  service: {
    id: string;
    title: string;
    description: string;
    duration: string;
    priceKes: number;
  };
  matchScore: number;
  reason: string;
  priority: "high" | "medium" | "low";
}

const CONSULTING_SERVICES = [
  {
    id: "coaching-debrief",
    title: "1-on-1 Coaching Debrief",
    description:
      "60-minute personalized debrief with a certified coach to review your assessment results and create an action plan.",
    duration: "60 minutes",
    priceKes: 1299,
  },
  {
    id: "team-workshop",
    title: "Team Development Workshop",
    description:
      "Half-day facilitated workshop for teams to align on capabilities, communication styles, and collaboration patterns.",
    duration: "4 hours",
    priceKes: 49999,
  },
  {
    id: "leadership-program",
    title: "Executive Leadership Program",
    description:
      "6-month personalized leadership development program with monthly coaching, assessments, and peer learning.",
    duration: "6 months",
    priceKes: 5999,
  },
  {
    id: "career-transition",
    title: "Career Transition Coaching",
    description:
      "Personalized career transition support with assessment review, role mapping, and interview preparation.",
    duration: "3 months",
    priceKes: 9999,
  },
];

const CONSULTING_ICONS: Record<string, any> = {
  "coaching-debrief": MessagesSquare,
  "team-workshop": Users,
  "leadership-program": Crown,
  "career-transition": Compass,
};

const DIMENSION_ICONS: Record<string, any> = {
  clarity: Compass,
  adaptability: RefreshCw,
  leadership: Crown,
  communication: MessagesSquare,
  collaboration: Users,
  execution: Zap,
  resilience: Shield,
  selfAwareness: Eye,
  influence: Megaphone,
  growth: TrendingUp,
};

const TAB_ORDER = ["report", "courses", "psychometrics", "consulting"] as const;

function scoreBand(score: number) {
  if (score >= 70)
    return {
      label: "Strength",
      bar: "bg-[var(--success)]",
      text: "text-[var(--success-hover)]",
      pill: "border-[var(--success)] bg-[var(--success)]/10 text-[var(--success-hover)]",
    };
  if (score >= 50)
    return {
      label: "Developing",
      bar: "bg-[var(--warning)]",
      text: "text-[var(--warning-hover)]",
      pill: "border-[var(--warning)] bg-[var(--warning)]/10 text-[var(--warning-hover)]",
    };
  return {
    label: "Priority",
    bar: "bg-[var(--danger)]",
    text: "text-[var(--danger-hover)]",
    pill: "border-[var(--danger)] bg-[var(--danger)]/10 text-[var(--danger-hover)]",
  };
}

const PSYCHOMETRIC_TEST_SIGNALS: Record<string, string[]> = {
  "career-personality-profile": ["selfAwareness", "adaptability"],
  "cognitive-reasoning-assessment": ["clarity", "execution"],
  "emotional-intelligence-profile": [
    "selfAwareness",
    "collaboration",
    "communication",
  ],
  "future-ready-employability-profile": ["adaptability", "growth"],
  "leadership-potential-profile": ["leadership", "influence"],
  "career-interests-occupational-fit": ["growth", "adaptability"],
};

const PSYCHOMETRIC_TESTS = psychometricTests.map(test => ({
  slug: test.slug,
  title: test.shortTitle,
  description: test.strapline,
  estimatedMinutes: parseInt(test.estimatedMinutes, 10) || 15,
  questionCount: test.questions.length,
}));

export default function AssessmentResults({
  report,
  reference,
  name,
  email,
  answers,
}: AssessmentResultsProps) {
  const [, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const [courseRecommendations, setCourseRecommendations] = useState<
    CourseRecommendation[]
  >([]);
  const [psychometricRecommendations, setPsychometricRecommendations] =
    useState<PsychometricRecommendation[]>([]);
  const [consultingRecommendations, setConsultingRecommendations] = useState<
    ConsultingRecommendation[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const roadmapUtils = trpc.useUtils();
  const roadmapQuery = trpc.roadmap.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const addToRoadmap = trpc.roadmap.add.useMutation({
    onSuccess: () => {
      toast.success("Added to My Roadmap");
      roadmapUtils.roadmap.list.invalidate();
    },
    onError: error => {
      console.error("roadmap.add failed", error);
      const message = (error as { message?: string })?.message ?? "";
      toast.error(
        /not available|relation|doesn't exist|unknown/i.test(message)
          ? "Roadmap is not set up yet. Please contact support."
          : "Could not add to your roadmap. Please sign in and try again."
      );
    },
  });
  const roadmapSlugs = new Set(
    (roadmapQuery.data?.items ?? []).map(item => item.courseSlug)
  );
  const roadmapDiscountActive = Boolean(roadmapQuery.data?.discountActive);
  const [activeTab, setActiveTab] = useState<
    "courses" | "psychometrics" | "consulting" | "report"
  >("report");

  const renderPdf = trpc.assessment.renderPdf.useMutation();
  const saveReport = trpc.assessment.saveReport.useMutation();

  const triggerDownload = (data: string, filename: string) => {
    const binary = atob(data);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const blob = new Blob([bytes], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadPdf = async () => {
    if (!report) return;
    try {
      const result = await renderPdf.mutateAsync({
        participantName: name || "Profound IQ Learner",
        email: email || undefined,
        report,
      });
      triggerDownload(result.data, result.filename);
      toast.success("Report downloaded");
    } catch (error: any) {
      toast.error("Download failed", {
        description: error?.message || "Please try again.",
      });
    }
  };

  const handleSaveToDashboard = async () => {
    if (!report || !answers || !name || !email) {
      window.localStorage.setItem(
        `piq-assessment-saved-${reference || "local"}`,
        JSON.stringify({ report, savedAt: new Date().toISOString() })
      );
      toast.success("Report saved on this device");
      return;
    }
    try {
      await saveReport.mutateAsync({ name, email, answers, consent: true });
      toast.success("Report saved to your dashboard");
    } catch (error: any) {
      toast.error("Could not save to dashboard", {
        description: error?.message || "Saved locally instead.",
      });
    }
  };

  // Generate recommendations based on assessment report
  useEffect(() => {
    if (!report) return;

    const generateRecommendations = async () => {
      setIsLoading(true);

      // Use static catalog for now (trpc query in useEffect requires proper setup)
      generateCourseRecommendations(courseCatalog);

      generatePsychometricRecommendations();
      generateConsultingRecommendations();
      setIsLoading(false);
    };

  const generateCourseRecommendations = (catalog: typeof courseCatalog) => {
      if (!report?.dimensions) return;

      // Identify lowest scoring dimensions (greatest development needs)
      const sortedDimensions = [...report.dimensions].sort(
        (a, b) => a.score - b.score
      );
      const lowestDimensions = sortedDimensions.slice(0, 3).map(d => d.key);
      const highestDimensions = [...report.dimensions]
        .sort((a, b) => b.score - a.score)
        .slice(0, 2)
        .map(d => d.key);

      const recommendations: CourseRecommendation[] = catalog.map(course => {
        // Match course modules to assessment dimensions
        const courseModules = course.modules.map(m => m.id);
        const matchCount = courseModules.filter(m =>
          lowestDimensions.includes(m)
        ).length;
        const strengthCount = courseModules.filter(m =>
          highestDimensions.includes(m)
        ).length;

        let matchScore = matchCount * 30 + strengthCount * 10;

        // Boost for overall low score
        if (report.overallScore < 50) matchScore += 20;
        else if (report.overallScore < 70) matchScore += 10;

        let reason = "";
        if (matchCount > 0) {
          reason = `Addresses your development areas: ${lowestDimensions.filter(d => courseModules.includes(d)).join(", ")}`;
        } else if (strengthCount > 0) {
          reason = `Builds on your strengths: ${highestDimensions.filter(d => courseModules.includes(d)).join(", ")}`;
        } else {
          reason =
            "Complements your capability profile with structured development";
        }

        let priority: "high" | "medium" | "low" = "low";
        if (matchScore >= 60) priority = "high";
        else if (matchScore >= 30) priority = "medium";

        return { course, matchScore, reason, priority };
      });

      // Sort by match score descending
      recommendations.sort((a, b) => b.matchScore - a.matchScore);
      setCourseRecommendations(recommendations.slice(0, 6));
    };

    const generatePsychometricRecommendations = () => {
      if (!report?.dimensions) return;

      const lowestDimensions = [...report.dimensions]
        .sort((a, b) => a.score - b.score)
        .slice(0, 3)
        .map(d => d.key);

      const recommendations: PsychometricRecommendation[] =
        PSYCHOMETRIC_TESTS.map(test => {
          const signals = PSYCHOMETRIC_TEST_SIGNALS[test.slug] ?? [];
          const matched = signals.filter(signal =>
            lowestDimensions.includes(signal)
          );

          let matchScore = matched.length * 30;
          let reason = matched.length
            ? `Deepens insight into your development areas: ${matched.join(", ")}.`
            : `Broadens your self-knowledge with ${test.title}.`;

          // Boost for overall low score
          if (report.overallScore && report.overallScore < 50) matchScore += 15;
          else if (report.overallScore && report.overallScore < 70)
            matchScore += 8;

          let priority: "high" | "medium" | "low" = "low";
          if (matchScore >= 40) priority = "high";
          else if (matchScore >= 20) priority = "medium";

          return {
            test: { ...test, slug: test.slug },
            matchScore,
            reason,
            priority,
          };
        });

      recommendations.sort((a, b) => b.matchScore - a.matchScore);
      setPsychometricRecommendations(recommendations.slice(0, 4));
    };

    const generateConsultingRecommendations = () => {
      if (!report?.dimensions) return;

      const lowestDimensions = [...report.dimensions]
        .sort((a, b) => a.score - b.score)
        .slice(0, 3)
        .map(d => d.key);
      const overallScore = report.overallScore || 50;

      const recommendations: ConsultingRecommendation[] =
        CONSULTING_SERVICES.map(service => {
          let matchScore = 0;
          let reason = "";

          if (service.id === "coaching-debrief") {
            matchScore = 50; // Always relevant
            reason =
              "Personalized interpretation of your results with actionable next steps";
          } else if (service.id === "team-workshop") {
            if (
              lowestDimensions.includes("collaboration") ||
              lowestDimensions.includes("communication")
            ) {
              matchScore = 45;
              reason =
                "Addresses team collaboration and communication challenges";
            } else {
              matchScore = 20;
              reason = "Strengthens team dynamics and shared understanding";
            }
          } else if (service.id === "leadership-program") {
            if (
              lowestDimensions.includes("leadership") ||
              lowestDimensions.includes("decision-making") ||
              overallScore < 60
            ) {
              matchScore = 40;
              reason =
                "Comprehensive leadership development for sustained growth";
            } else {
              matchScore = 15;
              reason =
                "Advanced leadership development for high-potential leaders";
            }
          } else if (service.id === "career-transition") {
            if (
              lowestDimensions.includes("career-management") ||
              lowestDimensions.includes("adaptability")
            ) {
              matchScore = 40;
              reason =
                "Guided career transition with assessment-backed role mapping";
            } else {
              matchScore = 10;
              reason = "Support for professionals navigating career changes";
            }
          }

          let priority: "high" | "medium" | "low" = "low";
          if (matchScore >= 40) priority = "high";
          else if (matchScore >= 25) priority = "medium";

          return {
            service: { ...service, id: service.id },
            matchScore,
            reason,
            priority,
          };
        });

      recommendations.sort((a, b) => b.matchScore - a.matchScore);
      setConsultingRecommendations(recommendations.slice(0, 4));
    };

    generateRecommendations();
  }, [report]);

  const shareUrl = `${window.location.origin}/assessment?reference=${reference ?? ""}`;
  const shareTitle = "My Profound IQ Self-Assessment Report";
  const shareMessage =
    "I've completed my Profound IQ Self-Assessment. Here's my capability snapshot.";

  const handleShare = (platform: SocialPlatform) => {
    console.log(`Shared on ${platform}`);
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard");
    } catch {
      toast.error("Failed to copy link");
    }
  };

  const getPriorityColor = (priority: "high" | "medium" | "low") => {
    switch (priority) {
      case "high":
        return "bg-[var(--success)]/10 text-[var(--success-hover)] border-[var(--success)]";
      case "medium":
        return "bg-[var(--warning)]/10 text-[var(--warning-hover)] border-[var(--warning)]";
      default:
        return "bg-[var(--muted)] text-[var(--muted-foreground)] border-[var(--border)]";
    }
  };

  const getPriorityLabel = (priority: "high" | "medium" | "low") => {
    switch (priority) {
      case "high":
        return "High Match";
      case "medium":
        return "Good Match";
      default:
        return "Explore";
    }
  };

  // ---- Derived display data (only used after the !report guard) ----
  const allDims: any[] = report?.dimensions ?? [];
  const sortedDimensions = [...allDims].sort((a: any, b: any) => b.score - a.score);
  const strongestDim = sortedDimensions[0];
  const priorityDim = sortedDimensions[sortedDimensions.length - 1];
  const scoreSpread =
    strongestDim && priorityDim ? strongestDim.score - priorityDim.score : 0;
  const topKeys = new Set(sortedDimensions.slice(0, 3).map((d: any) => d.key));
  const focusKeys = new Set(sortedDimensions.slice(-3).map((d: any) => d.key));
  const focusAreaNames: string[] =
    report?.focusAreas ?? sortedDimensions.slice(-3).map((d: any) => d.label);
  const summaryPriorities: string[] =
    report?.executiveSummary?.priorities ?? focusAreaNames;
  const discussionPrompts: string[] = (
    report?.executiveSummary?.discussionPrompts ??
    report?.reflectionPoints ??
    []
  ).slice(0, 3);
  const summaryHeadline =
    report?.executiveSummary?.headline ??
    `${report?.overallBand ?? ""}: Your ${(report?.overallScore ?? 0) >= 70 ? "strengths-led" : (report?.overallScore ?? 0) >= 50 ? "balanced" : "growth-focused"} capability profile`;
  const highMatchCount =
    courseRecommendations.filter(r => r.priority === "high").length +
    psychometricRecommendations.filter(r => r.priority === "high").length +
    consultingRecommendations.filter(r => r.priority === "high").length;
  const completedDate = (() => {
    const raw = report?.createdAt ?? report?.completedAt;
    const d = raw ? new Date(raw) : new Date();
    return (isNaN(d.getTime()) ? new Date() : d).toLocaleDateString(undefined, {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  })();
  const dimensionGroups = [
    {
      title: "Strengths",
      blurb: "Scores of 70 and above - lean on these and keep refining them.",
      items: allDims.filter((d: any) => d.score >= 70),
      dot: "bg-[var(--success)]",
      border: "border-l-[var(--success)]",
    },
    {
      title: "Developing",
      blurb: "Scores from 50 to 69 - solid foundations with room to grow.",
      items: allDims.filter((d: any) => d.score >= 50 && d.score < 70),
      dot: "bg-[var(--warning)]",
      border: "border-l-[var(--warning)]",
    },
    {
      title: "Priority growth",
      blurb: "Scores below 50 - your highest-impact development areas.",
      items: allDims.filter((d: any) => d.score < 50),
      dot: "bg-[var(--danger)]",
      border: "border-l-[var(--danger)]",
    },
  ];
  const reportTabs = [
    { id: "report" as const, label: "Report", Icon: BookOpen, count: allDims.length },
    { id: "courses" as const, label: "Courses", Icon: GraduationCap, count: courseRecommendations.length },
    { id: "psychometrics" as const, label: "Psychometrics", Icon: Brain, count: psychometricRecommendations.length },
    { id: "consulting" as const, label: "Consulting", Icon: Users, count: consultingRecommendations.length },
  ];

  const handleTabKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const idx = TAB_ORDER.indexOf(activeTab as (typeof TAB_ORDER)[number]);
    let next = idx;
    if (e.key === "ArrowRight") next = (idx + 1) % TAB_ORDER.length;
    if (e.key === "ArrowLeft") next = (idx - 1 + TAB_ORDER.length) % TAB_ORDER.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = TAB_ORDER.length - 1;
    const id = TAB_ORDER[next];
    setActiveTab(id);
    document.getElementById(`report-tab-${id}`)?.focus();
  };

  if (!report) {
    return (
      <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] font-body">
        <main className="container py-20">
          <div
            className="mx-auto max-w-xl rounded-3xl border border-[var(--border)] bg-[var(--card)] p-8 text-center shadow-sm sm:p-10"
            role="status"
            aria-live="polite"
          >
            <Loader2
              className="mx-auto animate-spin text-[var(--brand)]"
              size={48}
            />
            <h1 className="text-display text-3xl font-semibold mt-8 text-[var(--foreground)]">
              Loading your results...
            </h1>
            <p className="mt-5 text-base leading-7 text-[var(--muted-foreground)]">
              Retrieving your personalized assessment report and
              recommendations.
            </p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] font-body">

      <main className="container py-8 lg:py-12">
        <div className="mx-auto max-w-6xl">
          {/* Report hero */}
          <header className="relative mb-6 overflow-hidden rounded-3xl bg-[var(--navy-deep)] text-white shadow-xl">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border-[24px] border-[var(--brand)]/15"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-32 -left-16 h-64 w-64 rounded-full border-[20px] border-white/5"
            />
            <div className="relative grid gap-8 p-6 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-center">
              <div className="min-w-0">
                <p className="eyebrow text-[#e8c97a]">
                  Assessment Results - Free Report
                </p>
                <h1 className="text-display mt-3 text-3xl font-semibold sm:text-4xl">
                  Your Capability Snapshot
                </h1>
                <p className="mt-3 text-sm text-white/75">
                  {[name, email].filter(Boolean).join(" - ")}
                  {name || email ? " - " : ""}Completed {completedDate}
                </p>
                <p className="mt-5 max-w-2xl text-base leading-7 text-white/85">
                  {summaryHeadline}
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Button
                    variant="brand"
                    onClick={handleDownloadPdf}
                    disabled={renderPdf.isPending}
                  >
                    {renderPdf.isPending ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Download className="mr-2 h-4 w-4" aria-hidden="true" />
                    )}
                    Download PDF
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleSaveToDashboard}
                    disabled={saveReport.isPending}
                    className="border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white"
                  >
                    {saveReport.isPending ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Bookmark className="mr-2 h-4 w-4" aria-hidden="true" />
                    )}
                    Save to Dashboard
                  </Button>
                  <Button
                    variant="outline"
                    onClick={copyLink}
                    className="border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white"
                  >
                    <Link2 className="mr-2 h-4 w-4" aria-hidden="true" />
                    Copy Link
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      window.localStorage.removeItem("piq-assessment-draft");
                      window.localStorage.removeItem("piq-assessment-skip-resume-prompt");
                      window.sessionStorage.removeItem("piq-assessment-reference");
                      window.localStorage.removeItem("piq-assessment-paid-reference");
                      setLocation("/assessment");
                    }}
                    className="text-[var(--brand)] hover:bg-white/10 hover:text-[var(--brand)]"
                  >
                    <RotateCcw className="mr-2 h-4 w-4" aria-hidden="true" />
                    Retake Assessment
                  </Button>
                </div>
                <div className="mt-5">
                  <SocialSharing
                    compact
                    url={shareUrl}
                    title={shareTitle}
                    text={shareMessage}
                    onShare={handleShare}
                  />
                </div>
              </div>
              <div className="flex flex-col items-center gap-3 lg:pr-2">
                <ProgressRing
                  value={report.overallScore}
                  size={148}
                  strokeWidth={9}
                  className="text-[#e8c97a]"
                >
                  <span className="text-display text-4xl font-semibold text-white">
                    {report.overallScore}
                  </span>
                  <span className="text-xs font-bold uppercase tracking-[.14em] text-white/80">
                    / 100 overall
                  </span>
                </ProgressRing>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--brand)]/50 bg-white/10 px-3 py-1.5 text-xs font-black uppercase tracking-[.14em] text-[var(--brand)]">
                  <Award className="h-3.5 w-3.5" aria-hidden="true" />
                  {report.overallBand}
                </span>
              </div>
            </div>
            <dl className="relative grid grid-cols-2 border-t border-white/15 sm:grid-cols-4 sm:divide-x sm:divide-white/15">
              <div className="px-6 py-4">
                <dt className="text-[11px] font-bold uppercase tracking-[.14em] text-white/75">
                  Dimensions assessed
                </dt>
                <dd className="text-display mt-1 text-xl font-semibold">
                  {allDims.length}
                </dd>
              </div>
              <div className="px-6 py-4">
                <dt className="text-[11px] font-bold uppercase tracking-[.14em] text-white/75">
                  Focus areas
                </dt>
                <dd className="text-display mt-1 text-xl font-semibold">
                  {focusAreaNames.length}
                </dd>
              </div>
              <div className="px-6 py-4">
                <dt className="text-[11px] font-bold uppercase tracking-[.14em] text-white/75">
                  Strongest dimension
                </dt>
                <dd className="mt-1 truncate text-base font-semibold" title={strongestDim?.label}>
                  {strongestDim?.label ?? "-"}
                  <span className="text-white/75"> - {strongestDim?.score ?? "-"}/100</span>
                </dd>
              </div>
              <div className="px-6 py-4">
                <dt className="text-[11px] font-bold uppercase tracking-[.14em] text-white/75">
                  High-priority matches
                </dt>
                <dd className="text-display mt-1 text-xl font-semibold">
                  {highMatchCount}
                </dd>
              </div>
            </dl>
          </header>

          {/* Tab Navigation */}
          <div className="mb-8 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-1.5 shadow-sm">
            <div
              role="tablist"
              aria-label="Report sections"
              onKeyDown={handleTabKeyDown}
              className="flex gap-1 overflow-x-auto pb-1 sm:overflow-visible sm:pb-0"
            >
              {reportTabs.map(tab => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    id={`report-tab-${tab.id}`}
                    role="tab"
                    aria-selected={isActive}
                    aria-controls={`report-panel-${tab.id}`}
                    aria-label={`${tab.label}, ${tab.count} items`}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--card)]",
                      isActive
                        ? "bg-[var(--navy-deep)] text-white shadow"
                        : "text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
                    )}
                  >
                    <tab.Icon className="h-4 w-4" aria-hidden="true" />
                    {tab.label}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[11px] font-black",
                        isActive
                          ? "bg-[var(--brand)] text-[var(--foreground)]"
                          : "bg-[var(--muted)] text-[var(--muted-foreground)]"
                      )}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="hidden px-3 pb-1 pt-1 text-[11px] text-[var(--muted-foreground)] sm:block">
              Use the left and right arrow keys to move between sections.
            </p>
          </div>

          {/* Tab Content */}
          {activeTab === "report" && (
            <ProgressPageTransition>
            <div
              className="space-y-8"
              id="report-panel-report"
              role="tabpanel"
              aria-labelledby="report-tab-report"
            >
              {/* Executive Summary */}
              <section
                aria-labelledby="exec-summary-heading"
                className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm sm:p-8"
              >
                <div className="flex items-start justify-between gap-5">
                  <div className="min-w-0">
                    <p className="eyebrow text-[var(--brand-hover)]">
                      Executive summary{name ? ` - ${name}` : ""}
                    </p>
                    <h2
                      id="exec-summary-heading"
                      className="text-display mt-3 text-2xl font-semibold text-[var(--foreground)]"
                    >
                      {summaryHeadline}
                    </h2>
                  </div>
                  <BrandLogo context="Assessment report" />
                </div>
                <p className="mt-5 max-w-3xl text-base leading-7 text-[var(--foreground)]/85">
                  {report.executiveSummary?.overview ??
                    `Your overall score of ${report.overallScore}/100 places you in the ${report.overallBand.toLowerCase()} band. ${report.overallScore >= 70 ? "You demonstrate strong capabilities across most dimensions. Focus on refining your top strengths and sharing them with others." : report.overallScore >= 50 ? "You have a solid foundation with clear areas for growth. Targeted development in your lower-scoring dimensions will yield the highest returns." : "You have significant development opportunities. Prioritize the three focus areas below for maximum impact."}`}
                </p>
                <div className="mt-8 grid gap-4 lg:grid-cols-2">
                  <div className="rounded-2xl bg-[var(--muted)]/50 p-5">
                    <h3 className="text-sm font-extrabold uppercase tracking-[.12em] text-[var(--foreground)]">
                      Your top priorities
                    </h3>
                    <ol className="mt-4 space-y-3">
                      {summaryPriorities.map((priority: string, idx: number) => (
                        <li key={priority} className="flex items-start gap-3">
                          <span
                            aria-hidden="true"
                            className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[var(--navy-deep)] text-[11px] font-black text-white"
                          >
                            {idx + 1}
                          </span>
                          <span className="text-sm font-semibold leading-6 text-[var(--foreground)]">
                            {priority}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                  {discussionPrompts.length > 0 && (
                    <div className="rounded-2xl border border-[var(--border)] p-5">
                      <h3 className="text-sm font-extrabold uppercase tracking-[.12em] text-[var(--foreground)]">
                        Coaching conversation starters
                      </h3>
                      <ul className="mt-4 space-y-3">
                        {discussionPrompts.map((prompt: string) => (
                          <li key={prompt} className="flex items-start gap-2.5">
                            <ArrowRight
                              className="mt-1 h-4 w-4 shrink-0 text-[var(--brand)]"
                              aria-hidden="true"
                            />
                            <span className="text-sm leading-6 text-[var(--foreground)]/85">
                              {prompt}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
                <div className="mt-6 flex flex-wrap gap-2" aria-label="At a glance">
                  {strongestDim && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--success)] bg-[var(--success)]/10 px-3 py-1.5 text-xs font-bold text-[var(--success)]">
                      <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                      Strongest: {strongestDim.label} - {strongestDim.score}/100
                    </span>
                  )}
                  {priorityDim && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--danger)] bg-[var(--danger)]/10 px-3 py-1.5 text-xs font-bold text-[var(--danger)]">
                      <Target className="h-3.5 w-3.5" aria-hidden="true" />
                      Priority growth: {priorityDim.label} - {priorityDim.score}/100
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--muted)]/50 px-3 py-1.5 text-xs font-bold text-[var(--muted-foreground)]">
                    <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                    Spread between highest and lowest: {scoreSpread} points
                  </span>
                </div>
              </section>

              {/* Score & Dimensions - ranked scores, radar, grouped cards */}
              <section aria-labelledby="dimension-scores-heading" className="space-y-6">
                <div className="border-b border-[var(--border)] pb-5">
                  <p className="eyebrow text-[var(--brand-hover)]">Capability Profile</p>
                  <h2
                    id="dimension-scores-heading"
                    className="text-display mt-2 text-3xl font-semibold text-[var(--foreground)]"
                  >
                    Your dimension scores at a glance
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted-foreground)]">
                    Ranked from highest to lowest. Green is a strength (70+),
                    gold is developing (50-69), and red marks priority growth
                    areas (below 50).
                  </p>
                </div>

                <div className="grid gap-4 lg:grid-cols-5">
                  {/* Ranked scores (primary, screen-reader friendly infographic) */}
                  <Card className="border-[var(--border)] bg-[var(--card)] lg:col-span-3">
                    <CardHeader className="pb-2">
                      <div className="flex items-center gap-2">
                        <ListOrdered className="h-4 w-4 text-[var(--brand)]" aria-hidden="true" />
                        <CardTitle className="text-base text-[var(--foreground)]">
                          Ranked scores
                        </CardTitle>
                      </div>
                      <p className="text-xs text-[var(--muted-foreground)]">
                        Highest to lowest, with your three focus areas flagged.
                      </p>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <ol>
                        {sortedDimensions.map((dimension: any, i: number) => {
                          const band = scoreBand(dimension.score);
                          const Icon = DIMENSION_ICONS[dimension.key] ?? Target;
                          return (
                            <li
                              key={dimension.key}
                              className="flex items-center gap-3 border-b border-[var(--border)] py-3 last:border-b-0"
                            >
                              <span
                                aria-hidden="true"
                                className="w-6 shrink-0 text-center text-sm font-black text-[var(--muted-foreground)]"
                              >
                                {i + 1}
                              </span>
                              <span className="hidden h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--muted)] sm:grid">
                                <Icon className={cn("h-4 w-4", band.text)} aria-hidden="true" />
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                  <span className="text-sm font-bold text-[var(--foreground)]">
                                    {dimension.label}
                                  </span>
                                  {i === 0 && (
                                    <span className="rounded-full bg-[var(--brand)] px-2 py-0.5 text-[10px] font-black uppercase tracking-[.1em] text-[var(--foreground)]">
                                      Strongest
                                    </span>
                                  )}
                                  {focusKeys.has(dimension.key) && (
                                    <span className="rounded-full border border-[var(--danger)] bg-[var(--danger)]/10 px-2 py-0.5 text-[10px] font-black uppercase tracking-[.1em] text-[var(--danger)]">
                                      Focus area
                                    </span>
                                  )}
                                </div>
                                <div
                                  role="progressbar"
                                  aria-valuenow={dimension.score}
                                  aria-valuemin={0}
                                  aria-valuemax={100}
                                  aria-label={`${dimension.label}: ${dimension.score} out of 100 (${band.label})`}
                                  className="mt-1.5 h-2 w-full rounded-full bg-[var(--muted)]"
                                >
                                  <div
                                    className={cn("h-full rounded-full", band.bar)}
                                    style={{ width: `${dimension.score}%` }}
                                  />
                                </div>
                              </div>
                              <span
                                className={cn(
                                  "hidden shrink-0 rounded-full border px-2 py-1 text-[10px] font-black uppercase tracking-[.1em] md:inline-flex",
                                  band.pill
                                )}
                              >
                                {band.label}
                              </span>
                              <span className="text-display w-16 shrink-0 text-right text-xl font-bold text-[var(--foreground)]">
                                {dimension.score}
                                <span className="text-xs font-normal text-[var(--muted-foreground)]">
                                  /100
                                </span>
                              </span>
                            </li>
                          );
                        })}
                      </ol>
                    </CardContent>
                  </Card>

                  {/* Radar chart */}
                  <Card className="border-[var(--border)] bg-[var(--card)] lg:col-span-2">
                    <CardHeader className="pb-2">
                      <div className="flex items-center gap-2">
                        <Compass className="h-4 w-4 text-[var(--brand)]" aria-hidden="true" />
                        <CardTitle className="text-base text-[var(--foreground)]">
                          Capability profile
                        </CardTitle>
                      </div>
                      <p className="text-xs text-[var(--muted-foreground)]">
                        The shape shows balance across dimensions - the full
                        ranked list is alongside it.
                      </p>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div
                        className="h-72 w-full"
                        role="img"
                        aria-label={`Radar chart of dimension scores. Strongest: ${strongestDim?.label ?? "n/a"} at ${strongestDim?.score ?? "n/a"} out of 100. Lowest: ${priorityDim?.label ?? "n/a"} at ${priorityDim?.score ?? "n/a"} out of 100.`}
                      >
                        <ResponsiveContainer width="100%" height="100%">
                          <RadarChart
                            data={report.dimensions.map((d: any) => ({
                              subject: d.label,
                              score: d.score,
                            }))}
                          >
                            <PolarGrid stroke="var(--border)" />
                            <PolarAngleAxis
                              dataKey="subject"
                              tick={{
                                fontSize: 11,
                                fill: "var(--muted-foreground)",
                              }}
                            />
                            <PolarRadiusAxis
                              domain={[0, 100]}
                              tick={{
                                fontSize: 10,
                                fill: "var(--muted-foreground)",
                              }}
                            />
                            <Radar
                              name="Score"
                              dataKey="score"
                              stroke="var(--brand)"
                              fill="var(--brand)"
                              fillOpacity={0.28}
                              strokeWidth={2}
                            />
                            <Tooltip
                              formatter={(value: any) => [`${value}/100`, "Score"]}
                            />
                          </RadarChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Dimension detail cards, grouped by band */}
                {dimensionGroups
                  .filter(group => group.items.length > 0)
                  .map(group => (
                    <div key={group.title}>
                      <h3 className="flex flex-wrap items-center gap-2 text-base font-extrabold text-[var(--foreground)]">
                        <span
                          aria-hidden="true"
                          className={cn("h-2.5 w-2.5 rounded-full", group.dot)}
                        />
                        {group.title}
                        <span className="text-sm font-semibold text-[var(--muted-foreground)]">
                          - {group.items.length}{" "}
                          {group.items.length === 1 ? "dimension" : "dimensions"}
                        </span>
                      </h3>
                      <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                        {group.blurb}
                      </p>
                      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {group.items.map((dimension: any) => {
                          const band = scoreBand(dimension.score);
                          const Icon = DIMENSION_ICONS[dimension.key] ?? Target;
                          return (
                            <Card
                              key={dimension.key}
                              className={cn(
                                "border border-[var(--border)] border-l-4 bg-[var(--card)] transition-shadow hover:shadow-md",
                                group.border
                              )}
                            >
                              <CardContent className="p-5">
                                <div className="flex items-start justify-between gap-3">
                                  <div className="flex items-center gap-3">
                                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--muted)]">
                                      <Icon className={cn("h-5 w-5", band.text)} aria-hidden="true" />
                                    </span>
                                    <h4 className="text-sm font-extrabold leading-5 text-[var(--foreground)]">
                                      {dimension.label}
                                    </h4>
                                  </div>
                                  <span className="text-display shrink-0 text-2xl font-bold text-[var(--foreground)]">
                                    {dimension.score}
                                    <span className="text-sm font-normal text-[var(--muted-foreground)]">
                                      /100
                                    </span>
                                  </span>
                                </div>
                                <div className="mt-3 flex flex-wrap gap-1.5">
                                  <span
                                    className={cn(
                                      "inline-flex rounded-full border px-2 py-0.5 text-[10px] font-black uppercase tracking-[.1em]",
                                      band.pill
                                    )}
                                  >
                                    {band.label}
                                  </span>
                                  {topKeys.has(dimension.key) && (
                                    <span className="inline-flex rounded-full bg-[var(--brand)] px-2 py-0.5 text-[10px] font-black uppercase tracking-[.1em] text-[var(--foreground)]">
                                      Top strength
                                    </span>
                                  )}
                                  {focusKeys.has(dimension.key) && (
                                    <span className="inline-flex rounded-full border border-[var(--danger)] bg-[var(--danger)]/10 px-2 py-0.5 text-[10px] font-black uppercase tracking-[.1em] text-[var(--danger)]">
                                      Focus area
                                    </span>
                                  )}
                                </div>
                                <div
                                  role="progressbar"
                                  aria-valuenow={dimension.score}
                                  aria-valuemin={0}
                                  aria-valuemax={100}
                                  aria-label={`${dimension.label}: ${dimension.score} out of 100 (${band.label})`}
                                  className="mt-3 h-2 w-full rounded-full bg-[var(--muted)]"
                                >
                                  <div
                                    className={cn("h-full rounded-full", band.bar)}
                                    style={{ width: `${dimension.score}%` }}
                                  />
                                </div>
                                {dimension.description && (
                                  <p className="mt-3 text-[13px] leading-5 text-[var(--muted-foreground)]">
                                    {dimension.description}
                                  </p>
                                )}
                                <p className="mt-2 text-sm leading-6 text-[var(--foreground)]/85">
                                  {dimension.readout}
                                </p>
                                {typeof dimension.reliability === "number" && (
                                  <p className="mt-3 flex items-center justify-between border-t border-[var(--border)] pt-3 text-[11px] font-bold uppercase tracking-[.12em] text-[var(--muted-foreground)]">
                                    <span>Response consistency</span>
                                    <span
                                      className={
                                        dimension.reliability >= 70
                                          ? "text-[var(--success)]"
                                          : dimension.reliability >= 40
                                            ? "text-[var(--warning)]"
                                            : "text-[var(--danger)]"
                                      }
                                    >
                                      {dimension.reliability}%
                                    </span>
                                  </p>
                                )}
                              </CardContent>
                            </Card>
                          );
                        })}
                      </div>
                    </div>
                  ))}
              </section>

              {/* Insights & Actions */}
              <section aria-labelledby="roadmap-heading">
                <div className="space-y-8">
                  <div>
                    <p className="eyebrow text-[var(--brand-hover)]">
                      Development insights
                    </p>
                    <h2
                      id="roadmap-heading"
                      className="text-display mt-3 text-2xl font-semibold text-[var(--foreground)]"
                    >
                      Your personalized development roadmap
                    </h2>
                    <p className="mt-4 max-w-2xl text-sm leading-6 text-[var(--muted-foreground)]">
                      Based on your assessment pattern, these are the
                      capabilities that will move the needle most.
                    </p>
                  </div>

                  {/* How to use this roadmap - 3-step infographic */}
                  <ol className="grid gap-3 sm:grid-cols-3" aria-label="How to use your roadmap">
                    {[
                      {
                        Icon: Target,
                        title: "1 - Focus",
                        text: "Start with your lowest-scoring capabilities - the focus areas below.",
                      },
                      {
                        Icon: Zap,
                        title: "2 - Practice",
                        text: "Build them through courses matched to those areas in the Courses tab.",
                      },
                      {
                        Icon: TrendingUp,
                        title: "3 - Review",
                        text: "Retake the assessment later to measure how far you have moved.",
                      },
                    ].map(step => (
                      <li
                        key={step.title}
                        className="flex items-start gap-3 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4"
                      >
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--navy-deep)]">
                          <step.Icon className="h-5 w-5 text-[#e8c97a]" aria-hidden="true" />
                        </span>
                        <span>
                          <span className="block text-sm font-extrabold text-[var(--foreground)]">
                            {step.title}
                          </span>
                          <span className="mt-1 block text-sm leading-6 text-[var(--muted-foreground)]">
                            {step.text}
                          </span>
                        </span>
                      </li>
                    ))}
                  </ol>

                  <div className="grid gap-4 md:grid-cols-2">
                    {focusAreaNames.map((area: string, index: number) => {
                      const dim = allDims.find((d: any) => d.label === area);
                      const band = dim ? scoreBand(dim.score) : null;
                      return (
                        <Card
                          key={area}
                          className="border border-[var(--border)] bg-[var(--card)]"
                        >
                          <CardContent className="p-5">
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-3">
                                <span
                                  aria-hidden="true"
                                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--danger)]/10 text-sm font-black text-[var(--danger)]"
                                >
                                  {index + 1}
                                </span>
                                <h3 className="text-base font-extrabold text-[var(--foreground)]">
                                  {area}
                                </h3>
                              </div>
                              {dim && (
                                <span
                                  className={cn(
                                    "shrink-0 rounded-full border px-2 py-1 text-[11px] font-black",
                                    band?.pill
                                  )}
                                >
                                  {dim.score}/100
                                </span>
                              )}
                            </div>
                            <p className="mt-3 text-sm leading-6 text-[var(--muted-foreground)]">
                              Focus on building this capability through deliberate
                              practice and feedback.
                            </p>
                            <div className="mt-4 flex flex-wrap gap-2">
                              <Button
                                variant="brand"
                                size="sm"
                                onClick={() => setActiveTab("courses")}
                              >
                                <GraduationCap className="mr-2 h-4 w-4" aria-hidden="true" />
                                See matched courses
                              </Button>
                              <Link href="/courses">
                                <Button variant="ghost" size="sm">
                                  Browse all courses
                                  <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                                </Button>
                              </Link>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>

                  {/* Recommended courses + roadmap discount */}
                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="eyebrow text-[var(--brand-hover)]">Recommended courses</p>
                        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                          Add courses to My Roadmap to track progress. Enroll in two or more to unlock 10% off each course.
                        </p>
                      </div>
                      {roadmapDiscountActive && (
                        <Badge className="border-[var(--success)]/40 bg-[var(--success)]/15 text-[var(--success)]">
                          10% off unlocked
                        </Badge>
                      )}
                    </div>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {courseRecommendations.slice(0, 3).map(rec => {
                        const inRoadmap = roadmapSlugs.has(rec.course.slug);
                        return (
                          <div
                            key={rec.course.slug}
                            className="rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4"
                          >
                            <p className="line-clamp-1 text-sm font-bold text-[var(--foreground)]">
                              {rec.course.title}
                            </p>
                            <p className="mt-1 line-clamp-2 text-xs text-[var(--muted-foreground)]">
                              {rec.reason}
                            </p>
                            <div className="mt-3 flex items-center justify-between gap-2">
                              <span className="text-sm font-bold text-[var(--brand)]">
                                KES {(rec.course.priceKes ?? 0).toLocaleString()}
                              </span>
                              <Button
                                size="sm"
                                variant={inRoadmap ? "outline" : "brand"}
                                disabled={inRoadmap || addToRoadmap.isPending}
                                onClick={() => {
                                  if (!isAuthenticated) {
                                    toast.error("Please sign in to save to your roadmap");
                                    setLocation(
                                      "/auth?mode=login&returnTo=%2Fassessment"
                                    );
                                    return;
                                  }
                                  addToRoadmap.mutate({ courseSlug: rec.course.slug });
                                }}
                              >
                                {inRoadmap ? "In roadmap" : "Add to roadmap"}
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </section>
            </div>
            </ProgressPageTransition>
          )}

          {/* Courses Tab */}
          {activeTab === "courses" && (
            <div
              className="space-y-8"
              id="report-panel-courses"
              role="tabpanel"
              aria-labelledby="report-tab-courses"
            >
              <div>
                <p className="eyebrow text-[var(--brand-hover)]">
                  Personalized course recommendations
                </p>
                <h2 className="text-display text-2xl font-semibold mt-3 text-[var(--foreground)]">
                  Courses tailored to your development areas
                </h2>
                <p className="mt-4 text-sm leading-6 text-[var(--muted-foreground)]">
                  Based on your assessment results, these courses target your
                  lowest-scoring dimensions and build on your strengths.
                </p>
              </div>

              {isLoading ? (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {[1, 2, 3].map(i => (
                    <Card
                      key={i}
                      className="border-[var(--border)] bg-[var(--card)] animate-pulse"
                    >
                      <CardHeader>
                        <div className="h-4 w-3/4 bg-[var(--muted)] rounded" />
                        <div className="h-3 w-1/2 bg-[var(--muted)] rounded mt-2" />
                      </CardHeader>
                      <CardContent>
                        <div className="h-32 bg-[var(--muted)] rounded" />
                        <div className="h-4 w-1/2 bg-[var(--muted)] rounded mt-4" />
                        <div className="h-4 w-1/3 bg-[var(--muted)] rounded mt-2" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : courseRecommendations.length === 0 ? (
                <Card className="border-[var(--border)] bg-[var(--card)]">
                  <CardContent className="p-8 text-center">
                    <GraduationCap
                      size={48}
                      className="mx-auto text-[var(--muted-foreground)]"
                    />
                    <h3 className="text-display text-xl font-semibold mt-4 text-[var(--foreground)]">
                      No course matches yet
                    </h3>
                    <p className="mt-2 text-sm text-[var(--muted-foreground)]">
                      Complete the assessment to see personalized course
                      recommendations.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {courseRecommendations.map((rec, index) => (
                    <Card
                      key={rec.course.slug}
                      className={cn(
                        "border-[var(--border)] bg-[var(--card)] transition-all hover:shadow-lg",
                        rec.priority === "high" &&
                          "border-[var(--brand)] shadow-[var(--brand)]/10"
                      )}
                    >
                      <CardHeader>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <span
                              className={cn(
                                "inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-[.12em]",
                                getPriorityColor(rec.priority)
                              )}
                            >
                              {getPriorityLabel(rec.priority)}
                            </span>
                            <h3 className="mt-2 text-display text-xl font-semibold text-[var(--foreground)]">
                              {rec.course.title}
                            </h3>
                          </div>
                          {rec.priority === "high" && (
                            <Star className="text-[var(--brand)]" size={20} />
                          )}
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm leading-6 text-[var(--muted-foreground)]">
                          {rec.reason}
                        </p>
                        <div className="mt-4">
                          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[.12em]">
                            <span className="text-[var(--muted-foreground)]">Match score</span>
                            <span className="text-[var(--brand-hover)]">
                              {Math.min(rec.matchScore, 100)}%
                            </span>
                          </div>
                          <div
                            role="progressbar"
                            aria-valuenow={Math.min(rec.matchScore, 100)}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-label={`Match score for ${rec.course.title}: ${Math.min(rec.matchScore, 100)} out of 100`}
                            className="mt-1.5 h-2 w-full rounded-full bg-[var(--muted)]"
                          >
                            <div
                              className="h-full rounded-full bg-[var(--brand)]"
                              style={{ width: `${Math.min(rec.matchScore, 100)}%` }}
                            />
                          </div>
                        </div>
                        <div className="mt-4 flex items-center justify-between">
                          <span className="text-display text-xl font-bold text-[var(--brand)]">
                            KES {rec.course.priceKes?.toLocaleString() ?? "-"}
                          </span>
                          <Link
                            href={`/courses/${rec.course.slug}`}
                            className="inline-flex items-center gap-1 text-sm font-bold uppercase tracking-[.1em] text-[var(--brand)] hover:underline"
                          >
                            View course <ChevronRight size={12} />
                          </Link>
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {rec.course.modules.slice(0, 3).map((module: any) => (
                            <span
                              key={module.id}
                              className="px-2 py-1 text-[10px] font-medium uppercase tracking-[.1em] bg-[var(--muted)] text-[var(--muted-foreground)] rounded"
                            >
                              {module.title}
                            </span>
                          ))}
                          {rec.course.modules.length > 3 && (
                            <span className="px-2 py-1 text-[10px] font-medium uppercase tracking-[.1em] bg-[var(--muted)] text-[var(--muted-foreground)] rounded">
                              +{rec.course.modules.length - 3} more
                            </span>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Psychometrics Tab */}
          {activeTab === "psychometrics" && (
            <div
              className="space-y-8"
              id="report-panel-psychometrics"
              role="tabpanel"
              aria-labelledby="report-tab-psychometrics"
            >
              <div>
                <p className="eyebrow text-[var(--warning-hover)]">
                  Deeper self-knowledge
                </p>
                <h2 className="text-display text-2xl font-semibold mt-3 text-[var(--foreground)]">
                  Psychometric assessments for deeper insights
                </h2>
                <p className="mt-4 text-sm leading-6 text-[var(--muted-foreground)]">
                  Complement your capability assessment with validated
                  psychometric tools for personality, behavioral style, and
                  emotional intelligence.
                </p>
              </div>

              {isLoading ? (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                  {[1, 2, 3, 4].map(i => (
                    <Card
                      key={i}
                      className="border-[var(--border)] bg-[var(--card)] animate-pulse"
                    >
                      <CardHeader>
                        <div className="h-4 w-3/4 bg-[var(--muted)] rounded" />
                      </CardHeader>
                      <CardContent>
                        <div className="h-20 bg-[var(--muted)] rounded" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                  {psychometricRecommendations.map((rec, index) => (
                    <Card
                      key={rec.test.slug}
                      className={cn(
                        "border-[var(--border)] bg-[var(--card)] transition-all hover:shadow-lg",
                        rec.priority === "high" &&
                          "border-[var(--warning)] shadow-[var(--warning)]/10"
                      )}
                    >
                      <CardHeader>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <span
                              className={cn(
                                "inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-[.12em]",
                                getPriorityColor(rec.priority)
                              )}
                            >
                              {getPriorityLabel(rec.priority)}
                            </span>
                            <h3 className="mt-2 text-display text-lg font-semibold text-[var(--foreground)]">
                              {rec.test.title}
                            </h3>
                          </div>
                          {rec.priority === "high" && (
                            <Sparkles
                              className="text-[var(--warning)]"
                              size={20}
                            />
                          )}
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm leading-6 text-[var(--muted-foreground)]">
                          {rec.test.description}
                        </p>
                        <div className="mt-4 flex flex-wrap gap-2 text-xs text-[var(--muted-foreground)]">
                          <span className="flex items-center gap-1 px-2 py-1 bg-[var(--muted)] rounded-full">
                            <Clock size={10} /> {rec.test.estimatedMinutes} min
                          </span>
                          <span className="flex items-center gap-1 px-2 py-1 bg-[var(--muted)] rounded-full">
                            <Brain size={10} /> {rec.test.questionCount}{" "}
                            questions
                          </span>
                        </div>
                        <p className="mt-3 text-xs text-[var(--muted-foreground)]">
                          {rec.reason}
                        </p>
                        <div className="mt-3">
                          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[.12em]">
                            <span className="text-[var(--muted-foreground)]">Match</span>
                            <span className="text-[var(--brand-hover)]">
                              {Math.min(rec.matchScore, 100)}%
                            </span>
                          </div>
                          <div
                            role="progressbar"
                            aria-valuenow={Math.min(rec.matchScore, 100)}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-label={`Match score: ${Math.min(rec.matchScore, 100)} out of 100`}
                            className="mt-1.5 h-2 w-full rounded-full bg-[var(--muted)]"
                          >
                            <div
                              className="h-full rounded-full bg-[var(--brand)]"
                              style={{ width: `${Math.min(rec.matchScore, 100)}%` }}
                            />
                          </div>
                        </div>
                        <Link
                          href={`/psychometrics/${rec.test.slug}`}
                          className="mt-4 inline-flex items-center gap-1 text-sm font-bold uppercase tracking-[.1em] text-[var(--brand)] hover:underline"
                        >
                          Start assessment <ChevronRight size={12} />
                        </Link>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Consulting Tab */}
          {activeTab === "consulting" && (
            <div
              className="space-y-8"
              id="report-panel-consulting"
              role="tabpanel"
              aria-labelledby="report-tab-consulting"
            >
              <div>
                <p className="eyebrow text-[var(--danger-hover)]">
                  Personalized support
                </p>
                <h2 className="text-display text-2xl font-semibold mt-3 text-[var(--foreground)]">
                  Consulting services for accelerated growth
                </h2>
                <p className="mt-4 text-sm leading-6 text-[var(--muted-foreground)]">
                  Work directly with certified coaches and consultants to
                  translate your insights into measurable outcomes.
                </p>
              </div>

              {isLoading ? (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                  {[1, 2, 3, 4].map(i => (
                    <Card
                      key={i}
                      className="border-[var(--border)] bg-[var(--card)] animate-pulse"
                    >
                      <CardHeader>
                        <div className="h-4 w-3/4 bg-[var(--muted)] rounded" />
                      </CardHeader>
                      <CardContent>
                        <div className="h-20 bg-[var(--muted)] rounded" />
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                  {consultingRecommendations.map((rec) => {
                    const Icon = CONSULTING_ICONS[rec.service.id] ?? Award;
                    return (
                      <Card
                        key={rec.service.id}
                        className={cn(
                          "border-[var(--border)] bg-[var(--card)] transition-all hover:shadow-lg",
                          rec.priority === "high" &&
                            "border-[var(--danger)] shadow-[var(--danger)]/10"
                        )}
                      >
                        <CardHeader>
                          <div className="flex items-start justify-between gap-3">
                            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[var(--danger)]/10">
                              <Icon className="text-[var(--danger)]" size={22} />
                            </div>
                            <span
                              className={cn(
                                "inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-[.12em]",
                                getPriorityColor(rec.priority)
                              )}
                            >
                              {getPriorityLabel(rec.priority)}
                            </span>
                          </div>
                          <h3 className="mt-2 text-display text-lg font-semibold text-[var(--foreground)]">
                            {rec.service.title}
                          </h3>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm leading-6 text-[var(--muted-foreground)]">
                            {rec.service.description}
                          </p>
                          <div className="mt-4 flex flex-wrap gap-2 text-xs text-[var(--muted-foreground)]">
                            <span className="flex items-center gap-1 px-2 py-1 bg-[var(--muted)] rounded-full">
                              <Clock size={10} /> {rec.service.duration}
                            </span>
                            <span className="flex items-center gap-1 px-2 py-1 bg-[var(--muted)] rounded-full">
                              <Briefcase size={10} /> KES{" "}
                              {rec.service.priceKes.toLocaleString()}
                            </span>
                          </div>
                          <p className="mt-3 text-xs text-[var(--muted-foreground)]">
                            {rec.reason}
                          </p>
                        <div className="mt-3">
                          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[.12em]">
                            <span className="text-[var(--muted-foreground)]">Match</span>
                            <span className="text-[var(--brand-hover)]">
                              {Math.min(rec.matchScore, 100)}%
                            </span>
                          </div>
                          <div
                            role="progressbar"
                            aria-valuenow={Math.min(rec.matchScore, 100)}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-label={`Match score: ${Math.min(rec.matchScore, 100)} out of 100`}
                            className="mt-1.5 h-2 w-full rounded-full bg-[var(--muted)]"
                          >
                            <div
                              className="h-full rounded-full bg-[var(--brand)]"
                              style={{ width: `${Math.min(rec.matchScore, 100)}%` }}
                            />
                          </div>
                        </div>
                          <Button
                            variant={
                              rec.priority === "high" ? "danger" : "outline"
                            }
                            size="sm"
                            className="mt-4 w-full gap-2"
                            onClick={() =>
                              setLocation(
                                `/contact?service=${rec.service.id}&ref=${reference}`
                              )
                            }
                          >
                            <Icon className="h-4 w-4" />
                            Inquire now
                            <ArrowRight className="h-4 w-4" />
                          </Button>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* CTA Footer */}
          <section
            aria-labelledby="next-steps-heading"
            className="relative mt-12 overflow-hidden rounded-3xl bg-[var(--navy-deep)] p-6 text-white shadow-xl sm:p-8"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full border-[20px] border-[var(--brand)]/15"
            />
            <div className="relative">
              <p className="eyebrow text-[#e8c97a]">Your next steps</p>
              <h2
                id="next-steps-heading"
                className="text-display mt-3 max-w-xl text-2xl font-semibold sm:text-3xl"
              >
                Ready to accelerate your development?
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-6 text-white/75">
                Turn insights into action with personalized courses, deeper
                psychometric insights, or 1-on-1 coaching tailored to your
                assessment results.
              </p>
              <div className="mt-7 grid gap-3 sm:grid-cols-3">
                <Link
                  href="/courses"
                  className="group rounded-2xl border border-white/15 bg-white/5 p-5 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--brand)]/20">
                    <GraduationCap className="h-5 w-5 text-[#e8c97a]" aria-hidden="true" />
                  </span>
                  <span className="mt-4 flex items-center justify-between text-base font-bold">
                    Explore Courses
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="mt-1 block text-sm leading-6 text-white/80">
                    Courses matched to your focus areas.
                  </span>
                </Link>
                <Link
                  href="/psychometrics"
                  className="group rounded-2xl border border-white/15 bg-white/5 p-5 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--brand)]/20">
                    <Brain className="h-5 w-5 text-[#e8c97a]" aria-hidden="true" />
                  </span>
                  <span className="mt-4 flex items-center justify-between text-base font-bold">
                    Try Psychometrics
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="mt-1 block text-sm leading-6 text-white/80">
                    Deeper insight into personality and potential.
                  </span>
                </Link>
                <Link
                  href="/contact"
                  className="group rounded-2xl border border-white/15 bg-white/5 p-5 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-[var(--brand)]/20">
                    <Users className="h-5 w-5 text-[#e8c97a]" aria-hidden="true" />
                  </span>
                  <span className="mt-4 flex items-center justify-between text-base font-bold">
                    Book Consulting
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="mt-1 block text-sm leading-6 text-white/80">
                    Work 1-on-1 with a certified coach.
                  </span>
                </Link>
              </div>
            </div>
          </section>

        </div>
      </main>
    </div>
  );
}
