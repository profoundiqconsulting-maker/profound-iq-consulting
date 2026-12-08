/* Profound IQ — Senior Portal UniPath Roadmap */
import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
import { Link } from "wouter";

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
    route: "/portal/senior/kuccps-calculator",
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
    route: "/courses/pre-university-mentorship",
    lockedReason: "Complete Reports & Analytics to unlock.",
  },
] as const;

export default function UniPathRoadmap() {
  const { user, logout } = useAuth();
  const displayName = user?.name || "Student";
  const [profileOpen, setProfileOpen] = useState(false);

  const milestones = trpc.unipath.list.useQuery(undefined, {
    enabled: Boolean(user),
    retry: false,
  });

  const milestoneMap = new Map(
    (milestones.data ?? []).map(m => [m.milestone, m])
  );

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

        {/* Progress bar */}
        <Card className="mb-6 p-5">
          <div className="mb-3 flex justify-between text-sm text-[#4a566a]">
            <span>UniPath Progress</span>
            <span>
              {completedCount} of {MILESTONES.length} milestones
            </span>
          </div>
          <Progress value={progressPct} className="h-2" />
          <div className="mt-2 flex justify-between text-xs text-[#4a566a]">
            <span>
              {paidCount} paid &nbsp;•&nbsp; {completedCount} completed
            </span>
            <span>Next: Milestone {nextMilestone}</span>
          </div>
        </Card>

        {/* Milestones grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MILESTONES.map((m, idx) => {
            const state = milestoneMap.get(m.id);
            const isLocked = !state || state.status === "locked";
            const isPaid = state?.status === "paid";
            const isCompleted = state?.status === "completed";
            const isCurrent = m.id === nextMilestone && !isCompleted;
            const previousCompleted = allPreviousCompleted(m.id);
            const accessible = canAccess(m.id) || previousCompleted;

            return (
              <Card
                key={m.id}
                className={`p-5 rounded-xl border transition-all ${
                  isCompleted
                    ? "border-[#2d6a4f] bg-[#2d6a4f]/10"
                    : isCurrent
                      ? "border-[#c9a34e] bg-[#c9a34e]/10"
                      : isLocked
                        ? "border-[#16243d]/10 bg-white/50"
                        : "border-[#16243d]/10"
                }`}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full ${
                      isCompleted
                        ? "bg-[#2d6a4f] text-white"
                        : isCurrent
                          ? "bg-[#c9a34e] text-[#16243d]"
                          : isLocked
                            ? "bg-[#16243d]/10 text-[#16243d]"
                            : "bg-[#16243d]/10 text-[#16243d]"
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <m.icon className="h-5 w-5" />
                    )}
                  </div>
                  <span
                    className={`text-xs font-semibold tracking-wider ${
                      isCompleted
                        ? "text-[#2d6a4f]"
                        : isLocked
                          ? "text-[#4a566a]"
                          : "text-[#16243d]"
                    }`}
                  >
                    MILESTONE {m.id}
                  </span>
                </div>
                <h3
                  className={`font-bold text-lg mb-1 ${
                    isCompleted ? "text-[#2d6a4f]" : "text-[#16243d]"
                  }`}
                >
                  {m.title}
                </h3>
                <p className="text-xs text-[#4a566a] mb-3">{m.subtitle}</p>
                <p className="text-sm text-[#4a566a] mb-4 line-clamp-2">
                  {m.description}
                </p>
                <div className="mt-auto pt-4 space-y-2">
                  {isCompleted ? (
                    <Badge className="w-full" variant="default">
                      ✅ Completed
                    </Badge>
                  ) : isPaid ? (
                    <Button
                      onClick={() => {
                        window.location.href = m.route;
                      }}
                      disabled={!previousCompleted}
                      className="w-full text-sm bg-[#c9a34e] text-[#16243d] hover:bg-[#b2701e]"
                    >
                      {previousCompleted
                        ? "Continue"
                        : "Complete previous first"}
                    </Button>
                  ) : isLocked || !accessible ? (
                    <Button
                      variant="outline"
                      disabled
                      className="w-full text-sm"
                    >
                      🔒 {m.lockedReason}
                    </Button>
                  ) : (
                    <Button
                      onClick={() => {
                        window.location.href = m.route;
                      }}
                      className={`w-full text-sm ${
                        m.priceKes > 0
                          ? "bg-[#c9a34e] text-[#16243d] hover:bg-[#b2701e]"
                          : "bg-[#16243d] text-white hover:bg-[#0f1a33]"
                      }`}
                    >
                      {m.priceKes > 0
                        ? `Pay KES ${m.priceKes} & Start`
                        : "Start"}
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>

        {/* Footer note */}
        <div className="mt-8 p-4 rounded-lg border border-[#16243d]/10 bg-[#f7f3e8]/30 text-sm text-[#4a566a]">
          <p className="font-semibold text-[#16243d] mb-1">How it works</p>
          <p className="mb-2">
            Milestones unlock sequentially. Complete and pay for each milestone
            before the next one becomes available. Your progress is saved
            automatically.
          </p>
          {nextMilestone <= MILESTONES.length && (
            <p>
              <strong>Next step:</strong> {MILESTONES[nextMilestone - 1].title}
              {MILESTONES[nextMilestone - 1].priceKes > 0
                ? ` (KES ${MILESTONES[nextMilestone - 1].priceKes} payment required)`
                : ""}
              .
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
