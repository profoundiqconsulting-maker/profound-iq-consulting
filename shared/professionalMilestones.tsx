/* Profound IQ — Professional Academy milestones.
 *
 * Personalized milestones for professional users after completing the
 * /assessment. Milestones are free (no payment required) and unlock
 * sequentially: milestone N+1 becomes available once milestone N is
 * completed.
 *
 * Categories: Courses, Psychometrics, Consulting.
 *
 * Custom milestones: users can add courses from the catalogue or consulting
 * services as personal milestones, and remove them at any time.
 */

import type { ReactNode } from "react";
import { BookOpen, BrainCircuit, Users } from "lucide-react";

export type ProfessionalMilestoneStatus = "locked" | "available" | "completed";

export type ProfessionalMilestoneDef = {
  id: number;
  key: string;
  category: "courses" | "psychometrics" | "consulting";
  title: string;
  shortLabel: string;
  description: string;
  route: string;
  autoUnlock?: boolean; // Auto-unlocked after assessment completion
  isCustom?: false;
};

export type CustomMilestoneDef = {
  id: number; // negative DB id for custom milestones
  key: string;
  category: "courses" | "psychometrics" | "consulting";
  title: string;
  shortLabel: string;
  description: string;
  route: string;
  isCustom: true;
  sourceType: "course" | "consulting" | "service";
  sourceSlug: string;
};

export type AnyMilestoneDef = ProfessionalMilestoneDef | CustomMilestoneDef;

export const PROFESSIONAL_MILESTONES: ProfessionalMilestoneDef[] = [
  // ── Courses ────────────────────────────────────────────────────────
  {
    id: 1,
    key: "explore-courses",
    category: "courses",
    title: "Explore the course catalogue",
    shortLabel: "Explore courses",
    description:
      "Browse the professional course catalogue and discover programmes that match your development goals.",
    route: "/courses",
    autoUnlock: true,
  },
  {
    id: 2,
    key: "enroll-first-course",
    category: "courses",
    title: "Enrol in your first course",
    shortLabel: "Enrol in course",
    description:
      "Enrol in a professional development course and begin your learning journey.",
    route: "/courses",
    autoUnlock: false,
  },
  {
    id: 3,
    key: "complete-first-course",
    category: "courses",
    title: "Complete your first course",
    shortLabel: "Complete course",
    description:
      "Finish all lessons and pass the quizzes in your first enrolled course.",
    route: "/courses",
    autoUnlock: false,
  },

  // ── Psychometrics ──────────────────────────────────────────────────
  {
    id: 4,
    key: "take-psychometrics",
    category: "psychometrics",
    title: "Take the psychometric assessment",
    shortLabel: "Psychometrics",
    description:
      "Understand your strengths, interests, and workplace preferences through a structured psychometric assessment.",
    route: "/psychometrics",
    autoUnlock: true,
  },
  {
    id: 5,
    key: "view-psychometric-report",
    category: "psychometrics",
    title: "View your psychometric report",
    shortLabel: "View report",
    description:
      "Review your psychometric assessment report and download your results.",
    route: "/dashboard/roadmap",
    autoUnlock: false,
  },

  // ── Consulting ─────────────────────────────────────────────────────
  {
    id: 6,
    key: "book-consultation",
    category: "consulting",
    title: "Book a consulting session",
    shortLabel: "Book consultation",
    description:
      "Schedule a one-on-one consulting session to discuss your professional development plan.",
    route: "/contact",
    autoUnlock: false,
  },
  {
    id: 7,
    key: "complete-consulting-session",
    category: "consulting",
    title: "Complete your consulting session",
    shortLabel: "Complete consultation",
    description:
      "Attend your consulting session and receive a personalized development roadmap.",
    route: "/contact",
    autoUnlock: false,
  },
];

export const PROFESSIONAL_TOTAL_REGISTRY_MILESTONES =
  PROFESSIONAL_MILESTONES.length;

export function professionalMilestoneById(
  id: number
): ProfessionalMilestoneDef | undefined {
  return PROFESSIONAL_MILESTONES.find(milestone => milestone.id === id);
}

export function customMilestoneDef(
  id: number,
  category: "courses" | "psychometrics" | "consulting",
  title: string,
  shortLabel: string,
  description: string,
  route: string,
  sourceType: "course" | "consulting" | "service",
  sourceSlug: string
): CustomMilestoneDef {
  return {
    id,
    key: `custom-${id}`,
    category,
    title,
    shortLabel,
    description,
    route,
    isCustom: true,
    sourceType,
    sourceSlug,
  };
}

export type MergedProfessionalMilestone = AnyMilestoneDef & {
  status: ProfessionalMilestoneStatus;
  storedStatus: string | null;
  isCustom: boolean;
  sourceType?: "course" | "consulting" | "service";
  sourceSlug?: string;
};

/**
 * Merge stored milestone rows with the registry + custom milestones,
 * deriving availability sequentially: a milestone is available once the
 * previous one is completed.
 */
export function mergeProfessionalMilestones(
  registry: ProfessionalMilestoneDef[],
  custom: CustomMilestoneDef[],
  rows: readonly {
    milestone: number;
    status: string;
    isCustom: boolean | number | null;
    customTitle?: string | null;
    customDescription?: string | null;
    customRoute?: string | null;
    customCategory?: string | null;
    sourceType?: string | null;
    sourceSlug?: string | null;
  }[] = []
): MergedProfessionalMilestone[] {
  const byId = new Map(
    rows.map(row => [row.milestone, row])
  );
  const allDefs: AnyMilestoneDef[] = [
    ...registry,
    ...custom.map(c => ({ ...c, id: -c.id })),
  ];
  allDefs.sort((a, b) => a.id - b.id);

  let previousCompleted = true;
  return allDefs.map(def => {
    const stored = byId.get(def.id) ?? null;
    let status: ProfessionalMilestoneStatus;
    if (stored && stored.status === "completed") status = "completed";
    else if (stored && stored.status === "available") status = "available";
    else status = previousCompleted ? "available" : "locked";

    const merged: MergedProfessionalMilestone = {
      ...def,
      status,
      storedStatus: stored?.status ?? null,
      isCustom: def.isCustom ?? false,
      sourceType: stored?.sourceType as
        | "course"
        | "consulting"
        | "service"
        | undefined,
      sourceSlug: stored?.sourceSlug ?? undefined,
    } as MergedProfessionalMilestone;
    previousCompleted = status === "completed";
    return merged;
  });
}

export function getNextProfessionalMilestone(
  merged: readonly MergedProfessionalMilestone[]
): MergedProfessionalMilestone | undefined {
  return merged.find(milestone => milestone.status !== "completed");
}

export function professionalMilestoneLockReason(
  merged: readonly MergedProfessionalMilestone[],
  milestone: MergedProfessionalMilestone
): string | null {
  if (milestone.status !== "locked") return null;
  const previousIndex = merged.findIndex(m => m.id === milestone.id) - 1;
  const previous = previousIndex >= 0 ? merged[previousIndex] : undefined;
  return previous
    ? `Complete “${previous.title}” to unlock`
    : "Locked";
}

export function professionalMilestoneStatusLabel(
  status: ProfessionalMilestoneStatus
): string {
  switch (status) {
    case "completed":
      return "Completed";
    case "available":
      return "Up next";
    case "locked":
      return "Locked";
  }
}

export function categoryLabel(category: string): string {
  switch (category) {
    case "courses":
      return "Courses";
    case "psychometrics":
      return "Psychometrics";
    case "consulting":
      return "Consulting";
    default:
      return "Courses";
  }
}

export function categoryIcon(category: string): ReactNode {
  switch (category) {
    case "courses":
      return <BookOpen size={16} />;
    case "psychometrics":
      return <BrainCircuit size={16} />;
    case "consulting":
      return <Users size={16} />;
    default:
      return <BookOpen size={16} />;
  }
}

export function customMilestoneIcon(
  sourceType: "course" | "consulting" | "service"
): ReactNode {
  switch (sourceType) {
    case "course":
      return <BookOpen size={16} />;
    case "consulting":
      return <Users size={16} />;
    case "service":
      return <BrainCircuit size={16} />;
  }
}
