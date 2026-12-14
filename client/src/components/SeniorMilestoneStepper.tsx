import React from "react";
import { cn } from "@/lib/utils";
import { Link, useLocation } from "wouter";
import { CheckCircle2, Circle, ArrowRight, Lock } from "lucide-react";
import { useUnipathState } from "@/lib/useUnipathState";
import {
  unipathLockReason,
  unipathStatusLabel,
  type MergedUnipathMilestone,
} from "@shared/unipathMilestones";

export type StepperMilestone = {
  id: string | number;
  label: string;
  path: string;
  status?: "locked" | "available" | "paid" | "completed";
};

export interface SeniorMilestoneStepperProps {
  milestones?: StepperMilestone[];
  activeIndex?: number;
  onMilestoneClick?: (milestone: StepperMilestone) => void;
  className?: string;
  /** Hide the "continue" callout below the pills. */
  hideResumeCallout?: boolean;
}

function toStepper(milestones: MergedUnipathMilestone[]): StepperMilestone[] {
  return milestones.map(m => ({
    id: m.id,
    label: m.shortLabel,
    path: m.route,
    status: m.status,
  }));
}

export function SeniorMilestoneStepper({
  milestones: propsMilestones,
  activeIndex: propsActiveIndex,
  onMilestoneClick,
  className,
  hideResumeCallout = false,
}: SeniorMilestoneStepperProps = {}) {
  const [location] = useLocation();
  const state = useUnipathState();
  const useRegistry = !propsMilestones;
  const merged = useRegistry ? state.milestones : null;
  const milestones: StepperMilestone[] = propsMilestones ?? toStepper(merged!);

  const byPathIndex = milestones.findIndex(
    m => location === m.path || location.startsWith(`${m.path}/`)
  );
  let activeIndex: number;
  if (typeof propsActiveIndex === "number") {
    activeIndex = propsActiveIndex;
  } else if (byPathIndex >= 0) {
    activeIndex = byPathIndex;
  } else if (merged) {
    const next = merged.findIndex(m => m.status !== "completed");
    activeIndex = next === -1 ? milestones.length - 1 : next;
  } else {
    const firstIncomplete = milestones.findIndex(
      m => m.status !== "completed"
    );
    activeIndex = firstIncomplete === -1 ? milestones.length - 1 : firstIncomplete;
  }

  const nextMilestone = merged?.find(m => m.status !== "completed") ?? null;
  const allCompleted = Boolean(merged) && milestones.every(m => m.status === "completed");
  const onDashboard = location === "/portal/senior";

  return (
    <nav
      aria-label="UniPath milestones"
      className={cn("w-full border-b border-[#16243d]/10 px-4 py-3", className)}
    >
      <div className="max-w-6xl mx-auto flex items-center gap-1 overflow-x-auto pb-1">
        {milestones.map((m, i) => {
          const mergedEntry = merged?.[i];
          const status = mergedEntry?.status ?? m.status;
          const isActive = i === activeIndex;
          const isComplete = status === "completed";
          const isLocked = status === "locked";
          const lockReason = mergedEntry
            ? unipathLockReason(merged, mergedEntry)
            : null;
          const label = `${m.label}${status ? ` — ${unipathStatusLabel(status)}` : ""}${lockReason ? `. ${lockReason}` : ""}`;

          const pill = (
            <div
              className={cn(
                "flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors",
                isComplete
                  ? "bg-[#c9a34e] text-white"
                  : isActive || status === "paid" || status === "available"
                    ? "bg-[#16243d] text-white"
                    : "bg-[#16243d]/5 text-[#4a566a]"
              )}
            >
              {isComplete ? (
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : isLocked ? (
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Circle className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {m.label}
            </div>
          );

          return (
            <React.Fragment key={String(m.id)}>
              {isLocked ? (
                <div aria-disabled="true" title={lockReason ?? undefined} aria-label={label}>
                  {pill}
                </div>
              ) : (
                <Link
                  href={m.path}
                  onClick={() => onMilestoneClick?.(m)}
                  className="block"
                  aria-label={label}
                  aria-current={isActive && !onDashboard ? "step" : undefined}
                >
                  {pill}
                </Link>
              )}
              {i < milestones.length - 1 && (
                <ArrowRight className="h-3 w-3 text-[#4a566a]/40 shrink-0" aria-hidden="true" />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {!hideResumeCallout && merged && !allCompleted && nextMilestone && !onDashboard && (
        <div className="max-w-6xl mx-auto mt-3 flex items-center justify-between gap-3 rounded-xl border border-[#c9a34e]/40 bg-[#c9a34e]/10 px-4 py-3">
          <p className="min-w-0 truncate text-sm text-[#16243d]">
            <span className="font-bold">Up next:</span> {nextMilestone.title}
            <span className="text-[#4a566a]"> — Milestone {nextMilestone.id} of {merged.length}</span>
          </p>
          <Link
            href={nextMilestone.route}
            onClick={() =>
              onMilestoneClick?.({
                id: nextMilestone.id,
                label: nextMilestone.shortLabel,
                path: nextMilestone.route,
                status: nextMilestone.status,
              })
            }
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#c9a34e] px-4 py-2 text-sm font-semibold text-[#16243d] transition-colors hover:bg-[#b2701e]"
          >
            Continue <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      )}
      {!hideResumeCallout && merged && allCompleted && (
        <div className="max-w-6xl mx-auto mt-3 flex items-center gap-3 rounded-xl border border-[#2d6a4f]/30 bg-[#2d6a4f]/10 px-4 py-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#2d6a4f] text-white">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#16243d]">All milestones completed</p>
            <p className="text-xs text-[#4a566a]">
              Well done — revisit any step from the stepper above.
            </p>
          </div>
        </div>
      )}
    </nav>
  );
}

export default SeniorMilestoneStepper;

