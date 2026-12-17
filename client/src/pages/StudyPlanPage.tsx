import { useAuth } from "@/_core/hooks/useAuth";
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import { Plus } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";

export default function StudyPlanPage() {
  const { user, isAuthenticated, loading: authLoading } = useAuth({
    redirectOnUnauthenticated: true,
  });
  const [newPlan, setNewPlan] = useState<string>("");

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

  const handleCreatePlan = () => {
    if (!newPlan.trim()) return;
    // TODO: Call API to create study plan
    setNewPlan("");
  };

  return (
    <DashboardLayout title="Study Planner">
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]">Study Planner</h1>
            <p className="text-[var(--muted-foreground)]">
              Create and manage your personalised study plans with AI assistance.
            </p>
          </div>
          <Button variant="brand" onClick={() => setNewPlan("")}>
            <Plus className="mr-2 h-4 w-4" /> New Plan
          </Button>
        </div>

        <Separator />

        {/* Create Study Plan */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Create New Study Plan</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-4">
              <Input
                placeholder="Course or topic (e.g., Mathematics, Physics)"
                value={newPlan}
                onChange={(e) => setNewPlan(e.target.value)}
              />
              <Button
                variant="outline"
                onClick={handleCreatePlan}
                disabled={!newPlan.trim()}
              >
                Generate AI Study Plan
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Existing Study Plans */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold">No active plans</CardTitle>
              <CardDescription>Create your first study plan to get started.</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-[var(--muted-foreground)] text-sm">
                Your AI-generated study plans will appear here.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Study Sessions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Recent Study Sessions</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-[var(--muted-foreground)] text-sm">
              No study sessions recorded yet. Start learning to track your progress.
            </p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
