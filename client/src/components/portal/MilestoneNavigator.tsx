/* Profound IQ — UniPath Milestone Navigator React Component.
 *
 * Provides smooth, interpolated navigation between milestones with
 * input handling, state machine (idle/moving/arrived/interrupted),
 * and camera/UI synchronization via smooth scroll.
 */

import { useEffect, useRef, useState, useCallback } from "react";
import {
  Milestone,
  MilestoneNavigator,
  NavState,
  NavConfig,
  DEFAULT_NAV_CONFIG,
} from "@/lib/milestone-nav";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  ArrowRight,
  Lock,
  CheckCircle2,
  Loader2,
} from "lucide-react";

interface MilestoneNavigatorProps {
  milestones: Milestone[];
  onMilestoneArrive?: (id: number) => void;
  config?: Partial<import("@/lib/milestone-nav").NavConfig>;
}

export function MilestoneNavigatorUI({
  milestones,
  onMilestoneArrive,
  config,
}: MilestoneNavigatorProps) {
  const [state, setState] = useState<NavState>("idle");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isInputBlocked, setIsInputBlocked] = useState(false);

  const navRef = useRef<MilestoneNavigator | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);

  // Initialize navigator once.
  useEffect(() => {
    navRef.current = new MilestoneNavigator(milestones, {
      ...DEFAULT_NAV_CONFIG,
      ...config,
    });

    navRef.current.on("start", e => {
      setState("moving");
      setIsInputBlocked(!config?.allowInterrupt);
    });

    navRef.current.on("progress", e => {
      setProgress(e.progress ?? 0);
    });

    navRef.current.on("arrive", e => {
      setState("arrived");
      setProgress(1);
      setIsInputBlocked(false);
      setCurrentIndex(navRef.current?.getPosition().current ?? 0);
      onMilestoneArrive?.(e.to ?? -1);
      scrollToMilestone(e.to ?? -1);
    });

    navRef.current.on("interrupt", () => {
      setState("interrupted");
      setIsInputBlocked(false);
    });

    navRef.current.on("queue", () => {
      setState("moving");
      setIsInputBlocked(true);
    });

    navRef.current.on("error", e => {
      console.warn("[MilestoneNavigator] Navigation error:", e);
    });

    navRef.current.start();

    return () => {
      navRef.current?.destroy();
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [milestones, config, onMilestoneArrive]);

  // Sync UI position with navigator on every frame.
  useEffect(() => {
    if (!navRef.current) return;
    const loop = () => {
      navRef.current?.tick(Date.now());
      const pos = navRef.current?.getPosition();
      if (pos) {
        setCurrentIndex(Math.round(pos.current));
        setProgress(pos.progress);
      }
      if (navRef.current?.getState() === "moving") {
        rafRef.current = requestAnimationFrame(loop);
      }
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [navRef.current]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (!navRef.current) return;
      if (isInputBlocked) return;

      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        navRef.current.navigateByOffset(1);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        navRef.current.navigateByOffset(-1);
      } else if (e.key === "Home") {
        e.preventDefault();
        navRef.current.jumpTo(milestones[0].id);
      } else if (e.key === "End") {
        e.preventDefault();
        navRef.current.jumpTo(milestones[milestones.length - 1].id);
      }
    },
    [navRef.current, isInputBlocked, milestones]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  const handleMilestoneClick = useCallback(
    (id: number) => {
      if (!navRef.current) return;
      if (isInputBlocked) return;
      navRef.current.navigateTo(id);
    },
    [navRef.current, isInputBlocked]
  );

  const scrollToMilestone = useCallback((id: number) => {
    if (!containerRef.current) return;
    const milestoneEl = containerRef.current.querySelector(
      `[data-milestone-id="${id}"]`
    );
    if (milestoneEl) {
      milestoneEl.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, []);

  const pos = navRef.current?.getPosition() ?? {
    current: 0,
    target: 0,
    progress: 0,
  };
  const active = milestones[currentIndex] ?? milestones[0];
  const isLast = currentIndex >= milestones.length - 1;
  const isFirst = currentIndex <= 0;

  return (
    <div
      ref={containerRef}
      className="min-h-screen bg-[var(--bg)] p-4 sm:p-6 max-w-5xl mx-auto"
      onKeyDown={e => handleKeyDown(e.nativeEvent as KeyboardEvent)}
      tabIndex={-1}
      role="region"
      aria-label="UniPath milestone navigation"
    >
      {/* State indicator */}
      <div className="mb-4 flex items-center gap-2 text-xs text-[#4a566a]">
        <span
          className={`font-semibold ${state === "moving" ? "text-[#c9a34e]" : "text-[#16243d]"}`}
        >
          {state.toUpperCase()}
        </span>
        {state === "moving" && (
          <span className="text-[#4a566a]">
            • transitioning {Math.round(progress * 100)}%
          </span>
        )}
        {isInputBlocked && (
          <span className="text-[#c0392b]">• input queued</span>
        )}
      </div>

      <h1 className="text-3xl font-bold text-[#16243d] mb-8">
        🗺️ UniPath Milestones
      </h1>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {milestones.map((m, idx) => {
          const isActive = idx === currentIndex;
          const isCompleted = idx < currentIndex;
          const isLocked = idx > currentIndex;
          const Icon = m.icon;

          return (
            <Card
              key={m.id}
              data-milestone-id={m.id}
              className={`p-5 rounded-xl border transition-all duration-300 ${
                isActive
                  ? "border-[#c9a34e] bg-[#c9a34e]/10 shadow-[0_0_20px_rgba(201,164,78,0.15)]"
                  : isCompleted
                    ? "border-[#2d6a4f] bg-[#2d6a4f]/10"
                    : isLocked
                      ? "border-[#16243d]/10 bg-white/50 opacity-80"
                      : "border-[#16243d]/10"
              }`}
              onClick={() =>
                isLocked || isActive ? null : handleMilestoneClick(m.id)
              }
              style={{
                transform: `translateY(${isActive ? 0 : -Math.abs(idx - currentIndex) * 4}px)`,
                opacity: isLocked ? 0.7 : 1,
              }}
            >
              <div className="flex items-center gap-3 mb-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full ${
                    isCompleted
                      ? "bg-[#2d6a4f] text-white"
                      : isActive
                        ? "bg-[#c9a34e] text-[#16243d]"
                        : "bg-[#16243d]/10 text-[#4a566a]"
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="h-5 w-5" />
                  ) : isActive && state === "moving" ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : Icon ? (
                    <Icon className="h-5 w-5" />
                  ) : null}
                </div>
                <span
                  className={`text-xs font-semibold tracking-wider ${
                    isCompleted
                      ? "text-[#2d6a4f]"
                      : isActive
                        ? "text-[#c9a34e]"
                        : "text-[#4a566a]"
                  }`}
                >
                  MILESTONE {m.id}
                </span>
              </div>

              <h3
                className={`font-bold text-lg mb-1 ${
                  isCompleted ? "text-[#2d6a4f]" : "text-[#16243d]"
                }`}
              >
                {m.title}
              </h3>
              <p className="text-xs text-[#4a566a] mb-3">{m.subtitle}</p>
              <p className="text-sm text-[#4a566a] mb-4 line-clamp-2">
                {m.description}
              </p>

              <div className="mt-auto pt-4 space-y-2">
                {isCompleted ? (
                  <Badge className="w-full" variant="default">
                    ✅ Completed
                  </Badge>
                ) : isActive ? (
                  <div className="w-full">
                    <p className="text-xs text-[#4a566a] mb-2">
                      {state === "moving"
                        ? "Transitioning…"
                        : "Ready to proceed"}
                    </p>
                    <Button
                      onClick={() => handleMilestoneClick(m.id)}
                      disabled={isInputBlocked || state === "moving"}
                      className="w-full text-sm bg-[#c9a34e] text-[#16243d] hover:bg-[#b2701e] disabled:opacity-60"
                    >
                      {state === "moving" ? "Moving…" : "Continue"}
                    </Button>
                  </div>
                ) : isLocked ? (
                  <Button variant="outline" disabled className="w-full text-sm">
                    {(m.priceKes ?? 0) > 0
                      ? `🔒 Pay KES ${m.priceKes}`
                      : "🔒 Locked"}
                    <span className="text-[11px] ml-1">{m.lockedReason}</span>
                  </Button>
                ) : null}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Navigation hints */}
      <div className="mt-8 flex items-center justify-between text-xs text-[#4a566a]">
        <div className="flex items-center gap-2">
          <ArrowLeft className="h-4 w-4" /> {isFirst ? "First" : "Previous (←)"}
        </div>
        <div className="flex items-center gap-2 text-right">
          Next (→) {isLast ? "Last" : ""} <ArrowRight className="h-4 w-4" />
        </div>
      </div>
    </div>
  );
}

export default MilestoneNavigatorUI;

