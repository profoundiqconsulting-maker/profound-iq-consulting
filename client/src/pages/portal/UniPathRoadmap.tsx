/* Profound IQ — Senior Portal UniPath Roadmap */
import { useEffect, useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SeniorMilestoneStepper } from "@/components/SeniorMilestoneStepper";
import { SeniorAnalyticsDashboard } from "@/components/SeniorAnalyticsDashboard";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { SiteNavigation } from "@/components/SiteNavigation";
import {
  Home,
  BookOpen,
  Calculator,
  GraduationCap,
  Brain,
  University,
  FileText,
  Award,
  CheckCircle2,
  Lock,
  ArrowRight,
  ChevronRight,
  Play,
} from "lucide-react";
import { Link, useLocation } from "wouter";
import {
  getSeniorResumePath,
  seniorLastMilestoneStorageKey,
} from "@/lib/seniorResume";

const MILESTONES = [
  {
    id: 1,
    key: "introduction",
    title: "Introduction & Roadmap",
    subtitle: "Start your UniPath journey",
    icon: BookOpen,
    description:
      "Learn how the UniPath roadmap works and what to expect at each milestone.",
    priceKes: 100,
    route: "/portal/senior/introduction",
    lockedReason: "Pay KES 100 to unlock the roadmap.",
  },
  {
    id: 2,
    key: "kuccps-calculator",
    title: "KUCCPS Cluster Points",
    subtitle: "Calculate your cluster points",
    icon: Calculator,
    description:
      "Compatible with any exam system. Compute your KUCCPS cluster points and check programme eligibility.",
    priceKes: 0,
    route: "/portal/senior/cluster-points",
    lockedReason: "Complete the Introduction to unlock.",
  },
  {
    id: 3,
    key: "subject-matcher",
    title: "Subject Matcher",
    subtitle: "Match subjects to programmes",
    icon: GraduationCap,
    description:
      "Align your KCSE subjects with university programmes and career pathways.",
    priceKes: 0,
    route: "/portal/senior/subject-matcher",
    lockedReason: "Complete KUCCPS Cluster Points to unlock.",
  },
  {
    id: 4,
    key: "psychometric",
    title: "UniPath Psychometric Assessment",
    subtitle: "Discover your strengths",
    icon: Brain,
    description:
      "Complete the psychometric assessment to understand your cognitive profile, interests, and preferences.",
    priceKes: 0,
    route: "/portal/senior/psychometric",
    lockedReason: "Complete Subject Matcher to unlock.",
  },
  {
    id: 5,
    key: "university-match",
    title: "University Match",
    subtitle: "Find your best-fit university",
    icon: University,
    description:
      "Get matched to universities and programmes based on your profile, subjects, and interests.",
    priceKes: 0,
    route: "/portal/senior/university-match",
    lockedReason: "Complete the Psychometric Assessment to unlock.",
  },
  {
    id: 6,
    key: "reports-analytics",
    title: "Reports & Analytics",
    subtitle: "Review your progress",
    icon: FileText,
    description:
      "View your assessment reports, analytics, and download your psychometric PDF report.",
    priceKes: 0,
    route: "/portal/senior/analytics",
    lockedReason: "Complete University Match to unlock.",
  },
  {
    id: 7,
    key: "mentorship",
    title: "Pre-University Mentorship",
    subtitle: "Certificate programme",
    icon: Award,
    description:
      "A comprehensive course for senior students and freshers covering university life, leadership, interpersonal skills, mental health, communication, careers, and entrepreneurship. KES 3,999 in 3 installments.",
    priceKes: 3999,
    route: "/portal/senior/mentorship",
    lockedReason: "Complete Reports & Analytics to unlock.",
  },
] as const;

export default function UniPathRoadmap() {
  const { user, logout } = useAuth();
  const [location, navigate] = useLocation();
  const displayName = user?.name || "Student";
  const [profileOpen, setProfileOpen] = useState(false);

  const milestones = trpc.unipath.list.useQuery(undefined, {
    enabled: Boolean(user),
    retry: false,
  });

  const milestoneMap = new Map(
    (milestones.data ?? []).map(m => [m.milestone, m])
  );

  useEffect(() => {
    if (!user || milestones.isLoading || milestones.isError) return;
    if (
      new URLSearchParams(window.location.search).get("view") === "roadmap"
    ) {
      return;
    }
    const userKey =
      (user as { openId?: string; id?: string | number }).openId ??
      (user as { id?: string | number }).id ??
      user.email ??
      null;
    let lastPath: string | null = null;
    try {
      lastPath = localStorage.getItem(
        seniorLastMilestoneStorageKey(userKey ? String(userKey) : null),
      );
    } catch {
      return;
    }
    const target = getSeniorResumePath(milestones.data, lastPath);
    if (target) navigate(target, { replace: true });
  }, [user, milestones.data, milestones.isLoading, milestones.isError, navigate, location]);

  const completedCount = (milestones.data ?? []).filter(
    m => m.status === "completed"
  ).length;
  const paidCount = (milestones.data ?? []).filter(
    m => m.status === "paid"
  ).length;
  const progressPct = Math.round((completedCount / MILESTONES.length) * 100);

  const firstLocked = MILESTONES.find(
    m => !milestoneMap.get(m.id) || milestoneMap.get(m.id)?.status === "locked"
  );
  const nextMilestone = firstLocked?.id ?? MILESTONES.length;

  const canAccess = (id: number) => {
    const m = milestoneMap.get(id);
    if (!m) return id === 1;
    return m.status === "paid" || m.status === "completed";
  };

  const allPreviousCompleted = (id: number) =>
    MILESTONES.slice(0, id - 1).every(
      m => milestoneMap.get(m.id)?.status === "completed"
    );

  if (
    user &&
    milestones.isLoading &&
    new URLSearchParams(window.location.search).get("view") !== "roadmap"
  ) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#c9a34e]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      {!user && <SiteNavigation variant="public" />}
      <main className="container mx-auto px-4 py-8 sm:px-6 max-w-5xl">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#16243d]/10 bg-white text-[#16243d] hover:bg-[#f7f3e8]"
              aria-label="Home"
            >
              <Home className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-[#16243d]">
                🗺️ UniPath Roadmap
              </h1>
              <p className="mt-1 text-[#4a566a]">
                Welcome back, {displayName}. Progress through milestones in
                order.
              </p>
            </div>
          </div>
          <div className="relative">
            <button
              onClick={() => setProfileOpen(o => !o)}
              className="rounded-full border border-[#16243d]/20 bg-white px-3 py-1 text-sm text-[#16243d] hover:bg-[#f7f3e8]"
              aria-expanded={profileOpen}
              aria-haspopup="menu"
            >
              {displayName} • Senior School
            </button>
            {profileOpen && (
              <div
                className="absolute right-0 z-50 mt-2 w-48 rounded-lg border border-[#16243d]/10 bg-white p-2 shadow-lg"
                role="menu"
              >
                <p className="px-3 py-2 text-xs text-[#4a566a]">
                  {user?.email || "-"}
                </p>
                <Link
                  href="/dashboard/settings"
                  className="block w-full rounded px-3 py-2 text-left text-sm text-[#16243d] hover:bg-[#f7f3e8]"
                  role="menuitem"
                >
                  Edit Profile
                </Link>
                <button
                  onClick={() => {
                    if (confirm("Are you sure you want to log out?")) logout();
                  }}
                  className="w-full rounded px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                  role="menuitem"
                >
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>

        <SeniorMilestoneStepper />

        {/* Dashboard */}
        <SeniorAnalyticsDashboard />
      </main>
    </div>
  );
}
