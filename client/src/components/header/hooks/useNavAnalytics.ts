import { useCallback } from "react";

export interface NavAnalytics {
  track: (eventName: string, properties?: Record<string, unknown>) => void;
}

export function trackNavHover(label: string, section: string) {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(
      new CustomEvent("piq-nav-hover", {
        detail: { label, section, timestamp: Date.now() },
      })
    );
  } catch {
    // best-effort
  }
}

export function useNavAnalytics(): NavAnalytics {
  const track = useCallback((eventName: string, properties?: Record<string, unknown>) => {
    if (typeof window === "undefined") return;
    try {
      window.dispatchEvent(
        new CustomEvent("piq-nav-analytics", {
          detail: { eventName, properties, timestamp: Date.now() },
        })
      );
    } catch {
      // Analytics is best-effort; never block navigation.
    }
  }, []);

  return { track };
}
