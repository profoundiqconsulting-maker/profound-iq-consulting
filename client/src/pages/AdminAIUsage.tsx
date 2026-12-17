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
  BarChart3,
  CreditCard,
  Users,
  Clock,
} from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";

export default function AdminAIUsage() {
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
    <DashboardLayout title="AI Analytics">
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]">
              AI Analytics
            </h1>
            <p className="text-[var(--muted-foreground)]">
              Track AI tutor usage, token consumption, and estimated costs.
            </p>
          </div>
          <Button variant="outline">Export Report</Button>
        </div>

        <Separator />

        {/* Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6 pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[var(--muted-foreground)] text-sm">
                    AI Sessions
                  </p>
                  <p className="text-2xl font-bold">0</p>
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
                    Total Tokens
                  </p>
                  <p className="text-2xl font-bold">0</p>
                </div>
                <CreditCard className="h-6 w-6 text-[var(--muted-foreground)]" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[var(--muted-foreground)] text-sm">
                    Active Users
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
                    Est. Cost (USD)
                  </p>
                  <p className="text-2xl font-bold">$0.00</p>
                </div>
                <Clock className="h-6 w-6 text-[var(--muted-foreground)]" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Usage by Model */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Usage by Model</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-3">
              <div className="flex items-center justify-between py-2 border-b border-[var(--border)]/50 last:border-0">
                <span className="text-sm text-[var(--muted-foreground)]">
                  gpt-4o-mini
                </span>
                <span className="text-sm text-[var(--foreground)]">0 tokens</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
