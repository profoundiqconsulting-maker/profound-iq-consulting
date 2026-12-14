import { useState } from "react";
import { X } from "lucide-react";
import { useNavAnalytics } from "./hooks/useNavAnalytics";
import { NAV_SECTIONS } from "./navData";
import { MegaMenuColumn } from "./MegaMenuColumn";
import type { MegaMenuSection } from "./types";

type MegaMenuProps = {
  isOpen: boolean;
  onClose: () => void;
  section: MegaMenuSection;
};

export function MegaMenu({ isOpen, onClose, section }: MegaMenuProps) {
  const { track } = useNavAnalytics();
  const [hoveredSection, setHoveredSection] = useState<MegaMenuSection | null>(null);
  const sectionData = NAV_SECTIONS.find(s => s.key === section);

  const visible = isOpen && hoveredSection === section;

  if (!visible) return null;

  const COLUMN_COUNT = 4;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col"
      onMouseEnter={() => setHoveredSection(section)}
      onMouseLeave={onClose}
    >
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#101d35]/90 backdrop-blur">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close mega menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-[#e1e7f0] hover:bg-white/10 hover:text-white transition-colors"
        >
          <X size={18} />
        </button>
        {sectionData && (
          <h2 className="px-4 text-xs font-bold uppercase tracking-[.14em] text-[#c9a34e]">
            {sectionData.label}
          </h2>
        )}
      </div>
      <div className="flex-1 overflow-y-auto px-6 py-4">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 max-w-[1320px] mx-auto">
          {sectionData?.links.slice(0, COLUMN_COUNT - 1).map((link, i) => (
            <MegaMenuColumn
              key={i}
              title={i === 0 ? sectionData?.label ?? undefined : undefined}
              links={[link]}
            />
          ))}
          {sectionData?.promo ? (
            <div key="promo" className="flex flex-col gap-3">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-bold uppercase tracking-[.12em] text-[#c9a34e]">
                  Featured
                </span>
              </div>
              <MegaMenuColumn
                links={[
                  {
                    label: sectionData!.promo!.label,
                    href: sectionData!.promo!.href,
                  },
                ]}
              />
              <a
                href={sectionData!.promo!.ctaHref}
                className="inline-flex items-center gap-2 rounded-lg border border-[#16243d]/20 bg-white px-3 py-2 text-[11px] font-bold uppercase tracking-[.10em] text-[#16243d] hover:border-[#c9a34e] hover:bg-[#ead9ae]/60 transition-all"
                onClick={() => {
                  track("nav_cta_click", {
                    cta_variant: "primary",
                    placement: "header",
                    href: sectionData!.promo!.ctaHref,
                  });
                }}
              >
                {sectionData!.promo!.ctaLabel}
              </a>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

