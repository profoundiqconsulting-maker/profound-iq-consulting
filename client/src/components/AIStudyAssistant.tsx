"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  BookOpen,
  Copy,
  Loader2,
  ShieldCheck,
  AlertTriangle,
  Bot,
  Activity,
} from "lucide-react";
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
import {
  StudyMaterialTypeSelector,
  loadStudyMaterialTypes,
} from "./StudyMaterialTypeSelector";
import {
  generateStudyMaterial,
  type StudyMaterialRequest,
  type StudyMaterialResponse,
  type StudyMaterialType,
} from "@/lib/ai";

interface AIStudyAssistantProps {
  courseSlug: string;
  lessonId?: string;
  lessonTitle?: string;
  courseTitle?: string;
  frameworkType?: string;
  educationLevelId?: number;
  learningAreaId?: number;
  strandId?: number;
  subStrandId?: number;
  institutionId?: number;
  userId?: string;
  className?: string;
}

export function AIStudyAssistant({
  courseSlug,
  lessonId,
  lessonTitle,
  courseTitle,
  frameworkType,
  educationLevelId,
  learningAreaId,
  strandId,
  subStrandId,
  institutionId,
  userId,
  className,
}: AIStudyAssistantProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [material, setMaterial] = useState<StudyMaterialResponse | null>(null);
  const [materialType, setMaterialType] = useState("study_notes");
  const [materialTypes, setMaterialTypes] = useState<StudyMaterialType[]>([]);
  const [generationHistory, setGenerationHistory] = useState<
    StudyMaterialResponse[]
  >([]);
  const endRef = useRef<HTMLDivElement>(null);

  // Load material types on mount
  useEffect(() => {
    loadStudyMaterialTypes().then((t) => setMaterialTypes(t));
  }, []);

  const scrollToBottom = useCallback(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [material, generationHistory]);

  useEffect(() => {
    scrollToBottom();
  }, [material, generationHistory, scrollToBottom]);

  const handleGenerate = async () => {
    const topic = input.trim();
    if (!topic) return;
    setLoading(true);

    try {
      const res = await generateStudyMaterial({
        materialType: materialType,
        topic: topic,
        courseSlug: courseSlug,
        lessonId: lessonId,
        frameworkType: frameworkType,
        educationLevelId: educationLevelId,
        learningAreaId: learningAreaId,
        strandId: strandId,
        subStrandId: subStrandId,
        institutionId: institutionId,
      });

      setMaterial(res);
      setGenerationHistory((prev) => [res, ...prev.slice(0, 9)]);
    } catch {
      setMaterial({
        materialType: materialType,
        materialLabel: "Error",
        topic: topic,
        content:
          "Sorry, something went wrong generating study material. Please try again.",
        model: "error",
        sources: [],
        validation: {
          overall_result: "failed",
          confidence_score: 0,
          hallucination_risk: "high",
        },
        courseSlug: courseSlug,
        lessonId: lessonId,
        frameworkType: frameworkType,
        createdAt: new Date().toISOString(),
      });
    } finally {
      setLoading(false);
    }
  };

  const renderValidationBadge = (validation: any) => {
    if (!validation) return null;
    const result = validation.overall_result || "unknown";
    const risk = validation.hallucination_risk || "unknown";
    return (
      <div className="flex items-center gap-2 mt-2 px-3 py-1">
        <Badge
          variant={
            result === "passed"
              ? "default"
              : result === "warning"
              ? "secondary"
              : "destructive"
          }
          className="text-[10px] px-2 py-1"
        >
          {risk.toUpperCase()} RISK
        </Badge>
        <span className="text-[10px] text-[var(--muted-foreground)]">
          {validation.confidence_score}% confidence
        </span>
      </div>
    );
  };

  const renderSource = (source: any, index: number) => (
    <div key={index} className="flex items-start gap-1 mb-1">
      <span className="text-[9px] font-medium text-[var(--brand)]">
        [{index + 1}]
      </span>
      <span className="text-[9px] text-[var(--muted-foreground)]">
        {source.source_name}
        {source.framework_type ? ` (${source.framework_type})` : ""}
      </span>
    </div>
  );

  const renderMaterialCard = (m: StudyMaterialResponse) => (
    <div className="mb-4 p-4 rounded-xl border border-[var(--border)] bg-[var(--card)]">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-[var(--brand)]" />
          <span className="text-sm font-semibold text-[var(--foreground)]">
            {m.materialLabel}
          </span>
        </div>
        <span className="text-[10px] text-[var(--muted-foreground)]">
          {new Date(m.createdAt).toLocaleDateString()}
        </span>
      </div>
      <div className="mb-2">
        <p className="text-xs font-bold text-[var(--muted-foreground)] mb-1">
          Topic
        </p>
        <p className="text-sm text-[var(--foreground)]">{m.topic}</p>
      </div>
      <div className="prose prose-sm text-[var(--foreground)] mb-3">
        {m.content}
      </div>
      {renderValidationBadge(m.validation)}
      {m.sources && m.sources.length > 0 && (
        <div className="mt-3 pt-3 border-t border-[var(--border)]/50">
          <p className="text-[10px] font-bold text-[var(--muted-foreground)] mb-1">
            Sources
          </p>
          <div className="space-y-1">
            {m.sources.map((source: any, index: number) =>
              renderSource(source, index)
            )}
          </div>
        </div>
      )}
      <div className="mt-3 flex items-center gap-2">
        <button
          onClick={() => {
            navigator.clipboard.writeText(m.content);
          }}
          className="flex items-center gap-1 p-1.5 hover:bg-[var(--muted)]/50 rounded rounded-[6px] transition text-[var(--muted-foreground)]"
          title="Copy"
        >
          <Copy className="h-3 w-3" />
        </button>
        <button
          onClick={() => setInput(m.topic)}
          className="flex items-center gap-1 p-1.5 hover:bg-[var(--brand)]/10 rounded rounded-[6px] transition text-[var(--brand)]"
          title="Regenerate with same topic"
        >
          <Activity className="h-3 w-3" />
        </button>
      </div>
    </div>
  );

  if (!open) return null;

  return (
    <div className={className}>
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3 bg-[var(--card)]">
          <div className="flex items-center gap-3">
            <BookOpen className="h-5 w-5 text-[var(--brand)]" />
            <div>
              <h3 className="text-sm font-bold text-[var(--foreground)]">
                AI Study Assistant
              </h3>
              <p className="text-[10px] text-[var(--muted-foreground)]">
                Generate study materials from your course content
              </p>
            </div>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="p-1.5 hover:bg-[var(--muted)]/50 rounded rounded-[6px] transition"
            aria-label="Close"
          >
            <Bot className="h-4 w-4" />
          </button>
        </div>

        {/* Material Type Selector */}
        <div className="p-3">
          <StudyMaterialTypeSelector
            onTypeSelect={setMaterialType}
            currentType={materialType}
            className="w-full"
          />
        </div>

        {/* Input Area */}
        <div className="border-t border-[var(--border)] p-3 bg-[var(--card)]">
          <div className="flex items-center gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
              placeholder="Enter a topic (e.g., Photosynthesis, Algebra, World War II)"
              className="flex-1 rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[var(--brand)]"
              disabled={loading}
            />
            <Button
              size="sm"
              onClick={handleGenerate}
              disabled={loading || !input.trim()}
              className="px-3"
            >
              <Activity size={14} />
            </Button>
          </div>
        </div>

        {/* Generated Material */}
        <div className="flex-1 overflow-y-auto p-3 space-y-3">
          {material && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-300">
              {renderMaterialCard(material)}
            </div>
          )}
          {loading && !material && (
            <div className="flex items-center justify-center py-8">
              <Loader2 size={14} className="animate-spin" />
              <span className="ml-2 text-[var(--muted-foreground)]">
                Generating study material...
              </span>
            </div>
          )}
          {!material && !loading && (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Activity className="h-10 w-10 text-[var(--muted-foreground)] mb-2" />
              <p className="text-sm text-[var(--muted-foreground)]">
                Enter a topic to generate study material
              </p>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Generation History */}
        {generationHistory.length > 1 && (
          <div className="border-t border-[var(--border)]/50 p-3 bg-[var(--muted)]/10">
            <p className="text-[10px] font-bold text-[var(--muted-foreground)] mb-2">
              Recent Generations
            </p>
            <div className="space-y-1 max-h-32 overflow-y-auto">
              {generationHistory.slice(1).slice(0, 5).map((m, i) => (
                <button
                  key={i}
                  onClick={() => setMaterial(m)}
                  className="flex items-center justify-between p-2 rounded-[6px] hover:bg-[var(--muted)]/20 text-left transition"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-[var(--foreground)] truncate">
                      {m.materialLabel}
                    </p>
                    <p className="text-[9px] text-[var(--muted-foreground)] truncate">
                      {m.topic}
                    </p>
                  </div>
                  <Badge variant="secondary" className="text-[9px]">
                    {m.materialType}
                  </Badge>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
