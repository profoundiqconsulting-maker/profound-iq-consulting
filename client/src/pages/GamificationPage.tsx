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
  Trophy,
  Flame,
  Zap,
  Gift,
} from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";

export default function GamificationPage() {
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

  const badges = [
    { name: "First Lesson", icon: Zap, earned: true, points: 10 },
    { name: "Week Streak", icon: Flame, earned: false, points: 25 },
    { name: "Quiz Master", icon: Trophy, earned: false, points: 50 },
    { name: "Helper", icon: Gift, earned: false, points: 15 },
  ];

  return (
    <DashboardLayout title="Gamification">
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]">
              Gamification
            </h1>
            <p className="text-[var(--muted-foreground)]">
              Track your points, badges, and learning streaks.
            </p>
          </div>
          <Button variant="outline">Leaderboard</Button>
        </div>

        <Separator />

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6 pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[var(--muted-foreground)] text-sm">
                    Total Points
                  </p>
                  <p className="text-2xl font-bold">0</p>
                </div>
                <Trophy className="h-6 w-6 text-[#f59e0b]" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[var(--muted-foreground)] text-sm">
                    Current Streak
                  </p>
                  <p className="text-2xl font-bold">0 days</p>
                </div>
                <Flame className="h-6 w-6 text-[#ef4444]" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[var(--muted-foreground)] text-sm">
                    Badges Earned
                  </p>
                  <p className="text-2xl font-bold">1/4</p>
                </div>
                <Zap className="h-6 w-6 text-[#10b981]" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6 pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[var(--muted-foreground)] text-sm">
                    Rank
                  </p>
                  <p className="text-2xl font-bold">—</p>
                </div>
                <Gift className="h-6 w-6 text-[#8b5cf6]" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Badges */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Badges</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {badges.map((badge) => (
                <Card key={badge.name} className="p-4 text-center">
                  <div className="w-12 h-12 rounded-full bg-[var(--muted)]/20 flex items-center justify-center mx-auto mb-3">
                    <badge.icon className="h-6 w-6" />
                  </div>
                  <p className="text-sm font-medium text-[var(--foreground)]">
                    {badge.name}
                  </p>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    +{badge.points} pts
                  </p>
                  <span className="inline-block mt-2 px-2 py-1 rounded text-[10px] font-medium">
                    {badge.earned ? "Earned" : "Locked"}
                  </span>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
