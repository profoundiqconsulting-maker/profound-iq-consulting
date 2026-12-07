/* Profound IQ — Course Progress Hook */
import { useState, useCallback, useRef } from "react";

export type SavedProgress = {
  lessons: string[];
  quizScores: Record<string, number>;
  stageCount: number;
  lessonTimers: Record<string, { startedAt: number; completedAt?: number }>;
  responses: Record<string, Record<string, string>>;
  reflections: Record<string, string>;
  xp: number;
  streak: number;
  lastActive: string;
  lastLessonId: string | null;
  badges: string[];
};

const XP_PER_LESSON = 100;
const XP_PER_MODULE = 500;
const COURSE_COMPLETION_XP = 2000;

function emptyProgress(): SavedProgress {
  return {
    lessons: [],
    quizScores: {},
    stageCount: 0,
    lessonTimers: {},
    responses: {},
    reflections: {},
    xp: 0,
    streak: 0,
    lastActive: new Date().toDateString(),
    lastLessonId: null,
    badges: [],
  };
}

function storageKey(slug: string) {
  return `piq-course-progress-${slug}`;
}

export function useCourseProgress(slug: string) {
  const [progress, setProgress] = useState<SavedProgress>(() => {
    if (typeof window === "undefined") return emptyProgress();
    try {
      const saved = JSON.parse(
        window.localStorage.getItem(storageKey(slug)) || "{}"
      );
      return {
        lessons: Array.isArray(saved.lessons) ? saved.lessons : [],
        quizScores: saved.quizScores && typeof saved.quizScores === "object" ? saved.quizScores : {},
        stageCount: typeof saved.stageCount === "number" ? saved.stageCount : 0,
        lessonTimers: saved.lessonTimers && typeof saved.lessonTimers === "object" ? saved.lessonTimers : {},
        responses: saved.responses && typeof saved.responses === "object" ? saved.responses : {},
        reflections: saved.reflections && typeof saved.reflections === "object" ? saved.reflections : {},
        xp: typeof saved.xp === "number" ? saved.xp : 0,
        streak: typeof saved.streak === "number" ? saved.streak : 0,
        lastActive: typeof saved.lastActive === "string" ? saved.lastActive : "",
        lastLessonId: typeof saved.lastLessonId === "string" ? saved.lastLessonId : null,
        badges: Array.isArray(saved.badges) ? saved.badges : [],
      };
    } catch {
      return emptyProgress();
    }
  });

  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const save = useCallback((next: SavedProgress) => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      try {
        window.localStorage.setItem(storageKey(slug), JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
    }, 300);
  }, [slug]);

  const markLessonComplete = useCallback(
    (lessonId: string) => {
      setProgress(prev => {
        if (prev.lessons.includes(lessonId)) return prev;
        const next = {
          ...prev,
          lessons: [...prev.lessons, lessonId],
          xp: prev.xp + XP_PER_LESSON,
          lastLessonId: lessonId,
          lastActive: new Date().toDateString(),
        };
        save(next);
        return next;
      });
    },
    [save]
  );

  const setQuizScore = useCallback(
    (lessonId: string, score: number) => {
      setProgress(prev => {
        const next = {
          ...prev,
          quizScores: { ...prev.quizScores, [lessonId]: score },
        };
        save(next);
        return next;
      });
    },
    [save]
  );

  const setReflection = useCallback(
    (lessonId: string, text: string) => {
      setProgress(prev => {
        const next = {
          ...prev,
          reflections: { ...prev.reflections, [lessonId]: text },
        };
        save(next);
        return next;
      });
    },
    [save]
  );

  const level = (() => {
    if (progress.xp >= 5000) return "Grandmaster";
    if (progress.xp >= 3000) return "Expert";
    if (progress.xp >= 1500) return "Practitioner";
    if (progress.xp >= 500) return "Learner";
    return "Beginner";
  })();

  return {
    progress,
    setProgress,
    markLessonComplete,
    setQuizScore,
    setReflection,
    level,
    xp: progress.xp,
    streak: progress.streak,
    badges: progress.badges,
  };
}
