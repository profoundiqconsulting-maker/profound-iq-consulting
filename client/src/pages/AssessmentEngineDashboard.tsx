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
import { Loader2 } from "lucide-react";
import {
  BookOpen,
  GraduationCap,
  Clock,
  List,
  ShieldCheck,
  Plus,
  Target,
} from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { QuestionBankManager } from "@/components/QuestionBankManager";
import { AssessmentGenerator } from "@/components/AssessmentGenerator";
import { RemediationRecommendations } from "@/components/RemediationRecommendations";
import { MasteryDashboard } from "@/components/MasteryDashboard";

export default function AssessmentEngineDashboard() {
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
    <DashboardLayout title="AI Assessment Engine">
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]">
              AI Assessment Engine
            </h1>
            <p className="text-[var(--muted-foreground)]">
              Create AI-powered assessments, track mastery, and get personalized
              remediation recommendations.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="brand" onClick={() => setActiveView("generate")}>
              <Plus className="h-4 w-4" />
              Create Assessment
            </Button>
          </div>
        </div>

        <Separator />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Question Bank Management */}
          <div className="lg:col-span-1">
            <QuestionBankManager
              competencyId=""
              frameworkType="CBE"
            />
          </div>

          {/* Center Column - Assessment Generator */}
          <div className="lg:col-span-1">
            <AssessmentGenerator
              competencyId="competency_001"
              competencyCode="COMP_001"
              courseSlug="mathematics-101"
            />
          </div>

          {/* Right Column - Remediation Recommendations */}
          <div className="lg:col-span-1">
            <RemediationRecommendations
              competencyId="competency_001"
              competencyCode="COMP_001"
              currentScore={75}
              courseSlug="mathematics-101"
            />
          </div>
        </div>

        {/* Mastery Dashboard - Full Width */}
        <div className="mt-6">
          <MasteryDashboard />
        </div>
      </div>
    </DashboardLayout>
  );
}
