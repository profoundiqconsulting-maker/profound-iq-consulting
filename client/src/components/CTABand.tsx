"use client";

/* Profound IQ — CTA band.
 * High-contrast conversion band used at the bottom of marketing sections.
 */
import { ArrowUpRight } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

type CTABandProps = {
  headline: string;
  subhead?: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  inverted?: boolean;
};

export function CTABand({
  headline,
  subhead,
  primaryLabel,
  primaryHref,
  secondaryLabel,
  secondaryHref,
  inverted = false,
}: CTABandProps) {
  return (
    <section
      className={`border-t border-[var(--border-strong)] py-16 sm:py-20 ${
        inverted
          ? "bg-[#101d35] text-[#f7f3e8]"
          : "bg-[#f7f3e8] text-[#16243d]"
      }`}
    >
      <div className="container px-4 sm:px-6">
        <div
          className={`max-w-3xl mx-auto rounded-xl p-8 sm:p-10 lg:p-12 text-center ${
            inverted
              ? "border border-[var(--brand)]/40 bg-[#101d35]/80 shadow-[0_24px_48px_rgba(0,0,0,.35)]"
              : "border border-[var(--border-strong)] bg-white shadow-sm"
          }`}
        >
          <h2
            className={`text-2xl font-extrabold tracking-[-.02em] leading-tight sm:text-3xl ${
              inverted ? "text-[#f7f3e8]" : "text-[#16243d]"
            }`}
          >
            {headline}
          </h2>
          {subhead && (
            <p
              className={`mt-5 text-sm text-[var(--fg-muted)] leading-7 sm:text-base sm:max-w-[30rem] sm:mx-auto ${
                inverted ? "text-[var(--fg-muted)]" : "text-[#4a566a]"
              }`}
            >
              {subhead}
            </p>
          )}
          <div className="mt-10 flex flex-col sm:flex-row sm:items-center justify-center gap-4">
            <Link
              href={primaryHref}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--brand)] px-6 py-4 text-[10px] font-black uppercase tracking-[.12em] text-[#16243d] transition-colors hover:bg-[var(--brand-hover)] hover:shadow-lg hover:shadow-[var(--brand)]/20"
            >
              {primaryLabel} <ArrowUpRight size={14} />
            </Link>
            {secondaryLabel && secondaryHref && (
              <Link
                href={secondaryHref}
                className={`inline-flex items-center justify-center gap-2 rounded-lg border-2 px-6 py-4 text-[10px] font-black uppercase tracking-[.12em] transition-colors ${
                  inverted
                    ? "border-white/40 text-[#f7f3e8] hover:border-white hover:bg-white/5"
                    : "border-[var(--border)] text-[#16243d] hover:border-[var(--brand)] hover:bg-[var(--brand-muted)] hover:text-[#8b5e14]"
                }`}
              >
                {secondaryLabel}
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
