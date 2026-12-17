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
import { Loader2 } from "lucide-react";
import {
  BarChart3,
  AlertTriangle,
  Users,
  Lightbulb,
} from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";

export default function TeachingIntelligence() {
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
    <DashboardLayout title="Teaching Intelligence Studio">
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]">
              Teaching Intelligence Studio
            </h1>
            <p className="text-[var(--muted-foreground)]">
              View class analytics, identify at-risk learners, and get
              AI-generated teaching insights.
            </p>
          </div>
          <Button variant="brand">View All Insights</Button>
        </div>

        <Separator />

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6 pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[var(--muted-foreground)] text-sm">
                    Classes
                  </p>
                  <p className="text-2xl font-bold">0</p>
                </div>
                <Users className="h-6 w-6 text-[var(--muted-foreground)]" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[var(--muted-foreground)] text-sm">
                    At-Risk Learners
                  </p>
                  <p className="text-2xl font-bold">0</p>
                </div>
                <AlertTriangle className="h-6 w-6 text-[#ef4444]" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[var(--muted-foreground)] text-sm">
                    Avg. Class Mastery
                  </p>
                  <p className="text-2xl font-bold">—%</p>
                </div>
                <BarChart3 className="h-6 w-6 text-[var(--muted-foreground)]" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[var(--muted-foreground)] text-sm">
                    Interventions
                  </p>
                  <p className="text-2xl font-bold">0</p>
                </div>
                <Lightbulb className="h-6 w-6 text-[#f59e0b]" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Insights */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">AI Teaching Insights</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <p className="text-[var(--muted-foreground)] text-sm">
              No insights yet. Assess learners to generate AI-powered teaching
              recommendations.
            </p>
          </CardContent>
        </Card>

        {/* Intervention Form */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Flag Intervention</CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-4">
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs text-[var(--muted-foreground)]">Learner ID</label>
                <Input placeholder="Enter learner open ID" />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[var(--muted-foreground)]">Competency</label>
                <Input placeholder="e.g., math_algebra_01" />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-[var(--muted-foreground)]">Notes</label>
                <Textarea placeholder="Why does this learner need intervention?" rows={3} />
              </div>
              <Button variant="outline">Flag for Intervention</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
