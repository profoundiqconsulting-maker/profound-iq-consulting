"use client";

import { useState } from "react";
import { listTutorModes, type TutorMode } from "@/lib/ai";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

export interface TutorModeSelectorProps {
  onModeSelect: (mode: string) => void;
  currentMode?: string;
  className?: string;
}

export async function loadTutorModes(): Promise<TutorMode[]> {
  try {
    return await listTutorModes();
  } catch {
    // Fallback modes if API fails
    return [
      { key: "explain_concept", label: "Explain a Concept", description: "Break down a topic into clear parts" },
      { key: "teach_from_beginning", label: "Teach from the Beginning", description: "Start from fundamentals" },
      { key: "practical_examples", label: "Give Practical Examples", description: "Real-world examples and use cases" },
      { key: "demonstrate_process", label: "Demonstrate a Process", description: "Step-by-step walkthrough" },
      { key: "test_understanding", label: "Test Understanding", description: "Quiz questions to check comprehension" },
      { key: "guide_problem_solving", label: "Guide Problem-Solving", description: "Work through problems together" },
      { key: "explain_mistakes", label: "Explain Mistakes", description: "Analyze errors and corrections" },
      { key: "generate_practice", label: "Generate Practice", description: "Create practice exercises" },
      { key: "summarize_topic", label: "Summarize a Topic", description: "Concise overview of key points" },
      { key: "compare_concepts", label: "Compare Concepts", description: "Similarities and differences" },
      { key: "prepare_examination", label: "Prepare for Examinations", description: "Exam-focused review" },
      { key: "reinforce_weak_areas", label: "Reinforce Weak Areas", description: "Focused practice on difficult concepts" },
    ];
  }
}

export function TutorModeSelector({
  onModeSelect,
  currentMode,
  className,
}: TutorModeSelectorProps) {
  const [modes, setModes] = useState<TutorMode[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMode, setSelectedMode] = useState(currentMode || "explain_concept");

  const handleModeClick = (mode: string) => {
    setSelectedMode(mode);
    onModeSelect(mode);
  };

  // Load modes on mount
  if (typeof window !== "undefined" && loading) {
    loadTutorModes().then((m) => {
      setModes(m);
      setLoading(false);
    });
  }

  if (loading) {
    return (
      <div className={className}>
        <Loader2 className="h-4 w-4 animate-spin" />
      </div>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-sm font-semibold">Tutoring Mode</CardTitle>
      </CardHeader>
      <CardContent className="pt-0 space-y-2">
        <div className="flex flex-wrap gap-2">
          {modes.map((mode) => (
            <Button
              key={mode.key}
              variant={selectedMode === mode.key ? "brand" : "outline"}
              size="sm"
              onClick={() => handleModeClick(mode.key)}
              className="flex items-center gap-2 text-xs px-3 py-2"
            >
              <span className="font-medium">{mode.label}</span>
            </Button>
          ))}
        </div>
        <Separator className="my-2" />
        <div className="flex items-center gap-2">
          <span className="text-xs text-[var(--muted-foreground)]">Current:</span>
          <span className="text-xs font-medium text-[var(--foreground)]">
            {modes.find((m) => m.key === selectedMode)?.label || selectedMode}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
