/* Profound IQ — Course Milestones Stepper
 * Horizontal module/milestone progress stepper rendered at the top of every
 * lesson so learners can see where they are in the course and jump between
 * modules. Status is derived from live lesson progress by the caller, so the
 * stepper updates as lessons are completed.
 */
import { Link } from "wouter";
import { ArrowRight, CheckCircle2, Circle, Lock, Play } from "lucide-react";
import { cn } from "@/lib/utils";

export type CourseMilestoneStep = {
  id: string;
  /** Short pill label, e.g. "Module 1" or "Milestone 1". */
  label: string;
  /** Full module/milestone title, shown truncated and as a tooltip. */
  title: string;
  href?: string;
  status: "completed" | "current" | "available" | "locked";
  lockedReason?: string;
};

type CourseMilestoneStepperProps = {
  steps: CourseMilestoneStep[];
  activeIndex: number;
  ariaLabel?: string;
  className?: string;
};

const pillBaseClasses =
  "inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e] focus-visible:ring-offset-2";

export function CourseMilestoneStepper({
  steps,
  activeIndex,
  ariaLabel = "Course modules roadmap",
  className,
}: CourseMilestoneStepperProps) {
  if (steps.length === 0) return null;

  return (
    <nav aria-label={ariaLabel} className={className}>
      <ol className="flex items-center gap-1 overflow-x-auto pb-1">
        {steps.map((step, i) => {
          const isActive = i === activeIndex;
          const fullLabel = `${step.label}: ${step.title}`;
          const content = (
            <>
              {step.status === "completed" ? (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : step.status === "locked" ? (
                <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : isActive ? (
                <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <Circle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>{step.label}</span>
              <span className="hidden max-w-[150px] truncate text-[11px] font-medium opacity-80 md:inline">
                {step.title}
              </span>
              {step.status === "locked" && (
                <span className="sr-only">
                  {" "}
                  (locked{step.lockedReason ? ` — ${step.lockedReason}` : ""})
                </span>
              )}
            </>
          );
          const pillClassName = cn(
            pillBaseClasses,
            step.status === "completed" &&
              "bg-[#c9a34e] text-white hover:bg-[#b2701e]",
            isActive &&
              step.status !== "completed" &&
              "bg-[#16243d] text-white",
            step.status === "available" &&
              !isActive &&
              "border border-[#16243d]/25 bg-white text-[#16243d] hover:border-[#16243d]/50 hover:bg-[#f7f3e8]",
            step.status === "locked" &&
              "cursor-not-allowed bg-[#16243d]/5 text-[#4a566a]"
          );

          return (
            <li key={step.id} className="flex shrink-0 items-center gap-1">
              {step.status !== "locked" && step.href ? (
                <Link
                  href={step.href}
                  title={fullLabel}
                  aria-label={fullLabel}
                  aria-current={isActive ? "step" : undefined}
                  className={pillClassName}
                >
                  {content}
                </Link>
              ) : (
                <span
                  title={
                    step.lockedReason
                      ? `${fullLabel} — ${step.lockedReason}`
                      : fullLabel
                  }
                  aria-label={
                    step.status === "locked"
                      ? `${fullLabel} locked${step.lockedReason ? ` — ${step.lockedReason}` : ""}`
                      : fullLabel
                  }
                  aria-current={isActive ? "step" : undefined}
                  className={pillClassName}
                >
                  {content}
                </span>
              )}
              {i < steps.length - 1 && (
                <ArrowRight
                  className="h-3 w-3 shrink-0 text-[#4a566a]/40"
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default CourseMilestoneStepper;

