/* Profound IQ — UniPath Milestone Route Guard */
import { useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { Lock } from "lucide-react";

type MilestoneGuardProps = {
  milestone: number;
  children: React.ReactNode;
};

export function MilestoneGuard({ milestone, children }: MilestoneGuardProps) {
  const { user } = useAuth();
  const state = trpc.unipath.getState.useQuery(undefined, {
    enabled: Boolean(user),
    retry: false,
  });

  useEffect(() => {
    if (!user || state.isLoading || !state.data) return;
    const m = state.data.milestones.find(m => m.milestone === milestone);
    const isLocked = !m || m.status === "locked";
    const previousCompleted = state.data.milestones.every(
      m => m.milestone < milestone && m.status === "completed"
    );
    if (isLocked && !previousCompleted) {
      window.location.href = "/portal/senior?view=roadmap";
    }
  }, [user, state.data, milestone, state.isLoading]);

  if (state.isLoading || !state.data) {
    return null;
  }

  const m = state.data.milestones.find(m => m.milestone === milestone);
  const isLocked = !m || m.status === "locked";
  const previousCompleted = state.data.milestones.every(
    m => m.milestone < milestone && m.status === "completed"
  );

  if (isLocked && !previousCompleted) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center">
        <div className="text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full border-[#16243d]/10 mb-4">
            <Lock className="h-8 w-8 text-[#4a566a]" />
          </div>
          <h2 className="text-xl font-bold text-[#16243d] mb-2">
            Milestone Locked
          </h2>
          <p className="text-[#4a566a] mb-6">
            Complete the previous milestones before accessing milestone{" "}
            {milestone}.
          </p>
          <Link
            href="/portal/senior?view=roadmap"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#16243d] hover:text-[#c9a34e]"
          >
            Back to Roadmap
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

