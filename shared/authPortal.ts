export const PORTAL_SLUGS = [
  "junior",
  "senior",
  "professional",
  "organisation",
] as const;

export type PortalSlug = (typeof PORTAL_SLUGS)[number];

export function isPortalSlug(value: unknown): value is PortalSlug {
  return (
    typeof value === "string" &&
    (PORTAL_SLUGS as readonly string[]).includes(value)
  );
}

export type UserPortalEnrollment = {
  portal: string;
  role: string;
  invitedAt?: string | Date | null;
  acceptedAt?: string | Date | null;
};

/** Keep only enrollments pointing at known portal slugs, de-duplicated. */
export function validPortalEnrollments(
  portals: readonly UserPortalEnrollment[] | null | undefined
): UserPortalEnrollment[] {
  const seen = new Set<string>();
  const result: UserPortalEnrollment[] = [];
  for (const enrollment of portals ?? []) {
    if (!enrollment || !isPortalSlug(enrollment.portal)) continue;
    if (seen.has(enrollment.portal)) continue;
    seen.add(enrollment.portal);
    result.push(enrollment);
  }
  return result;
}

export type PostLoginStep =
  | { action: "navigate"; path: string }
  | { action: "choose"; portals: UserPortalEnrollment[] };

/**
 * Decide where a signed-in user lands:
 * - an explicit returnTo always wins;
 * - a requested (?portal=) portal wins when the account is enrolled in it;
 * - a single enrollment goes straight to that portal's home;
 * - multiple enrollments require an explicit portal-selection step;
 * - no enrollments fall back to the portal index.
 */
export function resolvePostLoginStep(input: {
  portals: readonly UserPortalEnrollment[] | null | undefined;
  explicitReturnTo?: string | null;
  requestedPortal?: string | null;
  portalHome: (slug: PortalSlug) => string | undefined;
  fallback?: string;
}): PostLoginStep {
  const fallback = input.fallback ?? "/portal";
  if (input.explicitReturnTo) {
    return { action: "navigate", path: input.explicitReturnTo };
  }
  const enrollments = validPortalEnrollments(input.portals);
  if (isPortalSlug(input.requestedPortal)) {
    const requested = enrollments.find(
      enrollment => enrollment.portal === input.requestedPortal
    );
    if (requested) {
      const home = input.portalHome(requested.portal as PortalSlug);
      if (home) return { action: "navigate", path: home };
    }
  }
  if (enrollments.length === 1) {
    const home = input.portalHome(enrollments[0].portal as PortalSlug);
    if (home) return { action: "navigate", path: home };
    return { action: "navigate", path: fallback };
  }
  if (enrollments.length > 1) {
    return { action: "choose", portals: enrollments };
  }
  return { action: "navigate", path: fallback };
}
