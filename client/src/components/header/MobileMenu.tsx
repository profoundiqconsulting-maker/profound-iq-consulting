import { Link, useLocation } from "wouter";
import { Search, X, ArrowUpRight, Sun, Moon } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useTheme } from "@/contexts/ThemeContext";
import { toast } from "sonner";
import { useNavAnalytics } from "./hooks/useNavAnalytics";
import { NAV_PRIMARY_ITEMS, SEARCH_ITEMS } from "./navData";
import { BrandLogo } from "@/components/BrandLogo";
import { useState } from "react";

type MobileMenuProps = {
  isOpen: boolean;
  onClose: () => void;
  workspaceSearchOpen: boolean;
  setWorkspaceSearchOpen: (open: boolean) => void;
  role?: string;
  user?: { name?: string | null; email?: string | null; role?: string };
  isAuthenticated: boolean;
  logout: () => void;
  certificateAvailable: boolean;
  setCertificateAvailable: (v: boolean) => void;
};

export function MobileMenu({
  isOpen,
  onClose,
  workspaceSearchOpen,
  setWorkspaceSearchOpen,
  role,
  user,
  isAuthenticated,
  logout,
  certificateAvailable,
  setCertificateAvailable,
}: MobileMenuProps) {
  const { track } = useNavAnalytics();
  const { theme, setTheme, switchable } = useTheme();
  const [query, setQuery] = useState("");
  const [selectedSearchIndex, setSelectedSearchIndex] = useState(0);
  const [location] = useLocation();

  const searchResults = query.trim()
    ? SEARCH_ITEMS.filter(
        item =>
          `${item.label} ${item.service}`.toLowerCase().includes(query.trim().toLowerCase())
      )
    : [];

  const closeMenus = () => onClose();

  if (!isOpen) return null;

  const workspaceHref =
    role === "admin"
      ? "/admin/overview"
      : role === "staff"
        ? "/staff"
        : "/dashboard";

  return (
    <nav
      id="site-navigation-mobile"
      className="max-h-[calc(100dvh-8rem)] overflow-y-auto border-t border-white/20 bg-[#14243d] px-4 py-4 shadow-xl min-[1366px]:hidden sm:px-6"
      aria-label="Mobile navigation"
    >
      <div className="mx-auto grid w-full max-w-[1320px] grid-cols-1 gap-1 sm:grid-cols-2 lg:grid-cols-3">
        {NAV_PRIMARY_ITEMS
          .filter(item => item.href !== "/" && item.href !== "/contact")
          .map(item => {
            const active = location === item.href || location.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={closeMenus}
                onMouseEnter={() => track("nav_hover", { label: item.label })}
                className={`min-h-11 rounded-lg border px-3 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0c967] focus-visible:ring-offset-2 focus-visible:ring-offset-[#14243d] ${active ? "border-[#c9a34e]/60 bg-[#253653] text-[#ffe3a3]" : "border-transparent text-[#e1e7f0] hover:border-white/15 hover:bg-[#1c2d4b] hover:text-white"}`}
              >
                {item.label}
              </Link>
            );
          })}
        <button
          type="button"
          onClick={() => setWorkspaceSearchOpen(true)}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/20 bg-[#1c2d4b] px-3 py-2.5 text-left text-sm font-semibold text-[#f0f3f8] hover:border-white/40 hover:bg-[#263856] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0c967] focus-visible:ring-offset-2 focus-visible:ring-offset-[#14243d] sm:col-span-2 lg:col-span-3"
        >
          <Search size={16} aria-hidden="true" /> Search
        </button>
        <div className="mt-3 flex flex-wrap gap-2 border-t border-white/20 pt-4 sm:col-span-2 lg:col-span-3">
          {!isAuthenticated && (
            <>
              <Link
                href="/auth?mode=login"
                onClick={closeMenus}
                className="min-h-11 rounded-full border border-white/50 px-4 py-3 text-xs font-bold uppercase tracking-[.1em] text-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0c967] focus-visible:ring-offset-2 focus-visible:ring-offset-[#14243d]"
              >
                Sign in
              </Link>
            </>
          )}
          <Link
            href="/contact"
            onClick={closeMenus}
            className="site-navigation-action inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-full bg-[#c9a34e] px-3 py-1.5 text-xs font-bold uppercase tracking-[.1em] text-[#16243d] shadow-sm transition-colors hover:bg-[#ead9ae] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffe3a3] focus-visible:ring-offset-2 focus-visible:ring-offset-[#14243d] sm:w-auto"
          >
            Start a conversation <ArrowUpRight size={12} />
          </Link>
        </div>
      </div>

      <div className="border-t border-white/20 bg-[#14243d] mt-4 px-4 py-4">
        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.14em] text-[#7d5e1e] mb-3">
          <span>Account</span>
        </div>
        <button
          type="button"
          onClick={() => {
            setWorkspaceSearchOpen(false);
            toast.success("New certificate awarded", {
              description: "Your completion certificate is ready to view.",
              action: {
                label: "View certificate",
                onClick: () => {
                  window.location.href = "/dashboard?tab=certificates";
                  setCertificateAvailable(false);
                },
              },
            });
          }}
          className="flex w-full items-center gap-2 px-3 py-3 text-xs hover:bg-[#ead9ae] text-[#16243d]"
        >
          My Certificates
          {certificateAvailable && (
            <span className="ml-auto rounded-full bg-[#c9a34e] px-1.5 py-0.5 text-[9px] font-bold">
              NEW
            </span>
          )}
        </button>
        <Link
          href="/settings"
          onClick={closeMenus}
          className="flex items-center gap-2 px-3 py-3 text-xs hover:bg-[#ead9ae] text-[#16243d]"
        >
          Settings
        </Link>
        {switchable && (
          <div className="border-t border-[#16243d]/10 mt-3 px-3 py-3">
            <p className="mb-2 text-[9px] font-bold uppercase tracking-[.14em] text-[#7d5e1e]">
              Theme
            </p>
            <div className="flex gap-1">
              {(["light", "dark", "auto"] as const).map(t => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTheme(t)}
                  aria-pressed={theme === t}
                  className={`flex-1 rounded px-2 py-2 text-[10px] ${theme === t ? "bg-[#16243d] text-[#f7f3e8]" : "bg-[#ead9ae]"}`}
                >
                  {t === "light" ? (
                    <><Sun size={12} className="mx-auto" /> Light</>
                  ) : t === "dark" ? (
                    <><Moon size={12} className="mx-auto" /> Dark</>
                  ) : (
                    <span>Auto</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={() => void logout()}
          className="flex w-full items-center gap-2 px-3 py-3 text-left text-xs text-red-700 hover:bg-red-50"
        >
          Sign out
        </button>
      </div>
    </nav>
  );
}
