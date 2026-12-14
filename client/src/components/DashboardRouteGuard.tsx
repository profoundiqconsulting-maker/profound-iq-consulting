/* Profound IQ — Dashboard route guard.
 *
 * Enforces authentication and role/portal-based access control for dashboards.
 * Prevents dashboards from loading or accessing content meant for other
 * role-specific dashboards.
 *
 * - requireAuth (default true): whether sign-in is required. Set false for
 *   /junior/dashboard, which is publicly accessible (server-side gates
 *   mutations such as saving content).
 * - allowedRoles: roles permitted to access (e.g. ["admin"], ["staff"]).
 *   If empty, role is not checked.
 * - allowedPortals: portal slugs permitted to access (e.g. ["junior"]).
 *   If empty, portal is not checked.
 * - redirectTo: where to send unauthenticated/unauthorized users.
 */
import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";

type DashboardRouteGuardProps = {
  children: React.ReactNode;
  allowedRoles?: string[];
  allowedPortals?: string[];
  requireAuth?: boolean;
  redirectTo?: string;
};

function dashboardForRole(role: string): string {
  if (role === "admin") return "/admin/dashboard";
  if (role === "staff") return "/staff/dashboard";
  return "/dashboard";
}

export function DashboardRouteGuard({
  children,
  allowedRoles = [],
  allowedPortals = [],
  requireAuth = true,
  redirectTo,
}: DashboardRouteGuardProps) {
  const [location, navigate] = useLocation();
  const { isAuthenticated, user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;

    // Not authenticated
    if (!isAuthenticated) {
      if (requireAuth) {
        navigate(redirectTo ?? "/auth?mode=login", { replace: true });
      }
      return;
    }

    const role = user?.role?.toLowerCase();

    // Role-based access control
    if (allowedRoles.length > 0 && role && !allowedRoles.includes(role)) {
      const target = redirectTo ?? dashboardForRole(role);
      if (location !== target) {
        navigate(target, { replace: true });
      }
      return;
    }

    // Portal-based access control
    if (allowedPortals.length > 0) {
      const userPortals = (user?.portals ?? []).map(p => p.portal);
      const hasAccess = allowedPortals.some(p => userPortals.includes(p));
      if (!hasAccess) {
        // Redirect to /dashboard so RoleBasedRedirect routes to the correct
        // dashboard based on the user's actual portals.
        navigate("/dashboard", { replace: true });
        return;
      }
    }
  }, [location, navigate, isAuthenticated, user?.role, loading]);

  // Render guard: block while loading or not authenticated/authorized
  const authedOk = !requireAuth || isAuthenticated;
  const hasRoleAccess =
    allowedRoles.length === 0 ||
    !user?.role ||
    allowedRoles.includes(user.role.toLowerCase());

  if (loading || !authedOk || !hasRoleAccess) {
    return null;
  }

  return <>{children}</>;
}

