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
      className="hidden w-full justify-between text-[11px] font-semibold uppercase tracking-[.09em] md:flex md:gap-4"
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
            className={`flex-1 relative text-center py-2 transition-colors hover:text-white ${active ? "text-[#ffe3a3] after:absolute after:bottom-0 after:left-1/2 after:-translate-x-1/2 after:h-0.5 after:w-[50%] after:bg-[#c9a34e]" : "text-[#e1e7f0]"}`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
