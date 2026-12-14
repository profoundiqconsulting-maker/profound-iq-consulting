/* Profound IQ — UniPath shell: consistent chrome for every senior page.
   Guests see public navigation; signed-in learners get the profile menu,
   progress summary, and the registry-driven milestone stepper. */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "wouter";
import { Home } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { SiteNavigation } from "@/components/SiteNavigation";
import { SeniorMilestoneStepper } from "@/components/SeniorMilestoneStepper";
import { useUnipathState } from "@/lib/useUnipathState";
import { Progress } from "@/components/ui/progress";

export function UniPathProfileMenu() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const displayName = user?.name || "Student";

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!user) return null;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="inline-flex min-h-11 items-center rounded-full border border-[#16243d]/20 bg-white px-3 text-sm text-[#16243d] hover:bg-[#f7f3e8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e]"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        {displayName} • Senior School
      </button>
      {open && (
        <div
          className="absolute right-0 z-50 mt-2 w-52 rounded-lg border border-[#16243d]/10 bg-white p-2 shadow-lg"
          role="menu"
          aria-label="Account"
        >
          <p className="px-3 py-2 text-xs text-[#4a566a]">{user.email || "—"}</p>
          <Link
            href="/dashboard"
            className="block rounded px-3 py-2 text-sm text-[#16243d] hover:bg-[#f7f3e8]"
            role="menuitem"
            onClick={() => setOpen(false)}
          >
            Edit Profile
          </Link>
          <Link
            href="/portal/senior/analytics"
            className="block rounded px-3 py-2 text-sm text-[#16243d] hover:bg-[#f7f3e8]"
            role="menuitem"
            onClick={() => setOpen(false)}
          >
            Reports &amp; Analytics
          </Link>
          <button
            type="button"
            onClick={() => {
              if (confirm("Are you sure you want to sign out?")) logout();
            }}
            className="block w-full rounded px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
            role="menuitem"
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}

export function UniPathShell({
  title,
  subtitle,
  children,
  showStepper = true,
  containerClassName = "container mx-auto px-4 py-8 sm:px-6 max-w-5xl",
}: {
  title?: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  showStepper?: boolean;
  containerClassName?: string;
}) {
  const { user } = useAuth();
  const { completedCount, progressPct } = useUnipathState();

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      {!user && <SiteNavigation variant="public" />}
      {showStepper && <SeniorMilestoneStepper />}
      <main className={containerClassName}>
        {(title || subtitle) && (
          <div className="mb-8 flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <Link
                href="/portal/senior"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#16243d]/10 bg-white text-[#16243d] hover:bg-[#f7f3e8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e]"
                aria-label="UniPath dashboard"
              >
                <Home className="h-4 w-4" aria-hidden="true" />
              </Link>
              <div>
                {typeof title === "string" ? (
                  <h1 className="text-3xl font-bold text-[#16243d]">{title}</h1>
                ) : (
                  title
                )}
                {subtitle &&
                  (typeof subtitle === "string" ? (
                    <p className="mt-1 text-[#4a566a]">{subtitle}</p>
                  ) : (
                    subtitle
                  ))}
              </div>
            </div>
            <UniPathProfileMenu />
          </div>
        )}
        {user && showStepper && (
          <div className="mb-6 flex items-center gap-3" aria-label={`Progress: ${completedCount} of 7 milestones completed`}>
            <Progress value={progressPct} className="h-2 flex-1" />
            <span className="text-xs font-semibold text-[#4a566a]">
              {completedCount}/7 · {progressPct}%
            </span>
          </div>
        )}
        {children}
      </main>
    </div>
  );
}

export default UniPathShell;

