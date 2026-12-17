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
  MessageCircle,
  BookOpen,
  GraduationCap,
  Clock,
  List,
} from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { AITutorChat } from "@/components/AITutorChat";

export default function AITutorDashboard() {
  const { user, isAuthenticated, loading: authLoading } = useAuth({
    redirectOnUnauthenticated: true,
  });
  const [activeView, setActiveView] = useState("chat");
  const [sessions, setSessions] = useState<any[]>([]);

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

  const loadSessions = async () => {
    try {
      const res = await fetch("/api/v1/ai-tutor/personal/sessions", {
        method: "GET",
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        setSessions(data);
      }
    } catch {
      // Silent fail
    }
  };

  return (
    <DashboardLayout title="AI Personal Tutor">
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]">
              AI Personal Tutor
            </h1>
            <p className="text-[var(--muted-foreground)]">
              Your personal AI learning assistant. Get help with any lesson,
              concept, or subject across CBE, CBET, and University curricula.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="brand"
              onClick={() => setActiveView("chat")}
              className="flex items-center gap-2"
            >
              <MessageCircle className="h-4 w-4" />
              Start New Conversation
            </Button>
          </div>
        </div>

        <Separator />

        {activeView === "chat" && (
          <div className="space-y-6">
            {/* Session selector */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-semibold">Recent Sessions</CardTitle>
              </CardHeader>
              <CardContent className="pt-0 space-y-2">
                {sessions.length === 0 ? (
                  <div className="flex items-center justify-center py-8">
                    <p className="text-[var(--muted-foreground)] text-sm">
                      No tutoring sessions yet. Start a new conversation from any
                      lesson page or click "Start New Conversation" above.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {sessions.slice(0, 5).map((session) => (
                      <div
                        key={session.sessionId}
                        className="flex items-center justify-between p-3 rounded-lg border border-[var(--border)]/50 hover:bg-[var(--muted)]/20 transition cursor-pointer"
                        onClick={() => {
                          // Navigate to course player with this session context
                          const { courseSlug, lessonId } = session.lessonContext || {};
                          if (courseSlug) {
                            window.location.href = `/courses/${courseSlug}/player?lesson=${lessonId}`;
                          }
                        }}
                      >
                        <div className="flex items-center gap-3">
                          <BookOpen className="h-5 w-5 text-[var(--muted-foreground)]" />
                          <div>
                            <p className="text-sm font-medium text-[var(--foreground)]">
                              {session.title}
                            </p>
                            <p className="text-[10px] text-[var(--muted-foreground)]">
                              {session.mode_label || "Tutoring"} •
                              {new Date(session.updated_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <Badge variant="secondary" className="text-[10px]">
                          {session.mode}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Start */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-semibold">Quick Start</CardTitle>
              </CardHeader>
              <CardContent className="pt-0 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="p-4 border-l-2 border-l-[var(--brand)]">
                    <CardTitle className="text-xs font-semibold mb-1">
                      Explain a Concept
                    </CardTitle>
                    <CardDescription className="text-[10px]">
                      Break down difficult topics into simple parts.
                    </CardDescription>
                  </Card>
                  <Card className="p-4 border-l-2 border-l-[#3b82f6]">
                    <CardTitle className="text-xs font-semibold mb-1">
                      Test Understanding
                    </CardTitle>
                    <CardDescription className="text-[10px]">
                      Check your comprehension with quiz questions.
                    </CardDescription>
                  </Card>
                  <Card className="p-4 border-l-2 border-l-[#10b981]">
                    <CardTitle className="text-xs font-semibold mb-1">
                      Prepare for Exams
                    </CardTitle>
                    <CardDescription className="text-[10px]">
                      Exam-focused review and practice.
                    </CardDescription>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeView === "sessions" && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-semibold">All Sessions</CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[var(--border)]">
                        <th className="pb-2 text-[var(--muted-foreground)] font-medium">
                          Session
                        </th>
                        <th className="pb-2 text-[var(--muted-foreground)] font-medium">
                          Mode
                        </th>
                        <th className="pb-2 text-[var(--muted-foreground)] font-medium">
                          Course
                        </th>
                        <th className="pb-2 text-[var(--muted-foreground)] font-medium">
                          Updated
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {sessions.length === 0 ? (
                        <tr>
                          <td className="py-4 text-center text-[var(--muted-foreground)]" colSpan={4}>
                            No sessions found
                          </td>
                        </tr>
                      ) : (
                        sessions.map((s) => (
                          <tr
                            key={s.sessionId}
                            className="border-b border-[var(--border)]/50 hover:bg-[var(--muted)]/20 cursor-pointer"
                            onClick={() => {
                              const { courseSlug, lessonId } =
                                s.lessonContext || {};
                              if (courseSlug) {
                                window.location.href = `/courses/${courseSlug}/player?lesson=${lessonId}`;
                              }
                            }}
                          >
                            <td className="py-3 text-[var(--foreground)]">
                              {s.title}
                            </td>
                            <td className="py-3 text-[var(--muted-foreground)]">
                              <Badge variant="secondary" className="text-[10px]">
                                {s.mode_label || s.mode}
                              </Badge>
                            </td>
                            <td className="py-3 text-[var(--muted-foreground)]">
                              {s.lessonContext?.courseSlug || "—"}
                            </td>
                            <td className="py-3 text-[var(--muted-foreground)]">
                              {new Date(s.updated_at).toLocaleDateString()}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
