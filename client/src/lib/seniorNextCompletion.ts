/* Profound IQ — Senior (UniPath) roadmap completion on "Next".
 *
 * Every "Next" step in the senior journey (milestone footers, lesson
 * navigation, final-lesson completion) calls `completeMilestoneOnNext`
 * so the milestone is recorded server-side as completed. The roadmap
 * page (`/portal/senior?view=roadmap`) and its analytics dashboard read
 * `unipath.list`, so invalidating it here updates the displayed
 * statistics immediately.
 *
 * Paid milestones (1 = KES 100 introduction, 7 = mentorship
 * certificate) complete through the paid path first; free milestones
 * complete through the auto-complete path. Whichever path applies,
 * failures never block navigation — the other path is tried, and the
 * caller always continues.
 */
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";

export function useSeniorNextCompletion() {
  const { user } = useAuth();
  const utils = trpc.useUtils();
  const autoComplete = trpc.unipath.autoCompleteFreeMilestone.useMutation();
  const completePaid = trpc.unipath.completeMilestone.useMutation();

  const completeMilestoneOnNext = async (
    milestone: number
  ): Promise<boolean> => {
    if (!user) return false;
    const attempts =
      milestone === 1 || milestone === 7
        ? [completePaid, autoComplete]
        : [autoComplete, completePaid];
    for (const attempt of attempts) {
      try {
        await attempt.mutateAsync({ milestone });
        await utils.unipath.list.invalidate();
        await utils.unipath.getState.invalidate().catch(() => undefined);
        await utils.unipath.getHome.invalidate().catch(() => undefined);
        return true;
      } catch {
        // Try the next completion path; navigation must not be blocked.
      }
    }
    return false;
  };

  return { completeMilestoneOnNext };
}
