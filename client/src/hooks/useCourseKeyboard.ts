/* Profound IQ — Course Keyboard Navigation Hook */
import { useEffect, useCallback } from "react";

type KeyHandlers = {
  onPrev?: () => void;
  onNext?: () => void;
  onMarkComplete?: () => void;
  onToggleSidebar?: () => void;
  onToggleAI?: () => void;
  onEscape?: () => void;
};

export function useCourseKeyboard(handlers: KeyHandlers, enabled = true) {
  const stableHandlers = useCallback((e: KeyboardEvent) => {
    if (!enabled) return;
    // Don't trigger when typing in inputs
    const target = e.target as HTMLElement;
    if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable) return;

    switch (e.key) {
      case "ArrowLeft":
        e.preventDefault();
        handlers.onPrev?.();
        break;
      case "ArrowRight":
        e.preventDefault();
        handlers.onNext?.();
        break;
      case "Enter":
        if (e.metaKey || e.ctrlKey) {
          e.preventDefault();
          handlers.onMarkComplete?.();
        }
        break;
      case "Escape":
        handlers.onEscape?.();
        break;
      case "s":
        if (e.metaKey || e.ctrlKey) {
          e.preventDefault();
          handlers.onToggleSidebar?.();
        }
        break;
      case "a":
        if (e.metaKey || e.ctrlKey) {
          e.preventDefault();
          handlers.onToggleAI?.();
        }
        break;
    }
  }, [enabled, handlers]);

  useEffect(() => {
    window.addEventListener("keydown", stableHandlers);
    return () => window.removeEventListener("keydown", stableHandlers);
  }, [stableHandlers]);
}
