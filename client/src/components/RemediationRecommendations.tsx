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
import { Loader2 } from "lucide-react";
import {
  generateRemediationRecommendations,
  getRemediationRecommendations,
  completeRecommendation,
  type RemediationRecommendationResponse,
} from "@/lib/ai";

interface RemediationRecommendationsProps {
  competencyId: string;
  competencyCode: string;
  currentScore: number;
  courseSlug?: string;
  className?: string;
}

export function RemediationRecommendations({
  competencyId,
  competencyCode,
  currentScore,
  courseSlug,
  className,
}: RemediationRecommendationsProps) {
  const [recommendations, setRecommendations] = useState<RemediationRecommendationResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    loadRecommendations();
  }, [competencyId]);

  const loadRecommendations = async () => {
    setLoading(true);
    try {
      const result = await getRemediationRecommendations(competencyId);
      setRecommendations(result);
    } catch {
      setRecommendations([]);
    } finally {
      setLoading(false);
    }
  };

  const generateRecommendations = async () => {
    setGenerating(true);
    try {
      const result = await generateRemediationRecommendations({
        competency_id: competencyId,
        competency_code: competencyCode,
        current_score: currentScore,
        course_slug: courseSlug,
      });
      setRecommendations(result);
    } catch (err) {
      console.error("Failed to generate recommendations:", err);
    } finally {
      setGenerating(false);
    }
  };

  const completeRecommendation = async (recommendationId: number) => {
    try {
      await completeRecommendation(recommendationId);
      setRecommendations((prev) =>
        prev.map((r) =>
          r.recommendation_id === recommendationId
            ? { ...r, is_completed: true }
            : r
        )
      );
    } catch (err) {
      console.error("Failed to complete recommendation:", err);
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
        <CardTitle className="text-sm font-semibold">Recommended Actions</CardTitle>
        <CardDescription className="text-[10px]">
          Personalized recommendations based on your current mastery level.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-0 space-y-2">
        {recommendations.length > 0 ? (
          <div className="space-y-2">
            {recommendations.map((rec) => (
              <div
                key={rec.recommendation_id}
                className="flex items-start gap-3 p-3 rounded-lg border border-[var(--border)]/50 hover:bg-[var(--muted)]/20"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-medium text-[var(--foreground)]">
                      {rec.title}
                    </h4>
                    <Badge variant="secondary" className="text-[10px] px-2 py-1">
                      Priority {rec.priority}
                    </Badge>
                  </div>
                  <p className="text-[10px] text-[var(--muted-foreground)] mt-1">
                    {rec.description}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="outline" className="text-[10px]">
                      {rec.content_type}
                    </Badge>
                    <span className="text-[10px] text-[var(--muted-foreground)]">
                      {rec.estimated_minutes} min
                    </span>
                  </div>
                </div>
                {!rec.is_completed ? (
                  <button
                    onClick={() => completeRecommendation(rec.recommendation_id)}
                    className="mt-2 px-2 py-1 rounded-md border border-[var(--border)] text-[10px] text-[var(--muted-foreground)] hover:bg-[var(--muted)]/50"
                  >
                    Mark Complete
                  </button>
                ) : (
                  <Badge variant="default" className="text-[10px] px-2 py-1">
                    Completed
                  </Badge>
                )}
              </div>
            ))}
          </div>
        ) : null}
        {recommendations.length === 0 && !generating && (
          <div className="flex items-center justify-center py-4 text-[var(--muted-foreground)]">
            No recommendations yet. Generate recommendations to get started.
          </div>
        )}
      </CardContent>
      {recommendations.length === 0 && !generating && (
        <CardContent className="pt-0 pb-3">
          <Button
            variant="outline"
            onClick={generateRecommendations}
            disabled={generating}
            className="w-full"
          >
            {generating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-1" />
                Generating...
              </>
            ) : (
              "Generate Recommendations"
            )}
          </Button>
        </CardContent>
      )}
    </Card>
  );
}
