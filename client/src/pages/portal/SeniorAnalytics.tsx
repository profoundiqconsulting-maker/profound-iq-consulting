/* Profound IQ — Senior Portal Analytics */
import { useState, useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Pie,
  PieChart,
  Tooltip,
  XAxis,
  YAxis,
  ResponsiveContainer,
} from "recharts";
import {
  ArrowLeft,
  Brain,
  Download,
  Target,
  TrendingUp,
  PieChart as PieIcon,
} from "lucide-react";
import { Link } from "wouter";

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

export default function SeniorAnalytics() {
  const { user } = useAuth();
  const [drillDown, setDrillDown] = useState<string | null>(null);
  const utils = trpc.useUtils();

  const history = trpc.psychometric.history.useQuery(undefined, {
    enabled: Boolean(user),
    retry: false,
    refetchOnWindowFocus: true,
  });

  const saveChannel =
    typeof BroadcastChannel !== "undefined"
      ? new BroadcastChannel("psychometric-assessment-saved")
      : null;

  useEffect(() => {
    const onSaved = () => {
      void utils.psychometric.history.invalidate();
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

  const downloadReport = trpc.psychometric.downloadReport.useMutation({
    onError: error => console.error("PDF download failed:", error.message),
  });

  const handleDownloadPdf = () => {
    if (!latest?.paystackReference) return;
    downloadReport
      .mutateAsync({ reference: latest.paystackReference })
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
        URL.revokeObjectURL(url);
      });
  };

  const attempts = (history.data ?? []) as SavedAttempt[];
  const paidReports = attempts.filter(
    a => a.paymentStatus === "paid" && a.report
  );

  const latest = paidReports[0];
  const reportData = latest ? extractReportData(latest.report) : null;

  const domainScores: DomainScore[] = reportData?.domains ?? [];
  const interestRatings: InterestRating[] = reportData?.interests ?? [];

  if (history.isLoading) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#c9a34e]" />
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
      <nav className="container mx-auto px-4 py-4 sm:px-6">
        <Link
          href="/portal/senior/dashboard"
          className="flex items-center gap-2 text-sm text-[#16243d] hover:text-[#c9a34e] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Link>
      </nav>

      <main className="container mx-auto px-4 py-6 sm:px-6 max-w-5xl">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-[#16243d]">
              Assessment Analytics
            </h1>
            <p className="mt-1 text-[#4a566a]">
              Drill into your psychometric results by domain, interest, and
              trend. Click any metric to explore details.
            </p>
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
          </Card>
        ) : (
          <>
            {/* Key metrics */}
            <div className="mb-6 grid gap-3 sm:grid-cols-3">
              <Card className="p-4">
                <p className="text-xs text-[#4a566a]">Overall Score</p>
                <p className="text-2xl font-bold text-[#16243d]">
                  {Math.round(reportData?.overallScore ?? 0)}%
                </p>
                <p className="text-xs text-[#c9a34e] mt-1">
                  Band: {reportData?.overallBand}
                </p>
              </Card>
              <Card className="p-4">
                <p className="text-xs text-[#4a566a]">STEM Fit</p>
                <p className="text-2xl font-bold text-[#16243d]">
                  {reportData?.stemFit ?? 0}%
                </p>
                <p className="text-xs text-[#c9a34e] mt-1">
                  Science/technology alignment
                </p>
              </Card>
              <Card className="p-4">
                <p className="text-xs text-[#4a566a]">Assessments</p>
                <p className="text-2xl font-bold text-[#16243d]">
                  {paidReports.length}
                </p>
                <p className="text-xs text-[#c9a34e] mt-1">Completed reports</p>
              </Card>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {/* Domain scores bar chart */}
              {domainScores.length > 0 && (
                <Card className="p-5 lg:col-span-2">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-[#16243d]">
                      Cognitive Domain Scores
                    </h2>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDrillDown("domains")}
                    >
                      Drill down
                    </Button>
                  </div>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={domainScores}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          className="stroke-muted"
                        />
                        <XAxis dataKey="domain" tick={{ fontSize: 12 }} />
                        <YAxis tick={{ fontSize: 12 }} domain={[0, 100]} />
                        <Tooltip />
                        <Legend />
                        <Bar
                          dataKey="score"
                          fill="#c9a34e"
                          radius={[4, 4, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              )}

              {/* Interest profile pie chart */}
              {interestRatings.length > 0 && (
                <Card className="p-5 lg:col-span-1">
                  <h2 className="text-lg font-semibold text-[#16243d] mb-4">
                    Interest Profile
                  </h2>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={interestRatings}
                          dataKey="rating"
                          nameKey="domain"
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          fill="#8884d8"
                          label
                        />
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              )}
            </div>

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

            {/* Drill-down detail */}
            {drillDown === "domains" && reportData && (
              <Card className="mt-6 p-5">
                <h2 className="text-lg font-semibold text-[#16243d] mb-4">
                  Domain Score Details
                </h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#16243d]/20">
                        <th className="pb-3 text-xs font-semibold text-[#4a566a]">
                          Domain
                        </th>
                        <th className="pb-3 text-xs font-semibold text-[#4a566a]">
                          Score
                        </th>
                        <th className="pb-3 text-xs font-semibold text-[#4a566a]">
                          Assessment
                        </th>
                        <th className="pb-3 text-xs font-semibold text-[#4a566a]">
                          Date
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {paidReports.map((attempt, idx) => {
                        const data = extractReportData(attempt.report);
                        return (
                          <tr
                            key={attempt.id}
                            className="border-b border-[#16243d]/10"
                          >
                            <td className="py-3 text-sm text-[#16243d]">
                              {data?.domains?.[idx % data.domains.length]
                                ?.domain ?? "—"}
                            </td>
                            <td className="py-3 text-sm text-[#16243d]">
                              {Math.round(
                                data?.domains?.[idx % data.domains.length]
                                  ?.score ?? 0
                              )}
                              %
                            </td>
                            <td className="py-3 text-sm text-[#4a566a]">
                              {attempt.testSlug}
                            </td>
                            <td className="py-3 text-sm text-[#4a566a]">
                              {new Date(
                                attempt.paidAt ?? attempt.createdAt
                              ).toLocaleDateString()}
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
                  onClick={() => setDrillDown(null)}
                >
                  Close
                </Button>
              </Card>
            )}
          </>
        )}
      </main>
    </div>
  );
}
