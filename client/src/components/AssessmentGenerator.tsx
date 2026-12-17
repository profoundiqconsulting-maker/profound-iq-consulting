"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import {
  generateAssessment,
  type AssessmentGenerateRequest,
  type AssessmentInstanceResponse,
} from "@/lib/ai";

interface AssessmentGeneratorProps {
  competencyId: string;
  competencyCode: string;
  courseSlug?: string;
  className?: string;
}

export function AssessmentGenerator({
  competencyId,
  competencyCode,
  courseSlug,
  className,
}: AssessmentGeneratorProps) {
  const [templateId, setTemplateId] = useState("");
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState<AssessmentInstanceResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!templateId.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const res = await generateAssessment({
        template_id: parseInt(templateId),
        competency_id: competencyId,
        course_slug: courseSlug,
      });
      setGenerated(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate assessment");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-sm font-semibold">Generate Assessment</CardTitle>
        <CardDescription className="text-[10px]">
          Create an AI-generated assessment for this competency.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-0 space-y-3">
        <div className="flex items-end gap-2">
          <form onSubmit={handleGenerate} className="flex gap-2">
            <Input
              placeholder="Template ID"
              value={templateId}
              onChange={(e) => setTemplateId(e.target.value)}
            />
            <Button type="submit" variant="brand" size="sm" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-1" />
                  Generating...
                </>
              ) : (
                "Generate"
              )}
            </Button>
          </form>
          {error && (
            <span className="text-[10px] text-red-500">{error}</span>
          )}
        </div>

        {generated && (
          <div className="mt-4 p-3 rounded-lg border border-[var(--border)]/50 bg-[var(--muted)]/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-bold text-[var(--foreground)]">
                {generated.instance_name}
              </CardTitle>
              <CardDescription className="text-[10px]">
                {generated.assessment_type} • {generated.total_points} points • Passing: {generated.passing_score}%
              </CardDescription>
            </CardHeader>
            <div className="space-y-2">
              {generated.questions.map((q, i) => (
                <div
                  key={q.question_id}
                  className="text-[9px] text-[var(--muted-foreground)]"
                >
                  <span className="text-[var(--brand)] text-[9px] font-medium">
                    Q{i + 1}.
                  </span>{" "}
                  {q.question_text} ({q.points} pts)
                </div>
              ))}
              <div className="mt-2 text-xs text-[var(--muted-foreground)]">
                Status: {generated.status} |
                Instructions: {generated.instructions || "Standard instructions apply"}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
