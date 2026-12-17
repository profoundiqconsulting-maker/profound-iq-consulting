"use client";

import { useAuth } from "@/_core/hooks/useAuth";
import { Loader2 } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import PathwayGuidanceDashboard from "@/components/PathwayGuidanceDashboard";

export default function PathwayGuidance() {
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
    <DashboardLayout title="AI Pathway & Tertiary Guidance">
      <PathwayGuidanceDashboard />
    </DashboardLayout>
  );
}
