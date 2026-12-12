import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { PORTAL_CONFIG, type PortalTier } from "@/lib/portalConfig";
import { isPortalSlug } from "@shared/authPortal";

const ACTIVE_PORTAL_KEY = "piq-active-portal";

/**
 * Portal enrollment state for the signed-in user.
 * `activePortal` is the last portal the user picked (persisted locally),
 * falling back to their first enrollment; `activePortalHome` resolves to
 * that portal's dashboard route when one is enrolled.
 */
export function usePortal() {
  const { user, portals, loading, isAuthenticated } = useAuth();
  const [storedPortal, setStoredPortal] = useState<PortalTier | null>(() => {
    if (typeof window === "undefined") return null;
    const saved = window.localStorage.getItem(ACTIVE_PORTAL_KEY);
    return saved && isPortalSlug(saved) ? saved : null;
  });

  const enrolledPortals = useMemo(
    () =>
      portals.filter(entry => isPortalSlug(entry.portal)) as Array<
        (typeof portals)[number] & { portal: PortalTier }
      >,
    [portals]
  );

  useEffect(() => {
    if (isAuthenticated && enrolledPortals.length === 1) {
      const only = enrolledPortals[0].portal;
      if (storedPortal !== only) setStoredPortal(only);
    }
  }, [isAuthenticated, enrolledPortals, storedPortal]);

  const selectPortal = useCallback((slug: PortalTier) => {
    setStoredPortal(slug);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(ACTIVE_PORTAL_KEY, slug);
    }
  }, []);

  const activePortal: PortalTier | null =
    (storedPortal &&
    enrolledPortals.some(entry => entry.portal === storedPortal)
      ? storedPortal
      : enrolledPortals[0]?.portal) ?? null;

  const activePortalHome = activePortal
    ? (PORTAL_CONFIG[activePortal].routes[0]?.path ?? null)
    : null;

  const hasAccessTo = useCallback(
    (slug: string) => enrolledPortals.some(entry => entry.portal === slug),
    [enrolledPortals]
  );

  return {
    user,
    isAuthenticated,
    loading,
    portals: enrolledPortals,
    activePortal,
    activePortalHome,
    selectPortal,
    hasAccessTo,
    needsPortalChoice: isAuthenticated && enrolledPortals.length > 1,
  };
}
