"use client";

import { useAuth } from "@/_core/hooks/useAuth";
import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { DashboardHero, Section } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { AITutorWidget } from "@/components/AITutorWidget";

export default function DashboardAITutor() {
  const { user, isAuthenticated, loading: authLoading } = useAuth({
    redirectOnUnauthenticated: true,
  });
  const [openSessionId, setOpenSessionId] = useState<number | null>(null);

  if (authLoading) {
    return (
      <DashboardLayout role="user" title="AI Course Tutor">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-[var(--brand)]" />
        </div>
      </DashboardLayout>
    );
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <DashboardLayout title="AI Course Tutor">
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--fg)]">AI Course Tutor</h1>
            <p className="text-[var(--muted-foreground)]">
              Ask questions about your lessons, get explanations, and track your learning.
            </p>
          </div>
          <Button variant="brand" onClick={() => setOpenSessionId(null)}>
            New Conversation
          </Button>
        </div>

        <Separator />

        {/* Quick Actions */}
        <div className="grid gap-6 sm:grid-cols-3 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Explain a Concept</CardTitle>
              <CardDescription className="text-[10px] text-[var(--muted-foreground)]">
                Get help understanding difficult topics from your lessons.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <Button variant="outline" className="w-full" onClick={() => setOpenSessionId(0)}>
                Start Explaining
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Practice Quiz</CardTitle>
              <CardDescription className="text-[10px] text-[var(--muted-foreground)]">
                Test your knowledge with AI-generated practice questions.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <Button variant="outline" className="w-full">
                Generate Quiz
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Summarize Lesson</CardTitle>
              <CardDescription className="text-[10px] text-[var(--muted-foreground)]">
                Get concise summaries of your course materials.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <Button variant="outline" className="w-full">
                Summarize
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* AI Tutor Widget (embedded) */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Tutor Chat</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="h-[600px] border border-[var(--border)] rounded-lg">
              <AITutorWidget
                lessonContext={{
                  courseSlug: "general",
                  lessonId: "general",
                  lessonTitle: "General Tutoring",
                  courseTitle: "Profound IQ AI Tutor",
                }}
                userId={user.openId}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
