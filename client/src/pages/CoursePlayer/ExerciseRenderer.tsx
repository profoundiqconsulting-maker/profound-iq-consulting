/* ExerciseRenderer — renders DB-driven lesson exercises.
 * Kinds: sequence, cloze, match, judge, flashcards, and more.
 */
"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface ExerciseRendererProps {
  lessonId: number;
  courseSlug: string;
  exercises: Array<{
    id: number;
    kind: string;
    prompt: string;
    items: string[];
    options: string[];
    answer: string | null;
    position: number;
  }>;
}

export default function ExerciseRenderer({
  lessonId,
  courseSlug,
  exercises,
}: ExerciseRendererProps) {
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Practise</CardTitle>
          <CardDescription>
            {exercises.length} exercise{s(exercises.length)}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4 pt-0 space-y-4">
          {exercises.length === 0 ? (
            <p className="text-[var(--fg-muted)] text-sm">No exercises.</p>
          ) : (
            exercises.map(ex => (
              <div key={ex.id} className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[var(--fg-muted)]">
                    {ex.kind}
                  </span>
                  <Badge variant="outline">Exercise {ex.position + 1}</Badge>
                </div>
                <p className="text-[var(--fg)]">{ex.prompt}</p>
                {(ex.items.length || ex.options.length) && (
                  <ul className="list-disc list-inside space-y-1 text-sm text-[var(--fg-muted)] pl-4">
                    {[...ex.items, ...ex.options].map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setRevealed(p => ({ ...p, [ex.id]: !revealed[ex.id] }))}
                >
                  {revealed[ex.id] ? (
                    <>
                      <EyeOff size={16} className="mr-2" />
                      Hide answer
                    </>
                  ) : (
                    <>
                      <Eye size={16} className="mr-2" />
                      Show answer
                    </>
                  )}
                </Button>
                {revealed[ex.id] && ex.answer && (
                  <p className="text-sm text-[var(--fg-muted)] italic">{ex.answer}</p>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function s(n: number): string {
  return n === 1 ? "" : "s";
}
