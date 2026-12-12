import React from "react";
import { cn } from "@/lib/utils";
import { Link, useLocation } from "wouter";
import { CheckCircle2, Circle, ArrowRight, Play } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import {
  SENIOR_MILESTONE_ROUTES,
  getSeniorResumePath,
  seniorLastMilestoneStorageKey,
} from "@/lib/seniorResume";

export type StepperMilestone = {
  id: string | number;
  label: string;
  path: string;
  status?: "locked" | "paid" | "completed";
};

export interface SeniorMilestoneStepperProps {
  milestones?: StepperMilestone[];
  activeIndex?: number;
  onMilestoneClick?: (milestone: StepperMilestone) => void;
  className?: string;
}

const DEFAULT_MILESTONES: StepperMilestone[] = [
  { id: "introduction", label: "Introduction", path: "/portal/senior/introduction" },
  { id: "assessment", label: "Assessment", path: "/portal/senior" },
  { id: "cluster-points", label: "Cluster Points", path: "/portal/senior/cluster-points" },
  { id: "subject-matcher", label: "Subject Matcher", path: "/portal/senior/subject-matcher" },
  { id: "psychometric", label: "Psychometric", path: "/portal/senior/psychometric" },
  { id: "university-match", label: "University Match", path: "/portal/senior/university-match" },
  { id: "progress", label: "Progress", path: "/portal/senior/progress" },
  { id: "mentorship", label: "Mentorship", path: "/portal/senior/mentorship" },
];

export function SeniorMilestoneStepper({
  milestones: propsMilestones,
  activeIndex: propsActiveIndex,
  onMilestoneClick,
  className,
}: SeniorMilestoneStepperProps = {}) {
  const [location] = useLocation();
  const milestones = propsMilestones ?? DEFAULT_MILESTONES;

  const { user } = useAuth();
  const milestonesQuery = trpc.unipath.list.useQuery(undefined, {
    enabled: Boolean(user),
    retry: false,
  });
  const userKey =
    (user as { openId?: string; id?: string | number } | null)?.openId ??
    (user as { id?: string | number } | null)?.id ??
    user?.email ??
    null;
  let lastPath: string | null = null;
  try {
    if (typeof window !== "undefined") {
      lastPath = localStorage.getItem(
        seniorLastMilestoneStorageKey(userKey ? String(userKey) : null),
      );
    }
  } catch {
    lastPath = null;
  }
  const hasProgressData =
    !propsMilestones && Boolean(user) && milestonesQuery.isSuccess;
  const resumePath = hasProgressData
    ? getSeniorResumePath(milestonesQuery.data, lastPath)
    : null;
  const resumeRoute = resumePath
    ? (SENIOR_MILESTONE_ROUTES.find(m => m.route === resumePath) ?? null)
    : null;

  let activeIndex: number;
  if (typeof propsActiveIndex === "number") {
    activeIndex = propsActiveIndex;
  } else if (propsMilestones) {
    const firstIncomplete = milestones.findIndex(m => m.status !== "completed");
    activeIndex = firstIncomplete === -1 ? milestones.length - 1 : firstIncomplete;
  } else if (hasProgressData) {
    if (!resumePath) {
      activeIndex = milestones.length - 1;
    } else {
      const byPath = milestones.findIndex(m => m.path === resumePath);
      if (byPath >= 0) {
        activeIndex = byPath;
      } else {
        const progressIdx = milestones.findIndex(
          m => m.path === "/portal/senior/progress",
        );
        activeIndex = progressIdx >= 0 ? progressIdx : milestones.length - 1;
      }
    }
  } else {
    activeIndex = milestones.findIndex(
      m => location === m.path || location.startsWith(`${m.path}/`)
    );
    if (activeIndex < 0) activeIndex = 0;
  }

  const completed = milestones.slice(0, activeIndex);
  const lastCompleted = completed.length > 0 ? completed[completed.length - 1] : null;

  return (
    <div className={cn("w-full border-b border-[#16243d]/10 px-4 py-3", className)}>
      <div className="max-w-6xl mx-auto flex items-center gap-1 overflow-x-auto">
        {milestones.map((m, i) => {
          const isActive = i === activeIndex;
          const isComplete = i < activeIndex || m.status === "completed";
          const current = isActive || m.status === "paid";
          const locked = !isComplete && !current;

          return (
            <React.Fragment key={String(m.id)}>
              {locked ? (
                <div
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors bg-[#16243d]/5 text-[#4a566a]"
                >
                  <Circle className="h-3.5 w-3.5" />
                  {m.label}
                </div>
              ) : (
                <Link
                  href={m.path}
                  onClick={() => onMilestoneClick?.(m)}
                  className="block"
                >
                  <div
                    className={cn(
                      "flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors",
                      isComplete
                        ? "bg-[#c9a34e] text-white"
                        : "bg-[#16243d] text-white"
                    )}
                  >
                    {isComplete ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <Circle className="h-3.5 w-3.5" />
                    )}
                    {m.label}
                  </div>
                </Link>
              )}
              {i < milestones.length - 1 && (
                <ArrowRight className="h-3 w-3 text-[#4a566a]/40 shrink-0" />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {hasProgressData ? (
        resumeRoute ? (
          <div className="max-w-6xl mx-auto mt-3 flex items-center justify-between gap-3 rounded-xl border border-[#c9a34e]/40 bg-[#c9a34e]/10 px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#c9a34e] text-white">
                <Play className="ml-0.5 h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#16243d]">
                  {location === resumeRoute.route
                    ? "You are here"
                    : "Continue"}
                  : {resumeRoute.title}
                </p>
                <p className="text-xs text-[#4a566a]">
                  {location === resumeRoute.route
                    ? `Milestone ${resumeRoute.id} of 7 · in progress`
                    : lastPath === resumeRoute.route
                      ? "Resume where you left off"
                      : resumeRoute.id === 1
                        ? "Start your UniPath journey"
                        : "Your next milestone"}
                </p>
              </div>
            </div>
            {location === resumeRoute.route ? (
              <span className="shrink-0 rounded-full bg-[#16243d] px-3 py-1.5 text-xs font-semibold text-white">
                In progress
              </span>
            ) : (
              <Link
                href={resumeRoute.route}
                onClick={() =>
                  onMilestoneClick?.({
                    id: resumeRoute.id,
                    label: resumeRoute.title,
                    path: resumeRoute.route,
                  })
                }
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#c9a34e] px-4 py-2 text-sm font-semibold text-[#16243d] transition-colors hover:bg-[#b2701e]"
              >
                {resumeRoute.id === 1 ? "Start" : "Resume"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        ) : (
          <div className="max-w-6xl mx-auto mt-3 flex items-center gap-3 rounded-xl border border-[#2d6a4f]/30 bg-[#2d6a4f]/10 px-4 py-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#2d6a4f] text-white">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#16243d]">
                All milestones completed
              </p>
              <p className="text-xs text-[#4a566a]">
                Well done — revisit any step from the roadmap stepper above.
              </p>
            </div>
          </div>
        )
      ) : (
        propsMilestones &&
        lastCompleted && (
          <div className="max-w-6xl mx-auto mt-2 flex items-center gap-2 px-4">
            <Link
              href={lastCompleted.path}
              onClick={() => onMilestoneClick?.(lastCompleted)}
              className="text-xs font-semibold text-[#16243d] underline underline-offset-4 hover:text-[#c9a34e] transition-colors"
            >
              Return to {lastCompleted.label}
              <ArrowRight className="inline h-3 w-3 ml-1" />
            </Link>
            <span className="text-xs text-[#4a566a]">last completed</span>
          </div>
        )
      )}
    </div>
  );
}

export default SeniorMilestoneStepper;
