/* Profound IQ — Accessible Loading Components */
import { Loader2 } from "lucide-react";

export function PortalSpinner({ label = "Loading" }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" aria-label={label} className="flex items-center justify-center py-8">
      <Loader2 className="h-6 w-6 animate-spin text-[#c9a34e] motion-reduce:animate-none" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function PortalSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div role="status" aria-live="polite" aria-label="Loading content" className="animate-pulse space-y-3 motion-reduce:animate-none">
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className="h-4 rounded bg-[#16243d]/10" style={{ width: `${100 - i * 15}%` }} />
      ))}
      <span className="sr-only">Loading content</span>
    </div>
  );
}

export function PortalProgressBar({ value, max = 100 }: { value: number; max?: number }) {
  const pct = Math.round((value / max) * 100);
  return (
    <div role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} aria-label="Progress" className="h-2 w-full overflow-hidden rounded-full bg-[#16243d]/10">
      <div className="h-full bg-[#c9a34e] transition-all duration-300 motion-reduce:transition-none" style={{ width: `${pct}%` }} />
    </div>
  );
}

