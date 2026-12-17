/* QuizRenderer — renders a DB-driven MCQ/true-false quiz and submits it
 * server-side via trpc.content.quizSubmit.
 */
"use client";

import { useState } from "react";
import { CheckCircle2, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
interface QuizRendererProps {
  lessonId: number;
  courseSlug: string;
  quizzes: Array<{
    id: number;
    prompt: string;
    options: string[];
    correctOption: number;
    explanation: string | null;
    format: string;
    position: number;
  }>;
}

export default function QuizRenderer({
  lessonId,
  courseSlug,
  quizzes,
}: QuizRendererProps) {
  const quizSubmit = trpc.content.quizSubmit.useMutation({
    onSuccess: data => {
      setSubmitted(true);
      setResult(data);
    },
    onError: err => toast.error(err.message),
  });

  const [selections, setSelections] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<{
    score: number;
    passed: boolean;
    correctOption: number;
    explanation: string | null;
  } | null>(null);

  const handleSubmit = () => {
    const answers = quizzes.map(q => selections[q.id] ?? -1);
    quizSubmit.mutate({ lessonId, courseSlug, answers });
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Quiz</CardTitle>
          <CardDescription>
            {quizzes.length} question{s(quizzes.length)}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4 pt-0 space-y-4">
          {quizzes.length === 0 ? (
            <p className="text-[var(--fg-muted)] text-sm">No quiz for this lesson.</p>
          ) : (
            quizzes.map(q => (
              <div key={q.id} className="space-y-3">
                <p className="text-[var(--fg)] font-medium">
                  {q.position + 1}. {q.prompt}
                </p>
                <div className="space-y-2">
                  {q.options.map((opt, i) => (
                    <label key={i} className="flex items-center gap-2 cursor-pointer select-none p-2 rounded border hover:bg-[#16243d]/5 transition-colors">
                      <input
                        type="radio"
                        name={`quiz-${q.id}`}
                        value={i}
                        checked={selections[q.id] === i}
                        onChange={() => setSelections(p => ({ ...p, [q.id]: i }))}
                        disabled={submitted}
                        className="text-[#16243d]"
                      />
                      {opt}
                    </label>
                  ))}
                </div>
                {submitted && result && selections[q.id] !== undefined && (
                  <div className="flex items-center gap-2 text-xs mt-1">
                    {selections[q.id] === q.correctOption ? (
                      <>
                        <CheckCircle2 size={16} className="text-emerald-600" />
                        <span className="text-emerald-700 font-medium">Correct</span>
                      </>
                    ) : (
                      <>
                        <ShieldAlert size={16} className="text-rose-600" />
                        <span className="text-rose-700 font-medium">
                          Incorrect — correct option {q.correctOption + 1}
                        </span>
                      </>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {!submitted && (
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const answers = quizzes.map(q => selections[q.id] ?? -1);
              if (answers.some(a => a < 0)) {
                toast.error("Answer every question before submitting.");
                return;
              }
              handleSubmit();
            }}
            disabled={quizSubmit.isPending}
          >
            Submit quiz
          </Button>
        </div>
      )}

      {submitted && result && (
        <Card className={result.passed ? "border-emerald-100 bg-emerald-50" : "border-rose-100 bg-rose-50"}>
          <CardHeader className="flex items-center gap-2">
            {result.passed ? (
              <CheckCircle2 size={18} className="text-emerald-600" />
            ) : (
              <ShieldAlert size={18} className="text-rose-600" />
            )}
            <CardTitle className="text-sm font-semibold">
              {result.passed ? "Passed" : "Not yet passed"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-[var(--fg-muted)] text-sm">
              Score: {result.score} of 1
            </p>
            {result.explanation && (
              <>
                <Separator className="my-3" />
                <p className="text-sm text-[var(--fg-muted)] italic">
                  {result.explanation}
                </p>
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function s(n: number): string {
  return n === 1 ? "" : "s";
}
