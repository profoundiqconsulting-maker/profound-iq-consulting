/* Profound IQ — UniPath sequential-progression guard.
   A milestone page renders only when the milestone is unlocked:
   signed-in learners need the previous milestone completed (status
   paid/completed rows stay accessible; an enrolled Mentorship Course
   unlocks Milestone 7). Guests may only open Milestone 1; every other
   milestone shows a locked screen with a sign-in CTA and a link to the
   prerequisite milestone. Server procedures enforce the same rules. */
import { useEffect, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { ArrowRight, Lock } from "lucide-react";
import { useUnipathState } from "@/lib/useUnipathState";
import {
  seniorLastMilestoneStorageKey,
  isSeniorMilestonePath,
} from "@/lib/seniorResume";
import {
  unipathLockReason,
  unipathMilestoneById,
  UNIPATH_HOME_ROUTE,
} from "@shared/unipathMilestones";
import { UniPathShell } from "@/components/UniPathShell";
import { Card } from "@/components/ui/card";

export function UniPathMilestoneGuard({
  milestoneId,
  children,
}: {
  milestoneId: number;
  children: ReactNode;
}) {
  const [location] = useLocation();
  const state = useUnipathState();
  const milestone = state.milestones.find(m => m.id === milestoneId);
  const def = unipathMilestoneById(milestoneId);
  const previous = unipathMilestoneById(milestoneId - 1);

  const mentorshipUnlocked =
    milestoneId === 7 && state.user && state.mentorship.enrolled;
  const allowed =
    Boolean(milestone) &&
    (milestone!.status !== "locked" || Boolean(mentorshipUnlocked));

  // Remember unlocked visits so Resume picks up where the learner left off.
  useEffect(() => {
    if (!allowed || !state.user || !def) return;
    if (!isSeniorMilestonePath(def.route)) return;
    try {
      const userKey =
        (state.user as { openId?: string; id?: string | number }).openId ??
        (state.user as { id?: string | number }).id ??
        state.user.email ??
        null;
      localStorage.setItem(
        seniorLastMilestoneStorageKey(userKey ? String(userKey) : null),
        def.route
      );
    } catch {
      // Storage unavailable — resume falls back to server state.
    }
  }, [allowed, state.user, def]);

  if (state.user && state.isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)]" role="status" aria-label="Checking your UniPath progress">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#c9a34e]" />
      </div>
    );
  }

  if (!def) return <>{children}</>;

  if (!allowed) {
    const reason = milestone ? unipathLockReason(state.milestones, milestone) : null;
    return (
      <UniPathShell title={def.title} showStepper>
        <Card className="mx-auto max-w-xl p-6 text-center sm:p-8" role="status">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#16243d]/10 text-[#16243d]">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-xl font-bold text-[#16243d]">
            Milestone {def.id} is locked
          </h2>
          {!state.user ? (
            <p className="mt-2 text-sm text-[#4a566a]">
              Sign in to work through UniPath in order. You can start with
              Milestone 1 — Introduction — straight away.
            </p>
          ) : (
            <p className="mt-2 text-sm text-[#4a566a]">
              {reason ? (
                <>
                  Complete{" "}
                  <span className="font-semibold text-[#16243d]">
                    {previous?.title ?? "the previous milestone"}
                  </span>{" "}
                  to unlock {def.title}. Milestones unlock one at a time so
                  nothing is missed.
                </>
              ) : (
                <>{def.title} unlocks once the previous milestone is completed.</>
              )}
            </p>
          )}
          <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row">
            {!state.user ? (
              <Link
                href={`/auth?mode=login&returnTo=${encodeURIComponent(location)}`}
                className="inline-flex min-h-11 items-center rounded-lg bg-[#16243d] px-5 text-sm font-semibold text-white hover:bg-[#16243d]/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e]"
              >
                Sign in to continue
              </Link>
            ) : (
              previous && (
                <Link
                  href={previous.route}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-[#16243d] px-5 text-sm font-semibold text-white hover:bg-[#16243d]/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e]"
                >
                  Go to {previous.shortLabel}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )
            )}
            <Link
              href={UNIPATH_HOME_ROUTE}
              className="inline-flex min-h-11 items-center rounded-lg border border-[#16243d]/20 bg-white px-5 text-sm font-semibold text-[#16243d] hover:bg-[#f7f3e8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e]"
            >
              Back to dashboard
            </Link>
          </div>
        </Card>
      </UniPathShell>
    );
  }

  return <>{children}</>;
}

export default UniPathMilestoneGuard;

