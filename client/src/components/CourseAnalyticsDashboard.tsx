"use client";

import { useEffect, useState } from "react";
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
import {
  getAnalytics,
  recordAnalytics,
  type AnalyticsRecordRequest,
} from "@/lib/ai";

interface CourseAnalyticsDashboardProps {
  projectId: number;
  courseSlug: string;
  className?: string;
}

export function CourseAnalyticsDashboard({
  projectId,
  courseSlug,
  className,
}: CourseAnalyticsDashboardProps) {
  const [analytics, setAnalytics] = useState<Array<{
    analytics_id: number;
    course_slug: string;
    course_views: number;
    enrolments: number;
    paid_enrolments: number;
    gross_revenue: number;
    discounts: number;
    refunds: number;
    fees: number;
    net_revenue: number;
    completion_rate: number;
    learner_feedback: unknown[];
    created_at: string;
  }>>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadAnalytics();
  }, [projectId]);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const result = await getAnalytics(projectId);
      setAnalytics(result);
    } catch (err) {
      console.error("Failed to load analytics:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRecord = async () => {
    const payload: AnalyticsRecordRequest = {
      project_id: projectId,
      course_slug: courseSlug,
      course_views: Math.floor(Math.random() * 1000),
      enrolments: Math.floor(Math.random() * 100),
      paid_enrolments: Math.floor(Math.random() * 50),
      gross_revenue: Math.floor(Math.random() * 50000),
      discounts: Math.floor(Math.random() * 5000),
      refunds: Math.floor(Math.random() * 1000),
      fees: Math.floor(Math.random() * 2000),
      net_revenue: 0,
      completion_rate: Math.floor(Math.random() * 100),
      learner_feedback: [],
    };
    try {
      const result = await recordAnalytics(payload);
      setAnalytics([result, ...analytics]);
    } catch (err) {
      console.error("Failed to record analytics:", err);
    }
  };

  if (loading) {
    return (
      <Card className={className}>
        <CardContent className="p-4 flex items-center justify-center">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full animate-pulse bg-[var(--muted)]" />
            <span className="text-xs text-[var(--muted-foreground)]">Loading analytics...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  const latest = analytics[0];

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-sm font-semibold">Course Analytics</CardTitle>
        <CardDescription className="text-[10px]">
          Track views, enrolments, revenue, and completion for your published course.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-0 space-y-4">
        {/* Summary Stats */}
        {latest && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <StatCard title="Course Views" value={latest.course_views.toLocaleString()} trend="+" />
            <StatCard title="Enrolments" value={latest.enrolments.toLocaleString()} trend="+" />
            <StatCard title="Paid Enrolments" value={latest.paid_enrolments.toLocaleString()} trend="+" />
            <StatCard title="Completion Rate" value={`${latest.completion_rate}%`} trend="+" />
          </div>
        )}
        {!latest && (
          <div className="flex items-center justify-center py-8 text-[var(--muted-foreground)]">
            No analytics data yet. Record your first analytics snapshot.
          </div>
        )}

        {/* Revenue Breakdown */}
        {latest && (
          <div className="space-y-3">
            <CardHeader>
              <CardTitle className="text-xs font-medium">Revenue Breakdown</CardTitle>
            </CardHeader>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <StatCard title="Gross Revenue" value={latest.gross_revenue.toLocaleString()} trend="+" />
              <StatCard title="Discounts" value={latest.discounts.toLocaleString()} trend="-" />
              <StatCard title="Refunds" value={latest.refunds.toLocaleString()} trend="-" />
              <StatCard title="Fees" value={latest.fees.toLocaleString()} trend="-" />
              <StatCard title="Net Revenue" value={latest.net_revenue.toLocaleString()} trend="+" />
            </div>
          </div>
        )}

        <Separator />

        {/* Record New Analytics */}
        <div className="space-y-2">
          <CardHeader>
            <CardTitle className="text-xs font-medium">Record Analytics Snapshot</CardTitle>
          </CardHeader>
          <Button
            variant="outline"
            onClick={handleRecord}
            className="w-full text-[10px] px-3 py-2"
          >
            Record Snapshot
          </Button>
          <p className="text-[9px] text-[var(--muted-foreground)]">
            Analytics snapshots help track course performance over time.
          </p>
        </div>

        {/* History */}
        {analytics.length > 1 && (
          <div className="space-y-2">
            <CardHeader>
              <CardTitle className="text-xs font-medium">Analytics History</CardTitle>
            </CardHeader>
            <div className="space-y-1">
              {analytics.slice(0, 10).map((a) => (
                <div
                  key={a.analytics_id}
                  className="flex items-center justify-between p-2 text-xs border-b border-[var(--border)]/50"
                >
                  <div>
                    <p className="text-[var(--foreground)]">{a.course_views} views</p>
                    <p className="text-[9px] text-[var(--muted-foreground)]">
                      {a.enrolments} enrolments • {a.paid_enrolments} paid
                    </p>
                  </div>
                  <span className="text-[9px] text-[var(--muted-foreground)]">
                    {a.created_at.slice(0, 10)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface StatCardProps {
  title: string;
  value: string;
  trend: "+" | "-";
}

function StatCard({ title, value, trend }: StatCardProps) {
  return (
    <div className="p-3 rounded-lg border border-[var(--border)]/50 bg-[var(--muted)]/20">
      <p className="text-[9px] text-[var(--muted-foreground)]">{title}</p>
      <div className="flex items-baseline gap-1">
        <span className="text-xs font-bold text-[var(--foreground)]">{value}</span>
        <Badge
          variant={trend === "+" ? "default" : "secondary"}
          className="text-[9px] px-1.5 py-0.5"
        >
          {trend}
        </Badge>
      </div>
    </div>
  );
}
