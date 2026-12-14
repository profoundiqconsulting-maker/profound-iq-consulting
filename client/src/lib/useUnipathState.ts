/* Profound IQ — UniPath home state hook.
   Single aggregate query (unipath.getHome) for dashboard, stepper, and shell.
   Guests get the registry-derived view (Milestone 1 available, rest locked). */
import { useCallback } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import {
  getNextUnipathMilestone,
  mergeUnipathMilestones,
  type MergedUnipathMilestone,
} from "@shared/unipathMilestones";

export type UnipathHomeData = {
  milestones: MergedUnipathMilestone[];
  nextMilestone: MergedUnipathMilestone | null;
  completedCount: number;
  totalMilestones: number;
  progressPct: number;
  psychometricLatest: {
    attemptId: number;
    testSlug: string | null;
    title: string | null;
    overallScore: number | null;
    overallBand: string | null;
  } | null;
  mentorship: {
    enrolled: boolean;
    completedLessons: number;
    totalLessons: number;
    pct: number;
  };
};

const GUEST_MILESTONES = mergeUnipathMilestones([]);

export function useUnipathState() {
  const { user } = useAuth();
  const utils = trpc.useUtils();
  const query = trpc.unipath.getHome.useQuery(undefined, {
    enabled: Boolean(user),
    retry: false,
  });

  const invalidateUnipath = useCallback(() => {
    void utils.unipath.getHome.invalidate();
    void utils.unipath.getState.invalidate();
    void utils.unipath.list.invalidate();
  }, [utils]);

  const home = query.data as UnipathHomeData | undefined;
  const milestones = home?.milestones ?? GUEST_MILESTONES;
  const nextMilestone =
    home?.nextMilestone ?? getNextUnipathMilestone(milestones) ?? null;

  return {
    user,
    isLoading: Boolean(user) && query.isLoading,
    isError: query.isError,
    home,
    milestones,
    nextMilestone,
    completedCount: home?.completedCount ?? 0,
    progressPct: home?.progressPct ?? 0,
    psychometricLatest: home?.psychometricLatest ?? null,
    mentorship: home?.mentorship ?? {
      enrolled: false,
      completedLessons: 0,
      totalLessons: 0,
      pct: 0,
    },
    invalidateUnipath,
    refetch: query.refetch,
  };
}
