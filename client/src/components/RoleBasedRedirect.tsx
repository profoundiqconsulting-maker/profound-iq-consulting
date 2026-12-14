import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowRight, Lock } from "lucide-react";

export function RoleBasedRedirect() {
  const [location, navigate] = useLocation();
  const { isAuthenticated, user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;

    // Not authenticated
    if (!isAuthenticated || !user?.role) {
      navigate("/auth?mode=login", { replace: true });
      return;
    }

    const role = user.role?.toLowerCase();
    const portals = (user?.portals ?? []).map(p => p.portal);

    let target: string | null = null;
    if (role === "admin") {
      target = "/admin/dashboard";
    } else if (role === "staff") {
      target = "/staff/dashboard";
    } else if (portals.includes("junior")) {
      target = "/portal/junior/dashboard";
    } else if (portals.includes("senior")) {
      target = "/portal/senior";
    } else if (portals.includes("professional")) {
      target = "/professional/dashboard";
    } else if (portals.includes("organisation")) {
      target = "/organisation/dashboard";
    }
    // No portal assigned - stay on current page, don't navigate

    // Only navigate if we have a target and we're not already on it
    if (target && location !== target) {
      navigate(target, { replace: true });
    }
  }, [location, navigate, isAuthenticated, user?.role, loading]);

  // If redirected, this content won't be shown.
  // If no portal assigned, show an informative page.
  const portals = (user?.portals ?? []).map(p => p.portal);
  const hasPortal = portals.length > 0;

  const role = user?.role?.toLowerCase();
  const target: string | null = (() => {
    if (role === "admin") return "/admin/dashboard";
    if (role === "staff") return "/staff/dashboard";
    if (portals.includes("junior")) return "/portal/junior/dashboard";
    if (portals.includes("senior")) return "/portal/senior";
    if (portals.includes("professional")) return "/professional/dashboard";
    if (portals.includes("organisation")) return "/organisation/dashboard";
    return null;
  })();

  const isRedirecting = target !== null && location !== target;

  // While redirecting, render nothing
  if (isRedirecting) return null;

  return (
    <div className="min-h-screen bg-[#f7f3e8] text-[#16243d] flex items-center justify-center">
      <div className="max-w-md w-full rounded-3xl border border-[#16243d]/15 bg-white p-10 sm:p-14 shadow-sm text-center">
        {hasPortal ? (
          <>
            <Lock size={32} className="mx-auto mb-6 text-[#16243d]/10" aria-hidden="true" />
            <h1 className="font-serif text-3xl font-bold tracking-tight text-[#16243d] mb-3">
              Portal Access
            </h1>
            <p className="text-sm leading-7 text-[#4a566a] mb-8">
              You do not have access to this dashboard. Please contact your
              administrator to be assigned to an academy portal.
            </p>
            <Button
              asChild
              variant="outline"
              className="w-full"
            >
              <Link href="/portal">
                <ArrowRight size={14} aria-hidden="true" />
                Browse portals
              </Link>
            </Button>
          </>
        ) : (
          <>
            <Lock size={32} className="mx-auto mb-6 text-[#16243d]/10" aria-hidden="true" />
            <h1 className="font-serif text-3xl font-bold tracking-tight text-[#16243d] mb-3">
              No Portal Assigned
            </h1>
            <p className="text-sm leading-7 text-[#4a566a] mb-8">
              Your account is not linked to any academy portal yet. Please
              contact your administrator to set up your portal access.
            </p>
            <Button
              asChild
              variant="outline"
              className="w-full"
            >
              <Link href="/portal">
                <ArrowRight size={14} aria-hidden="true" />
                Browse portals
              </Link>
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

