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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";

const FRAMEWORK_TYPES = [
  { value: "CBE", label: "CBE — Competency-Based Education (Kenya)" },
  { value: "CBET", label: "CBET — TVET Competency-Based Training" },
  { value: "UNIVERSITY", label: "University / Higher Education" },
];

const SOURCE_CLASSIFICATIONS = [
  { value: "official", label: "Official Curriculum (KICD/TVETA/CDACC)" },
  { value: "institutional", label: "Institutional Material" },
  { value: "teacher", label: "Teacher-Created" },
  { value: "ai_generated", label: "AI-Generated Supplementary" },
  { value: "learner", label: "Learner-Uploaded" },
];

export default function LessonGenerator() {
  const { user, isAuthenticated, loading: authLoading } = useAuth({
    redirectOnUnauthenticated: true,
  });
  const [topic, setTopic] = useState("");
  const [objectives, setObjectives] = useState("");
  const [courseSlug, setCourseSlug] = useState("");
  const [level, setLevel] = useState("beginner");
  const [countryCode, setCountryCode] = useState("KE");
  const [frameworkType, setFrameworkType] = useState("CBE");
  const [frameworkVersionId, setFrameworkVersionId] = useState("");
  const [educationLevelId, setEducationLevelId] = useState("");
  const [learningAreaId, setLearningAreaId] = useState("");
  const [strandId, setStrandId] = useState("");
  const [subStrandId, setSubStrandId] = useState("");
  const [learningOutcomeIds, setLearningOutcomeIds] = useState("");
  const [sourceClassification, setSourceClassification] = useState("ai_generated");
  const [generatedContent, setGeneratedContent] = useState<any>(null);
  const [generating, setGenerating] = useState(false);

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

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    setGenerating(true);
    try {
      const res = await fetch("/api/v1/ai-tutor/lessons/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          topic,
          objectives: objectives.split(",").map((o) => o.trim()).filter(Boolean),
          course_slug: courseSlug,
          level,
          duration_minutes: 30,
          country_code: countryCode || undefined,
          framework_type: frameworkType || undefined,
          framework_version_id: frameworkVersionId ? parseInt(frameworkVersionId) : undefined,
          education_level_id: educationLevelId ? parseInt(educationLevelId) : undefined,
          learning_area_id: learningAreaId ? parseInt(learningAreaId) : undefined,
          strand_id: strandId ? parseInt(strandId) : undefined,
          sub_strand_id: subStrandId ? parseInt(subStrandId) : undefined,
          learning_outcome_ids: learningOutcomeIds
            .split(",")
            .map((o) => o.trim())
            .filter(Boolean)
            .map((o) => parseInt(o)),
          source_classification: sourceClassification,
        }),
      });
      if (!res.ok) throw new Error("Generation failed");
      const data = await res.json();
      setGeneratedContent(data);
    } catch (err) {
      console.error(err);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <DashboardLayout title="AI Lesson Generator">
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]">
              AI Lesson Generator
            </h1>
            <p className="text-[var(--muted-foreground)]">
              Generate curriculum-aligned lesson content. Select the applicable
              framework, level, and learning outcomes before generating.
            </p>
          </div>
        </div>

        <Separator />

        {/* Curriculum Framework Context */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Curriculum Framework Context</CardTitle>
            <CardDescription>
              Identify the applicable country, framework, version, level, and
              learning outcomes before generating content (acceptance criteria).
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-[var(--muted-foreground)]">Country Code</label>
                <Input
                  placeholder="e.g., KE"
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[var(--muted-foreground)]">Framework Type</label>
                <Select value={frameworkType} onValueChange={setFrameworkType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FRAMEWORK_TYPES.map((f) => (
                      <SelectItem key={f.value} value={f.value}>
                        {f.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[var(--muted-foreground)]">Framework Version ID</label>
                <Input
                  placeholder="Version ID"
                  value={frameworkVersionId}
                  onChange={(e) => setFrameworkVersionId(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[var(--muted-foreground)]">Education Level ID</label>
                <Input
                  placeholder="Level ID"
                  value={educationLevelId}
                  onChange={(e) => setEducationLevelId(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[var(--muted-foreground)]">Learning Area ID</label>
                <Input
                  placeholder="Area ID"
                  value={learningAreaId}
                  onChange={(e) => setLearningAreaId(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[var(--muted-foreground)]">Strand ID</label>
                <Input
                  placeholder="Strand ID"
                  value={strandId}
                  onChange={(e) => setStrandId(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[var(--muted-foreground)]">Sub-Strand ID</label>
                <Input
                  placeholder="Sub-Strand ID"
                  value={subStrandId}
                  onChange={(e) => setSubStrandId(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[var(--muted-foreground)]">Source Classification</label>
                <Select value={sourceClassification} onValueChange={setSourceClassification}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SOURCE_CLASSIFICATIONS.map((s) => (
                      <SelectItem key={s.value} value={s.value}>
                        {s.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs text-[var(--muted-foreground)]">Learning Outcome IDs (comma-separated)</label>
              <Input
                placeholder="e.g., 1, 2, 3"
                value={learningOutcomeIds}
                onChange={(e) => setLearningOutcomeIds(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Lesson Details */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Lesson Details</CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-4">
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs text-[var(--muted-foreground)]">Topic</label>
                <Input
                  placeholder="e.g., Photosynthesis, Algebra, World War II"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[var(--muted-foreground)]">Course Slug</label>
                <Input
                  placeholder="e.g., biology-101"
                  value={courseSlug}
                  onChange={(e) => setCourseSlug(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[var(--muted-foreground)]">Level</label>
                <Input
                  placeholder="beginner, intermediate, advanced"
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[var(--muted-foreground)]">Learning Objectives (comma-separated)</label>
                <Textarea
                  placeholder="e.g., Understand the process, Identify key stages, Apply to real-world examples"
                  value={objectives}
                  onChange={(e) => setObjectives(e.target.value)}
                />
              </div>
              <Button
                variant="brand"
                onClick={handleGenerate}
                disabled={generating || !topic.trim()}
              >
                {generating ? "Generating..." : "Generate Lesson Content"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Generated Content Preview */}
        {generatedContent && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Generated Content</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[var(--muted-foreground)]">Framework</span>
                  <span className="text-sm text-[var(--foreground)]">
                    {generatedContent.curriculum_framework?.framework_type || "—"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[var(--muted-foreground)]">Country</span>
                  <span className="text-sm text-[var(--foreground)]">
                    {generatedContent.curriculum_framework?.country_code || "—"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[var(--muted-foreground)]">Outcome IDs</span>
                  <span className="text-sm text-[var(--foreground)]">
                    {generatedContent.curriculum_framework?.learning_outcome_ids?.join(", ") || "—"}
                  </span>
                </div>
              </div>
              <div className="bg-[var(--muted)]/20 p-4 rounded text-sm font-mono text-[var(--muted-foreground)] overflow-x-auto">
                {JSON.stringify(generatedContent.generated_content, null, 2)}
              </div>
          </CardContent>
        </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
