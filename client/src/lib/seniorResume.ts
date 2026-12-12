export const SENIOR_MILESTONE_ROUTES: { id: number; route: string; title: string }[] = [
  { id: 1, route: "/portal/senior/introduction", title: "Introduction" },
  { id: 2, route: "/portal/senior/cluster-points", title: "Cluster Points" },
  { id: 3, route: "/portal/senior/subject-matcher", title: "Subject Matcher" },
  { id: 4, route: "/portal/senior/psychometric", title: "Psychometric Assessment" },
  { id: 5, route: "/portal/senior/university-match", title: "University Match" },
  { id: 6, route: "/portal/senior/analytics", title: "Reports & Analytics" },
  { id: 7, route: "/portal/senior/mentorship", title: "Pre-University Mentorship" },
];

export function seniorLastMilestoneStorageKey(userKey?: string | null): string {
  return `unipath_last_milestone_path:${userKey ?? "anonymous"}`;
}

export function isSeniorMilestonePath(path: string): boolean {
  const normalized =
    path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;
  return SENIOR_MILESTONE_ROUTES.some(m => m.route === normalized);
}

export function getSeniorResumePath(
  milestones: { milestone: number; status: string }[] | undefined | null,
  lastPath: string | null,
): string | null {
  const byId = new Map((milestones ?? []).map(m => [m.milestone, m.status]));
  const lastIndex = SENIOR_MILESTONE_ROUTES.findIndex(
    m => m.route === lastPath,
  );
  if (lastIndex >= 0) {
    const last = SENIOR_MILESTONE_ROUTES[lastIndex];
    if (byId.get(last.id) !== "completed") return last.route;
    return SENIOR_MILESTONE_ROUTES[lastIndex + 1]?.route ?? null;
  }
  const current = SENIOR_MILESTONE_ROUTES.find(
    m => byId.get(m.id) !== "completed",
  );
  if (!current) return null;
  if (current.id === 1 && byId.get(1) === "paid") {
    return SENIOR_MILESTONE_ROUTES[1].route;
  }
  return current.route;
}
