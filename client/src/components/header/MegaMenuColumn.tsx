import { Link } from "wouter";
import { ArrowUpRight } from "lucide-react";
import type { NavLink } from "./types";

type MegaMenuColumnProps = {
  title?: string;
  description?: string;
  links: NavLink[];
  icon?: string;
};

export function MegaMenuColumn({ title, description, links, icon }: MegaMenuColumnProps) {
  return (
    <div className="flex flex-col gap-3">
      {title && (
        <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-[.12em] text-[#7d5e1e]">
          {title}
        </p>
      )}
      <div className="space-y-1 px-3">
        {links.map(link => (
          <Link
            key={link.href}
            href={link.href}
            className={`flex items-center gap-2 px-3 py-2.5 text-sm transition-colors hover:bg-[#ead9ae] rounded-lg ${link.active ? "bg-[#ead9ae] font-semibold text-[#16243d]" : "text-[#e1e7f0] hover:text-white"}`}
          >
            {icon && link === links[0] && (
              <span className="shrink-0 text-[#c9a34e]" aria-hidden="true">{icon}</span>
            )}
            <span className="min-w-0 truncate">{link.label}</span>
            {link.label.toLowerCase().includes("contact") && (
              <ArrowUpRight size={11} className="ml-auto shrink-0" />
            )}
          </Link>
        ))}
      </div>
      {description && (
        <p className="px-3 pb-3 text-xs text-[#657084] leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
}

