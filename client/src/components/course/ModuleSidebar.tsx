/* Profound IQ — Module Sidebar with progress indicators */
import { CheckCircle2, Lock, ChevronDown, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

type ModuleStatus = {
  index: number;
  label: string;
  isComplete: boolean;
  canAccess: boolean;
  isPaid: boolean;
  requiredStage: number;
};

type ModuleSidebarProps = {
  modules: ModuleStatus[];
  activeModule: number;
  onSelect: (index: number) => void;
  collapsed?: boolean;
  onToggle?: () => void;
  xp?: number;
  streak?: number;
  level?: string;
};

export function ModuleSidebar({
  modules,
  activeModule,
  onSelect,
  collapsed = false,
  onToggle,
  xp = 0,
  streak = 0,
  level = "Beginner",
}: ModuleSidebarProps) {
  return (
    <aside
      className={cn(
        "flex flex-col border-r border-[#16243d]/10 bg-[#f7f3e8]/30 transition-all duration-300",
        collapsed ? "w-16" : "w-72"
      )}
    >
      {/* Toggle */}
      <button
        type="button"
        onClick={onToggle}
        className="flex items-center justify-between px-4 py-3 border-b border-[#16243d]/10 hover:bg-[#16243d]/5 transition-colors"
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {!collapsed && (
          <span className="text-xs font-bold uppercase tracking-[.12em] text-[#4a566a]">
            Modules
          </span>
        )}
        {collapsed ? <ChevronRight size={16} /> : <ChevronDown size={16} />}
      </button>

      {/* Module list */}
      <nav className="flex-1 overflow-y-auto py-2" aria-label="Course modules">
        {modules.map((mod, i) => (
          <button
            key={mod.index}
            type="button"
            onClick={() => mod.canAccess && onSelect(mod.index)}
            disabled={!mod.canAccess}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 text-left transition-colors",
              i === activeModule
                ? "bg-[#16243d]/8 border-l-2 border-[#c9a34e]"
                : "hover:bg-[#16243d]/5",
              !mod.canAccess && "opacity-50 cursor-not-allowed"
            )}
            aria-current={i === activeModule ? "true" : undefined}
          >
            <span className="shrink-0">
              {mod.isComplete ? (
                <CheckCircle2 size={16} className="text-[#2d7a4f]" />
              ) : mod.canAccess ? (
                <span className="flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#c9a34e] text-[9px] font-bold text-[#c9a34e]">
                  {mod.index + 1}
                </span>
              ) : (
                <Lock size={14} className="text-[#4a566a]" />
              )}
            </span>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className={cn(
                  "truncate text-xs font-semibold",
                  i === activeModule ? "text-[#16243d]" : "text-[#4a566a]"
                )}>
                  {mod.label}
                </p>
                <p className="text-[9px] text-[#4a566a]/70">
                  {mod.isComplete ? "Complete" : mod.isPaid ? "In progress" : mod.canAccess ? "Free" : `Stage ${mod.requiredStage}`}
                </p>
              </div>
            )}
          </button>
        ))}
      </nav>

      {/* Stats footer */}
      {!collapsed && (
        <div className="border-t border-[#16243d]/10 px-4 py-3">
          <div className="flex items-center justify-between text-[11px] text-[#4a566a]">
            <span>XP: {xp.toLocaleString()}</span>
            <span>🔥 {streak}d</span>
          </div>
          <p className="mt-1 text-[9px] font-bold uppercase tracking-[.12em] text-[#c9a34e]">
            {level}
          </p>
        </div>
      )}
    </aside>
  );
}

