"use client";

import { useState, useEffect } from "react";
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
import { Loader2 } from "lucide-react";
import {
  getLearningPaths,
  getMasterySummary,
  type LearningPathResponse,
  type MasterySummaryResponse,
} from "@/lib/ai";

interface MasteryDashboardProps {
  institutionId?: number;
  courseSlug?: string;
  className?: string;
}

const MASTERY_COLORS: Record<string, string> = {
  not_yet_understood: "bg-red-500/20 text-red-500",
  emerging: "bg-orange-500/20 text-orange-500",
  developing: "bg-yellow-500/20 text-yellow-500",
  proficient: "bg-green-500/20 text-green-500",
  advanced: "bg-emerald-500/20 text-emerald-500",
};

export function MasteryDashboard({
  institutionId,
  courseSlug,
  className,
}: MasteryDashboardProps) {
  const [paths, setPaths] = useState<LearningPathResponse[]>([]);
  const [summary, setSummary] = useState<MasterySummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [courseSlug]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [pathsResult, summaryResult] = await Promise.all([
        fetch(
          `${import.meta.env.VITE_API_BASE || ""}/api/v1/ai-tutor/adaptive-learning/mastery/paths${courseSlug ? `?course_slug=${courseSlug}` : ""}`,
          { credentials: "include" },
        ).then((r) => r.json()),
        fetch(`${import.meta.env.VITE_API_BASE || ""}/api/v1/ai-tutor/adaptive-learning/mastery/summary`, {
          credentials: "include",
        }).then((r) => r.json()),
      ]);
      setPaths(pathsResult);
      setSummary(summaryResult);
    } catch {
      // Fallback: try relative path
      try {
        const [pathsResult, summaryResult] = await Promise.all([
          fetch("/api/v1/ai-tutor/adaptive-learning/mastery/paths", {
            credentials: "include",
          }).then((r) => r.json()),
          fetch("/api/v1/ai-tutor/adaptive-learning/mastery/summary", {
            credentials: "include",
          }).then((r) => r.json()),
        ]);
        setPaths(pathsResult);
        setSummary(summaryResult);
      } catch (err) {
        console.error("Failed to load mastery data:", err);
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card className={className}>
        <CardContent className="p-4 flex items-center justify-center">
          <Loader2 className="h-4 w-4 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-sm font-semibold">Mastery Dashboard</CardTitle>
      </CardHeader>
      <CardContent className="pt-0 space-y-3">
        {/* Summary */}
        <div className="flex items-start justify-between gap-4">
          <Card className="flex-1 p-3 rounded-lg border border-[var(--border)]/50">
            <CardHeader>
              <CardTitle className="text-xs font-medium text-[var(--muted-foreground)]">
                Total Competencies
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-lg font-bold text-[var(--foreground)]">
                {summary?.total_competencies ?? 0}
              </p>
            </CardContent>
          </Card>
          <Card className="flex-1 p-3 rounded-lg border border-[var(--border)]/50">
            <CardHeader>
              <CardTitle className="text-xs font-medium text-[var(--muted-foreground)]">
                Average Score
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-lg font-bold text-[var(--foreground)]">
                {summary?.average_score ?? 0}%
              </p>
            </CardContent>
          </Card>
          <Card className="flex-1 p-3 rounded-lg border border-[var(--border)]/50">
            <CardHeader>
              <CardTitle className="text-xs font-medium text-[var(--muted-foreground)]">
                Overall Level
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Badge
                variant={
                  summary?.overall_mastery_level === "proficient" ||
                  summary?.overall_mastery_level === "advanced"
                    ? "default"
                    : summary?.overall_mastery_level === "developing"
                    ? "secondary"
                    : "destructive"
                }
                className="text-[10px] px-2 py-1"
              >
                {summary?.overall_mastery_level ?? "—"}
              </Badge>
            </CardContent>
          </Card>
        </div>

        <Separator className="my-3" />

        {/* Mastery Levels */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Competency Mastery</CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-2">
            {paths.length === 0 ? (
              <div className="text-center py-4 text-[var(--muted-foreground)]">
                No mastery data yet. Complete assessments to track progress.
              </div>
            ) : (
              paths.map((p) => (
                <div
                  key={p.competency_id}
                  className="flex items-center justify-between p-2 rounded-lg border border-[var(--border)]/50 hover:bg-[var(--muted)]/20"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="text-sm font-medium text-[var(--foreground)] truncate">
                      {p.competency_code}
                    </div>
                    <p className="text-[10px] text-[var(--muted-foreground)]">
                      {p.mastery_label}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        p.current_mastery_level === "advanced" ||
                        p.current_mastery_level === "proficient"
                          ? "default"
                          : p.current_mastery_level === "developing"
                          ? "secondary"
                          : "destructive"
                      }
                      className={`text-[10px] px-2 py-1 ${MASTERY_COLORS[p.current_mastery_level]}`}
                    >
                      {p.mastery_label}
                    </Badge>
                    <span className="text-[10px] font-medium text-[var(--foreground)]">
                      {p.current_score}%
                    </span>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Needs Attention */}
        <div className="flex items-start justify-between gap-4">
          <Card className="flex-1 p-3 rounded-lg border border-[var(--border)]/50 bg-[var(--border)]/50">
            <CardHeader>
              <CardTitle className="text-xs font-medium text-[var(--muted-foreground)]">
                Needs Attention
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-lg font-bold text-red-500">
                {summary?.needs_attention_count ?? 0}
              </p>
              <p className="text-[10px] text-[var(--muted-foreground)]">
                Competencies needing review
              </p>
            </CardContent>
          </Card>
        </div>
      </CardContent>
    </Card>
  );
}
