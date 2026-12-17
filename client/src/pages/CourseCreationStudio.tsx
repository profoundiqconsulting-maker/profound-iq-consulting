"use client";

import { useAuth } from "@/_core/hooks/useAuth";
import { Loader2 } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { CourseCreationWizard } from "@/components/CourseCreationWizard";
import { SalesPageGenerator } from "@/components/SalesPageGenerator";
import { CourseAnalyticsDashboard } from "@/components/CourseAnalyticsDashboard";
import { VersionControl } from "@/components/VersionControl";

export default function CourseCreationStudio() {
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
    <DashboardLayout title="AI Course Creation Studio">
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]">
              Course Creation & Commercialization Studio
            </h1>
            <p className="text-[var(--muted-foreground)]">
              Create, generate, review, and publish commercially viable courses
              through the existing LMS.
            </p>
          </div>
        </div>

        <CourseCreationWizard />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <SalesPageGenerator projectId={0} className="lg:col-span-2" />
          <div className="lg:col-span-1">
            <VersionControl projectId={0} />
          </div>
        </div>

        <CourseAnalyticsDashboard projectId={0} courseSlug="" />
      </div>
    </DashboardLayout>
  );
}
