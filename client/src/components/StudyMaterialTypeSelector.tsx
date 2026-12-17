"use client";

import { useState } from "react";
import { listStudyMaterialTypes, type StudyMaterialType } from "@/lib/ai";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

interface StudyMaterialTypeSelectorProps {
  onTypeSelect: (type: string) => void;
  currentType?: string;
  className?: string;
}

export async function loadStudyMaterialTypes(): Promise<StudyMaterialType[]> {
  try {
    return await listStudyMaterialTypes();
  } catch {
    // Fallback types if API fails
    return [
      {
        key: "study_notes",
        label: "Study Notes",
        description: "Comprehensive notes organized by topic",
      },
      {
        key: "summary",
        label: "Summary",
        description: "Concise summary of key points",
      },
      {
        key: "key_concepts",
        label: "Key Concepts",
        description: "Most important concepts with definitions",
      },
      {
        key: "definitions",
        label: "Definitions",
        description: "Key terms and their definitions",
      },
      {
        key: "flashcards",
        label: "Flashcards",
        description: "Q&A flashcards for active recall",
      },
      {
        key: "revision_questions",
        label: "Revision Questions",
        description: "Practice questions for exam preparation",
      },
      {
        key: "concept_comparisons",
        label: "Concept Comparisons",
        description: "Compare and contrast related concepts",
      },
      {
        key: "revision_schedule",
        label: "Revision Schedule",
        description: "Structured revision plan with timeline",
      },
      {
        key: "topic_explanation",
        label: "Topic Explanation",
        description: "In-depth explanation of a specific topic",
      },
      {
        key: "practice_activities",
        label: "Practice Activities",
        description: "Hands-on exercises and activities",
      },
    ];
  }
}

export function StudyMaterialTypeSelector({
  onTypeSelect,
  currentType,
  className,
}: StudyMaterialTypeSelectorProps) {
  const [types, setTypes] = useState<StudyMaterialType[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState(currentType || "study_notes");

  const handleTypeClick = (type: string) => {
    setSelectedType(type);
    onTypeSelect(type);
  };

  if (typeof window !== "undefined" && loading) {
    loadStudyMaterialTypes().then((t) => {
      setTypes(t);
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
        <CardTitle className="text-sm font-semibold">Study Material Type</CardTitle>
      </CardHeader>
      <CardContent className="pt-0 space-y-2">
        <div className="flex flex-wrap gap-2">
          {types.map((type) => (
            <Button
              key={type.key}
              variant={selectedType === type.key ? "brand" : "outline"}
              size="sm"
              onClick={() => handleTypeClick(type.key)}
              className="flex items-center gap-2 text-xs px-3 py-2"
            >
              <span className="font-medium">{type.label}</span>
            </Button>
          ))}
        </div>
        <Separator className="my-2" />
        <div className="flex items-center gap-2">
          <span className="text-xs text-[var(--muted-foreground)]">Current:</span>
          <span className="text-xs font-medium text-[var(--foreground)]">
            {types.find((t) => t.key === selectedType)?.label || selectedType}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
