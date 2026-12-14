/* Profound IQ — Senior Portal Analytics */
import { useState, useEffect, useRef, type ReactNode } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ReferenceLine,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowRight,
  Award,
  Brain,
  CheckCircle2,
  Circle,
  Download,
  Play,
  RefreshCw,
  Target,
  TrendingDown,
  TrendingUp,
  PieChart as PieIcon,
} from "lucide-react";
import { Link } from "wouter";
import { SeniorHomeButton } from "@/components/portal/SeniorHomeButton";
import { SeniorMilestoneStepper } from "@/components/SeniorMilestoneStepper";
import { SENIOR_MILESTONE_ROUTES } from "@/lib/seniorResume";

type SavedAttempt = {
  id: number;
  testSlug: string;
  name: string;
  email: string;
  paymentStatus: string;
  report: unknown;
  paystackReference: string | null;
  createdAt: Date;
  paidAt: Date | null;
};

type DomainScore = {
  domain: string;
  score: number;
};

type InterestRating = {
  domain: string;
  rating: number;
};

function extractReportData(report: unknown) {
  if (typeof report !== "object" || report === null) return null;
  const r = report as Record<string, unknown>;
  return {
    overallScore: typeof r.overallScore === "number" ? r.overallScore : 0,
    overallBand: typeof r.overallBand === "string" ? r.overallBand : "—",
    domains: Array.isArray(r.domains)
      ? (
          r.domains as Array<{ label: string; score?: number; pct?: number }>
        ).map(d => ({
          domain: d.label,
          score:
            typeof d.score === "number"
              ? d.score
              : typeof d.pct === "number"
                ? d.pct
                : 0,
        }))
      : [],
    interests: Array.isArray(r.interests)
      ? (r.interests as Array<{ domain: string; rating?: number }>).map(d => ({
          domain: d.domain,
          rating: typeof d.rating === "number" ? d.rating : 0,
        }))
      : [],
    stemFit: typeof r.stemFit === "number" ? r.stemFit : 0,
    strengths: Array.isArray(r.strengths) ? (r.strengths as string[]) : [],
    developmentPriorities: Array.isArray(r.developmentPriorities)
      ? (r.developmentPriorities as string[])
      : [],
  };
}

const INTEREST_COLORS = [
  "#16243d",
  "#c9a34e",
  "#2d6a4f",
  "#5b7fa6",
  "#b2701e",
  "#7c6aa8",
  "#8a97a8",
  "#4a566a",
];

function formatShortDate(value: Date | string | null | undefined): string {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime())
    ? "—"
    : d.toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
}

function useAnimatedValue(value: number, duration = 700): number {
  const [display, setDisplay] = useState(0);
  const prevRef = useRef(0);
  useEffect(() => {
    const from = prevRef.current;
    const to = value;
    if (from === to) {
      setDisplay(to);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(from + (to - from) * eased));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        prevRef.current = to;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return display;
}

function MeasuredChartBox({
  className,
  children,
}: {
  className?: string;
  children: (size: { width: number; height: number }) => ReactNode;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(entries => {
      const rect = entries[0]?.contentRect;
      if (rect && (rect.width > 0 || rect.height > 0)) {
        setSize({ width: rect.width, height: rect.height });
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className={className}>
      {size.width > 0 && size.height > 0 ? children(size) : null}
    </div>
  );
}

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload as Record<string, unknown> | undefined;
  return (
    <div className="rounded-lg border border-[#16243d]/10 bg-white px-3 py-2 shadow-lg">
      {label != null && String(label) !== "" && (
        <p className="mb-1 text-xs font-bold text-[#16243d]">{String(label)}</p>
      )}
      {point?.fullDate ? (
        <p className="mb-1 text-[11px] text-[#4a566a]">
          {String(point.fullDate)}
          {point.band ? ` · Band ${String(point.band)}` : ""}
        </p>
      ) : null}
      <div className="space-y-0.5">
        {payload.map((entry: any, i: number) => (
          <p
            key={`${entry.name}-${i}`}
            className="flex items-center gap-2 text-xs text-[#4a566a]"
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: entry.color || entry.fill || "#c9a34e" }}
            />
            <span>{entry.name}:</span>
            <span className="font-bold text-[#16243d]">
              {typeof entry.value === "number"
                ? `${Math.round(entry.value)}${
                    ["score", "latest", "average", "overallScore"].includes(
                      entry.dataKey,
                    )
                      ? "%"
                      : (entry.unit ?? "")
                  }`
                : entry.value}
            </span>
          </p>
        ))}
        {point?.stemFit != null && payload.length === 1 && (
          <p className="text-xs text-[#4a566a]">
            STEM fit:{" "}
            <span className="font-bold text-[#16243d]">
              {Math.round(Number(point.stemFit))}%
            </span>
          </p>
        )}
      </div>
    </div>
  );
}

export default function SeniorAnalytics() {
  const { user } = useAuth();
  const [drillDown, setDrillDown] = useState<string | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [certError, setCertError] = useState<string | null>(null);
  const [reportsCompletionError, setReportsCompletionError] = useState<
    string | null
  >(null);
  const reportsCompletionAttemptedRef = useRef(false);
  const utils = trpc.useUtils();

  const history = trpc.psychometric.history.useQuery(undefined, {
    enabled: Boolean(user),
    retry: false,
    refetchOnWindowFocus: true,
  });

  const milestonesQuery = trpc.unipath.list.useQuery(undefined, {
    enabled: Boolean(user),
    retry: false,
    refetchOnWindowFocus: true,
  });

  const courseStateQuery = trpc.course.state.useQuery(undefined, {
    enabled: Boolean(user),
    retry: false,
  });
  const preUniStateQuery = trpc.preUniMentorship.state.useQuery(undefined, {
    enabled: Boolean(user),
    retry: false,
  });
  const preUniSavedCertificatesQuery =
    trpc.preUniMentorship.getUserCertificates.useQuery(undefined, {
      enabled: Boolean(user),
      retry: false,
    });
  const downloadCourseCertificate =
    trpc.course.downloadCertificatePdf.useMutation({
      onError: error =>
        setCertError(
          error.message || "Could not download your certificate. Please try again.",
        ),
    });
  const downloadPreUniCertificate =
    trpc.preUniMentorship.downloadCertificate.useMutation({
      onError: error =>
        setCertError(
          error.message || "Could not download your certificate. Please try again.",
        ),
    });

  const saveChannel =
    typeof BroadcastChannel !== "undefined"
      ? new BroadcastChannel("psychometric-assessment-saved")
      : null;

  useEffect(() => {
    const onSaved = () => {
      void utils.psychometric.history.invalidate();
      void utils.unipath.list.invalidate();
    };
    saveChannel?.addEventListener("message", (event: MessageEvent) => {
      if (event.data?.type === "psychometric-assessment-saved") {
        onSaved();
      }
    });
    return () => {
      saveChannel?.close();
    };
  }, [saveChannel, utils]);

  const downloadReport = trpc.psychometric.downloadOwnReport.useMutation({
    onError: error =>
      setPdfError(
        error.message || "Could not generate your PDF report. Please try again.",
      ),
  });

  const completeReportsMilestone =
    trpc.unipath.autoCompleteFreeMilestone.useMutation({
      onSuccess: () => {
        void utils.unipath.list.invalidate();
      },
      onError: error => {
        reportsCompletionAttemptedRef.current = false;
        setReportsCompletionError(
          error.message ||
            "Could not complete Milestone 6. Please scroll down or try again.",
        );
      },
    });

  const handleDownloadPdf = () => {
    if (!latest) {
      setPdfError(
        "Complete and pay for the psychometric assessment first, then download your report.",
      );
      return;
    }
    setPdfError(null);
    downloadReport
      .mutateAsync({ attemptId: latest.id })
      .then(result => {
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
      })
      .catch(() => {});
  };

  type DashboardCertificate = {
    source: "course" | "preuni";
    enrollmentId?: number;
    certificateNumber: string;
    courseTitle: string;
    issuedAt: Date | string | null;
  };
  const dashboardCertificates: DashboardCertificate[] = (() => {
    const byNumber = new Map<string, DashboardCertificate>();
    for (const record of courseStateQuery.data ?? []) {
      for (const certificate of record.certificates ?? []) {
        byNumber.set(certificate.certificateNumber, {
          source: "course",
          enrollmentId: record.enrollment.id,
          certificateNumber: certificate.certificateNumber,
          courseTitle: certificate.courseTitle,
          issuedAt: certificate.createdAt,
        });
      }
    }
    const preUniCertificate = preUniStateQuery.data?.certificate;
    if (preUniCertificate) {
      byNumber.set(preUniCertificate.certificateNumber, {
        source: "preuni",
        certificateNumber: preUniCertificate.certificateNumber,
        courseTitle: "Pre-University Mentorship Certificate",
        issuedAt: preUniCertificate.createdAt,
      });
    }
    for (const saved of preUniSavedCertificatesQuery.data ?? []) {
      const certificate = saved.certificate;
      if (certificate && !byNumber.has(certificate.certificateNumber)) {
        byNumber.set(certificate.certificateNumber, {
          source: "preuni",
          certificateNumber: certificate.certificateNumber,
          courseTitle: certificate.courseTitle,
          issuedAt: certificate.createdAt,
        });
      }
    }
    return [...byNumber.values()].sort((a, b) => {
      const time = (value: DashboardCertificate) =>
        value.issuedAt ? new Date(value.issuedAt).getTime() : 0;
      return time(b) - time(a);
    });
  })();

  const handleDownloadCertificate = async (
    certificate: DashboardCertificate,
  ) => {
    setCertError(null);
    try {
      if (certificate.source === "course" && certificate.enrollmentId) {
        const result = await downloadCourseCertificate.mutateAsync({
          enrollmentId: certificate.enrollmentId,
        });
        const bytes = Uint8Array.from(atob(result.data), c => c.charCodeAt(0));
        const url = URL.createObjectURL(
          new Blob([bytes], { type: result.contentType }),
        );
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = result.filename;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      } else {
        const result = await downloadPreUniCertificate.mutateAsync({
          certificateNumber: certificate.certificateNumber,
        });
        window.open(result.downloadUrl, "_blank", "noopener,noreferrer");
      }
    } catch {
      // Errors are surfaced via the mutation onError handlers.
    }
  };

  const attempts = (history.data ?? []) as SavedAttempt[];
  const paidReports = attempts.filter(
    a => a.paymentStatus === "paid" && a.report
  );

  const latest = paidReports[0];
  const reportData = latest ? extractReportData(latest.report) : null;

  const domainScores: DomainScore[] = reportData?.domains ?? [];
  const interestRatings: InterestRating[] = reportData?.interests ?? [];

  const chronologicalReports = [...paidReports].reverse();
  const trendData = chronologicalReports.map(attempt => {
    const data = extractReportData(attempt.report);
    const when = attempt.paidAt ?? attempt.createdAt;
    return {
      dateLabel: formatShortDate(when),
      fullDate: formatShortDate(when),
      overallScore: Math.round(data?.overallScore ?? 0),
      stemFit: Math.round(data?.stemFit ?? 0),
      band: data?.overallBand ?? "—",
    };
  });
  const overallScores = trendData.map(d => d.overallScore);
  const averageOverall =
    overallScores.length > 0
      ? Math.round(
          overallScores.reduce((sum, v) => sum + v, 0) / overallScores.length,
        )
      : 0;
  const previousOverall =
    overallScores.length > 1 ? overallScores[overallScores.length - 2] : null;
  const scoreDelta =
    previousOverall != null && reportData
      ? Math.round(reportData.overallScore) - previousOverall
      : null;

  const domainComparison = domainScores.map(d => {
    const values = paidReports
      .map(a => extractReportData(a.report))
      .map(r => r?.domains.find(x => x.domain === d.domain)?.score)
      .filter((v): v is number => typeof v === "number");
    const average =
      values.length > 0
        ? Math.round(values.reduce((sum, v) => sum + v, 0) / values.length)
        : Math.round(d.score);
    return {
      domain: d.domain,
      latest: Math.round(d.score),
      average,
      delta: Math.round(d.score) - average,
    };
  });
  const latestDomainAverage =
    domainComparison.length > 0
      ? Math.round(
          domainComparison.reduce((sum, d) => sum + d.latest, 0) /
            domainComparison.length,
        )
      : 0;
  const strongestDomain =
    domainComparison.length > 0
      ? domainComparison.reduce((a, b) => (b.latest > a.latest ? b : a))
      : null;
  const weakestDomain =
    domainComparison.length > 0
      ? domainComparison.reduce((a, b) => (b.latest < a.latest ? b : a))
      : null;
  const radarData = domainComparison.map(d => ({
    domain: d.domain,
    latest: d.latest,
    average: d.average,
  }));
  const sortedInterests = [...interestRatings].sort(
    (a, b) => b.rating - a.rating,
  );

  const milestoneRows = (milestonesQuery.data ?? []) as Array<{
    milestone: number;
    status: string;
  }>;
  const milestoneStatusById = new Map(
    milestoneRows.map(m => [m.milestone, m.status]),
  );
  const completedMilestones = SENIOR_MILESTONE_ROUTES.filter(
    m => milestoneStatusById.get(m.id) === "completed",
  ).length;
  const paidMilestones = SENIOR_MILESTONE_ROUTES.filter(
    m => milestoneStatusById.get(m.id) === "paid",
  ).length;
  const milestoneProgressPct = Math.round(
    (completedMilestones / SENIOR_MILESTONE_ROUTES.length) * 100,
  );
  const reportsMilestoneCompleted = milestoneStatusById.get(6) === "completed";
  const handleCompleteReportsMilestone = () => {
    if (
      !latest ||
      reportsMilestoneCompleted ||
      completeReportsMilestone.isPending ||
      reportsCompletionAttemptedRef.current
    ) {
      return;
    }
    reportsCompletionAttemptedRef.current = true;
    setReportsCompletionError(null);
    completeReportsMilestone.mutate({ milestone: 6 });
  };
  const lastUpdatedAt = history.dataUpdatedAt
    ? new Date(history.dataUpdatedAt).toLocaleTimeString(undefined, {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
    : null;
  const isRefreshing = history.isFetching || milestonesQuery.isFetching;

  const animatedOverall = useAnimatedValue(
    Math.round(reportData?.overallScore ?? 0),
  );
  const animatedAverage = useAnimatedValue(averageOverall);
  const animatedStemFit = useAnimatedValue(
    Math.round(reportData?.stemFit ?? 0),
  );
  const animatedCompleted = useAnimatedValue(completedMilestones);
  const animatedProgressPct = useAnimatedValue(milestoneProgressPct);

  useEffect(() => {
    if (!latest || reportsMilestoneCompleted || !milestonesQuery.isSuccess) {
      return;
    }

    let lastScrollY = window.scrollY;
    const checkNearBottom = () => {
      const currentScrollY = window.scrollY;
      const movedDown = currentScrollY > lastScrollY;
      lastScrollY = currentScrollY;
      if (!movedDown) {
        return;
      }
      const distanceToBottom =
        document.documentElement.scrollHeight -
        (window.scrollY + window.innerHeight);
      if (currentScrollY > 24 && distanceToBottom <= 96) {
        handleCompleteReportsMilestone();
      }
    };

    window.addEventListener("scroll", checkNearBottom, { passive: true });
    window.addEventListener("resize", checkNearBottom);
    return () => {
      window.removeEventListener("scroll", checkNearBottom);
      window.removeEventListener("resize", checkNearBottom);
    };
    // handleCompleteReportsMilestone intentionally uses the latest render's
    // guarded mutation state via the dependencies below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    latest,
    reportsMilestoneCompleted,
    milestonesQuery.isSuccess,
    completeReportsMilestone.isPending,
  ]);

  if (history.isLoading) {
    return (
      <div className="min-h-screen bg-[var(--bg)]">
        <main className="container mx-auto px-4 py-6 sm:px-6 max-w-6xl">
          <div className="mb-4 h-9 w-24 animate-pulse rounded-lg bg-[#16243d]/10" />
          <h1 className="text-3xl font-bold text-[#16243d]">
            Assessment Analytics
          </h1>
          <p className="mt-1 text-[#4a566a]">Loading your live results…</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map(i => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-xl bg-[#16243d]/10"
              />
            ))}
          </div>
          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <div className="h-80 animate-pulse rounded-xl bg-[#16243d]/10 lg:col-span-2" />
            <div className="h-80 animate-pulse rounded-xl bg-[#16243d]/10" />
          </div>
          <div className="mt-6 h-64 animate-pulse rounded-xl bg-[#16243d]/10" />
          <span className="sr-only" role="status">
            Loading analytics
          </span>
        </main>
      </div>
    );
  }

  if (history.isError) {
    return (
      <div className="min-h-screen bg-[var(--bg)] p-6">
        <Card className="p-6 border border-red-100 bg-red-50">
          <h2 className="text-lg font-semibold text-red-900">
            Unable to load analytics
          </h2>
          <p className="mt-1 text-sm text-red-700">{history.error.message}</p>
          <Button variant="outline" onClick={() => void history.refetch()}>
            Retry
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <main className="container mx-auto px-4 py-6 sm:px-6 max-w-6xl">
        <div className="mb-4">
          <SeniorHomeButton />
        </div>
        <div className="-mx-4 sm:-mx-6 mb-6"><SeniorMilestoneStepper /></div>
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-[#16243d]">
              Assessment Analytics
            </h1>
            <p className="mt-1 text-[#4a566a]">
              Drill into your psychometric results by domain, interest, and
              trend. Click any metric to explore details.
            </p>
            {pdfError && (
              <p className="mt-2 text-sm text-[#c0392b]" role="alert">
                {pdfError}
              </p>
            )}
          </div>
          <Link
            href="/portal/senior/psychometric"
            className="flex items-center gap-2 rounded-lg border border-[#16243d]/10 bg-[#16243d] text-white px-4 py-2 text-sm hover:bg-[#c9a34e] hover:text-[#16243d] transition-colors"
          >
            <Target className="h-4 w-4" /> Take Assessment
          </Link>
          {latest && (
            <Button
              onClick={handleDownloadPdf}
              disabled={downloadReport.isPending}
              className="bg-[#c9a34e] text-[#16243d] hover:bg-[#b2701e] transition-colors"
            >
              {downloadReport.isPending ? (
                "Generating PDF..."
              ) : (
                <>
                  <Download className="h-4 w-4 mr-1" /> Download PDF Report
                </>
              )}
            </Button>
          )}
          <div className="flex flex-col items-end gap-1">
            <Button
              variant="outline"
              size="sm"
              disabled={isRefreshing}
              onClick={() => {
                void history.refetch();
                void milestonesQuery.refetch();
              }}
            >
              <RefreshCw
                className={`mr-1 h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
            {lastUpdatedAt && (
              <span className="flex items-center gap-1.5 text-[11px] text-[#4a566a]">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                </span>
                Live · Updated {lastUpdatedAt}
              </span>
            )}
          </div>
        </div>

        {!latest ? (
          <Card className="p-8 text-center border border-[#16243d]/10 bg-[#f7f3e8]/30">
            <PieIcon className="h-10 w-10 mx-auto text-[#c9a34e] mb-3" />
            <h2 className="text-lg font-semibold text-[#16243d]">
              No completed assessments yet
            </h2>
            <p className="mt-2 text-[#4a566a]">
              Complete the psychometric assessment to see your analytics here.
            </p>
            {attempts.length > 0 && (
              <p className="mt-2 text-sm font-semibold text-[#16243d]">
                {attempts.length} assessment{attempts.length === 1 ? "" : "s"}{" "}
                started — complete payment on your latest attempt to unlock
                your report and analytics.
              </p>
            )}
          </Card>
        ) : (
          <>
            {/* Key metrics */}
            <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Card className="p-4">
                <p className="flex items-center gap-1.5 text-xs font-medium text-[#4a566a]">
                  <Target className="h-3.5 w-3.5 text-[#c9a34e]" /> Latest
                  Overall Score
                </p>
                <p className="mt-1 text-3xl font-bold text-[#16243d]">
                  {animatedOverall}
                  <span className="text-base font-semibold text-[#4a566a]">
                    %
                  </span>
                </p>
                <p className="mt-1 text-xs text-[#4a566a]">
                  Band:{" "}
                  <span className="font-semibold text-[#c9a34e]">
                    {reportData?.overallBand}
                  </span>
                  {latest && (
                    <>
                      {" "}
                      · {formatShortDate(latest.paidAt ?? latest.createdAt)}
                    </>
                  )}
                </p>
                {scoreDelta != null && (
                  <p
                    className={`mt-1 flex items-center gap-1 text-xs font-semibold ${
                      scoreDelta >= 0 ? "text-[#2d6a4f]" : "text-[#c0392b]"
                    }`}
                  >
                    {scoreDelta >= 0 ? (
                      <TrendingUp className="h-3.5 w-3.5" />
                    ) : (
                      <TrendingDown className="h-3.5 w-3.5" />
                    )}
                    {scoreDelta >= 0 ? "+" : ""}
                    {scoreDelta} pts vs previous assessment
                  </p>
                )}
              </Card>
              <Card className="p-4">
                <p className="flex items-center gap-1.5 text-xs font-medium text-[#4a566a]">
                  <TrendingUp className="h-3.5 w-3.5 text-[#c9a34e]" /> Average
                  Score
                </p>
                <p className="mt-1 text-3xl font-bold text-[#16243d]">
                  {animatedAverage}
                  <span className="text-base font-semibold text-[#4a566a]">
                    %
                  </span>
                </p>
                <p className="mt-1 text-xs text-[#4a566a]">
                  Across {paidReports.length} completed assessment
                  {paidReports.length === 1 ? "" : "s"}
                  {strongestDomain && (
                    <>
                      {" "}
                      · Strongest:{" "}
                      <span className="font-semibold text-[#16243d]">
                        {strongestDomain.domain} ({strongestDomain.latest}%)
                      </span>
                    </>
                  )}
                </p>
              </Card>
              <Card className="p-4">
                <p className="flex items-center gap-1.5 text-xs font-medium text-[#4a566a]">
                  <Brain className="h-3.5 w-3.5 text-[#c9a34e]" /> STEM Fit
                </p>
                <p className="mt-1 text-3xl font-bold text-[#16243d]">
                  {animatedStemFit}
                  <span className="text-base font-semibold text-[#4a566a]">
                    %
                  </span>
                </p>
                <p className="mt-1 text-xs text-[#4a566a]">
                  Science/technology alignment
                </p>
              </Card>
              <Card className="p-4">
                <p className="flex items-center gap-1.5 text-xs font-medium text-[#4a566a]">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#c9a34e]" /> Roadmap
                  Progress
                </p>
                <p className="mt-1 text-3xl font-bold text-[#16243d]">
                  {animatedCompleted}
                  <span className="text-base font-semibold text-[#4a566a]">
                    {" "}
                    / {SENIOR_MILESTONE_ROUTES.length} milestones
                  </span>
                </p>
                <div
                  className="mt-2 h-2 overflow-hidden rounded-full bg-[#16243d]/10"
                  role="progressbar"
                  aria-valuenow={milestoneProgressPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Roadmap completion"
                >
                  <div
                    className="h-full rounded-full bg-[#c9a34e] transition-all duration-700 ease-out"
                    style={{ width: `${milestoneProgressPct}%` }}
                  />
                </div>
                <p className="mt-1 text-xs text-[#4a566a]">
                  {animatedProgressPct}% complete
                  {paidMilestones > 0 &&
                    ` · ${paidMilestones} in progress`}
                </p>
              </Card>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {/* Domain scores bar chart */}
              {domainScores.length > 0 && (
                <Card className="min-w-0 p-5 lg:col-span-2">
                  <div className="mb-4 flex items-start justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-semibold text-[#16243d]">
                        Cognitive Domain Scores
                      </h2>
                      <p className="text-xs text-[#4a566a]">
                        Latest result vs your historical average (%)
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDrillDown("history")}
                    >
                      Assessment history
                    </Button>
                  </div>
                  <MeasuredChartBox className="h-72 w-full">
                    {({ width, height }) => (
                      <BarChart
                        width={width}
                        height={height}
                        data={domainComparison}
                        margin={{ top: 8, right: 12, bottom: 8, left: 0 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          className="stroke-muted"
                        />
                        <XAxis
                          dataKey="domain"
                          tick={{ fontSize: 11 }}
                          interval={0}
                          angle={-18}
                          textAnchor="end"
                          height={56}
                        />
                        <YAxis
                          tick={{ fontSize: 12 }}
                          domain={[0, 100]}
                          tickFormatter={(v: number) => `${v}%`}
                        />
                        <Tooltip content={<ChartTooltip />} />
                        <Legend wrapperStyle={{ fontSize: 12 }} />
                        <ReferenceLine
                          y={latestDomainAverage}
                          stroke="#2d6a4f"
                          strokeDasharray="4 4"
                          label={{
                            value: `Latest avg ${latestDomainAverage}%`,
                            position: "insideTopRight",
                            fontSize: 11,
                            fill: "#2d6a4f",
                          }}
                        />
                        <Bar
                          dataKey="latest"
                          name="Latest"
                          fill="#c9a34e"
                          radius={[4, 4, 0, 0]}
                          isAnimationActive
                          animationDuration={700}
                          animationEasing="ease-out"
                        />
                        <Bar
                          dataKey="average"
                          name="Historical average"
                          fill="#16243d"
                          radius={[4, 4, 0, 0]}
                          isAnimationActive
                          animationDuration={700}
                          animationEasing="ease-out"
                        />
                      </BarChart>
                    )}
                  </MeasuredChartBox>
                  {strongestDomain && weakestDomain && (
                    <p className="mt-3 border-t border-[#16243d]/10 pt-3 text-xs text-[#4a566a]">
                      <span className="font-semibold text-[#16243d]">
                        Strongest:
                      </span>{" "}
                      {strongestDomain.domain} ({strongestDomain.latest}%) ·{" "}
                      <span className="font-semibold text-[#16243d]">
                        Area to grow:
                      </span>{" "}
                      {weakestDomain.domain} ({weakestDomain.latest}%)
                    </p>
                  )}
                </Card>
              )}

              {/* Interest profile ratings chart */}
              {interestRatings.length > 0 && (
                <Card className="min-w-0 p-5 lg:col-span-1">
                  <h2 className="text-lg font-semibold text-[#16243d] mb-1">
                    Interest Profile
                  </h2>
                  <p className="text-xs text-[#4a566a] mb-4">
                    Self-rated interest, 1 (low) – 5 (high)
                  </p>
                  <MeasuredChartBox className="h-72 w-full">
                    {({ width, height }) => (
                      <BarChart
                        width={width}
                        height={height}
                        data={sortedInterests}
                        layout="vertical"
                        margin={{ top: 0, right: 36, bottom: 0, left: 8 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          className="stroke-muted"
                        />
                        <XAxis
                          type="number"
                          domain={[0, 5]}
                          ticks={[1, 2, 3, 4, 5]}
                          tick={{ fontSize: 12 }}
                        />
                        <YAxis
                          type="category"
                          dataKey="domain"
                          width={92}
                          tick={{ fontSize: 11 }}
                        />
                        <Tooltip content={<ChartTooltip />} cursor={false} />
                        <Bar
                          dataKey="rating"
                          name="Rating"
                          radius={[0, 4, 4, 0]}
                          isAnimationActive
                          animationDuration={700}
                          animationEasing="ease-out"
                        >
                          {sortedInterests.map((entry, i) => (
                            <Cell
                              key={entry.domain}
                              fill={
                                INTEREST_COLORS[i % INTEREST_COLORS.length]
                              }
                            />
                          ))}
                          <LabelList
                            dataKey="rating"
                            position="right"
                            formatter={(v: any) => `${v}/5`}
                            style={{ fontSize: 12, fontWeight: 700, fill: "#16243d" }}
                          />
                        </Bar>
                      </BarChart>
                    )}
                  </MeasuredChartBox>
                  {sortedInterests[0] && (
                    <p className="mt-3 border-t border-[#16243d]/10 pt-3 text-xs text-[#4a566a]">
                      <span className="font-semibold text-[#16243d]">
                        Highest interest:
                      </span>{" "}
                      {sortedInterests[0].domain} ({sortedInterests[0].rating}
                      /5)
                    </p>
                  )}
                </Card>
              )}
            </div>

            {/* Score trend & domain radar */}
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              <Card className="min-w-0 p-5 lg:col-span-2">
                <h2 className="mb-1 text-lg font-semibold text-[#16243d]">
                  Overall Score Trend
                </h2>
                <p className="mb-4 text-xs text-[#4a566a]">
                  Overall psychometric score across your completed assessments
                </p>
                {trendData.length >= 2 ? (
                  <MeasuredChartBox className="h-64 w-full">
                    {({ width, height }) => (
                      <AreaChart
                        width={width}
                        height={height}
                        data={trendData}
                        margin={{ top: 8, right: 12, bottom: 0, left: 0 }}
                      >
                        <defs>
                          <linearGradient
                            id="scoreTrendFill"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor="#c9a34e"
                              stopOpacity={0.45}
                            />
                            <stop
                              offset="95%"
                              stopColor="#c9a34e"
                              stopOpacity={0.05}
                            />
                          </linearGradient>
                        </defs>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          className="stroke-muted"
                        />
                        <XAxis dataKey="dateLabel" tick={{ fontSize: 12 }} />
                        <YAxis
                          domain={[0, 100]}
                          tick={{ fontSize: 12 }}
                          tickFormatter={(v: number) => `${v}%`}
                        />
                        <Tooltip content={<ChartTooltip />} />
                        <ReferenceLine
                          y={averageOverall}
                          stroke="#16243d"
                          strokeDasharray="4 4"
                          label={{
                            value: `Average ${averageOverall}%`,
                            position: "insideTopRight",
                            fontSize: 11,
                            fill: "#16243d",
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="overallScore"
                          name="Overall Score"
                          stroke="#c9a34e"
                          strokeWidth={2}
                          fill="url(#scoreTrendFill)"
                          dot={{ r: 4, fill: "#16243d", stroke: "#fff" }}
                          activeDot={{ r: 6 }}
                          isAnimationActive
                          animationDuration={800}
                          animationEasing="ease-out"
                        />
                      </AreaChart>
                    )}
                  </MeasuredChartBox>
                ) : (
                  <div className="flex h-64 flex-col items-center justify-center rounded-lg bg-[#f7f3e8]/50 text-center">
                    <TrendingUp className="mb-2 h-8 w-8 text-[#c9a34e]" />
                    <p className="max-w-sm text-sm text-[#4a566a]">
                      Complete another assessment to unlock trend analysis
                      across your attempts.
                    </p>
                  </div>
                )}
                {trendData.length >= 2 && scoreDelta != null && (
                  <p className="mt-3 border-t border-[#16243d]/10 pt-3 text-xs text-[#4a566a]">
                    <span className="font-semibold text-[#16243d]">
                      Latest {animatedOverall}%
                    </span>{" "}
                    · {scoreDelta >= 0 ? "+" : ""}
                    {scoreDelta} pts vs previous · Average {averageOverall}%
                    across {trendData.length} assessments
                  </p>
                )}
              </Card>

              {radarData.length >= 3 && (
                <Card className="min-w-0 p-5">
                  <h2 className="mb-1 text-lg font-semibold text-[#16243d]">
                    Domain Profile
                  </h2>
                  <p className="mb-2 text-xs text-[#4a566a]">
                    Latest result vs your historical average
                  </p>
                  <MeasuredChartBox className="h-64 w-full">
                    {({ width, height }) => (
                      <RadarChart width={width} height={height} data={radarData}>
                        <PolarGrid />
                        <PolarAngleAxis
                          dataKey="domain"
                          tick={{ fontSize: 10, fill: "#4a566a" }}
                        />
                        <PolarRadiusAxis
                          domain={[0, 100]}
                          tick={{ fontSize: 9 }}
                          axisLine={false}
                        />
                        <Tooltip content={<ChartTooltip />} />
                        <Legend wrapperStyle={{ fontSize: 12 }} />
                        <Radar
                          name="Latest"
                          dataKey="latest"
                          stroke="#c9a34e"
                          fill="#c9a34e"
                          fillOpacity={0.35}
                          isAnimationActive
                          animationDuration={700}
                          animationEasing="ease-out"
                        />
                        <Radar
                          name="Historical average"
                          dataKey="average"
                          stroke="#16243d"
                          fill="#16243d"
                          fillOpacity={0.15}
                          isAnimationActive
                          animationDuration={700}
                          animationEasing="ease-out"
                        />
                      </RadarChart>
                    )}
                  </MeasuredChartBox>
                  <div className="sr-only">
                    <table>
                      <caption>Domain profile: latest result versus historical average</caption>
                      <thead><tr><th>Domain</th><th>Latest</th><th>Historical average</th></tr></thead>
                      <tbody>
                        {radarData.map(row => (
                          <tr key={row.domain}>
                            <th>{row.domain}</th>
                            <td>{row.latest}</td>
                            <td>{row.average}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <ul className="mt-3 space-y-1 text-xs text-[#4a566a]" aria-label="Domain scores in text form">
                    {radarData.map(row => (
                      <li key={row.domain} className="flex justify-between gap-3">
                        <span>{row.domain}</span>
                        <span>Latest {row.latest} · Average {row.average}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </div>

            {/* Roadmap milestone progress */}
            <Card className="mt-6 p-5">
              <div className="mb-3 flex items-center justify-between gap-4">
                <h2 className="text-lg font-semibold text-[#16243d]">
                  Roadmap Progress
                </h2>
                <span className="text-sm font-bold text-[#16243d]">
                  {milestoneProgressPct}%
                </span>
              </div>
              <div
                className="mb-4 flex gap-1.5"
                role="progressbar"
                aria-valuenow={milestoneProgressPct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Roadmap completion"
              >
                {SENIOR_MILESTONE_ROUTES.map(m => {
                  const status = milestoneStatusById.get(m.id);
                  return (
                    <div
                      key={m.id}
                      className={`h-2.5 flex-1 rounded-full ${
                        status === "completed"
                          ? "bg-[#c9a34e]"
                          : status === "paid"
                            ? "bg-[#16243d]"
                            : "bg-[#16243d]/10"
                      }`}
                    />
                  );
                })}
              </div>
              <div className="grid grid-cols-2 gap-2 md:grid-cols-4 lg:grid-cols-7">
                {SENIOR_MILESTONE_ROUTES.map(m => {
                  const status = milestoneStatusById.get(m.id);
                  return (
                    <div
                      key={m.id}
                      className="flex items-center gap-1.5 text-xs"
                    >
                      {status === "completed" ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#c9a34e]" />
                      ) : status === "paid" ? (
                        <Play className="h-3.5 w-3.5 shrink-0 text-[#16243d]" />
                      ) : (
                        <Circle className="h-3.5 w-3.5 shrink-0 text-[#4a566a]/50" />
                      )}
                      <span className="min-w-0">
                        <span className="block truncate font-semibold text-[#16243d]">
                          {m.title}
                        </span>
                        <span className="text-[#4a566a]">
                          {status === "completed"
                            ? "Completed"
                            : status === "paid"
                              ? "In progress"
                              : "Locked"}
                        </span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* Strengths & development areas */}
            <div className="grid gap-6 md:grid-cols-2">
              {reportData?.strengths.length && (
                <Card className="p-5">
                  <h2 className="text-lg font-semibold text-[#16243d] mb-3 flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-[#2d6a4f]" /> Strengths
                  </h2>
                  <ul className="space-y-2">
                    {reportData.strengths.map((s, i) => (
                      <li
                        key={i}
                        className="rounded-lg bg-[#2d6a4f]/10 p-3 border border-[#2d6a4f]/20"
                      >
                        <p className="text-sm font-medium text-[#16243d]">
                          {s}
                        </p>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
              {reportData?.developmentPriorities.length && (
                <Card className="p-5">
                  <h2 className="text-lg font-semibold text-[#16243d] mb-3 flex items-center gap-2">
                    <Brain className="h-4 w-4 text-[#c0392b]" /> Development
                    Priorities
                  </h2>
                  <ul className="space-y-2">
                    {reportData.developmentPriorities.map((d, i) => (
                      <li
                        key={i}
                        className="rounded-lg bg-[#c0392b]/10 p-3 border border-[#c0392b]/20"
                      >
                        <p className="text-sm font-medium text-[#16243d]">
                          {d}
                        </p>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </div>

            {/* Assessment history drill-down */}
            {drillDown === "history" && (
              <Card className="mt-6 p-5">
                <h2 className="text-lg font-semibold text-[#16243d] mb-1">
                  Assessment History
                </h2>
                <p className="text-xs text-[#4a566a] mb-4">
                  Every completed report, newest first, with score trend
                  direction.
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#16243d]/20">
                        <th className="pb-3 text-xs font-semibold text-[#4a566a]">
                          Date
                        </th>
                        <th className="pb-3 text-xs font-semibold text-[#4a566a]">
                          Assessment
                        </th>
                        <th className="pb-3 text-xs font-semibold text-[#4a566a]">
                          Overall
                        </th>
                        <th className="pb-3 text-xs font-semibold text-[#4a566a]">
                          Band
                        </th>
                        <th className="pb-3 text-xs font-semibold text-[#4a566a]">
                          STEM Fit
                        </th>
                        <th className="pb-3 text-xs font-semibold text-[#4a566a]">
                          Top Domain
                        </th>
                        <th className="pb-3 text-xs font-semibold text-[#4a566a]">
                          vs Previous
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {paidReports.map((attempt, idx) => {
                        const data = extractReportData(attempt.report);
                        const topDomain =
                          data?.domains.length
                            ? data.domains.reduce((a, b) =>
                                b.score > a.score ? b : a,
                              )
                            : null;
                        const previousData =
                          idx + 1 < paidReports.length
                            ? extractReportData(
                                paidReports[idx + 1].report,
                              )
                            : null;
                        const delta =
                          data && previousData
                            ? Math.round(data.overallScore) -
                              Math.round(previousData.overallScore)
                            : null;
                        return (
                          <tr
                            key={attempt.id}
                            className="border-b border-[#16243d]/10"
                          >
                            <td className="py-3 pr-3 text-sm text-[#16243d] whitespace-nowrap">
                              {formatShortDate(
                                attempt.paidAt ?? attempt.createdAt,
                              )}
                            </td>
                            <td className="py-3 pr-3 text-sm text-[#4a566a]">
                              {attempt.testSlug}
                            </td>
                            <td className="py-3 pr-3 text-sm font-bold text-[#16243d]">
                              {Math.round(data?.overallScore ?? 0)}%
                            </td>
                            <td className="py-3 pr-3 text-sm text-[#4a566a]">
                              {data?.overallBand ?? "—"}
                            </td>
                            <td className="py-3 pr-3 text-sm text-[#16243d]">
                              {Math.round(data?.stemFit ?? 0)}%
                            </td>
                            <td className="py-3 pr-3 text-sm text-[#4a566a]">
                              {topDomain
                                ? `${topDomain.domain} (${Math.round(topDomain.score)}%)`
                                : "—"}
                            </td>
                            <td className="py-3 text-sm">
                              {delta == null ? (
                                <span className="text-[#4a566a]">—</span>
                              ) : (
                                <span
                                  className={`font-semibold ${
                                    delta >= 0
                                      ? "text-[#2d6a4f]"
                                      : "text-[#c0392b]"
                                  }`}
                                >
                                  {delta >= 0 ? "+" : ""}
                                  {delta} pts
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={() => setDrillDown(null)}
                >
                  Close
                </Button>
              </Card>
            )}
          </>
        )}

        <section aria-label="Certificates of completion" className="mt-8">
          <Card className="border-[#16243d]/10 bg-white/80 p-6 shadow-lg sm:p-8" data-below-fold>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[.16em] text-[#8b5e14]">
                  <Award className="h-4 w-4 text-[#c9a34e]" /> Certificates
                </p>
                <h2 className="display mt-2 text-2xl text-[#16243d]">
                  Certificates of completion
                </h2>
                <p className="mt-1 max-w-xl text-sm leading-6 text-[#4a566a]">
                  Certificates are generated automatically when you complete a
                  course and stored here for download and verification.
                </p>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/portal/senior/mentorship">
                  Pre-University Mentorship <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            </div>

            {certError && (
              <p role="alert" className="mt-4 rounded-xl border border-[#b80000]/30 bg-[#b80000]/5 px-4 py-3 text-sm font-semibold text-[#b80000]">
                {certError}
              </p>
            )}

            {dashboardCertificates.length > 0 ? (
              <ul className="mt-6 space-y-3">
                {dashboardCertificates.map(certificate => (
                  <li
                    key={certificate.certificateNumber}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#c9a34e]/30 bg-[#fffaf0] p-4 sm:p-5"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#c9a34e]/20">
                        <Award className="h-5 w-5 text-[#8b5e14]" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-bold text-[#16243d]">
                          {certificate.courseTitle}
                        </p>
                        <p className="text-xs font-semibold text-[#4a566a]">
                          {certificate.certificateNumber} · Issued{" "}
                          {formatShortDate(certificate.issuedAt)}
                        </p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      className="bg-[#16243d] text-[#f7f3e8] hover:bg-[#243c60]"
                      onClick={() => void handleDownloadCertificate(certificate)}
                      disabled={
                        certificate.source === "course"
                          ? downloadCourseCertificate.isPending
                          : downloadPreUniCertificate.isPending
                      }
                    >
                      <Download className="mr-1 h-4 w-4" /> Download certificate
                    </Button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-6 rounded-2xl border border-dashed border-[#16243d]/20 bg-[#f7f3e8]/60 p-5 text-sm leading-6 text-[#4a566a]">
                No certificates yet. Complete the Pre-University Mentorship
                course (Milestone 7) and your certificate will appear here
                automatically.
              </p>
            )}
          </Card>
        </section>

        <nav
          className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#16243d]/10 pt-6"
          aria-label="Roadmap milestone navigation"
        >
          <Link
            href="/portal/senior/university-match"
            className="inline-flex items-center gap-2 text-sm text-[#4a566a] hover:text-[#16243d] hover:underline transition-colors"
          >
            <ArrowRight className="h-4 w-4 rotate-180" /> Back: Milestone 5 · University Match
          </Link>
          <div className="flex flex-col items-end gap-2 text-right">
            {reportsMilestoneCompleted ? (
              <>
                <p
                  className="flex items-center gap-1.5 text-xs font-semibold text-[#2d6a4f]"
                  role="status"
                >
                  <CheckCircle2 className="h-4 w-4" /> Milestone 6 completed —
                  Mentorship unlocked
                </p>
                <Button
                  asChild
                  className="bg-[#c9a34e] text-[#16243d] hover:bg-[#b2701e]"
                >
                  <Link href="/portal/senior/mentorship" onClick={() => completeReportsMilestone.mutate({ milestone: 6 })}>
                    Next: Milestone 7 · Pre-University Mentorship{" "}
                    <ArrowRight className="h-4 w-4 ml-1" />
                  </Link>
                </Button>
              </>
            ) : (
              <>
                <p
                  aria-live="polite"
                  className={`max-w-xs text-xs ${
                    reportsCompletionError
                      ? "font-semibold text-[#c0392b]"
                      : "text-[#4a566a]"
                  }`}
                >
                  {reportsCompletionError ??
                    (completeReportsMilestone.isPending
                      ? "Completing Milestone 6…"
                      : latest
                        ? "Scroll to the bottom of this page to complete Milestone 6 and unlock Mentorship."
                        : "Complete your paid psychometric assessment to unlock Mentorship.")}
                </p>
                {reportsCompletionError ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCompleteReportsMilestone}
                    disabled={
                      !latest || completeReportsMilestone.isPending
                    }
                  >
                    Retry completing Milestone 6
                  </Button>
                ) : (
                  <Button
                    disabled
                    className="bg-[#c9a34e] text-[#16243d] opacity-60"
                  >
                    Next: Milestone 7 · Pre-University Mentorship{" "}
                    <ArrowRight className="h-4 w-4 ml-1" />
                  </Button>
                )}
              </>
            )}
          </div>
        </nav>
      </main>
    </div>
  );
}

