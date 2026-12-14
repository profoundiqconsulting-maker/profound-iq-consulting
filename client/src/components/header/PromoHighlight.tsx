import { Link } from "wouter";
import { Play } from "lucide-react";
import { useNavAnalytics } from "./hooks/useNavAnalytics";
import { MegaMenuColumn } from "./MegaMenuColumn";
import type { NavSection } from "./types";

type PromoHighlightProps = {
  section: NavSection;
};

export function PromoHighlight({ section }: PromoHighlightProps) {
  const { track } = useNavAnalytics();
  const promo = section.promo;
  if (!promo) return null;

  return (
    <div className="px-6 py-4 border-t border-white/10 bg-[#0d1a2f]">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xs font-bold uppercase tracking-[.12em] text-[#c9a34e]">
          Featured
        </span>
      </div>
      <MegaMenuColumn links={[{ label: promo.label, href: promo.href }]} />
      <Link
        href={promo.ctaHref}
        className="inline-flex items-center gap-2 rounded-lg border border-[#16243d]/20 bg-white px-3 py-2 text-[11px] font-bold uppercase tracking-[.10em] text-[#16243d] hover:border-[#c9a34e] hover:bg-[#ead9ae]/60 transition-all"
        onClick={() =>
          track("nav_cta_click", {
            cta_variant: "primary",
            placement: "header",
            href: promo.ctaHref,
          })
        }
      >
        {promo.ctaLabel} <Play size={11} aria-hidden="true" />
      </Link>
    </div>
  );
}

