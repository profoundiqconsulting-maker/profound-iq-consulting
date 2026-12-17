/* CourseRecommendations — learner-facing course recommendations.
 *
 * Consumes content.recommendations (protectedProcedure), which combines
 * psychometric-report signals with the learner's stated learning goals to
 * surface DB-backed courses worth starting next. Each recommendation links to
 * /courses/:slug, which the CoursePlayerRedirect routes to the DB-driven
 * player (or the legacy CourseWorkspace for TypeScript courses).
 */
"use client";

import { useMemo } from "react";
import { Link, useLocation } from "wouter";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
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

interface RecommendationItem {
  slug: string;
  title: string;
  reason: string;
  difficulty: "foundational" | "applied" | "advanced";
  goalMatches: string[];
}

interface RecommendationsData {
  learningGoals: string[];
  completedCount: number;
  recommendations: RecommendationItem[];
}

const difficultyLabel: Record<string, string> = {
  foundational: "Foundational",
  applied: "Applied",
  advanced: "Advanced",
};

export default function CourseRecommendations() {
  const [, navigate] = useLocation();
  const { user, isAuthenticated, loading: authLoading } = useAuth({
    redirectOnUnauthenticated: true,
    redirectPath: "/courses/recommendations",
  });

  const query = trpc.content.recommendations.useQuery(undefined, {
    enabled: isAuthenticated,
    retry: false,
  });

  const data: RecommendationsData | undefined = query.data;

  if (authLoading || query.isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f3e8]">
        <Loader2 className="h-10 w-10 animate-spin text-[#16243d]" />
      </div>
    );
  }

  if (query.isError) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-[var(--fg-danger)]">
        <h2 className="text-[var(--fg)] text-lg font-bold">
          Unable to load recommendations
        </h2>
        <p className="mt-2">
          {String(query.error?.message ?? query.error)}
        </p>
        <Button
          onClick={() => void query.refetch()}
          className="mt-4"
        >
          Retry
        </Button>
      </div>
    );
  }

  const goals = data?.learningGoals ?? [];
  const completedCount = data?.completedCount ?? 0;
  const recommendations: RecommendationItem[] = data?.recommendations ?? [];

  return (
    <div className="min-h-screen bg-[#f7f3e8] text-[var(--fg)]">
      <header className="border-b border-[#16243d]/10 bg-white/80 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button
              asChild
              variant="outline"
              size="sm"
              onClick={() => navigate("/courses", { replace: true })}
            >
              <ArrowLeft size={16} /> Browse courses
            </Button>
          </div>
          <div className="text-right text-[var(--fg-muted)] text-sm">
            {user
              ? `Signed in as ${user.name ?? user.openId}`
              : "Not signed in"}
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-[var(--fg)] text-2xl font-bold tracking-tight">
            Course recommendations
          </h1>
          <p className="text-[var(--fg-muted)] text-sm mt-1">
            Personalised next steps based on your{" "}
            {goals.length > 0 ? goals.join(", ") : "learning goals"} and
            assessment results.
          </p>
          <div className="mt-2 flex flex-wrap gap-2 text-xs text-[var(--fg-muted)]">
            <span>Completed: {completedCount}</span>
            {goals.length > 0 && (
              <Separator orientation="vertical" className="mx-2" />
            )}
            {goals.map(goal => (
              <span key={goal} className="flex items-center gap-1">
                <span className="text-[#16243d]/40">▪</span>{goal.replaceAll(
                  "-",
                  " "
                )}
              </span>
            ))}
          </div>
        </div>

        {recommendations.length === 0 ? (
          <div className="rounded-xl border border-[#16243d]/10 bg-white/60 p-16 text-center text-[var(--fg-muted)]">
            <h3 className="text-lg font-semibold mb-2">No recommendations yet</h3>
            <p className="text-sm">
              Complete your psychometric assessment or set your learning goals
              in Settings to receive personalised course suggestions.
            </p>
            {goals.length === 0 && (
              <Button variant="outline" size="sm" className="mt-4" onClick={() => navigate("/settings", { replace: true })}>
                Set learning goals
              </Button>
            )}
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-3">
            {recommendations.map((item, index) => (
              <Card key={item.slug} className="border-[#16243d]/10 bg-white/70 hover:border-[#16243d]/30 transition-colors">
                <CardHeader className="flex items-start justify-between gap-2 pb-2">
                  <div>
                    <Badge
                      variant="outline"
                      className="text-[10px] font-semibold uppercase tracking-wider"
                    >
                      {difficultyLabel[item.difficulty]}
                    </Badge>
                    <span className="text-[10px] text-[var(--fg-muted)] ml-2">
                      Priority {index + 1}
                    </span>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <h3 className="text-[var(--fg)] font-bold text-lg mb-2 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-[var(--fg-muted)] text-sm leading-relaxed mb-4">
                    {item.reason}
                  </p>
                  {item.goalMatches.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {item.goalMatches.map(goal => (
                        <Badge
                          key={goal}
                          variant="secondary"
                          className="text-[10px]"
                        >
                          {goal.replaceAll("-", " ")}
                        </Badge>
                      ))}
                    </div>
                  )}
                  <Separator className="my-3" />
                  <Button
                    asChild
                    variant="brand"
                    size="sm"
                    onClick={() =>
                      navigate(`/courses/${item.slug}`, { replace: true })
                    }
                  >
                    Start course <ArrowRight size={14} />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
