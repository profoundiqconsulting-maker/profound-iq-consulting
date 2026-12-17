/* ProgressTracker — completion percentage bar shown in the course player header.
 */
"use client";

interface ProgressTrackerProps {
  percent: number;
  completed: number;
  total: number;
}

export default function ProgressTracker({
  percent,
  completed,
  total,
}: ProgressTrackerProps) {
  return (
    <div className="w-full">
      <div className="flex justify-between mb-1 text-xs text-[var(--fg-muted)]">
        <span>Course progress</span>
        <span>{percent}%</span>
      </div>
      <div className="w-full bg-[#16243d]/10 rounded-full h-2">
        <div
          className="bg-[#16243d] h-2 rounded-full transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
      <div className="mt-1 text-[10px] text-[var(--fg-muted)]">
        {completed} of {total} lessons
      </div>
    </div>
  );
}
