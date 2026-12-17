import { useAuth } from "@/_core/hooks/useAuth";
import { useState } from "react";
import { trpc } from "@/lib/trpc";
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
import DashboardLayout from "@/components/DashboardLayout";

const MASTERY_LEVELS = [
  { key: "novice", label: "Novice", color: "bg-[var(--muted)]" },
  { key: "developing", label: "Developing", color: "bg-[#f59e0b]/20 text-[#92400e]" },
  { key: "proficient", label: "Proficient", color: "bg-[#3b82f6]/20 text-[#1d4ed8]" },
  { key: "mastery", label: "Mastery", color: "bg-[#10b981]/20 text-[#047857]" },
];

export default function MasteryDashboard() {
  const { user, isAuthenticated, loading: authLoading } = useAuth({
    redirectOnUnauthenticated: true,
  });

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <DashboardLayout title="Mastery Progress">
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]">
              Mastery Progress
            </h1>
            <p className="text-[var(--muted-foreground)]">
              View your AI-tracked mastery levels for each competency.
            </p>
          </div>
          <Button variant="outline">Refresh</Button>
        </div>

        <Separator />

        {/* Overall Mastery */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Overall Mastery</CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[var(--muted-foreground)] text-sm">
                  Average Mastery Score
                </p>
                <p className="text-3xl font-bold">0%</p>
              </div>
              <div className="h-8 w-24 rounded-full bg-[var(--muted)]/20">
                <div className="h-8 rounded-full bg-[#10b981] w-0 transition-all duration-1000" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Competency List */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Competencies</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-3">
              <div className="flex items-center justify-between py-3 border-b border-[var(--border)]/50 last:border-0">
                <div>
                  <p className="text-sm text-[var(--foreground)] font-medium">
                    Mathematics Fundamentals
                  </p>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    competency_math_001
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="secondary">Novice</Badge>
                  <span className="text-sm text-[var(--muted-foreground)]">
                    0 / 100
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between py-3 border-b border-[var(--border)]/50 last:border-0">
                <div>
                  <p className="text-sm text-[var(--foreground)] font-medium">
                    Reading Comprehension
                  </p>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    competency_read_001
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant="secondary">Novice</Badge>
                  <span className="text-sm text-[var(--muted-foreground)]">
                    0 / 100
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Next Step Recommendation */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Recommended Next Step</CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-3">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0">
                <Badge variant="outline">AI Recommendation</Badge>
              </div>
              <div>
                <p className="text-sm text-[var(--foreground)]">
                  Focus on Mathematics Fundamentals — your lowest mastery area.
                </p>
                <p className="text-xs text-[var(--muted-foreground)]">
                  Based on your assessment results and learning history.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
