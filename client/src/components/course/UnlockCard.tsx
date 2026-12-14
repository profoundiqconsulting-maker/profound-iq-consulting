/* Profound IQ — Unlock Card: the single conversion gate for staged payment */
import type { ReactNode } from "react";
import { Unlock, Loader2, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

type UnlockCardProps = {
  stage: number;
  priceKes?: number | null;
  modulesLabel: string;
  onPay: () => void;
  loading?: boolean;
  disabled?: boolean;
  /** When provided, replaces the pay button (e.g. an EnrollButton). */
  children?: ReactNode;
  /** Optional staged-plan context, e.g. "Stage 2 of 4 · KES 3,332 remaining after this stage". */
  stageNote?: string;
};

export function UnlockCard({
  stage,
  priceKes,
  modulesLabel,
  onPay,
  loading = false,
  disabled = false,
  children,
  stageNote,
}: UnlockCardProps) {
  const hasPrice = typeof priceKes === "number" && priceKes > 0;
  return (
    <div
      role="region"
      aria-label={`Unlock ${modulesLabel}`}
      className="relative overflow-hidden rounded-3xl border border-[var(--brand)]/30 bg-gradient-to-b from-[#fffdf7] to-[#f3e9cf]/60 p-8 text-center shadow-[0_18px_50px_rgba(22,36,61,.12)] sm:p-10"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 left-1/2 h-40 w-72 -translate-x-1/2 rounded-full bg-[var(--brand)]/20 blur-3xl"
      />
      <div className="relative">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#16243d] shadow-lg">
          <Unlock size={28} className="text-[#e8c96a]" aria-hidden="true" />
        </div>
        <p className="mt-5 text-[11px] font-black uppercase tracking-[.16em] text-[#8b5e14]">
          Stage {stage} · {modulesLabel}
        </p>
        <h2 className="display mt-2 text-3xl tracking-tight text-[#16243d]">
          Unlock {modulesLabel}
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#4a566a]">
          Every lesson, quiz, reflection and XP point in {modulesLabel} —
          opened the moment your payment lands.
        </p>
        {hasPrice && (
          <p className="mt-5">
            <span className="text-[11px] font-black uppercase tracking-[.14em] text-[#5d4613]">
              One payment
            </span>
            <span className="display block text-3xl text-[#16243d]">
              KES {priceKes.toLocaleString()}
            </span>
          </p>
        )}
        {stageNote && (
          <p className="mt-2 text-xs font-semibold text-[#5d4613]">
            {stageNote}
          </p>
        )}
        <div className="mx-auto mt-6 w-full max-w-md">
          {children ?? (
            <Button
              type="button"
              variant="primary"
              size="lg"
              onClick={onPay}
              disabled={disabled || loading}
              aria-label={`Pay Stage ${stage} to unlock ${modulesLabel}`}
              className="h-13 w-full text-sm font-black uppercase tracking-[.08em] shadow-[0_10px_30px_rgba(201,163,78,.45)]"
            >
              {loading ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Opening checkout…
                </>
              ) : (
                <>
                  <Unlock size={17} aria-hidden="true" />
                  Unlock {modulesLabel}
                  {hasPrice ? ` · KES ${priceKes.toLocaleString()}` : ""}
                </>
              )}
            </Button>
          )}
        </div>
        <p className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] font-semibold text-[#5d4613]">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck size={13} aria-hidden="true" /> Secure Paystack
            checkout
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Sparkles size={13} aria-hidden="true" /> Instant access after
            payment
          </span>
        </p>
      </div>
    </div>
  );
}

