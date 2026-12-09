/* Profound IQ — UniPath Milestone Navigation System.
 *
 * Smooth, interpolated navigation between sequential milestones.
 * Designed for the UniPath portal (React + TypeScript) but the core
 * engine is framework-agnostic.
 */

/* ------------------------------------------------------------------ */
/* 1. Types                                                           */
/* ------------------------------------------------------------------ */

export type MilestoneId = number;

export interface Milestone {
  id: MilestoneId;
  key: string;
  title: string;
  subtitle?: string;
  description?: string;
  icon?: React.ComponentType<{ className?: string }>;
  priceKes?: number;
  route?: string;
  lockedReason?: string;
}

export type NavState = "idle" | "moving" | "arrived" | "interrupted";

export interface NavConfig {
  /** Duration of a single milestone-to-milestone transition (ms). */
  durationMs: number;
  /** Easing function name or custom. */
  easing: "linear" | "easeIn" | "easeOut" | "easeInOut" | "bounce";
  /** If true, a new input during a transition interrupts and re-targets. */
  allowInterrupt: boolean;
  /** If true, inputs during a transition are queued (FIFO). */
  queueInputs: boolean;
  /** Maximum queued inputs. */
  maxQueue: number;
  /** Threshold (0-1) at which "arrived" is considered reached. */
  arrivalThreshold: number;
}

export interface NavInput {
  targetId: MilestoneId;
  timestamp: number;
}

export interface NavPosition {
  current: number; // interpolated milestone index (0-based)
  target: number;
  progress: number; // 0 to 1
}

export interface NavEvent {
  type: "start" | "progress" | "arrive" | "interrupt" | "queue" | "error";
  from?: MilestoneId;
  to?: MilestoneId;
  progress?: number;
  timestamp: number;
}

/* ------------------------------------------------------------------ */
/* 2. Easing functions                                                */
/* ------------------------------------------------------------------ */

const EASING: Record<string, (t: number) => number> = {
  linear: t => t,
  easeIn: t => t * t,
  easeOut: t => 1 - (1 - t) * (1 - t),
  easeInOut: t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  bounce: t => {
    const n1 = 7.5625;
    const d1 = 2.75;
    if (t < 1 / d1) {
      return n1 * t * t;
    } else if (t < 2 / d1) {
      return n1 * (t -= 1.5 / d1) * t + 0.75;
    } else if (t < 2.5 / d1) {
      return n1 * (t -= 2.25 / d1) * t + 0.9375;
    }
    return n1 * (t -= 2.625 / d1) * t + 0.984375;
  },
};

export function ease(name: string, t: number): number {
  const fn = EASING[name] ?? EASING.easeInOut;
  return Math.max(0, Math.min(1, fn(Math.max(0, Math.min(1, t)))));
}

/* ------------------------------------------------------------------ */
/* 3. Core navigation engine                                          */
/* ------------------------------------------------------------------ */

export class MilestoneNavigator {
  private milestones: Milestone[] = [];
  private config: NavConfig;
  private state: NavState = "idle";
  private position: NavPosition = { current: 0, target: 0, progress: 0 };
  private startTime = 0;
  private startValue = 0;
  private endValue = 0;
  private inputQueue: NavInput[] = [];
  private listeners: Set<(event: NavEvent) => void> = new Set();
  private rafId: number | null = null;
  private startMs = 0;

  constructor(milestones: Milestone[], config?: Partial<NavConfig>) {
    this.milestones = milestones;
    this.config = {
      durationMs: 400,
      easing: "easeInOut",
      allowInterrupt: true,
      queueInputs: true,
      maxQueue: 10,
      arrivalThreshold: 0.99,
      ...config,
    };
    // Normalize start position to first milestone.
    this.position = { current: 0, target: 0, progress: 1 };
  }

  /* -- Public API -- */

  getState(): NavState {
    return this.state;
  }

  getPosition(): NavPosition {
    return { ...this.position };
  }

  getMilestone(index: number): Milestone | undefined {
    return this.milestones[index];
  }

  getMilestoneById(id: MilestoneId): Milestone | undefined {
    return this.milestones.find(m => m.id === id);
  }

  getIndexById(id: MilestoneId): number {
    return this.milestones.findIndex(m => m.id === id);
  }

  getCurrentMilestone(): Milestone | undefined {
    return this.milestones[Math.round(this.position.current)];
  }

  on(event: NavEvent["type"], listener: (event: NavEvent) => void): () => void {
    const wrapped = (e: NavEvent) => {
      if (e.type === event) listener(e);
    };
    this.listeners.add(wrapped as (event: NavEvent) => void);
    return () => this.listeners.delete(wrapped as (event: NavEvent) => void);
  }

  /* Navigate to a milestone by id. Returns true if accepted. */
  navigateTo(id: MilestoneId): boolean {
    const index = this.getIndexById(id);
    if (index === -1) {
      this.emit({ type: "error", to: id, timestamp: Date.now() });
      return false;
    }

    const input: NavInput = { targetId: id, timestamp: Date.now() };

    if (this.state === "moving") {
      if (this.config.allowInterrupt) {
        this.interrupt(input);
      } else if (this.config.queueInputs) {
        if (this.inputQueue.length < this.config.maxQueue) {
          this.inputQueue.push(input);
          this.emit({ type: "queue", to: id, timestamp: input.timestamp });
        } else {
          this.emit({ type: "error", to: id, timestamp: input.timestamp });
        }
        return true;
      } else {
        // Drop input.
        return false;
      }
      return true;
    }

    this.startTransition(index, input.timestamp);
    return true;
  }

  /* Navigate by offset (+1 next, -1 previous). */
  navigateByOffset(offset: number): boolean {
    const currentIdx = Math.round(this.position.target);
    const nextIdx = currentIdx + offset;
    if (nextIdx < 0 || nextIdx >= this.milestones.length) {
      return false;
    }
    return this.navigateTo(this.milestones[nextIdx].id);
  }

  /* Jump immediately without animation. */
  jumpTo(id: MilestoneId): boolean {
    const index = this.getIndexById(id);
    if (index === -1) return false;
    this.stopAnimation();
    this.position = { current: index, target: index, progress: 1 };
    this.state = "arrived";
    this.emit({
      type: "arrive",
      from: this.milestones[index - 1]?.id,
      to: id,
      progress: 1,
      timestamp: Date.now(),
    });
    return true;
  }

  /* Process one frame (call from requestAnimationFrame loop). */
  tick(now: number = Date.now()): NavState {
    if (this.state !== "moving") return this.state;

    const elapsed = now - this.startMs;
    const t = Math.min(elapsed / this.config.durationMs, 1);
    const eased = ease(this.config.easing, t);

    this.position.progress = eased;
    this.position.current =
      this.startValue + (this.endValue - this.startValue) * eased;

    this.emit({
      type: "progress",
      from: this.milestones[Math.round(this.startValue)]?.id,
      to: this.milestones[Math.round(this.endValue)]?.id,
      progress: eased,
      timestamp: now,
    });

    if (t >= 1) {
      this.arrive(now);
    }

    return this.state;
  }

  /* Start animation loop. Call once after construction. */
  start(): void {
    if (this.rafId !== null) return;
    const loop = () => {
      this.tick(Date.now());
      if (this.state === "moving") {
        this.rafId = requestAnimationFrame(loop);
      } else {
        this.rafId = null;
      }
    };
    this.rafId = requestAnimationFrame(loop);
  }

  stop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  destroy(): void {
    this.stop();
    this.listeners.clear();
    this.inputQueue = [];
  }

  /* -- Internal -- */

  private startTransition(targetIndex: number, now: number): void {
    this.stopAnimation();
    this.state = "moving";
    this.startMs = now;
    this.startValue = this.position.current;
    this.endValue = targetIndex;
    this.position.target = targetIndex;
    this.position.progress = 0;

    const from = this.milestones[Math.round(this.startValue)]?.id;
    const to = this.milestones[targetIndex]?.id;
    this.emit({ type: "start", from, to, progress: 0, timestamp: now });
  }

  private arrive(now: number): void {
    this.state = "arrived";
    this.position.current = this.endValue;
    this.position.progress = 1;
    this.stopAnimation();

    const from = this.milestones[Math.round(this.startValue)]?.id;
    const to = this.milestones[this.endValue]?.id;
    this.emit({ type: "arrive", from, to, progress: 1, timestamp: now });

    // Drain queue on arrival.
    this.drainQueue(now);
  }

  private interrupt(input: NavInput): void {
    this.state = "interrupted";
    const from = this.milestones[Math.round(this.position.current)]?.id;
    this.emit({
      type: "interrupt",
      from,
      to: input.targetId,
      progress: this.position.progress,
      timestamp: input.timestamp,
    });
    // Immediately start new transition from current interpolated position.
    this.startTransition(
      this.getIndexById(input.targetId) ?? 0,
      input.timestamp
    );
    this.state = "moving";
  }

  private drainQueue(now: number): void {
    if (!this.config.queueInputs || this.inputQueue.length === 0) return;
    const next = this.inputQueue.shift();
    if (!next) return;
    this.navigateTo(next.targetId);
  }

  private stopAnimation(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private emit(event: NavEvent): void {
    this.listeners.forEach(l => l(event));
  }
}

/* ------------------------------------------------------------------ */
/* 4. Default config                                                  */
/* ------------------------------------------------------------------ */

export const DEFAULT_NAV_CONFIG: NavConfig = {
  durationMs: 400,
  easing: "easeInOut",
  allowInterrupt: true,
  queueInputs: true,
  maxQueue: 10,
  arrivalThreshold: 0.99,
};
