import React, { useMemo, useState } from "react";
import { Link } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { getPreUniCourse } from "@shared/preUniversityMentorshipCourse";
import { completionPercent } from "@shared/courseProgressIds";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ReportButton } from "@/components/ReportButton";
import {
  BarChart3,
  TrendingUp,
  BookOpen,
  Award,
  Download,
  RefreshCw,
  Pause,
  Play,
  Route,
} from "lucide-react";

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "trends", label: "Trends" },
  { id: "comparisons", label: "Progress Mix" },
];

const MILESTONE_NAMES = [
  "Introduction & Roadmap",
  "KUCCPS Cluster Points",
  "Subject Matcher",
  "UniPath Psychometric",
  "University Match",
  "Reports & Analytics",
  "Pre-University Mentorship",
];

const MILESTONE_ROUTES = [
  "/portal/senior/introduction",
  "/portal/senior/cluster-points",
  "/portal/senior/subject-matcher",
  "/portal/senior/psychometric",
  "/portal/senior/university-match",
  "/portal/senior/analytics",
  "/portal/senior/mentorship",
];

const REFRESH_MS = 15_000;
const PREUNI_SLUG = "pre-university-mentorship";

type DashboardCertificate = {
  source: "course" | "preuni";
  enrollmentId?: number;
  certificateNumber: string;
  courseTitle: string;
  issuedAt: Date | string | null;
};

function StatCard({
  title,
  value,
  change,
  icon: Icon,
}: {
  title: string;
  value: string;
  change: string;
  icon: any;
}) {
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-[#4a566a] uppercase tracking-wide">{title}</p>
          <p className="text-2xl font-bold text-[#16243d] mt-1">{value}</p>
          <p className="text-xs text-[#c9a34e] mt-1">{change}</p>
        </div>
        <div className="h-10 w-10 rounded-xl bg-[#16243d]/5 flex items-center justify-center">
          <Icon className="h-5 w-5 text-[#16243d]" />
        </div>
      </div>
    </Card>
  );
}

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

function extractOverallScore(report: unknown): number {
  if (typeof report !== "object" || report === null) return 0;
  const r = report as Record<string, unknown>;
  return typeof r.overallScore === "number" ? r.overallScore : 0;
}

function extractOverallBand(report: unknown): string {
  if (typeof report !== "object" || report === null) return "—";
  const r = report as Record<string, unknown>;
  return typeof r.overallBand === "string" ? r.overallBand : "—";
}

export function SeniorAnalyticsDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [live, setLive] = useState(true);
  const [certError, setCertError] = useState<string | null>(null);
  const enabled = Boolean(user);
  const queryOptions = {
    enabled,
    retry: false,
    refetchOnWindowFocus: true,
    refetchInterval: live ? REFRESH_MS : (false as const),
  };

  const milestonesQuery = trpc.unipath.list.useQuery(undefined, queryOptions);
  const historyQuery = trpc.psychometric.history.useQuery(undefined, queryOptions);
  const preUniStateQuery = trpc.preUniMentorship.state.useQuery(undefined, queryOptions);
  const courseStateQuery = trpc.course.state.useQuery(undefined, queryOptions);
  const savedCertificatesQuery = trpc.preUniMentorship.getUserCertificates.useQuery(
    undefined,
    queryOptions,
  );

  const downloadCourseCertificate = trpc.course.downloadCertificatePdf.useMutation({
    onError: error =>
      setCertError(error.message || "Could not download your certificate. Please try again."),
  });
  const downloadPreUniCertificate = trpc.preUniMentorship.downloadCertificate.useMutation({
    onError: error =>
      setCertError(error.message || "Could not download your certificate. Please try again."),
  });

  const refetchAll = () => {
    void milestonesQuery.refetch();
    void historyQuery.refetch();
    void preUniStateQuery.refetch();
    void courseStateQuery.refetch();
    void savedCertificatesQuery.refetch();
  };

  // Milestones (UniPath progress)
  const milestoneRows = (milestonesQuery.data ?? []) as Array<{
    milestone: number;
    status: string;
  }>;
  const statusById = new Map(milestoneRows.map(m => [m.milestone, m.status]));
  const completedMilestones = MILESTONE_NAMES.filter(
    (_, i) => statusById.get(i + 1) === "completed",
  ).length;
  const paidMilestones = MILESTONE_NAMES.filter(
    (_, i) => statusById.get(i + 1) === "paid",
  ).length;
  const milestonePct = Math.round((completedMilestones / MILESTONE_NAMES.length) * 100);

  // Psychometric attempts
  const allAttempts = (historyQuery.data ?? []) as Array<{
    id: number;
    testSlug: string;
    paymentStatus: string;
    report: unknown;
    createdAt: Date | string;
    paidAt: Date | string | null;
  }>;
  const seniorAttempts = allAttempts.filter(a => a.testSlug === "senior-psychometric");
  const attempts = seniorAttempts.length > 0 ? seniorAttempts : allAttempts;
  const paidReports = attempts.filter(a => a.paymentStatus === "paid" && a.report);
  const latestReport = paidReports[0];
  const chronologicalScores = [...paidReports]
    .reverse()
    .map(a => Math.round(extractOverallScore(a.report)));
  const avgScore =
    chronologicalScores.length > 0
      ? Math.round(
          chronologicalScores.reduce((sum, v) => sum + v, 0) / chronologicalScores.length,
        )
      : 0;
  const firstScore = chronologicalScores[0];
  const latestScore = chronologicalScores[chronologicalScores.length - 1];
  const scoreDelta =
    firstScore !== undefined && latestScore !== undefined ? latestScore - firstScore : 0;

  // Pre-University Mentorship progress.
  // Lesson progress is recorded in two places (legacy mentorship state with
  // `pre-uni-m{n}-lesson-{n}` ids, and catalog course progress with
  // `pre-university-mentorship-module-{n}-lesson-{n}` ids) — union both by
  // parsed module/lesson numbers so the roadmap reflects progress made
  // through either entry point.
  const preUni = preUniStateQuery.data;
  const progress = preUni?.enrolled ? preUni.progress : null;
  const mentorshipModules = useMemo(() => getPreUniCourse().modules, []);
  const preUniEnrollment = (courseStateQuery.data ?? []).find(
    record => record.enrollment.courseSlug === PREUNI_SLUG,
  );
  const parseLessonRef = (id: string) => {
    const match =
      id.match(/module-(\d+)-lesson-(\d+)/) ?? id.match(/-m(\d+)-lesson-(\d+)/);
    return match
      ? { moduleIndex: Number(match[1]) - 1, lessonIndex: Number(match[2]) - 1 }
      : null;
  };
  const completedLessonRefs = new Set<string>();
  const addCompletedLesson = (id: string) => {
    const ref = parseLessonRef(id);
    if (ref) completedLessonRefs.add(`${ref.moduleIndex}:${ref.lessonIndex}`);
  };
  for (const id of progress?.completedLessons ?? []) addCompletedLesson(id);
  for (const row of preUniEnrollment?.lessons ?? []) addCompletedLesson(row.lessonId);
  const lessonsDoneByModule = new Map<number, Set<number>>();
  for (const ref of completedLessonRefs) {
    const [moduleIndex, lessonIndex] = ref.split(":").map(Number);
    const set = lessonsDoneByModule.get(moduleIndex) ?? new Set<number>();
    set.add(lessonIndex);
    lessonsDoneByModule.set(moduleIndex, set);
  }
  const passedQuizModuleSet = new Set<number>(progress?.passedQuizModules ?? []);
  for (const attempt of (preUniEnrollment?.quizAttempts ?? []) as unknown as Array<{
    passed?: boolean;
    moduleId?: string;
  }>) {
    if (!attempt.passed || !attempt.moduleId) continue;
    const match = attempt.moduleId.match(/module-(\d+)/);
    if (match) passedQuizModuleSet.add(Number(match[1]) - 1);
  }

  const enrolled = Boolean(preUni?.enrolled) || Boolean(preUniEnrollment);
  const completedLessons = completedLessonRefs.size;
  const passedQuizzes = passedQuizModuleSet.size;
  const completedModules = mentorshipModules.filter(
    (mod, i) =>
      (lessonsDoneByModule.get(i)?.size ?? 0) >= mod.lessons.length,
  ).length;
  const totalLessons = 49;
  const completionPct = completionPercent(completedLessons, totalLessons);
  const quizPassPct = Math.round((passedQuizzes / 7) * 100);

  // Certificates (merged, de-duplicated by certificate number)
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
    const preUniCertificate = preUni?.certificate;
    if (preUniCertificate) {
      byNumber.set(preUniCertificate.certificateNumber, {
        source: "preuni",
        certificateNumber: preUniCertificate.certificateNumber,
        courseTitle: "Mentoring Course: Essential Life Skills",
        issuedAt: preUniCertificate.createdAt,
      });
    }
    for (const saved of savedCertificatesQuery.data ?? []) {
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

  const handleDownloadCertificate = async (certificate: DashboardCertificate) => {
    setCertError(null);
    try {
      if (certificate.source === "course" && certificate.enrollmentId) {
        const result = await downloadCourseCertificate.mutateAsync({
          enrollmentId: certificate.enrollmentId,
        });
        const bytes = Uint8Array.from(atob(result.data), c => c.charCodeAt(0));
        const url = URL.createObjectURL(new Blob([bytes], { type: result.contentType }));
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

  // Payments (live enrollment stages + milestone/payment statuses)
  const preUniStages = preUniEnrollment?.stages ?? [];
  const paidStages = preUniStages.filter(s => s.paymentStatus === "paid");
  const paidStageAmountKes = paidStages.reduce((sum, s) => sum + (s.amountKes ?? 0), 0);
  const introStatus = statusById.get(1);

  const queries = [
    milestonesQuery,
    historyQuery,
    preUniStateQuery,
    courseStateQuery,
    savedCertificatesQuery,
  ];
  const isLoading = enabled && queries.some(q => q.isLoading);
  const isFetching = queries.some(q => q.isFetching);
  const hasError = queries.some(q => q.isError);
  const lastUpdatedAt = Math.max(0, ...queries.map(q => q.dataUpdatedAt ?? 0));
  const lastUpdatedLabel = lastUpdatedAt
    ? new Date(lastUpdatedAt).toLocaleTimeString(undefined, {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
    : "—";

  const exportCsv = () => {
    const rows: Array<[string, string]> = [
      ["Milestones completed", `${completedMilestones}/7 (${milestonePct}%)`],
      ["Milestones paid (in progress)", `${paidMilestones}`],
      ["Mentorship lessons completed", `${completedLessons}/${totalLessons} (${completionPct}%)`],
      ["Mentorship modules completed", `${completedModules}/7`],
      ["Mentorship quizzes passed", `${passedQuizzes}/7 (${quizPassPct}%)`],
      ["Mentorship enrolled", enrolled ? "Yes" : "No"],
      ["Certificates earned", `${dashboardCertificates.length}`],
      ...dashboardCertificates.map(
        (c, i) => [`Certificate ${i + 1}`, `${c.certificateNumber} — ${c.courseTitle}`] as [string, string],
      ),
      ["Psychometric attempts", `${attempts.length}`],
      ["Psychometric paid reports", `${paidReports.length}`],
      ["Latest overall score", latestReport ? `${latestScore} (${extractOverallBand(latestReport.report)})` : "—"],
      ["Average overall score", paidReports.length ? `${avgScore}` : "—"],
      ["Introduction milestone", introStatus ?? "not started"],
      ["Mentorship stages paid", `${paidStages.length}/${preUniStages.length || "—"}`],
      ["Mentorship amount paid (KES)", `${paidStageAmountKes}`],
    ];
    const csv = rows
      .map(([k, v]) => `"${k.replace(/"/g, '""')}","${v.replace(/"/g, '""')}"`)
      .join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "unipath-roadmap-statistics.csv";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  if (!user) {
    return (
      <Card className="p-6">
        <h2 className="text-xl font-bold text-[#16243d]">Analytics Dashboard</h2>
        <p className="mt-2 text-sm text-[#4a566a]">
          Sign in to see your live UniPath statistics, progress, payments, and certificates.
        </p>
        <Link
          href="/auth?returnTo=%2Fportal%2Fsenior%3Fview%3Droadmap"
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#16243d] px-4 py-2 text-sm font-semibold text-white hover:bg-[#22365a]"
        >
          Sign in to view live analytics
        </Link>
      </Card>
    );
  }

  const milestoneStatusLabel = (id: number) => {
    const status = statusById.get(id);
    if (!status) return "Not started";
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  return (
    <div className="space-y-6">
      {/* Action bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#16243d]">Analytics Dashboard</h2>
          <p className="mt-1 flex items-center gap-2 text-xs text-[#4a566a]" aria-live="polite">
            <span
              className={`inline-block h-2 w-2 rounded-full ${live ? "animate-pulse bg-[#2d6a4f]" : "bg-[#8a97a8]"}`}
            />
            {live ? "Live" : "Paused"} · Updated {lastUpdatedLabel}
            {isLoading ? " · Loading…" : isFetching ? " · Refreshing…" : ""}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setLive(v => !v)}>
            {live ? <Pause className="mr-1 h-4 w-4" /> : <Play className="mr-1 h-4 w-4" />}
            {live ? "Pause live" : "Resume live"}
          </Button>
          <Button variant="outline" size="sm" onClick={refetchAll} disabled={isFetching}>
            <RefreshCw className={`mr-1 h-4 w-4 ${isFetching ? "animate-spin" : ""}`} /> Refresh
          </Button>
          <Button variant="outline" size="sm" onClick={exportCsv}>
            <Download className="h-4 w-4 mr-1" /> Export
          </Button>
        </div>
      </div>

      {hasError && (
        <Card className="border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-700">
            Some statistics could not be loaded.{" "}
            <button type="button" className="font-semibold underline" onClick={refetchAll}>
              Try again
            </button>
          </p>
        </Card>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Milestones Completed"
          value={`${completedMilestones}/7`}
          change={`${milestonePct}% of UniPath roadmap`}
          icon={Route}
        />
        <StatCard
          title="Lessons Completed"
          value={`${completedLessons}/${totalLessons}`}
          change={enrolled ? `${completionPct}% complete` : "Enrol in mentorship to begin"}
          icon={BookOpen}
        />
        <StatCard
          title="Quizzes Passed"
          value={`${passedQuizzes}/7`}
          change={`${quizPassPct}% pass rate`}
          icon={TrendingUp}
        />
        <StatCard
          title="Certificates"
          value={`${dashboardCertificates.length}`}
          change={dashboardCertificates.length > 0 ? "Earned — download below" : "None earned yet"}
          icon={Award}
        />
      </div>

      {/* Certificates */}
      <Card className="p-6">
        <h3 className="mb-4 flex items-center gap-2 font-semibold text-[#16243d]">
          <Award className="h-5 w-5 text-[#c9a34e]" /> Certificates
        </h3>
        {certError && (
          <p className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">
            {certError}
          </p>
        )}
        {dashboardCertificates.length === 0 ? (
          <p className="text-sm text-[#4a566a]">
            No certificates yet. Complete all Pre-University Mentorship lessons and module
            quizzes to earn your certificate — it will appear here automatically as soon as it
            is issued.
          </p>
        ) : (
          <ul className="space-y-3">
            {dashboardCertificates.map(certificate => (
              <li
                key={certificate.certificateNumber}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#16243d]/10 p-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[#16243d]">
                    {certificate.courseTitle}
                  </p>
                  <p className="text-xs text-[#4a566a]">
                    {certificate.certificateNumber} · Issued {formatShortDate(certificate.issuedAt)}
                  </p>
                </div>
                <Button
                  size="sm"
                  onClick={() => void handleDownloadCertificate(certificate)}
                  disabled={downloadCourseCertificate.isPending || downloadPreUniCertificate.isPending}
                >
                  <Download className="mr-1 h-4 w-4" /> Download
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {/* Reports */}
      <Card className="p-6">
        <h3 className="font-semibold text-[#16243d] mb-4">Reports</h3>
        <div className="flex flex-wrap gap-2">
          <ReportButton label="Milestones">
            <p className="text-sm text-[#4a566a]">
              {completedMilestones} of 7 milestones completed ({milestonePct}%).{" "}
              {paidMilestones > 0 ? `${paidMilestones} paid and in progress. ` : ""}
              Next: {MILESTONE_NAMES.find((_, i) => statusById.get(i + 1) !== "completed") ?? "all complete"}.
            </p>
          </ReportButton>
          <ReportButton label="Lessons Completed">
            <p className="text-sm text-[#4a566a]">Completed lessons: {completedCountText(completedLessons, enrolled)} of {totalLessons} ({completionPct}%).</p>
          </ReportButton>
          <ReportButton label="Quizzes Passed">
            <p className="text-sm text-[#4a566a]">Quizzes passed: {passedQuizzes} of 7 ({quizPassPct}%).</p>
          </ReportButton>
          <ReportButton label="Modules Done">
            <p className="text-sm text-[#4a566a]">Modules completed: {completedModules} of 7.</p>
          </ReportButton>
          <ReportButton label="Certificates">
            <p className="text-sm text-[#4a566a]">
              Certificates earned: {dashboardCertificates.length}
              {dashboardCertificates.length > 0
                ? ` — ${dashboardCertificates.map(c => c.certificateNumber).join(", ")}`
                : ". Complete the mentorship course to earn yours."}
            </p>
          </ReportButton>
          <ReportButton label="Psychometrics">
            <p className="text-sm text-[#4a566a]">
              {attempts.length} attempt{attempts.length === 1 ? "" : "s"} · {paidReports.length} paid
              report{paidReports.length === 1 ? "" : "s"}
              {latestReport
                ? ` · Latest score ${latestScore} (${extractOverallBand(latestReport.report)}) on ${formatShortDate(latestReport.paidAt ?? latestReport.createdAt)} · Average ${avgScore}`
                : ". Complete and pay for the senior psychometric to generate your report."}
            </p>
          </ReportButton>
          <ReportButton label="Payments">
            <p className="text-sm text-[#4a566a]">
              Introduction (Milestone 1): {introStatus ?? "not started"} (KES 100).
              {preUniStages.length > 0
                ? ` Mentorship stages: ${paidStages.length} of ${preUniStages.length} paid · KES ${paidStageAmountKes.toLocaleString()} paid.`
                : " Mentorship stages: not enrolled yet (KES 3,999 in 3 installments of KES 1,333)."}
              {paidReports.length > 0 ? ` Psychometric reports paid: ${paidReports.length}.` : ""}
            </p>
          </ReportButton>
          <ReportButton label="Subjects Match">
            <p className="text-sm text-[#4a566a]">
              Milestone 3 status: {milestoneStatusLabel(3)}.{" "}
              <Link href={MILESTONE_ROUTES[2]} className="font-semibold text-[#16243d] underline">
                Open Subject Matcher
              </Link>
            </p>
          </ReportButton>
          <ReportButton label="Cluster Points">
            <p className="text-sm text-[#4a566a]">
              Milestone 2 status: {milestoneStatusLabel(2)}.{" "}
              <Link href={MILESTONE_ROUTES[1]} className="font-semibold text-[#16243d] underline">
                Open KUCCPS Cluster Points
              </Link>
            </p>
          </ReportButton>
          <ReportButton label="University Match">
            <p className="text-sm text-[#4a566a]">
              Milestone 5 status: {milestoneStatusLabel(5)}.{" "}
              <Link href={MILESTONE_ROUTES[4]} className="font-semibold text-[#16243d] underline">
                Open University Match
              </Link>
            </p>
          </ReportButton>
        </div>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          {TABS.map(t => (
            <TabsTrigger key={t.id} value={t.id}>
              {t.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="overview" className="mt-4">
          <Card className="p-6">
            <h3 className="font-semibold text-[#16243d] mb-4">Milestone Progress</h3>
            <div className="space-y-3">
              {MILESTONE_NAMES.map((name, i) => {
                const id = i + 1;
                const status = statusById.get(id);
                const barPct = status === "completed" ? 100 : status === "paid" ? 50 : 0;
                return (
                  <div key={id} className="flex items-center gap-3">
                    <Link
                      href={MILESTONE_ROUTES[i]}
                      className="w-52 truncate text-sm font-medium text-[#16243d] hover:underline"
                    >
                      {id}. {name}
                    </Link>
                    <div className="flex-1 h-2 rounded-full bg-[#16243d]/10">
                      <div
                        className="h-2 rounded-full bg-[#c9a34e] transition-all duration-500"
                        style={{ width: `${barPct}%` }}
                      />
                    </div>
                    <Badge variant="outline" className="text-[10px]">
                      {milestoneStatusLabel(id)}
                    </Badge>
                  </div>
                );
              })}
            </div>
            <h3 className="font-semibold text-[#16243d] mt-6 mb-4">
              Mentorship Modules
              {!enrolled && (
                <span className="ml-2 text-xs font-normal text-[#4a566a]">
                  ·{" "}
                  <Link
                    href="/courses/pre-university-mentorship?workspace=1"
                    className="underline"
                  >
                    Enrol in Pre-University Mentorship to start
                  </Link>
                </span>
              )}
            </h3>
            <div className="space-y-3">
              {mentorshipModules.map((mod, i) => {
                const doneCount = lessonsDoneByModule.get(i)?.size ?? 0;
                const total = mod.lessons.length;
                const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;
                const moduleDone =
                  (progress?.completedModules.includes(i) ?? false) ||
                  (total > 0 && doneCount >= total);
                const quizPassed = passedQuizModuleSet.has(i);
                return (
                  <div key={mod.title} className="flex items-center gap-3">
                    <span className="w-64 min-w-0">
                      <span
                        className="block truncate text-sm font-medium"
                        title={mod.title}
                      >
                        {i + 1}. {mod.title}
                      </span>
                      <span className="block text-[10px] text-[#4a566a]">
                        {doneCount}/{total} lessons
                        {pct > 0 ? ` · ${pct}%` : ""}
                        {quizPassed ? " · Quiz passed" : ""}
                      </span>
                    </span>
                    <div className="flex-1 h-2 rounded-full bg-[#16243d]/10">
                      <div
                        className={`h-2 rounded-full transition-all duration-500 ${
                          moduleDone ? "bg-[#2d6a4f]" : "bg-[#c9a34e]"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <Badge variant="outline" className="text-[10px]">
                      {moduleDone
                        ? "Done"
                        : doneCount > 0
                          ? `${doneCount}/${total} lessons`
                          : "Not started"}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="trends" className="mt-4">
          <Card className="p-6">
            <h3 className="font-semibold text-[#16243d] mb-4">Learning Trends</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span>Mentorship completion</span>
                <span className="font-bold">{completionPct}% ({completedLessons}/{totalLessons} lessons)</span>
              </div>
              <div className="flex justify-between">
                <span>Quiz pass rate</span>
                <span className="font-bold">{quizPassPct}% ({passedQuizzes}/7 modules)</span>
              </div>
              <div className="flex justify-between">
                <span>Milestone completion</span>
                <span className="font-bold">{milestonePct}% ({completedMilestones}/7)</span>
              </div>
              <div className="flex justify-between">
                <span>Psychometric attempts</span>
                <span className="font-bold">{attempts.length} ({paidReports.length} paid reports)</span>
              </div>
              <div className="flex justify-between">
                <span>Latest overall score</span>
                <span className="font-bold">
                  {latestReport ? `${latestScore} · ${extractOverallBand(latestReport.report)}` : "—"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Average overall score</span>
                <span className="font-bold">{paidReports.length ? avgScore : "—"}</span>
              </div>
              <div className="flex justify-between">
                <span>Score trend (first → latest)</span>
                <span className="font-bold">
                  {paidReports.length > 1
                    ? `${firstScore} → ${latestScore} (${scoreDelta >= 0 ? "+" : ""}${scoreDelta})`
                    : paidReports.length === 1
                      ? "Single report — retake to build a trend"
                      : "—"}
                </span>
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="comparisons" className="mt-4">
          <Card className="p-6">
            <h3 className="font-semibold text-[#16243d] mb-4">Progress Mix</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span>Milestones completed</span>
                <span className="font-bold">{completedMilestones}/7</span>
              </div>
              <div className="flex justify-between">
                <span>Milestones paid / in progress</span>
                <span className="font-bold">{paidMilestones}</span>
              </div>
              <div className="flex justify-between">
                <span>Mentorship modules completed</span>
                <span className="font-bold">{completedModules}/7</span>
              </div>
              <div className="flex justify-between">
                <span>Lessons per passed quiz</span>
                <span className="font-bold">
                  {passedQuizzes > 0 ? Math.round(completedLessons / passedQuizzes) : "—"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Mentorship stages paid</span>
                <span className="font-bold">
                  {preUniStages.length ? `${paidStages.length}/${preUniStages.length}` : "Not enrolled"}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Amount paid on mentorship (KES)</span>
                <span className="font-bold">{paidStageAmountKes.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Certificates earned</span>
                <span className="font-bold">{dashboardCertificates.length}</span>
              </div>
            </div>
            <p className="mt-4 flex items-center gap-2 text-xs text-[#4a566a]">
              <BarChart3 className="h-4 w-4" />
              All figures update live from your account every 15 seconds and whenever you return
              to this page.
            </p>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function completedCountText(count: number, enrolled: boolean): string {
  return enrolled ? `${count}` : `${count} (not enrolled)`;
}

export default SeniorAnalyticsDashboard;
