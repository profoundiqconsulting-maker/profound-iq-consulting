import { Link, useLocation } from "wouter";
import { ChevronDown } from "lucide-react";
import { useNavAnalytics, trackNavHover } from "./hooks/useNavAnalytics";
import {
  NAV_PRIMARY_ITEMS,
  NAV_SECTIONS,
  getSectionByKey,
  PRIMARY_NAV_HREFS,
} from "./navData";
import type { NavSectionKey } from "./types";

type PrimaryNavProps = {
  onSectionOpen: (section: NavSectionKey) => void;
  isOpen: (section: NavSectionKey) => boolean;
};

export function PrimaryNav({ onSectionOpen, isOpen }: PrimaryNavProps) {
  const { track } = useNavAnalytics();
  const [location] = useLocation();

  const navItems = NAV_PRIMARY_ITEMS.filter(item =>
    PRIMARY_NAV_HREFS.includes(item.href)
  );

  return (
    <nav
      className="hidden items-center gap-1.5 md:flex"
      aria-label="Primary navigation"
    >
      {navItems.map(item => {
        const active = location === item.href || location.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            onMouseEnter={() =>
              trackNavHover(item.label, item.section ?? "primary")
            }
            onClick={() => track("nav_link_click", { label: item.label, href: item.href })}
            className={`inline-flex min-h-10 items-center whitespace-nowrap rounded-full px-4 py-2 text-[11px] font-bold uppercase tracking-[.09em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0c967] focus-visible:ring-offset-2 focus-visible:ring-offset-[#101d35] ${active ? "bg-[#c9a34e] text-[#16243d] shadow-sm" : "text-[#e1e7f0] hover:bg-white/10 hover:text-white"}`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

