import { useEffect } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";

export default function VerifyPayment() {
  const params = new URLSearchParams(window.location.search);
  const milestone = Number(params.get("milestone"));
  const milestoneRoutes: Record<number, string> = {
    1: "/portal/senior/cluster-points",
    2: "/portal/senior/subject-matcher",
    3: "/portal/senior/psychometric",
    4: "/portal/senior/university-match",
    5: "/portal/senior/progress",
    6: "/portal/senior/mentorship",
  };
  const target = milestoneRoutes[milestone] ?? "/portal/senior";

  // Immediate redirect
  window.location.replace(target);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg)]">
      <Card className="p-8 text-center">
        <p className="text-lg font-semibold">Redirecting…</p>
      </Card>
    </div>
  );
}
