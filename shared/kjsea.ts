/**
 * KJSEA (Kenya Junior School Education Assessment) learner records.
 *
 * Learners record a performance level for each junior-secondary subject.
 * Levels and points (8 highest, 1 lowest):
 *   EE1 = 8 · EE2 = 7 · ME1 = 6 · ME2 = 5 · AE1 = 4 · AE2 = 3 · BE1 = 2 · BE2 = 1
 * where EE = Exceeding Expectations, ME = Meeting Expectations,
 * AE = Approaching Expectations and BE = Below Expectations.
 *
 * Learners also record their preferred Senior School career pathways
 * (STEM, Social Sciences, Arts & Sports Science) and career aspirations.
 */

export type KjseaLevelId = "EE1" | "EE2" | "ME1" | "ME2" | "AE1" | "AE2" | "BE1" | "BE2";

export type KjseaLevel = {
  id: KjseaLevelId;
  family: "EE" | "ME" | "AE" | "BE";
  familyLabel: string;
  points: number;
};

export const KJSEA_LEVELS: readonly KjseaLevel[] = [
  { id: "EE1", family: "EE", familyLabel: "Exceeding Expectations", points: 8 },
  { id: "EE2", family: "EE", familyLabel: "Exceeding Expectations", points: 7 },
  { id: "ME1", family: "ME", familyLabel: "Meeting Expectations", points: 6 },
  { id: "ME2", family: "ME", familyLabel: "Meeting Expectations", points: 5 },
  { id: "AE1", family: "AE", familyLabel: "Approaching Expectations", points: 4 },
  { id: "AE2", family: "AE", familyLabel: "Approaching Expectations", points: 3 },
  { id: "BE1", family: "BE", familyLabel: "Below Expectations", points: 2 },
  { id: "BE2", family: "BE", familyLabel: "Below Expectations", points: 1 },
];

export const KJSEA_LEVEL_IDS: readonly KjseaLevelId[] = KJSEA_LEVELS.map(l => l.id);

const LEVEL_BY_ID = new Map(KJSEA_LEVELS.map(l => [l.id, l]));

export function isKjseaLevelId(value: string): value is KjseaLevelId {
  return LEVEL_BY_ID.has(value as KjseaLevelId);
}

/** Points for a performance level, or null when no level is recorded. */
export function pointsForKjseaLevel(level: KjseaLevelId | null | undefined): number | null {
  if (!level) return null;
  return LEVEL_BY_ID.get(level)?.points ?? null;
}

export type KjseaSubjectGroup = "core" | "additional";

export type KjseaSubject = {
  id: string;
  name: string;
  group: KjseaSubjectGroup;
};

export const KJSEA_SUBJECTS: readonly KjseaSubject[] = [
  { id: "english", name: "English", group: "core" },
  { id: "kiswahili", name: "Kiswahili/KSL", group: "core" },
  { id: "mathematics", name: "Mathematics", group: "core" },
  { id: "integrated-science", name: "Integrated Science", group: "core" },
  { id: "agriculture-and-nutrition", name: "Agriculture", group: "core" },
  { id: "social-studies", name: "Social Studies", group: "core" },
  { id: "religious-education", name: "Religious Education (CRE/HRE/IRE)", group: "core" },
  { id: "creative-arts-and-sports", name: "Creative Arts & Sports", group: "core" },
  { id: "pre-technical-studies", name: "Pre-Technical Studies", group: "core" },
];

export const KJSEA_SUBJECT_IDS: readonly string[] = KJSEA_SUBJECTS.map(s => s.id);

const SUBJECT_BY_ID = new Map(KJSEA_SUBJECTS.map(s => [s.id, s]));

export function kjseaSubjectName(subjectId: string): string {
  return SUBJECT_BY_ID.get(subjectId)?.name ?? subjectId;
}

export type SeniorPathway = {
  id: string;
  name: string;
  tracks: readonly { id: string; name: string }[];
  /** KJSEA foundation subjects KNEC weights for this pathway. */
  foundationSubjectIds: readonly string[];
};

export const SENIOR_PATHWAYS: readonly SeniorPathway[] = [
  {
    id: "stem",
    name: "STEM",
    tracks: [
      { id: "pure-sciences", name: "Pure Sciences" },
      { id: "applied-sciences", name: "Applied Sciences" },
      { id: "technical-studies", name: "Technical Studies" },
    ],
    foundationSubjectIds: [
      "mathematics",
      "integrated-science",
      "agriculture-and-nutrition",
      "pre-technical-studies",
    ],
  },
  {
    id: "social-sciences",
    name: "Social Sciences",
    tracks: [
      { id: "languages-and-literature", name: "Languages and Literature" },
      { id: "humanities-and-business-studies", name: "Humanities and Business Studies" },
    ],
    foundationSubjectIds: [
      "english",
      "kiswahili",
      "social-studies",
      "pre-technical-studies",
      "religious-education",
    ],
  },
  {
    id: "arts-and-sports-science",
    name: "Arts and Sports Science",
    tracks: [
      { id: "arts", name: "Arts" },
      { id: "sports", name: "Sports" },
    ],
    foundationSubjectIds: [
      "english",
      "kiswahili",
      "creative-arts-and-sports",
      "integrated-science",
    ],
  },
];

export const SENIOR_PATHWAY_IDS: readonly string[] = SENIOR_PATHWAYS.map(p => p.id);

export function seniorPathwayById(pathwayId: string): SeniorPathway | undefined {
  return SENIOR_PATHWAYS.find(p => p.id === pathwayId);
}

export type KjseaSubjectScore = {
  subjectId: string;
  level: KjseaLevelId | null;
};

export type KjseaPathwayChoice = {
  pathwayId: string;
  trackId: string | null;
  career: string;
};

export type KjseaSummary = {
  takenCount: number;
  totalPoints: number;
  meanPoints: number | null;
  bestSubjectIds: string[];
  weakestSubjectIds: string[];
};

/** Summarise recorded subject levels: counts, total/mean points, strongest and weakest subjects. */
export function summarizeKjseaScores(scores: readonly KjseaSubjectScore[]): KjseaSummary {
  const taken = scores
    .map(score => ({ subjectId: score.subjectId, points: pointsForKjseaLevel(score.level) }))
    .filter((entry): entry is { subjectId: string; points: number } => entry.points !== null);

  const totalPoints = taken.reduce((sum, entry) => sum + entry.points, 0);
  const meanPoints = taken.length > 0 ? Math.round((totalPoints / taken.length) * 100) / 100 : null;

  const maxPoints = taken.reduce((max, entry) => Math.max(max, entry.points), 0);
  const minPoints = taken.length > 0 ? Math.min(...taken.map(entry => entry.points)) : 0;

  return {
    takenCount: taken.length,
    totalPoints,
    meanPoints,
    bestSubjectIds: taken.filter(e => e.points === maxPoints && maxPoints > 0).map(e => e.subjectId),
    weakestSubjectIds: taken.filter(e => e.points === minPoints && minPoints > 0).map(e => e.subjectId),
  };
}

export type KjseaPathwayStrength = {
  pathwayId: string;
  takenCount: number;
  meanPoints: number | null;
};

/**
 * Indicative pathway strength: the unweighted mean points over the pathway's
 * KNEC foundation subjects that the learner has recorded. This is a study
 * guide only — KNEC's official Pathway Performance Index also weights
 * subjects and compares against national mean performance.
 */
export function kjseaPathwayStrengths(
  scores: readonly KjseaSubjectScore[],
): KjseaPathwayStrength[] {
  const pointsBySubject = new Map(
    scores
      .map(score => [score.subjectId, pointsForKjseaLevel(score.level)] as const)
      .filter(([, points]) => points !== null),
  );
  return SENIOR_PATHWAYS.map(pathway => {
    const points = pathway.foundationSubjectIds
      .map(id => pointsBySubject.get(id) ?? null)
      .filter((value): value is number => value !== null);
    return {
      pathwayId: pathway.id,
      takenCount: points.length,
      meanPoints:
        points.length > 0
          ? Math.round((points.reduce((sum, value) => sum + value, 0) / points.length) * 100) / 100
          : null,
    };
  });
}
