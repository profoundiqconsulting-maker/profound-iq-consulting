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
import { Loader2 } from "lucide-react";
import {
  BookOpen,
  GraduationCap,
  ClipboardList,
  FileText,
  Users,
  ShieldCheck,
  BarChart3,
} from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { SchemeOfWorkGenerator } from "@/components/SchemeOfWorkGenerator";
import { AssessmentGenerator } from "@/components/AssessmentGenerator";
import { RemediationRecommendations } from "@/components/RemediationRecommendations";
import { MasteryDashboard } from "@/components/MasteryDashboard";
import { DocumentUpload } from "@/components/DocumentUpload";
import { DocumentList } from "@/components/DocumentList";
import { DocumentQA } from "@/components/DocumentQA";

export default function TeachingStudioDashboard() {
  const { user, isAuthenticated, loading: authLoading } = useAuth({
    redirectOnUnauthenticated: true,
  });
  const [activeView, setActiveView] = useState("overview");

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

  return (
    <DashboardLayout title="AI Teaching Intelligence Studio">
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]">
              AI Teaching Intelligence Studio
            </h1>
            <p className="text-[var(--muted-foreground)]">
              Comprehensive AI-powered teaching support for CBE, CBET, and
              University curricula. Generate schemes of work, lesson plans,
              document tutoring, assessments, and rubrics with full
              traceability to curriculum outcomes.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="brand" onClick={() => setActiveView("scheme-of-work")}>
              <BookOpen className="h-4 w-4 mr-1" />
              Scheme of Work
            </Button>
          </div>
        </div>

        <Separator />

        {/* Studio Overview */}
        <div className="space-y-6">
          {/* Studio Modules Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card className="p-4 border-l-2 border-l-[var(--brand)] hover:border-[var(--brand)]/50 hover:shadow-md transition-colors cursor-pointer" onClick={() => setActiveView("scheme-of-work")}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold">Scheme of Work</CardTitle>
                <CardDescription className="text-[10px]">
                  Generate CBE, CBET, or University schemes of work with
                  strands, sub-strands, learning outcomes, and assessment.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <BookOpen className="h-6 w-6 text-[var(--brand)] mb-2" />
                <p className="text-xs text-[var(--muted-foreground)]">
                  Generate comprehensive schemes with weekly lessons,
                  learning outcomes, and assessment mapping.
                </p>
              </CardContent>
            </Card>

            <Card className="p-4 border-l-2 border-l-[#3b82f6] hover:border-[var(--brand)]/50 hover:shadow-md transition-colors cursor-pointer" onClick={() => setActiveView("lesson-plan")}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold">Lesson Plan Generator</CardTitle>
                <CardDescription className="text-[10px]">
                  Create AI-generated lesson plans with differentiated
                  instruction and learning objectives.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <GraduationCap className="h-6 w-6 text-[#3b82f6] mb-2" />
                <p className="text-xs text-[var(--muted-foreground)]">
                  Generate complete lesson plans with teacher activities,
                  learner activities, resources, and assessment.
                </p>
              </CardContent>
            </Card>

            <Card className="p-4 border-l-2 border-l-[#10b981] hover:border-[var(--brand)]/50 hover:shadow-md transition-colors cursor-pointer" onClick={() => setActiveView("document-tutor")}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold">Document Tutor</CardTitle>
                <CardDescription className="text-[10px]">
                  Upload and analyze documents with AI-powered Q&A and
                  content generation.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <FileText className="h-6 w-6 text-[#10b981] mb-2" />
                <p className="text-xs text-[var(--muted-foreground)]">
                  Upload PDFs, DOCX, or TXT documents and generate study
                  materials, quizzes, and summaries.
                </p>
              </CardContent>
            </Card>

            <Card className="p-4 border-l-2 border-l-[#f59e0b] hover:border-[var(--brand)]/50 hover:shadow-md transition-colors cursor-pointer" onClick={() => setActiveView("authentic-assessment")}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold">Authentic Assessment</CardTitle>
                <CardDescription className="text-[10px]">
                  Generate authentic assessments including projects,
                  portfolios, demonstrations, and capstone projects.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <ShieldCheck className="h-6 w-6 text-[#f59e0b] mb-2" />
                <p className="text-xs text-[var(--muted-foreground)]">
                  Create authentic assessments with rubrics, evidence
                  collection, and competency mapping.
                </p>
              </CardContent>
            </Card>

            <Card className="p-4 border-l-2 border-l-[#8b5cf6] hover:border-[var(--brand)]/50 hover:shadow-md transition-colors cursor-pointer" onClick={() => setActiveView("remediation")}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold">Remediation</CardTitle>
                <CardDescription className="text-[10px]">
                  Generate AI-powered remediation recommendations for
                  learners needing additional support.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <Users className="h-6 w-6 text-[#8b5cf6] mb-2" />
                <p className="text-xs text-[var(--muted-foreground)]">
                  Generate personalized remediation recommendations with
                  priority, resources, and estimated completion time.
                </p>
              </CardContent>
            </Card>

            <Card className="p-4 border-l-2 border-l-[#ec4899] hover:border-[var(--brand)]/50 hover:shadow-md transition-colors cursor-pointer" onClick={() => setActiveView("mastery")}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold">Mastery Tracking</CardTitle>
                <CardDescription className="text-[10px]">
                  Track learner mastery levels across competencies with
                  adaptive recommendations.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <BarChart3 className="h-6 w-6 text-[#ec4899] mb-2" />
                <p className="text-xs text-[var(--muted-foreground)]">
                  Track mastery levels across competencies with adaptive
                  recommendations and progress monitoring.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Active Module */}
        {activeView === "scheme-of-work" && (
          <SchemeOfWorkGenerator className="mt-4" />
        )}
        {activeView === "lesson-plan" && (
          <div className="mt-4">
            <h2 className="text-sm font-bold text-[var(--foreground)] mb-3">
              Lesson Plan Generator
            </h2>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setActiveView("overview")}
              >
                ← Back to Overview
              </Button>
            </div>
            <AssessmentGenerator
              competencyId="competency_001"
              competencyCode="COMP_001"
              courseSlug="mathematics-101"
            />
          </div>
        )}
        {activeView === "document-tutor" && (
          <div className="mt-4 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <DocumentUpload className="mb-4" />
            <DocumentQA documentId={1} documentName="Sample Document" documentType="pdf" />
          </div>
        )}
        {activeView === "authentic-assessment" && (
          <div className="mt-4">
            <h2 className="text-sm font-bold text-[var(--foreground)] mb-3">
              Authentic Assessment Studio
            </h2>
            <AssessmentGenerator
              competencyId="competency_001"
              competencyCode="COMP_001"
              courseSlug="mathematics-101"
            />
          </div>
        )}
        {activeView === "remediation" && (
          <div className="mt-4">
            <h2 className="text-sm font-bold text-[var(--foreground)] mb-3">
              Remediation Recommendations
            </h2>
            <RemediationRecommendations
              competencyId="competency_001"
              competencyCode="COMP_001"
              currentScore={75}
              courseSlug="mathematics-101"
            />
          </div>
        )}
        {activeView === "mastery" && (
          <div className="mt-4">
            <MasteryDashboard />
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
