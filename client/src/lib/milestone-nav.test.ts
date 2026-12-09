import { describe, expect, it, vi, afterEach, beforeEach } from "vitest";
import {
  MilestoneNavigator,
  DEFAULT_NAV_CONFIG,
  ease,
} from "@/lib/milestone-nav";
import type { Milestone } from "@/lib/milestone-nav";

const milestones: Milestone[] = [
  { id: 1, key: "m1", title: "M1", icon: () => null },
  { id: 2, key: "m2", title: "M2", icon: () => null },
  { id: 3, key: "m3", title: "M3", icon: () => null },
  { id: 4, key: "m4", title: "M4", icon: () => null },
];

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("MilestoneNavigator — basic navigation", () => {
  it("starts at the first milestone", () => {
    const nav = new MilestoneNavigator(milestones);
    expect(nav.getState()).toBe("idle");
    expect(nav.getCurrentMilestone()?.id).toBe(1);
    expect(nav.getPosition().current).toBe(0);
  });

  it("navigates to a valid milestone by id", () => {
    const nav = new MilestoneNavigator(milestones);
    const result = nav.navigateTo(3);
    expect(result).toBe(true);
    expect(nav.getState()).toBe("moving");
    expect(nav.getPosition().target).toBe(2);
  });

  it("returns false for invalid milestone id", () => {
    const nav = new MilestoneNavigator(milestones);
    const result = nav.navigateTo(99);
    expect(result).toBe(false);
    expect(nav.getState()).toBe("idle");
  });

  it("navigates by offset (+1 next, -1 previous)", () => {
    const nav = new MilestoneNavigator(milestones);
    expect(nav.navigateByOffset(1)).toBe(true);
    expect(nav.getPosition().target).toBe(1);

    const nav2 = new MilestoneNavigator(milestones);
    nav2.navigateTo(4);
    expect(nav2.navigateByOffset(-1)).toBe(true);
    expect(nav2.getPosition().target).toBe(2);
  });

  it("rejects out-of-bounds offset navigation", () => {
    const nav = new MilestoneNavigator(milestones);
    expect(nav.navigateByOffset(-1)).toBe(false);
    nav.navigateTo(4);
    expect(nav.navigateByOffset(1)).toBe(false);
  });

  it("jumpTo bypasses animation and arrives immediately", () => {
    const nav = new MilestoneNavigator(milestones);
    const events: any[] = [];
    nav.on("arrive", e => events.push(e));

    nav.jumpTo(3);
    expect(nav.getState()).toBe("arrived");
    expect(nav.getPosition().current).toBe(2);
    expect(nav.getPosition().progress).toBe(1);
    expect(events).toHaveLength(1);
    expect(events[0].to).toBe(3);
  });
});

describe("MilestoneNavigator — easing", () => {
  it("linear easing produces t", () => {
    expect(ease("linear", 0)).toBe(0);
    expect(ease("linear", 0.5)).toBe(0.5);
    expect(ease("linear", 1)).toBe(1);
  });

  it("easeIn starts slow, ends fast", () => {
    expect(ease("easeIn", 0)).toBe(0);
    expect(ease("easeIn", 1)).toBe(1);
    expect(ease("easeIn", 0.5)).toBe(0.25);
  });

  it("easeOut starts fast, ends slow", () => {
    expect(ease("easeOut", 0)).toBe(0);
    expect(ease("easeOut", 1)).toBe(1);
    expect(ease("easeOut", 0.5)).toBe(0.75);
  });

  it("easeInOut is symmetric", () => {
    expect(ease("easeInOut", 0)).toBe(0);
    expect(ease("easeInOut", 1)).toBe(1);
    expect(ease("easeInOut", 0.5)).toBe(0.5);
  });

  it("clamps input to [0, 1]", () => {
    expect(ease("linear", -0.5)).toBe(0);
    expect(ease("linear", 1.5)).toBe(1);
  });

  it("falls back to easeInOut for unknown easing name", () => {
    expect(ease("nonexistent" as any, 0.5)).toBe(ease("easeInOut", 0.5));
  });
});

describe("MilestoneNavigator — events", () => {
  it("emits start, progress, and arrive events in order", () => {
    const nav = new MilestoneNavigator(milestones, { durationMs: 100 });
    const events: any[] = [];
    nav.on("start", e => events.push(e));
    nav.on("progress", e => events.push(e));
    nav.on("arrive", e => events.push(e));

    nav.navigateTo(4);
    vi.advanceTimersByTime(100);
    nav.tick(Date.now());

    expect(events[0].type).toBe("start");
    expect(events[events.length - 1].type).toBe("arrive");
  });

  it("emits error for invalid navigateTo", () => {
    const nav = new MilestoneNavigator(milestones);
    const events: any[] = [];
    nav.on("error", e => events.push(e));
    nav.navigateTo(99);
    expect(events[0].type).toBe("error");
    expect(events[0].to).toBe(99);
  });
});

describe("MilestoneNavigator — interruption", () => {
  it("interrupts a moving transition when allowInterrupt is true", () => {
    const nav = new MilestoneNavigator(milestones, {
      durationMs: 1000,
      allowInterrupt: true,
    });
    const events: any[] = [];
    nav.on("interrupt", e => events.push(e));
    nav.on("start", e => events.push(e));

    nav.navigateTo(4); // start moving 0 -> 3
    nav.navigateTo(2); // interrupt, retarget to 1

    const interruptEvents = events.filter(e => e.type === "interrupt");
    expect(interruptEvents).toHaveLength(1);
    expect(nav.getState()).toBe("moving");
    expect(nav.getPosition().target).toBe(1);
  });

  it("queues inputs when allowInterrupt is false and queueInputs is true", () => {
    const nav = new MilestoneNavigator(milestones, {
      durationMs: 1000,
      allowInterrupt: false,
      queueInputs: true,
    });
    const queueEvents: any[] = [];
    nav.on("queue", e => queueEvents.push(e));

    nav.navigateTo(3);
    nav.navigateTo(2);
    nav.navigateTo(4);

    expect(queueEvents).toHaveLength(2);
    expect(nav.getState()).toBe("moving");
  });

  it("drops inputs when allowInterrupt is false and queueInputs is false", () => {
    const nav = new MilestoneNavigator(milestones, {
      durationMs: 1000,
      allowInterrupt: false,
      queueInputs: false,
    });

    nav.navigateTo(3);
    const result = nav.navigateTo(2);
    expect(result).toBe(false);
    expect(nav.getPosition().target).toBe(2); // still heading to the original target
  });

  it("respects maxQueue limit", () => {
    const nav = new MilestoneNavigator(milestones, {
      durationMs: 1000,
      allowInterrupt: false,
      queueInputs: true,
      maxQueue: 2,
    });
    const errorEvents: any[] = [];
    nav.on("error", e => errorEvents.push(e));

    nav.navigateTo(3);
    nav.navigateTo(2); // queued (1st in queue)
    nav.navigateTo(4); // queued (2nd in queue, queue now full)
    nav.navigateTo(1); // rejected (queue full)

    expect(errorEvents).toHaveLength(1);
    expect(errorEvents[0].to).toBe(1);
  });
});

describe("MilestoneNavigator — transition timing", () => {
  it("reaches arrived state after durationMs", () => {
    const nav = new MilestoneNavigator(milestones, { durationMs: 100 });
    const arriveEvents: any[] = [];
    nav.on("arrive", e => arriveEvents.push(e));

    nav.navigateTo(2);
    expect(nav.getState()).toBe("moving");

    vi.advanceTimersByTime(50);
    expect(nav.getState()).toBe("moving");
    expect(arriveEvents).toHaveLength(0);

    vi.advanceTimersByTime(100);
    nav.tick(Date.now());
    expect(nav.getState()).toBe("arrived");
    expect(arriveEvents).toHaveLength(1);
  });

  it("interpolates position during transition", () => {
    const nav = new MilestoneNavigator(milestones, {
      durationMs: 100,
      easing: "linear",
    });
    nav.navigateTo(3);

    vi.advanceTimersByTime(50);
    nav.tick(Date.now());
    // At 50% of 100ms with linear easing, position should be halfway (1.0)
    expect(nav.getPosition().current).toBeCloseTo(1.0, 1);
  });
});

describe("MilestoneNavigator — config", () => {
  it("uses DEFAULT_NAV_CONFIG when no config provided", () => {
    const nav = new MilestoneNavigator(milestones);
    expect((nav as any).config.durationMs).toBe(400);
    expect((nav as any).config.easing).toBe("easeInOut");
    expect((nav as any).config.allowInterrupt).toBe(true);
    expect((nav as any).config.queueInputs).toBe(true);
  });

  it("merges provided config with defaults", () => {
    const nav = new MilestoneNavigator(milestones, { durationMs: 1000 });
    expect((nav as any).config.durationMs).toBe(1000);
    expect((nav as any).config.easing).toBe("easeInOut");
  });
});

describe("MilestoneNavigator — lifecycle", () => {
  it("stop halts the animation loop", () => {
    const nav = new MilestoneNavigator(milestones, { durationMs: 1000 });
    nav.navigateTo(4);
    nav.stop();
    expect(nav.getState()).toBe("moving");
    // tick should not change state after stop
    nav.tick(Date.now());
    expect(nav.getState()).toBe("moving");
  });

  it("destroy cleans up listeners and queue", () => {
    const nav = new MilestoneNavigator(milestones);
    const listener = vi.fn();
    nav.on("arrive", listener);
    nav.destroy();
    nav.emit({ type: "arrive", to: 1, timestamp: Date.now() });
    expect(listener).not.toHaveBeenCalled();
  });
});
