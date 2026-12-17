/* SimulationRenderer — renders DB-driven lesson simulations (branching
 * scenario prompts with options and per-option feedback).
 */
"use client";

import { useState } from "react";
import { Lightbulb } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface SimulationRendererProps {
  lessonId: number;
  courseSlug: string;
  simulations: Array<{
    id: number;
    prompt: string;
    options: string[];
    feedback: string[];
    position: number;
  }>;
}

export default function SimulationRenderer({
  lessonId,
  courseSlug,
  simulations,
}: SimulationRendererProps) {
  const [answered, setAnswered] = useState<Record<number, number>>({});

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Lightbulb size={16} /> Simulation
          </CardTitle>
          <CardDescription>
            {simulations.length} scenario{s(simulations.length)}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4 pt-0 space-y-4">
          {simulations.length === 0 ? (
            <p className="text-[var(--fg-muted)] text-sm">No simulations.</p>
          ) : (
            simulations.map(sim => (
              <div key={sim.id} className="space-y-3">
                <div className="flex items-center justify-between">
                  <Badge variant="outline">Scenario {sim.position + 1}</Badge>
                </div>
                <p className="text-[var(--fg)]">{sim.prompt}</p>
                <div className="space-y-2">
                  {sim.options.map((opt, i) => (
                    <Button
                      key={i}
                      variant={
                        answered[sim.id] !== undefined
                          ? i === answered[sim.id]
                            ? "brand"
                            : "outline"
                          : "outline"
                      }
                      size="sm"
                      onClick={() =>
                        setAnswered(p => ({ ...p, [sim.id]: i }))
                      }
                      disabled={answered[sim.id] !== undefined}
                      className="w-full text-left text-sm"
                    >
                      {opt}
                    </Button>
                  ))}
                </div>
                {answered[sim.id] !== undefined && (
                  <div className="mt-3 p-3 rounded-lg border border-[#16243d]/10 bg-[#16243d]/5">
                    <div className="flex items-center gap-2 text-xs mb-1">
                      <Lightbulb size={14} className="text-[#16243d]" />
                      <span className="font-semibold text-[var(--fg-muted)]">
                        Feedback
                      </span>
                    </div>
                    <p className="text-sm text-[var(--fg)]">
                      {sim.feedback[answered[sim.id]] ?? ""}
                    </p>
                  </div>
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
