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
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import {
  generateSchemeOfWork,
  getSchemesOfWork,
  type SchemeOfWorkResponse,
} from "@/lib/ai";

interface SchemeOfWorkGeneratorProps {
  className?: string;
}

const frameworkTypes = [
  { value: "CBE", label: "CBE (Competency-Based Education)" },
  { value: "CBET", label: "CBET (TVET)" },
  { value: "UNIVERSITY", label: "University Higher Education" },
];

export function SchemeOfWorkGenerator({ className }: SchemeOfWorkGeneratorProps) {
  const [frameworkType, setFrameworkType] = useState<string>("CBE");
  const [academicYear, setAcademicYear] = useState<string>("");
  const [termOrSemester, setTermOrSemester] = useState<string>("");
  const [teachingWeeks, setTeachingWeeks] = useState<number>(0);
  const [lessonsPerWeek, setLessonsPerWeek] = useState<number>(0);
  const [schemeName, setSchemeName] = useState<string>("");
  const [generating, setGenerating] = useState(false);
  const [schemes, setSchemes] = useState<SchemeOfWorkResponse[]>([]);
  const [error, setError] = useState<string | null>(null);

  const loadSchemes = async () => {
    try {
      const result = await getSchemesOfWork(frameworkType);
      setSchemes(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load schemes");
    }
  };

  useEffect(() => {
    loadSchemes();
  }, [frameworkType]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!schemeName.trim() || !academicYear.trim() || !termOrSemester.trim()) {
      setError("Please fill in all required fields");
      return;
    }

    setGenerating(true);
    setError(null);

    try {
      const result = await generateSchemeOfWork({
        framework_type: frameworkType,
        framework_version_id: undefined,
        country_id: undefined,
        education_level_id: undefined,
        learning_area_id: undefined,
        senior_school_pathway_id: undefined,
        strand_id: undefined,
        sub_strand_id: undefined,
        competency_id: undefined,
        scheme_name: schemeName,
        academic_year: academicYear,
        term_or_semester: termOrSemester,
        teaching_weeks: teachingWeeks,
        lessons_per_week: lessonsPerWeek,
        start_date: undefined,
        end_date: undefined,
      });
      setSchemes([result, ...schemes]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate scheme");
    } finally {
      setGenerating(false);
    }
  };

  if (generating) {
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
        <CardTitle className="text-sm font-semibold">Scheme of Work Generator</CardTitle>
        <CardDescription className="text-[10px]">
          Generate AI-powered curriculum-aligned schemes of work.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-0 space-y-3">
        <form onSubmit={handleGenerate} className="space-y-3">
          <Input
            placeholder="Scheme Name"
            value={schemeName}
            onChange={(e) => setSchemeName(e.target.value)}
          />
          <Input
            placeholder="Academic Year"
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value)}
          />
          <Input
            placeholder="Term/Semester"
            value={termOrSemester}
            onChange={(e) => setTermOrSemester(e.target.value)}
          />
          <Input
            type="number"
            placeholder="Teaching Weeks"
            value={teachingWeeks.toString()}
            onChange={(e) => setTeachingWeeks(parseInt(e.target.value) || 0)}
          />
          <Input
            type="number"
            placeholder="Lessons/Week"
            value={lessonsPerWeek.toString()}
            onChange={(e) => setLessonsPerWeek(parseInt(e.target.value) || 0)}
          />
          <Button type="submit" variant="brand" className="w-full" disabled={generating}>
            {generating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-1" />
                Generating Scheme...
              </>
            ) : (
              "Generate Scheme of Work"
              )}
          </Button>
          {error && (
            <span className="text-[10px] text-red-500">{error}</span>
          )}
        </form>

        <Separator />

        <div className="space-y-2">
          <CardTitle className="text-sm font-medium">Existing Schemes</CardTitle>
          {schemes.length === 0 ? (
            <div className="text-center py-4 text-[var(--muted-foreground)]">
              No schemes generated yet.
            </div>
          ) : null}
          {schemes.length > 0 ? (
            <div className="space-y-1">
              {schemes.map((scheme) => (
                <div
                  key={scheme.scheme_id}
                  className="flex items-center justify-between p-3 rounded-lg border border-[var(--border)]/50 hover:bg-[var(--muted)]/20 cursor-pointer"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <p className="text-sm font-medium text-[var(--foreground)]">
                      {scheme.scheme_name}
                    </p>
                    <p className="text-[10px] text-[var(--muted-foreground)]">
                      {scheme.framework_type} • {scheme.academic_year} • {scheme.term_or_semester}
                    </p>
                  </div>
                  <Badge variant="secondary" className="text-[10px]">
                    {scheme.status}
                  </Badge>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
