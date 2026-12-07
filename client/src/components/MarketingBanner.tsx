"use client";

/* Profound IQ — Dismissible top marketing banner.
 * Promotes limited-time offers and upgrades across public pages.
 * Dismissal is persisted to localStorage so it doesn't harass returning users.
 */
import { useCallback, useEffect, useState } from "react";
import { X } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

const BANNER_KEY = "piq-banner-dismissed";

type MarketingBannerProps = {
  headline: string;
  offer: string;
  ctaLabel: string;
  ctaHref: string;
};

export function MarketingBanner({
  headline,
  offer,
  ctaLabel,
  ctaHref,
}: MarketingBannerProps) {
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    try {
      setDismissed(window.localStorage.getItem(BANNER_KEY) === "true");
    } catch {
      // localStorage unavailable; never persist dismissal
    }
  }, []);

  const dismiss = useCallback(() => {
    setDismissed(true);
    try {
      window.localStorage.setItem(BANNER_KEY, "true");
    } catch {
      // Ignore quota errors
    }
  }, []);

  if (dismissed) return null;

  return (
    <section
      className="border-b border-[var(--border-strong)] bg-[#101d35] text-[#f7f3e8]"
      aria-label="Limited-time offer"
    >
      <div className="container px-4 py-4 sm:px-6 sm:py-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="h-8 w-px bg-[var(--brand)]" />
            <div>
              <p className="text-xs font-bold uppercase tracking-[.12em] text-[var(--brand-light)]">
                Limited time
              </p>
              <p className="text-sm font-semibold leading-5">{headline}</p>
            </div>
          </div>
          <p className="hidden sm:block text-sm text-[var(--fg-muted)] leading-6">
            {offer}
          </p>
          <div className="flex items-center gap-3">
            <span
              className="inline-flex items-center rounded-full border border-[var(--brand)]/40 bg-[var(--brand)]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[.1em] text-[var(--brand-light)] animate-pulse"
            >
              Ends soon
            </span>
            <Link
              href={ctaHref}
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-bold uppercase tracking-[.1em] transition-colors hover:bg-[var(--brand-muted)] hover:text-[var(--brand)]"
            >
              {ctaLabel} <span aria-hidden="true">→</span>
            </Link>
          </div>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Dismiss offer banner"
            className="inline-flex items-center justify-center p-1.5 text-[var(--fg-muted)] hover:text-white transition-colors"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
