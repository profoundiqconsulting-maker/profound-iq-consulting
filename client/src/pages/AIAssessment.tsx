import { useAuth } from "@/_core/hooks/useAuth";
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
import { Loader2 } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";

export default function AIAssessment() {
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

  const handleSubmit = async () => {
    // TODO: Submit assessment evidence to API
  };

  return (
    <DashboardLayout title="AI Assessment">
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]">
              AI Assessment Engine
            </h1>
            <p className="text-[var(--muted-foreground)]">
              Submit your work for AI-assisted assessment and receive personalised
              feedback on your competencies.
            </p>
          </div>
          <Button variant="brand" onClick={handleSubmit}>
            Submit Evidence
          </Button>
        </div>

        <Separator />

        {/* Submit Evidence */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Submit Assessment Evidence</CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-4">
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-[var(--muted-foreground)]">Assessment Type</label>
                  <Input placeholder="e.g., formative, summative, practice" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-[var(--muted-foreground)]">Competency ID</label>
                  <Input placeholder="e.g., math_algebra_01" />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[var(--muted-foreground)]">Evidence / Work Submitted</label>
                <Textarea placeholder="Describe your work, upload links, or paste content..." rows={6} />
              </div>
              <Button variant="outline" onClick={handleSubmit}>
                Submit for AI Assessment
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Assessment History */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Assessment History</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-[var(--muted-foreground)] text-sm">
              No assessments yet. Submit your first piece of evidence.
            </p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
