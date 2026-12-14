/* UniPath senior roadmap — canonical milestone registry.
   Single source of truth for titles, routes, prices, and status derivation,
   consumed by the server (routers), stepper, shell, and dashboard home. */

export type UnipathMilestoneStatus =
  | "locked"
  | "available"
  | "paid"
  | "completed";

export type UnipathMilestoneDef = {
  id: number;
  key: string;
  title: string;
  shortLabel: string;
  description: string;
  route: string;
  priceKes: number;
  free: boolean;
};

export const UNIPATH_MILESTONES: UnipathMilestoneDef[] = [
  {
    id: 1,
    key: "introduction",
    title: "Introduction",
    shortLabel: "Introduction",
    description:
      "Learn how the UniPath roadmap works and what to expect at each milestone.",
    route: "/portal/senior/introduction",
    priceKes: 100,
    free: false,
  },
  {
    id: 2,
    key: "cluster-points",
    title: "KUCCPS Cluster Points",
    shortLabel: "Cluster Points",
    description:
      "Calculate your KUCCPS cluster points and check programme eligibility.",
    route: "/portal/senior/cluster-points",
    priceKes: 0,
    free: true,
  },
  {
    id: 3,
    key: "subject-matcher",
    title: "Subject Matcher",
    shortLabel: "Subject Matcher",
    description:
      "Align your KCSE subjects with university programmes and career pathways.",
    route: "/portal/senior/subject-matcher",
    priceKes: 0,
    free: true,
  },
  {
    id: 4,
    key: "psychometric",
    title: "Psychometric Assessment",
    shortLabel: "Psychometric",
    description:
      "Understand your strengths, interests, and preferences through a structured assessment.",
    route: "/portal/senior/psychometric",
    priceKes: 0,
    free: true,
  },
  {
    id: 5,
    key: "university-match",
    title: "University Match",
    shortLabel: "University Match",
    description:
      "Explore degree programmes by university and KUCCPS cluster to find your best fit.",
    route: "/portal/senior/university-match",
    priceKes: 0,
    free: true,
  },
  {
    id: 6,
    key: "analytics",
    title: "Reports & Analytics",
    shortLabel: "Reports",
    description:
      "Review your assessment reports and analytics, and download your psychometric PDF.",
    route: "/portal/senior/analytics",
    priceKes: 0,
    free: true,
  },
  {
    id: 7,
    key: "mentorship",
    title: "Mentorship Course",
    shortLabel: "Mentorship",
    description:
      "Essential Life Skills for Success — the certificate course for university readiness. KES 3,999 in 3 installments.",
    route: "/portal/senior/mentorship",
    priceKes: 3999,
    free: false,
  },
];

export const UNIPATH_TOTAL_MILESTONES = UNIPATH_MILESTONES.length;

export function unipathMilestoneById(
  id: number
): UnipathMilestoneDef | undefined {
  return UNIPATH_MILESTONES.find(milestone => milestone.id === id);
}

export function isFreeUnipathMilestone(id: number): boolean {
  return unipathMilestoneById(id)?.free === true;
}

export type MergedUnipathMilestone = UnipathMilestoneDef & {
  status: UnipathMilestoneStatus;
  storedStatus: string | null;
};

/**
 * Merge stored milestone rows ({ milestone, status }) with the registry,
 * deriving availability sequentially: a milestone is available once the
 * previous one is completed. Stored "locked" rows are treated as not
 * started so stale seed rows never hide an unlocked step.
 */
export function mergeUnipathMilestones(
  rows: readonly { milestone: number; status: string }[] = []
): MergedUnipathMilestone[] {
  const byId = new Map(rows.map(row => [row.milestone, row.status]));
  let previousCompleted = true;
  return UNIPATH_MILESTONES.map(def => {
    const stored = byId.get(def.id) ?? null;
    let status: UnipathMilestoneStatus;
    if (stored === "completed") status = "completed";
    else if (stored === "paid") status = "paid";
    else status = previousCompleted ? "available" : "locked";
    const merged: MergedUnipathMilestone = {
      ...def,
      status,
      storedStatus: stored,
    };
    previousCompleted = status === "completed";
    return merged;
  });
}

export function getNextUnipathMilestone(
  merged: readonly MergedUnipathMilestone[]
): MergedUnipathMilestone | undefined {
  return merged.find(milestone => milestone.status !== "completed");
}

export function unipathLockReason(
  merged: readonly MergedUnipathMilestone[],
  milestone: MergedUnipathMilestone
): string | null {
  if (milestone.status !== "locked") return null;
  const previous = unipathMilestoneById(milestone.id - 1);
  return previous
    ? `Complete “${previous.title}” to unlock`
    : "Locked";
}

export function unipathStatusLabel(status: UnipathMilestoneStatus): string {
  switch (status) {
    case "completed":
      return "Completed";
    case "paid":
      return "Paid — in progress";
    case "available":
      return "Up next";
    case "locked":
      return "Locked";
  }
}

/** Route a milestone id from a Paystack return: payment lands back on the dashboard. */
export const UNIPATH_HOME_ROUTE = "/portal/senior";
export const UNIPATH_MENTORSHIP_COURSE_SLUG = "pre-university-mentorship";
