import { describe, expect, it } from "vitest";
import {
  getSeniorResumePath,
  isSeniorMilestonePath,
  seniorLastMilestoneStorageKey,
} from "@/lib/seniorResume";

describe("senior resume", () => {
  it("starts a new user at the introduction milestone", () => {
    expect(getSeniorResumePath([], null)).toBe("/portal/senior/introduction");
    expect(getSeniorResumePath(undefined, null)).toBe(
      "/portal/senior/introduction",
    );
  });

  it("resumes at the last visited milestone without repeating earlier tasks", () => {
    const milestones = [{ milestone: 1, status: "paid" }];
    expect(
      getSeniorResumePath(milestones, "/portal/senior/cluster-points"),
    ).toBe("/portal/senior/cluster-points");
    expect(
      getSeniorResumePath(milestones, "/portal/senior/subject-matcher"),
    ).toBe("/portal/senior/subject-matcher");
  });

  it("advances past a completed last milestone instead of repeating it", () => {
    const milestones = [
      { milestone: 3, status: "completed" },
      { milestone: 4, status: "paid" },
    ];
    expect(
      getSeniorResumePath(milestones, "/portal/senior/subject-matcher"),
    ).toBe("/portal/senior/psychometric");
  });

  it("falls back to the first incomplete milestone without a last path", () => {
    const milestones = [
      { milestone: 1, status: "completed" },
      { milestone: 2, status: "completed" },
      { milestone: 3, status: "paid" },
    ];
    expect(getSeniorResumePath(milestones, null)).toBe(
      "/portal/senior/subject-matcher",
    );
  });

  it("treats a paid introduction as done and resumes at cluster points", () => {
    expect(getSeniorResumePath([{ milestone: 1, status: "paid" }], null)).toBe(
      "/portal/senior/cluster-points",
    );
  });

  it("stays on the roadmap when every milestone is completed", () => {
    const milestones = [1, 2, 3, 4, 5, 6, 7].map(milestone => ({
      milestone,
      status: "completed",
    }));
    expect(getSeniorResumePath(milestones, null)).toBeNull();
    expect(
      getSeniorResumePath(milestones, "/portal/senior/mentorship"),
    ).toBeNull();
  });

  it("recognizes milestone paths and builds per-user storage keys", () => {
    expect(isSeniorMilestonePath("/portal/senior/psychometric")).toBe(true);
    expect(isSeniorMilestonePath("/portal/senior/psychometric/")).toBe(true);
    expect(isSeniorMilestonePath("/portal/senior")).toBe(false);
    expect(isSeniorMilestonePath("/portal/senior/dashboard")).toBe(false);
    expect(seniorLastMilestoneStorageKey("user-1")).toBe(
      "unipath_last_milestone_path:user-1",
    );
    expect(seniorLastMilestoneStorageKey(null)).toBe(
      "unipath_last_milestone_path:anonymous",
    );
  });
});
