/* Profound IQ — Lesson Navigation (Prev/Next) */
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type LessonNavProps = {
  prevLesson?: { title: string; onClick: () => void } | null;
  nextLesson?: { title: string; onClick: () => void; locked?: boolean } | null;
  onMarkComplete?: () => void;
  isComplete?: boolean;
  canComplete?: boolean;
};

export function LessonNav({
  prevLesson,
  nextLesson,
  onMarkComplete,
  isComplete = false,
  canComplete = true,
}: LessonNavProps) {
  return (
    <div className="flex items-center justify-between gap-4 border-t border-[#16243d]/10 pt-4">
      {/* Previous */}
      <div className="flex-1">
        {prevLesson ? (
          <button
            type="button"
            onClick={prevLesson.onClick}
            className="flex items-center gap-2 text-sm text-[#4a566a] hover:text-[#16243d] transition-colors"
          >
            <ArrowLeft size={16} />
            <span className="hidden sm:inline truncate max-w-[200px]">{prevLesson.title}</span>
            <span className="sm:hidden">Prev</span>
          </button>
        ) : (
          <span />
        )}
      </div>

      {/* Mark Complete */}
      {onMarkComplete && canComplete && (
        <Button
          variant={isComplete ? "secondary" : "primary"}
          size="default"
          onClick={onMarkComplete}
          disabled={isComplete}
          className="shrink-0"
        >
          {isComplete ? (
            <>
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                <path d="M20 6L9 17l-5-5" />
              </svg>
              Completed
            </>
          ) : (
            "Mark Complete"
          )}
        </Button>
      )}

      {/* Next */}
      <div className="flex-1 flex justify-end">
        {nextLesson ? (
          <button
            type="button"
            onClick={nextLesson.locked ? undefined : nextLesson.onClick}
            disabled={nextLesson.locked}
            className={cn(
              "flex items-center gap-2 text-sm transition-colors",
              nextLesson.locked
                ? "text-[#4a566a]/50 cursor-not-allowed"
                : "text-[#4a566a] hover:text-[#16243d]"
            )}
          >
            <span className="hidden sm:inline truncate max-w-[200px]">{nextLesson.title}</span>
            <span className="sm:hidden">Next</span>
            {nextLesson.locked ? <span className="text-[10px]">🔒</span> : <ArrowRight size={16} />}
          </button>
        ) : (
          <span />
        )}
      </div>
    </div>
  );
}
