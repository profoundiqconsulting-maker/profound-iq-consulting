/* Profound IQ — Portal Switcher Dropdown */
import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { PORTAL_CONFIG, SIGNUP_GROUPS, type PortalTier } from "@/lib/portalConfig";

type PortalSwitcherProps = {
  currentPortal?: PortalTier | null;
  onSwitch?: (portal: PortalTier) => void;
  compact?: boolean;
};

export function PortalSwitcher({ currentPortal, onSwitch, compact = false }: PortalSwitcherProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={cn(
          "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
          "border border-white/20 text-white hover:border-[#c9a34e] hover:text-[#d5b45f]",
          compact && "px-2 py-1"
        )}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <span>{currentPortal ? PORTAL_CONFIG[currentPortal].icon : "🌐"}</span>
        {!compact && (
          <>
            <span className="hidden sm:inline">
              {currentPortal ? PORTAL_CONFIG[currentPortal].label : "Portals"}
            </span>
            <ChevronDown size={12} className={cn("transition-transform", open && "rotate-180")} />
          </>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-64 rounded-xl border border-[#16243d]/15 bg-white shadow-xl z-50 overflow-hidden">
          <div className="p-2">
            {SIGNUP_GROUPS.map(group => (
              <div key={group.id} className="mb-2 last:mb-0">
                <p className="px-3 py-1 text-[9px] font-bold uppercase tracking-[.12em] text-[#4a566a]">
                  {group.label}
                </p>
                {group.portals.map(portalId => {
                  const portal = PORTAL_CONFIG[portalId];
                  const isActive = currentPortal === portalId;
                  return (
                    <button
                      key={portalId}
                      type="button"
                      onClick={() => {
                        onSwitch?.(portalId);
                        setOpen(false);
                      }}
                      className={cn(
                        "w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors text-left",
                        isActive
                          ? "bg-[#d5b45f]/10 text-[#16243d] font-semibold"
                          : "text-[#4a566a] hover:bg-[#f7f3e8] hover:text-[#16243d]"
                      )}
                    >
                      <span className="text-base">{portal.icon}</span>
                      <span className="flex-1">{portal.label}</span>
                      {isActive && <Check size={14} className="text-[#c9a34e]" />}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="border-t border-[#16243d]/10 p-2">
            <a
              href="/auth?mode=signup"
              className="block rounded-lg px-3 py-2 text-xs font-semibold text-[#c9a34e] hover:bg-[#f7f3e8] transition-colors"
            >
              + Create new portal account
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

