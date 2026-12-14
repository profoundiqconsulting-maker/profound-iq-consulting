import { describe, expect, it } from "vitest";
import {
  UNIPATH_MILESTONES,
  getNextUnipathMilestone,
  isFreeUnipathMilestone,
  mergeUnipathMilestones,
  unipathLockReason,
} from "./unipathMilestones";

describe("UniPath milestone registry", () => {
  it("defines seven sequential milestones with unique routes", () => {
    expect(UNIPATH_MILESTONES).toHaveLength(7);
    expect(UNIPATH_MILESTONES.map(m => m.id)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(new Set(UNIPATH_MILESTONES.map(m => m.route)).size).toBe(7);
  });

  it("marks only milestones 2–6 as free", () => {
    expect(isFreeUnipathMilestone(1)).toBe(false);
    expect(isFreeUnipathMilestone(2)).toBe(true);
    expect(isFreeUnipathMilestone(6)).toBe(true);
    expect(isFreeUnipathMilestone(7)).toBe(false);
    expect(isFreeUnipathMilestone(8)).toBe(false);
  });

  it("derives availability sequentially from stored rows", () => {
    const merged = mergeUnipathMilestones([
      { milestone: 1, status: "completed" },
      { milestone: 2, status: "completed" },
      { milestone: 3, status: "locked" },
    ]);
    expect(merged.map(m => m.status)).toEqual([
      "completed",
      "completed",
      "available",
      "locked",
      "locked",
      "locked",
      "locked",
    ]);
    expect(getNextUnipathMilestone(merged)?.id).toBe(3);
  });

  it("starts a new learner at milestone 1 available, rest locked", () => {
    const merged = mergeUnipathMilestones([]);
    expect(merged[0].status).toBe("available");
    expect(merged[1].status).toBe("locked");
    expect(unipathLockReason(merged, merged[2])).toContain(
      "KUCCPS Cluster Points"
    );
  });

  it("preserves paid status without unlocking the next milestone", () => {
    const merged = mergeUnipathMilestones([{ milestone: 1, status: "paid" }]);
    expect(merged[0].status).toBe("paid");
    expect(merged[1].status).toBe("locked");
    expect(getNextUnipathMilestone(merged)?.id).toBe(1);
  });
});
