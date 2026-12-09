import React from "react";
import { cn } from "@/lib/utils";
import { Link, useLocation } from "wouter";
import { CheckCircle2, Circle, ArrowRight, RotateCcw } from "lucide-react";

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

  let activeIndex: number;
  if (typeof propsActiveIndex === "number") {
    activeIndex = propsActiveIndex;
  } else if (propsMilestones) {
    const firstIncomplete = milestones.findIndex(m => m.status !== "completed");
    activeIndex = firstIncomplete === -1 ? milestones.length - 1 : firstIncomplete;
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

      {lastCompleted && (
        <div className="max-w-6xl mx-auto mt-2 flex items-center gap-2 px-4">
          <RotateCcw className="h-3.5 w-3.5 text-[#c9a34e]" />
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
      )}
    </div>
  );
}

export default SeniorMilestoneStepper;
