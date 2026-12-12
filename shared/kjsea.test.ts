import { describe, expect, it } from "vitest";
import {
  KJSEA_LEVELS,
  KJSEA_SUBJECT_IDS,
  KJSEA_SUBJECTS,
  SENIOR_PATHWAYS,
  isKjseaLevelId,
  kjseaPathwayStrengths,
  pointsForKjseaLevel,
  summarizeKjseaScores,
  type KjseaSubjectScore,
} from "./kjsea";

describe("KJSEA performance levels", () => {
  it("maps EE1..BE2 to 8..1 points in order", () => {
    expect(KJSEA_LEVELS.map(l => [l.id, l.points])).toEqual([
      ["EE1", 8],
      ["EE2", 7],
      ["ME1", 6],
      ["ME2", 5],
      ["AE1", 4],
      ["AE2", 3],
      ["BE1", 2],
      ["BE2", 1],
    ]);
  });

  it("names the four expectation families", () => {
    const families = new Map(KJSEA_LEVELS.map(l => [l.family, l.familyLabel]));
    expect(families.get("EE")).toBe("Exceeding Expectations");
    expect(families.get("ME")).toBe("Meeting Expectations");
    expect(families.get("AE")).toBe("Approaching Expectations");
    expect(families.get("BE")).toBe("Below Expectations");
  });

  it("resolves points and rejects unknown levels", () => {
    expect(pointsForKjseaLevel("EE1")).toBe(8);
    expect(pointsForKjseaLevel("BE2")).toBe(1);
    expect(pointsForKjseaLevel(null)).toBeNull();
    expect(isKjseaLevelId("ME2")).toBe(true);
    expect(isKjseaLevelId("A1")).toBe(false);
  });
});

describe("KJSEA subjects and pathways", () => {
  it("lists unique core and additional subjects", () => {
    expect(new Set(KJSEA_SUBJECT_IDS).size).toBe(KJSEA_SUBJECT_IDS.length);
    expect(KJSEA_SUBJECTS.filter(s => s.group === "core")).toHaveLength(9);
    expect(KJSEA_SUBJECT_IDS).toContain("mathematics");
    expect(KJSEA_SUBJECT_IDS).toContain("integrated-science");
  });

  it("contains exactly the nine KJSEA subjects in order with precise names", () => {
    expect(KJSEA_SUBJECTS.map(s => s.name)).toEqual([
      "English",
      "Kiswahili/KSL",
      "Mathematics",
      "Integrated Science",
      "Agriculture",
      "Social Studies",
      "Religious Education (CRE/HRE/IRE)",
      "Creative Arts & Sports",
      "Pre-Technical Studies",
    ]);
  });

  it("provides the three senior pathways with tracks and foundation subjects", () => {
    expect(SENIOR_PATHWAYS.map(p => p.id)).toEqual([
      "stem",
      "social-sciences",
      "arts-and-sports-science",
    ]);
    for (const pathway of SENIOR_PATHWAYS) {
      expect(pathway.tracks.length).toBeGreaterThan(0);
      for (const subjectId of pathway.foundationSubjectIds) {
        expect(KJSEA_SUBJECT_IDS).toContain(subjectId);
      }
    }
  });
});

describe("summarizeKjseaScores", () => {
  const scores: KjseaSubjectScore[] = [
    { subjectId: "mathematics", level: "EE1" },
    { subjectId: "english", level: "ME1" },
    { subjectId: "kiswahili", level: "ME2" },
    { subjectId: "integrated-science", level: null },
  ];

  it("totals points over taken subjects only", () => {
    const summary = summarizeKjseaScores(scores);
    expect(summary.takenCount).toBe(3);
    expect(summary.totalPoints).toBe(19);
    expect(summary.meanPoints).toBe(6.33);
    expect(summary.bestSubjectIds).toEqual(["mathematics"]);
    expect(summary.weakestSubjectIds).toEqual(["kiswahili"]);
  });

  it("handles an empty record", () => {
    const summary = summarizeKjseaScores([]);
    expect(summary).toEqual({
      takenCount: 0,
      totalPoints: 0,
      meanPoints: null,
      bestSubjectIds: [],
      weakestSubjectIds: [],
    });
  });
});

describe("kjseaPathwayStrengths", () => {
  it("averages foundation-subject points per pathway", () => {
    const scores: KjseaSubjectScore[] = [
      { subjectId: "mathematics", level: "EE1" },
      { subjectId: "integrated-science", level: "EE2" },
      { subjectId: "english", level: "BE1" },
    ];
    const strengths = kjseaPathwayStrengths(scores);
    const stem = strengths.find(s => s.pathwayId === "stem");
    const social = strengths.find(s => s.pathwayId === "social-sciences");
    const arts = strengths.find(s => s.pathwayId === "arts-and-sports-science");
    expect(stem).toEqual({ pathwayId: "stem", takenCount: 2, meanPoints: 7.5 });
    expect(social?.meanPoints).toBe(2);
    expect(arts?.meanPoints).toBe(4.5);
  });

  it("returns null means when no foundation subject is recorded", () => {
    const strengths = kjseaPathwayStrengths([{ subjectId: "mathematics", level: null }]);
    expect(strengths.every(s => s.meanPoints === null)).toBe(true);
  });
});
