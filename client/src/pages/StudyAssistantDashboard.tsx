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
  FileText,
  GraduationCap,
  Clock,
  List,
} from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { AIStudyAssistant } from "@/components/AIStudyAssistant";

export default function StudyAssistantDashboard() {
  const { user, isAuthenticated, loading: authLoading } = useAuth({
    redirectOnUnauthenticated: true,
  });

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
    <DashboardLayout title="AI Study Assistant">
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]">
              AI Study Assistant
            </h1>
            <p className="text-[var(--muted-foreground)]">
              Generate study notes, summaries, flashcards, revision questions,
              and more from your course content.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="brand"
              className="flex items-center gap-2"
            >
              <BookOpen className="h-4 w-4" />
              Start Generating
            </Button>
          </div>
        </div>

        <Separator />

        <div className="space-y-6">
          {/* Study Material Types */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Generate Study Material</CardTitle>
              <CardDescription>
                Select a material type, enter a topic, and generate
                curriculum-aligned study content.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0 space-y-4">
              <AIStudyAssistant
                courseSlug=""
                lessonId=""
                lessonTitle=""
                courseTitle=""
              />
            </CardContent>
          </Card>

          {/* Quick Guide */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Available Study Materials</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="p-4 border-l-2 border-l-[var(--brand)]">
                  <CardTitle className="text-xs font-semibold mb-1">
                    Study Notes
                  </CardTitle>
                  <CardDescription className="text-[10px]">
                    Comprehensive notes organized by topic and learning outcome.
                  </CardDescription>
                </Card>
                <Card className="p-4 border-l-2 border-l-[#3b82f6]">
                  <CardTitle className="text-xs font-semibold mb-1">
                    Summary
                  </CardTitle>
                  <CardDescription className="text-[10px]">
                    Concise summary of key points from course content.
                  </CardDescription>
                </Card>
                <Card className="p-4 border-l-2 border-l-[#10b981]">
                  <CardTitle className="text-xs font-semibold mb-1">
                    Flashcards
                  </CardTitle>
                  <CardDescription className="text-[10px]">
                    Q&A flashcards for active recall practice.
                  </CardDescription>
                </Card>
                <Card className="p-4 border-l-2 border-l-[#f59e0b]">
                  <CardTitle className="text-xs font-semibold mb-1">
                    Revision Questions
                  </CardTitle>
                  <CardDescription className="text-[10px]">
                    Practice questions ranging from easy to challenging.
                  </CardDescription>
                </Card>
                <Card className="p-4 border-l-2 border-l-[#8b5cf6]">
                  <CardTitle className="text-xs font-semibold mb-1">
                    Concept Comparisons
                  </CardTitle>
                  <CardDescription className="text-[10px]">
                    Compare and contrast related concepts.
                  </CardDescription>
                </Card>
                <Card className="p-4 border-l-2 border-l-[#ec4899]">
                  <CardTitle className="text-xs font-semibold mb-1">
                    Practice Activities
                  </CardTitle>
                  <CardDescription className="text-[10px]">
                    Hands-on exercises and activities for skill building.
                  </CardDescription>
                </Card>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
