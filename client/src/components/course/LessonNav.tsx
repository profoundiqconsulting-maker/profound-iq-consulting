/* Profound IQ — Lesson Navigation (Prev/Next)
 * Standardized lesson-to-lesson navigation used by every lesson view.
 * Render exactly one LessonNav per lesson view (below the lesson content)
 * so learners never see duplicate Previous/Next controls.
 */
import { Link } from "wouter";
import { ArrowLeft, ArrowRight, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type LessonNavItem = {
  title: string;
  href?: string;
  onClick?: () => void;
  locked?: boolean;
  lockedReason?: string;
};

type LessonNavProps = {
  prevLesson?: LessonNavItem | null;
  nextLesson?: LessonNavItem | null;
  onMarkComplete?: () => void;
  isComplete?: boolean;
  canComplete?: boolean;
  className?: string;
};

const navControlBaseClasses =
  "inline-flex min-h-[52px] max-w-full items-center gap-2 rounded-lg border px-4 py-3 text-xs font-black uppercase tracking-[.10em] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16243d] focus-visible:ring-offset-2";
const navControlEnabledClasses =
  "border-[#16243d]/20 bg-white text-[#16243d] hover:border-[var(--brand)] hover:bg-[#fffaf0]";
const navControlDisabledClasses =
  "border-[#16243d]/10 bg-[#16243d]/5 text-[#4a566a] opacity-60 cursor-not-allowed";

function LessonNavControl({
  direction,
  item,
}: {
  direction: "previous" | "next";
  item: LessonNavItem;
}) {
  const isPrevious = direction === "previous";
  const label = isPrevious ? "Previous lesson" : "Next lesson";
  const ariaLabel = item.locked
    ? `${label} locked: ${item.title}${
        item.lockedReason ? ` — ${item.lockedReason}` : ""
      }`
    : `${label}: ${item.title}`;
  const className = cn(
    navControlBaseClasses,
    item.locked ? navControlDisabledClasses : navControlEnabledClasses,
    isPrevious ? "text-left" : "text-right",
  );
  const content = (
    <>
      {isPrevious &&
        (item.locked ? (
          <Lock size={14} aria-hidden="true" className="shrink-0" />
        ) : (
          <ArrowLeft size={14} aria-hidden="true" className="shrink-0" />
        ))}
      <span
        className={cn(
          "flex min-w-0 flex-col leading-tight",
          isPrevious ? "items-start" : "items-end",
        )}
      >
        <span>{label}</span>
        <span className="max-w-[34vw] truncate text-[11px] font-semibold normal-case tracking-normal text-[#4a566a] sm:max-w-[220px]">
          {item.title}
        </span>
      </span>
      {!isPrevious &&
        (item.locked ? (
          <Lock size={14} aria-hidden="true" className="shrink-0" />
        ) : (
          <ArrowRight size={14} aria-hidden="true" className="shrink-0" />
        ))}
    </>
  );

  if (!item.locked && item.href) {
    return (
      <Link href={item.href} aria-label={ariaLabel} title={item.title} className={className}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={item.locked ? undefined : item.onClick}
      disabled={item.locked || !item.onClick}
      aria-label={ariaLabel}
      title={item.title}
      className={className}
    >
      {content}
    </button>
  );
}

export function LessonNav({
  prevLesson,
  nextLesson,
  onMarkComplete,
  isComplete = false,
  canComplete = true,
  className,
}: LessonNavProps) {
  return (
    <nav
      aria-label="Lesson navigation"
      className={cn(
        "mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[#16243d]/15 pt-6",
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 justify-start">
        {prevLesson ? (
          <LessonNavControl direction="previous" item={prevLesson} />
        ) : (
          <span aria-hidden="true" />
        )}
      </div>

      {onMarkComplete && canComplete && (
        <div className="flex min-w-0 flex-1 justify-center">
          <Button
            variant={isComplete ? "secondary" : "primary"}
            size="default"
            onClick={onMarkComplete}
            disabled={isComplete}
            className="shrink-0"
            aria-label={isComplete ? "Lesson completed" : "Mark lesson complete"}
          >
            {isComplete ? (
              <>
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.5}
                  aria-hidden="true"
                >
                  <path d="M20 6L9 17l-5-5" />
                </svg>
                Completed
              </>
            ) : (
              "Mark Complete"
            )}
          </Button>
        </div>
      )}

      <div className="flex min-w-0 flex-1 justify-end">
        {nextLesson ? (
          <LessonNavControl direction="next" item={nextLesson} />
        ) : (
          <span aria-hidden="true" />
        )}
      </div>
    </nav>
  );
}

