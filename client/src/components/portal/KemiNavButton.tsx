/* KEMI Career Guidance navigation buttons — modeled on guidance.kemi.ac.ke
   (/discover, /riasec, /pathways heroes and pathway cards):
   white rounded-2xl cards, 4px top accent border, 56px accent icon chip,
   bold uppercase eyebrow, display headline, grey sub-headline, accent CTA pill.
   Motion: Tailwind `transition` = 150ms cubic-bezier(0.4, 0, 0.2, 1),
   hover lifts the card 2px (-translate-y-0.5) and deepens the shadow;
   the CTA pill darkens to the source page's hover shade. */
import { Link } from "wouter";
import { ArrowRight, Compass, Route, Target, type LucideIcon } from "lucide-react";
import type { CSSProperties } from "react";

export type KemiNavButtonProps = {
  href: string;
  ctaLabel: string;
  eyebrow: string;
  headline: string;
  subheadline: string;
  icon: LucideIcon;
  /** Resting accent (source page primary colour). */
  accent: string;
  /** Hover/active accent (source page hover shade). */
  accentHover: string;
};

export function KemiNavButton({
  href,
  ctaLabel,
  eyebrow,
  headline,
  subheadline,
  icon: Icon,
  accent,
  accentHover,
}: KemiNavButtonProps) {
  const style = {
    borderTop: `4px solid ${accent}`,
    "--kemi-accent": accent,
    "--kemi-accent-hover": accentHover,
  } as CSSProperties;

  return (
    <Link
      href={href}
      aria-label={`${ctaLabel}: ${headline}`}
      style={style}
      className="group flex h-full flex-col rounded-2xl border border-gray-200 bg-white p-6 text-left shadow-sm transition duration-150 [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--kemi-accent)] focus-visible:ring-offset-2 active:translate-y-0 motion-reduce:transform-none motion-reduce:transition-none"
    >
      <span
        aria-hidden="true"
        className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--kemi-accent)] text-white transition-colors duration-150 [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] group-hover:bg-[var(--kemi-accent-hover)]"
      >
        <Icon size={24} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <span
        className="mt-5 block text-xs font-bold uppercase tracking-widest"
        style={{ color: accent }}
      >
        {eyebrow}
      </span>
      <span className="mt-2 block font-serif text-xl font-bold leading-snug text-[#073f63]">
        {headline}
      </span>
      <span className="mt-3 block text-sm text-gray-500">{subheadline}</span>
      <span className="mt-auto block pt-5">
        <span className="inline-flex items-center gap-2 rounded-lg bg-[var(--kemi-accent)] px-5 py-2 text-sm font-semibold text-white transition-colors duration-150 [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] group-hover:bg-[var(--kemi-accent-hover)] group-active:bg-[var(--kemi-accent-hover)]"
        >
          {ctaLabel}
          <ArrowRight
            size={16}
            aria-hidden="true"
            className="transition-transform duration-150 [transition-timing-function:cubic-bezier(0.4,0,0.2,1)] group-hover:translate-x-0.5"
          />
        </span>
      </span>
    </Link>
  );
}

export const KEMI_NAV_BUTTONS: KemiNavButtonProps[] = [
  {
    href: "/discover",
    ctaLabel: "Discover",
    eyebrow: "Interest matching",
    headline: "Discover my pathway",
    subheadline:
      "Tell us what you enjoy, in your own words, and we'll show you the Senior School pathways that fit you best.",
    icon: Compass,
    accent: "#2e8b57",
    accentHover: "#26734a",
  },
  {
    href: "/riasec",
    ctaLabel: "RIASEC",
    eyebrow: "Career Interest Inventory · RIASEC",
    headline: "Discover your interests",
    subheadline:
      "Say how much you'd enjoy each activity. We'll build your interest profile and show you the Senior School pathways that fit. No account needed.",
    icon: Target,
    accent: "#0f6ea8",
    accentHover: "#0b5686",
  },
  {
    href: "/pathways",
    ctaLabel: "Pathways",
    eyebrow: "Competency Based Curriculum",
    headline: "Senior School Pathways",
    subheadline:
      "Look through the three Senior School pathways: their tracks, the subjects to take and the careers they lead to. No account needed.",
    icon: Route,
    accent: "#073f63",
    accentHover: "#052f4a",
  },
];

/** The three-button KEMI guidance group: Discover, RIASEC, Pathways (source order). */
export function KemiNavButtons() {
  return (
    <div role="group" aria-label="Career guidance tools" className="grid gap-6 md:grid-cols-3">
      {KEMI_NAV_BUTTONS.map(button => (
        <KemiNavButton key={button.href} {...button} />
      ))}
    </div>
  );
}
