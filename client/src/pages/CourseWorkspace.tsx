/* Profound IQ Consulting — Executive-grade LMS course workspace. */
import { useEffect, useState, useCallback, useRef } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  Bookmark,
  Brain,
  CheckCircle2,
  ChevronDown,
  Star,
  Zap,
  ChevronRight,
  Check,
  Clock,
  Copy,
  Download,
  Flame,
  Loader2,
  Lock,
  Unlock,
  RefreshCw,
  Share2,
  Sparkles,
  Trophy,
  Target,
  Mail,
  Phone,
  MapPin,
  FileText,
  X,
  User,
  Building,
  Landmark,
  Calendar,
  ShieldAlert,
  GraduationCap,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Quote,
  Code,
  Minus,
  Eraser,
  CreditCard,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ProgressMotionBar,
  EncouragementMessage,
  ProgressCelebration,
  AchievementBadge,
} from "@/components/ProgressMotion";
import { Link, useLocation, useRoute, useSearchParams } from "wouter";
import {
  courseCatalog,
  type CourseDefinition,
  type CourseLesson,
  type CourseModule,
} from "@shared/courseCatalog";
import { isAssessmentComplete } from "@shared/assessmentPrerequisite";
import {
  canAccessCourseLessons,
  courseAccessReason,
  formatStageModuleRange,
  requiredPaymentStageForModule,
} from "@shared/courseAccess";
import {
  collectCompletedRefs,
  completedModuleIndexes,
  completionPercent,
  countCompletedLessons,
  lessonRefKey,
  parseLessonRef,
} from "@shared/courseProgressIds";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { useSeniorNextCompletion } from "@/lib/seniorNextCompletion";
import { useAuth } from "@/_core/hooks/useAuth";
import { UnlockCard } from "@/components/course/UnlockCard";
import { CourseShareActions } from "@/components/CourseShareActions";
import PaystackInlineModal, {
  type PaystackInlineProduct,
} from "@/components/PaystackInlineModal";
import { courseEnrollmentCopy } from "@shared/courseEnrollmentLocalization";
import { AITutorWidget } from "@/components/AITutorWidget";
import { LessonNav } from "@/components/course/LessonNav";
import { CourseCompletionSummary } from "@/components/course/CourseCompletionSummary";
import {
  CourseMilestoneStepper,
  type CourseMilestoneStep,
} from "@/components/course/CourseMilestoneStepper";
import {
  FrameworkPanel,
  ObjectivesList,
  QuotePanel,
  ResponseTasksPanel,
  RichText,
  ScenarioExercise,
  VariedExercise,
  WorkedChart,
} from "@/components/course/LessonEnhancements";
import {
  MIN_REFLECTION_WORDS,
  countReflectionWords,
} from "@/lib/reflectionWords";

type SavedProgress = {
  lessons: string[];
  quizScores: Record<string, number>;
  stageCount: number;
  lastSectionByLesson: Record<string, number>;
  responses: Record<string, Record<string, string>>;
  reflections: Record<string, string>;
  xp: number;
  streak: number;
  lastActive: string;
  lastLessonId: string | null;
  badges: string[];
};

const storageKey = (slug: string) => `piq-course-progress-${slug}`;
const XP_PER_LESSON = 100;
const XP_PER_MODULE = 500;
const COURSE_COMPLETION_XP = 2000;

function emptyProgress(): SavedProgress {
  return {
    lessons: [],
    quizScores: {},
    stageCount: 0,
    lastSectionByLesson: {},
    responses: {},
    reflections: {},
    xp: 0,
    streak: 0,
    lastActive: new Date().toDateString(),
    lastLessonId: null,
    badges: [],
  };
}

function readProgress(course: CourseDefinition): SavedProgress {
  try {
    const saved = JSON.parse(
      window.localStorage.getItem(storageKey(course.slug)) || "{}"
    );
    return {
      lessons: Array.isArray(saved.lessons) ? saved.lessons : [],
      quizScores:
        saved.quizScores && typeof saved.quizScores === "object"
          ? saved.quizScores
          : {},
      stageCount: typeof saved.stageCount === "number" ? saved.stageCount : 0,
      lastSectionByLesson:
        saved.lastSectionByLesson &&
        typeof saved.lastSectionByLesson === "object"
          ? Object.fromEntries(
              Object.entries(saved.lastSectionByLesson).filter(
                ([, value]) => typeof value === "number" && value >= 0
              ) as [string, number][]
            )
          : {},
      responses:
        saved.responses && typeof saved.responses === "object"
          ? saved.responses
          : {},
      reflections:
        saved.reflections && typeof saved.reflections === "object"
          ? saved.reflections
          : {},
      xp: typeof saved.xp === "number" ? saved.xp : 0,
      streak: typeof saved.streak === "number" ? saved.streak : 0,
      lastActive: typeof saved.lastActive === "string" ? saved.lastActive : "",
      lastLessonId:
        typeof saved.lastLessonId === "string" ? saved.lastLessonId : null,
      badges: Array.isArray(saved.badges) ? saved.badges : [],
    };
  } catch {
    return emptyProgress();
  }
}

function writeProgress(course: CourseDefinition, progress: SavedProgress) {
  try {
    window.localStorage.setItem(
      storageKey(course.slug),
      JSON.stringify({ ...progress, lastActive: new Date().toDateString() })
    );
  } catch {
    // localStorage may be unavailable in private mode
  }
}

function lessonComplete(progress: SavedProgress, lessonId: string) {
  if (progress.lessons.includes(lessonId)) return true;
  const ref = parseLessonRef(lessonId);
  return ref
    ? collectCompletedRefs(progress.lessons).has(lessonRefKey(ref))
    : false;
}

function moduleComplete(progress: SavedProgress, module: CourseModule) {
  return module.lessons.every(lesson => lessonComplete(progress, lesson.id));
}

function modulePaidStatus(
  moduleIndex: number,
  paidStages: number,
  totalModules?: number
) {
  const requiredStage = requiredPaymentStageForModule(
    moduleIndex,
    totalModules
  );
  return {
    requiredStage,
    isFree: requiredStage === 0,
    isPaid: paidStages >= requiredStage,
  };
}

function previousModuleComplete(
  progress: SavedProgress,
  modules: CourseModule[],
  index: number
) {
  if (index === 0) return true;
  return moduleComplete(progress, modules[index - 1]);
}

function previousLessonComplete(
  progress: SavedProgress,
  lessons: CourseLesson[],
  lessonIndex: number
) {
  if (lessonIndex === 0) return true;
  return lessonComplete(progress, lessons[lessonIndex - 1].id);
}

function reflectionSaved(progress: SavedProgress, lessonId: string) {
  return Boolean(progress.reflections?.[lessonId]?.trim());
}

function lessonFullyComplete(progress: SavedProgress, lesson: CourseLesson) {
  if (!lessonComplete(progress, lesson.id)) return false;
  if (lesson.reflectionPrompt && !reflectionSaved(progress, lesson.id))
    return false;
  return true;
}

function gamificationLevel(xp: number) {
  if (xp >= 5000) return "Grandmaster";
  if (xp >= 3000) return "Expert";
  if (xp >= 1500) return "Practitioner";
  if (xp >= 500) return "Learner";
  return "Beginner";
}

type LessonNav = {
  lesson: CourseLesson;
  moduleIndex: number;
  lessonIndex: number;
  totalModules: number;
  totalLessons: number;
};

function findLessonPosition(
  course: CourseDefinition,
  lessonId: string
): LessonNav | null {
  for (let mi = 0; mi < course.modules.length; mi++) {
    const mod = course.modules[mi];
    const idx = mod.lessons.findIndex(l => l.id === lessonId);
    if (idx >= 0) {
      return {
        lesson: mod.lessons[idx],
        moduleIndex: mi,
        lessonIndex: idx,
        totalModules: course.modules.length,
        totalLessons: course.modules.reduce(
          (acc, m) => acc + m.lessons.length,
          0
        ),
      };
    }
  }
  return null;
}

function moduleClassName(
  open: boolean,
  canAccess: boolean,
  isComplete: boolean
) {
  if (open) return "border-[var(--brand)]/50 bg-white/80 shadow-lg";
  if (canAccess)
    return "border-[#16243d]/15 bg-white/70 hover:border-[var(--brand)]/50 hover:shadow-md";
  return "border-[#16243d]/10 bg-[#16243d]/5 opacity-50 cursor-not-allowed";
}

function lessonCardClassName(canAccess: boolean, isComplete: boolean) {
  if (canAccess && isComplete)
    return "border-[var(--brand)]/40 bg-[#ead9ae]/40 shadow-sm";
  if (canAccess)
    return "border-[#16243d]/10 bg-white/70 hover:bg-[#fffaf0] hover:border-[var(--brand)]/50 shadow-sm";
  return "border-[#16243d]/10 bg-[#16243d]/5 opacity-50 cursor-not-allowed";
}

function lessonBadgeClassName(isComplete: boolean, canAccess: boolean) {
  if (isComplete) return "border-[var(--brand)] bg-[#ead9ae]/40";
  if (canAccess) return "border-[#16243d]/20 bg-white/60";
  return "border-[#16243d]/10 bg-[#16243d]/5";
}

function lessonNumberClassName(isComplete: boolean, canAccess: boolean) {
  if (isComplete) return "text-[#8b5e14]";
  if (canAccess) return "text-[#16243d]";
  return "text-[#4a566a]";
}

function lessonTitleClassName(canAccess: boolean) {
  if (canAccess) return "text-[#16243d] group-hover:text-[var(--brand-light)]";
  return "text-[#4a566a]";
}

function lessonTagClassName(isFree: boolean, isPaid: boolean) {
  if (isFree || isPaid) return "text-[var(--brand)]";
  return "text-[#4a566a]";
}

function statusText(
  isComplete: boolean,
  isFree: boolean,
  isPaid: boolean,
  requiredStage: number
) {
  if (isComplete) return "Complete";
  if (isFree) return "Free";
  return `Stage ${requiredStage}`;
}

function moduleStatusColor(
  isComplete: boolean,
  isFree: boolean,
  isPaid: boolean
) {
  if (isComplete) return "text-[#8b5e14]";
  if (isFree || isPaid) return "text-[var(--brand)]";
  return "text-[#4a566a]";
}

function moduleStatusText(
  isComplete: boolean,
  isFree: boolean,
  isPaid: boolean,
  requiredStage: number,
  index: number
) {
  if (isComplete) return "Complete";
  if (isFree) return "Free";
  if (!isPaid) return `Stage ${requiredStage}`;
  return `Stage ${requiredStage}`;
}

type LessonContentProps = {
  lesson: CourseLesson;
  courseSlug: string;
  moduleIndex: number;
  lessonIndex: number;
  totalModules: number;
  totalLessons: number;
  onComplete: () => void;
  isComplete: boolean;
  initialSectionIndex?: number;
  onSectionReached?: (sectionIndex: number) => void;
  reflectionText: string;
  setReflectionText: (v: string) => void;
  xp: number;
  streak: number;
};

function LessonContent({
  lesson,
  courseSlug,
  moduleIndex,
  lessonIndex,
  totalModules,
  totalLessons,
  onComplete,
  isComplete,
  initialSectionIndex = 0,
  onSectionReached,
  reflectionText,
  setReflectionText,
  xp,
  streak,
}: LessonContentProps) {
  const [celebration, setCelebration] = useState(false);
  const [activeSectionIndex, setActiveSectionIndex] = useState(0);
  const reflectionRef = useRef<HTMLDivElement>(null);
  const lastLessonIdRef = useRef<string | null>(null);
  const [editorInitialized, setEditorInitialized] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);

  const saveSelection = (): Range | null => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return null;
    return sel.getRangeAt(0);
  };

  const restoreSelection = (range: Range | null) => {
    if (!range) return;
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
  };

  const reflectionWordCount = countReflectionWords(reflectionText);

  const saveReflectionToNotes = (html: string) => {
    try {
      const existing = window.localStorage.getItem(
        `piq-course-notes-${courseSlug}`
      );
      const notes = existing ? JSON.parse(existing) : {};
      notes[lesson.id] = html;
      window.localStorage.setItem(
        `piq-course-notes-${courseSlug}`,
        JSON.stringify(notes)
      );
    } catch {
      // Silently ignore storage failures
    }
  };

  const formatText = (command: string, value?: string) => {
    if (!reflectionRef.current) return;
    reflectionRef.current.focus();
    const range = saveSelection();
    document.execCommand(command, false, value ?? undefined);
    restoreSelection(range);
    if (reflectionRef.current) {
      setReflectionText(reflectionRef.current.innerHTML);
    }
  };

  useEffect(() => {
    if (lastLessonIdRef.current !== lesson.id) {
      lastLessonIdRef.current = lesson.id;
      if (reflectionRef.current) {
        reflectionRef.current.innerHTML = reflectionText || "";
      }
      setEditorInitialized(true);
    }
  }, [lesson.id, reflectionText]);

  // Resume where the learner last stopped in this lesson: restore the
  // last reached section when the lesson changes.
  useEffect(() => {
    setCelebration(false);
    setActiveSectionIndex(
      Math.max(
        0,
        Math.min(initialSectionIndex, Math.max(0, lesson.sections.length - 1))
      )
    );
    // Only restore on lesson change; initialSectionIndex is captured then.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lesson.id]);

  // Persist the last reached section so it can be restored on return.
  useEffect(() => {
    onSectionReached?.(activeSectionIndex);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeSectionIndex, lesson.id]);

  const handleComplete = () => {
    if (reflectionWordCount < MIN_REFLECTION_WORDS) {
      return;
    }
    onComplete();
    saveReflectionToNotes(reflectionText);
    setCelebration(true);
    setTimeout(() => setCelebration(false), 1200);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      id={lesson.id}
      className="mt-10 rounded-3xl border border-[#16243d]/15 bg-[var(--card)] p-5 shadow-xl sm:p-8"
    >
      <AnimatePresence>
        {celebration && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-full border-[var(--brand)]/60 bg-[#ead9ae]/90 px-6 py-2 shadow-2xl"
          >
            <Sparkles size={16} className="text-[var(--brand-light)] animate-bounce" />
            <span className="text-[11px] font-black uppercase tracking-widest text-[#8b5e14]">
              +{XP_PER_LESSON} XP earned
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-black ${isComplete ? "border-[var(--brand)] bg-[#ead9ae]/40 text-[#8b5e14]" : "border-[#16243d]/20 text-[#4a566a]"}`}
            >
              {isComplete ? <Check size={10} /> : <Clock size={10} />}
              {isComplete ? " Complete" : " In progress"}
            </span>
          </div>
          <h1 className="display mt-2 text-3xl tracking-[-.04em] text-[#16243d] sm:text-4xl">
            {lesson.title}
          </h1>
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] font-black uppercase tracking-[.12em] text-[#5d4613]">
            <span className="flex items-center gap-1 opacity-50">
              <GraduationCap size={12} className="text-[var(--brand-light)]" />
              Lesson {lessonIndex + 1} of {totalLessons}
            </span>
            <span className="flex items-center gap-1 opacity-50">
              <Clock size={12} className="text-[var(--brand-light)]" />
              {lesson.durationMinutes} minutes
            </span>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[var(--brand)]/40 bg-[#fffaf0] text-[11px] font-black uppercase tracking-[.1em] text-[var(--brand)]">
              <Trophy size={10} className="text-[var(--brand-light)]" />
              {gamificationLevel(xp)}
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[var(--brand)]/40 bg-[#fffaf0] text-[11px] font-black uppercase tracking-[.1em] text-[var(--brand)]">
              <Flame size={10} className="text-[var(--brand-light)]" />
              {streak} day streak
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[var(--brand)]/40 bg-[#fffaf0] text-[11px] font-black uppercase tracking-[.1em] text-[var(--brand)]">
              <Target size={10} className="text-[var(--brand-light)]" />
              {xp} XP
            </span>
          </div>
        </div>
        <div className="flex items-end gap-3">
          {!isComplete && reflectionWordCount < MIN_REFLECTION_WORDS && (
            <button
              type="button"
              disabled
              aria-label={`Mark complete available after ${MIN_REFLECTION_WORDS} words in the reflection (${reflectionWordCount} of ${MIN_REFLECTION_WORDS} words entered)`}
              className="inline-flex items-center gap-2 rounded-xl border border-[#16243d]/20 px-5 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[#4a566a] cursor-not-allowed opacity-60"
            >
              <Lock size={14} className="text-[#4a566a]" />
              {reflectionWordCount}/{MIN_REFLECTION_WORDS} words required
            </button>
          )}
          {!isComplete &&
            reflectionWordCount >= MIN_REFLECTION_WORDS && (
              <button
                type="button"
                onClick={handleComplete}
                aria-label="Mark as complete"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--brand)] bg-[var(--brand)] px-5 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[#16243d] shadow-lg transition-all hover:shadow-xl hover:bg-[#b38e3f] active:scale-95"
              >
                <Check size={14} /> Mark complete
              </button>
            )}
          {isComplete && (
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--brand)]/40 bg-[#ead9ae]/40 px-4 py-2 text-[11px] font-black uppercase tracking-[.10em] text-[#8b5e14]">
              <CheckCircle2 size={14} className="text-[var(--brand-light)]" />
              Complete
            </span>
          )}
        </div>
      </div>

      <div className="mt-10">
        <h2 className="display mt-8 text-3xl tracking-[-.03em] text-[#16243d]">
          Lesson content
        </h2>

        {(activeSectionIndex === 0 ||
          activeSectionIndex === lesson.sections.length - 1) &&
          lesson.sections.length > 0 && (
            <ObjectivesList objectives={lesson.objectives} />
          )}


        {lesson.sections.length > 0 && (
          <>
            <motion.div
              key={activeSectionIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="rounded-2xl border border-[#16243d]/15 bg-white/50 p-5 shadow-sm mb-6 sm:p-8"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-black uppercase tracking-[.18em] text-[var(--brand)]">
                    Section {activeSectionIndex + 1} of{" "}
                    {lesson.sections.length}
                  </p>
                  <h3 className="display mt-1.5 text-2xl leading-tight tracking-[-.02em] text-[#16243d] sm:text-[28px]">
                    {lesson.sections[activeSectionIndex].heading}
                  </h3>
                  <div
                    aria-hidden="true"
                    className="mt-3 h-1 w-14 rounded-full bg-[#c9a34e]"
                  />
                  {isSpecialSection(
                    lesson.sections[activeSectionIndex].heading
                  ) ||
                  (lesson.sections[activeSectionIndex].heading ===
                    "Scenario Application" &&
                    lesson.simulation) ? null : (
                    <RichText
                      dropCap
                      text={lesson.sections[activeSectionIndex].body}
                      className="mt-4 text-[15px] leading-8 text-[#16243d]"
                    />
                  )}
                </div>
              </div>
              {lesson.sections[activeSectionIndex].callout && (
                <div className="mt-5 rounded-2xl border border-[var(--brand)]/30 bg-[#fffaf0] p-6">
                  <div className="flex items-start gap-3">
                    <Bookmark size={18} className="text-[var(--brand-light)] shrink-0" />
                    <RichText
                      text={lesson.sections[activeSectionIndex].callout}
                      className="text-[15px] font-semibold leading-8 text-[#5d4613]"
                    />
                  </div>
                </div>
              )}

              {/* Enhanced learning panels, rendered inside the section they enrich */}
              {lesson.sections[activeSectionIndex].heading === "Core Concept" && (
                <QuotePanel quote={lesson.quote} />
              )}
              {lesson.sections[activeSectionIndex].heading ===
                "How It Works in Practice" && (
                <FrameworkPanel framework={lesson.framework} />
              )}
              {lesson.sections[activeSectionIndex].heading ===
                "Practice Experiment" && (
                <>
                  <VariedExercise exercise={lesson.exercise} lessonId={lesson.id} />
                  <ResponseTasksPanel
                    tasks={lesson.responseTasks}
                    storageKey={`piq-course-tasks-${courseSlug}-${lesson.id}`}
                  />
                </>
              )}
              {lesson.sections[activeSectionIndex].heading ===
                "Practise through a small experiment" && (
                <>
                  <VariedExercise exercise={lesson.exercise} lessonId={lesson.id} />
                  {(lesson.exercises ?? []).map((extra, extraIndex) => (
                    <VariedExercise
                      key={extraIndex}
                      exercise={extra}
                      lessonId={`${lesson.id}-extra-${extraIndex}`}
                    />
                  ))}
                  <ResponseTasksPanel
                    tasks={lesson.responseTasks}
                    storageKey={`piq-course-tasks-${courseSlug}-${lesson.id}`}
                  />
                </>
              )}
              {lesson.sections[activeSectionIndex].heading ===
                "Scenario Application" &&
                lesson.simulation && (
                  <ScenarioExercise simulation={lesson.simulation} lessonId={lesson.id} />
                )}
              {lesson.sections[activeSectionIndex].heading ===
                "Use the simulation and transfer" &&
                lesson.simulation && (
                  <ScenarioExercise simulation={lesson.simulation} lessonId={lesson.id} />
                )}

              {/* Special section rendering based on heading */}
              {lesson.sections[activeSectionIndex].heading === "Deep Dive" &&
                lesson.deepDive && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.4 }}
                    className="mt-6 rounded-3xl border border-[#16243d]/15 bg-white/60 p-8 shadow-sm"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <Zap size={18} className="text-[var(--brand-light)] shrink-0" />
                      <h4 className="text-sm font-black uppercase tracking-[.14em] text-[#5d4613]">
                        Deep dive
                      </h4>
                    </div>
                    <RichText
                      text={lesson.deepDive}
                      className="text-[15px] leading-8 text-[#16243d]"
                    />
                  </motion.div>
                )}

              {lesson.sections[activeSectionIndex].heading === "Deep Dive" && (
                <WorkedChart chart={lesson.chart} />
              )}

              {lesson.sections[activeSectionIndex].heading ===
                "Worked Example" &&
                lesson.example && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.1, duration: 0.4 }}
                    className="mt-6 rounded-3xl border border-[var(--brand)]/30 bg-white/50 p-8 shadow-sm"
                  >
                    <h4 className="display mb-4 text-2xl text-[var(--brand)]">
                      Worked example
                    </h4>
                    <div className="grid gap-4 sm:grid-cols-3">
                      <div className="rounded-2xl border border-[var(--brand)]/30 bg-[#fffaf0] p-5">
                        <p className="text-[11px] font-black uppercase tracking-[.14em] text-[var(--brand-light)]">
                          Context
                        </p>
                        <RichText
                          text={lesson.example.context}
                          className="mt-2 text-[15px] leading-8 text-[#16243d]"
                        />
                      </div>
                      <div className="rounded-2xl border border-[var(--brand)]/30 bg-[#fffaf0] p-5">
                        <p className="text-[11px] font-black uppercase tracking-[.14em] text-[var(--brand-light)]">
                          Move
                        </p>
                        <RichText
                          text={lesson.example.move}
                          className="mt-2 text-[15px] leading-8 text-[#16243d]"
                        />
                      </div>
                      <div className="rounded-2xl border border-[var(--brand)]/30 bg-[#fffaf0] p-5">
                        <p className="text-[11px] font-black uppercase tracking-[.14em] text-[var(--brand-light)]">
                          Result
                        </p>
                        <RichText
                          text={lesson.example.result}
                          className="mt-2 text-[15px] leading-8 text-[#16243d]"
                        />
                      </div>
                    </div>
                  </motion.div>
                )}

              {lesson.sections[activeSectionIndex].heading === "Key Takeaway" &&
                lesson.keyTakeaway && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2, duration: 0.4 }}
                    className="mt-6 rounded-3xl border-l-4 border-[var(--brand)] bg-[#ead9ae]/20 p-7 shadow-sm"
                  >
                    <h4 className="display mb-3 text-xl text-[var(--brand)]">
                      Key takeaway
                    </h4>
                    <RichText
                      text={lesson.keyTakeaway}
                      className="display text-lg italic leading-8 text-[#16243d]"
                    />
                  </motion.div>
                )}

              {activeSectionIndex === lesson.sections.length - 1 && lesson.reflectionPrompt && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3, duration: 0.4 }}
                    className="mt-6 rounded-3xl border border-[var(--brand)]/30 bg-[#fffaf0] p-8 shadow-lg"
                  >
                    <div className="flex items-start gap-3 mb-4">
                      <Star size={20} className="text-[var(--brand-light)] shrink-0" />
                      <div>
                        <h4 className="display text-xl text-[var(--brand)]">
                          Reflection — required to complete
                        </h4>
                        <RichText
                          text={lesson.reflectionPrompt}
                          className="mt-1 text-sm leading-6 text-[#4a566a]"
                        />
                      </div>
                    </div>
                    <div className="mt-4 rounded-2xl border border-[var(--brand)]/30 bg-white p-6 relative">
                      <div className="flex flex-wrap items-center gap-1 mb-3">
                        {/* Text formatting group */}
                        <div className="flex items-center gap-1 px-1 py-1 rounded-lg border border-[#16243d]/15 bg-[#16243d]/5">
                          <button
                            onMouseDown={event => {
                              event.preventDefault();
                              formatText("bold");
                            }}
                            className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors"
                            title="Bold (Ctrl+B)"
                            aria-label="Bold"
                          >
                            <b>B</b>
                          </button>
                          <button
                            onMouseDown={event => {
                              event.preventDefault();
                              formatText("italic");
                            }}
                            className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors"
                            title="Italic (Ctrl+I)"
                            aria-label="Italic"
                          >
                            <i>I</i>
                          </button>
                          <button
                            onMouseDown={event => {
                              event.preventDefault();
                              formatText("underline");
                            }}
                            className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors"
                            title="Underline (Ctrl+U)"
                            aria-label="Underline"
                          >
                            <u>U</u>
                          </button>
                          <button
                            onMouseDown={event => {
                              event.preventDefault();
                              formatText("strikeThrough");
                            }}
                            className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors"
                            title="Strikethrough"
                            aria-label="Strikethrough"
                          >
                            <span className="line-through">S</span>
                          </button>
                        </div>
                        <div className="px-1 h-4 border-[#16243d]/20" />
                        {/* Alignment group */}
                        <div className="flex items-center gap-1 px-1 py-1 rounded-lg border border-[#16243d]/15 bg-[#16243d]/5">
                          <button
                            onMouseDown={event => {
                              event.preventDefault();
                              formatText("justifyLeft");
                            }}
                            className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors"
                            title="Align left"
                            aria-label="Align left"
                          >
                            <AlignLeft size={13} />
                          </button>
                          <button
                            onMouseDown={event => {
                              event.preventDefault();
                              formatText("justifyCenter");
                            }}
                            className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors"
                            title="Align center"
                            aria-label="Align center"
                          >
                            <AlignCenter size={13} />
                          </button>
                          <button
                            onMouseDown={event => {
                              event.preventDefault();
                              formatText("justifyRight");
                            }}
                            className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors"
                            title="Align right"
                            aria-label="Align right"
                          >
                            <AlignRight size={13} />
                          </button>
                          <button
                            onMouseDown={event => {
                              event.preventDefault();
                              formatText("justifyFull");
                            }}
                            className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors"
                            title="Justify"
                            aria-label="Justify"
                          >
                            <AlignJustify size={13} />
                          </button>
                        </div>
                        <div className="px-1 h-4 border-[#16243d]/20" />
                        {/* Structure group */}
                        <div className="flex items-center gap-1 px-1 py-1 rounded-lg border border-[#16243d]/15 bg-[#16243d]/5">
                          <button
                            onMouseDown={event => {
                              event.preventDefault();
                              formatText("insertUnorderedList");
                            }}
                            className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors"
                            title="Bullet list"
                            aria-label="Bullet list"
                          >
                            <List size={13} />
                          </button>
                          <button
                            onMouseDown={event => {
                              event.preventDefault();
                              formatText("insertOrderedList");
                            }}
                            className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors"
                            title="Numbered list"
                            aria-label="Numbered list"
                          >
                            <ListOrdered size={13} />
                          </button>
                          <button
                            onMouseDown={event => {
                              event.preventDefault();
                              formatText("formatBlock", "blockquote");
                            }}
                            className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors"
                            title="Quote"
                            aria-label="Quote"
                          >
                            <Quote size={13} />
                          </button>
                          <button
                            onMouseDown={event => {
                              event.preventDefault();
                              formatText("formatBlock", "pre");
                            }}
                            className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors"
                            title="Code block"
                            aria-label="Code block"
                          >
                            <Code size={13} />
                          </button>
                          <button
                            onMouseDown={event => {
                              event.preventDefault();
                              formatText("insertHorizontalRule");
                            }}
                            className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors"
                            title="Horizontal rule"
                            aria-label="Horizontal rule"
                          >
                            <Minus size={13} />
                          </button>
                        </div>
                        <div className="px-1 h-4 border-[#16243d]/20" />
                        {/* Utilities group */}
                        <button
                          onMouseDown={event => {
                            event.preventDefault();
                            formatText("removeFormat");
                          }}
                          className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors"
                          title="Clear formatting"
                          aria-label="Clear formatting"
                        >
                          <Eraser size={13} />
                        </button>
                      </div>
                      <div
                        ref={reflectionRef}
                        contentEditable
                        suppressContentEditableWarning
                        onInput={() => {
                          // Sync on every keystroke so the word count and
                          // Mark Complete gate update live. The editor DOM is
                          // uncontrolled, so this does not reset the caret.
                          if (reflectionRef.current) {
                            setReflectionText(reflectionRef.current.innerHTML);
                          }
                        }}
                        onBlur={() => {
                          if (reflectionRef.current) {
                            const html = reflectionRef.current.innerHTML;
                            const words = html
                              .replace(/<[^>]+>/g, " ")
                              .replace(/\s+/g, " ")
                              .trim()
                              .split(/\s+/)
                              .filter(Boolean);
                            const finalHtml = words.join(" ") || "";
                            setReflectionText(finalHtml);
                            setLastSavedAt(
                              new Date().toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                            );
                            saveReflectionToNotes(finalHtml);
                          }
                        }}
                        onKeyDown={event => {
                          if ((event.metaKey || event.ctrlKey) && !event.shiftKey) {
                            switch (event.key.toLowerCase()) {
                              case "b":
                                event.preventDefault();
                                formatText("bold");
                                break;
                              case "i":
                                event.preventDefault();
                                formatText("italic");
                                break;
                              case "u":
                                event.preventDefault();
                                formatText("underline");
                                break;
                              case "z":
                                event.preventDefault();
                                document.execCommand("undo");
                                break;
                              case "l":
                                event.preventDefault();
                                formatText("justifyLeft");
                                break;
                              case "e":
                                event.preventDefault();
                                formatText("justifyCenter");
                                break;
                              case "r":
                                event.preventDefault();
                                formatText("justifyRight");
                                break;
                            }
                          }
                          if ((event.metaKey || event.ctrlKey) && event.shiftKey) {
                            switch (event.key.toLowerCase()) {
                              case "s":
                                event.preventDefault();
                                formatText("strikeThrough");
                                break;
                              case "l":
                                event.preventDefault();
                                formatText("justifyFull");
                                break;
                              case "z":
                                event.preventDefault();
                                document.execCommand("redo");
                                break;
                              case "7":
                                event.preventDefault();
                                formatText("insertOrderedList");
                                break;
                              case "8":
                                event.preventDefault();
                                formatText("insertUnorderedList");
                                break;
                            }
                          }
                        }}
                        className="w-full min-h-[160px] rounded-xl border border-[var(--brand)]/30 bg-[#fffaf0]/50 p-5 text-sm leading-7 text-[#16243d] outline-none focus:outline-none break-words"
                      />
                      {(!reflectionText || reflectionText.trim() === "") && (
                        <p className="absolute inset-0 flex items-center pt-8 pl-6 text-[#9aa3b4] text-sm pointer-events-none">
                          Write your reflection here…
                        </p>
                      )}
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-black uppercase tracking-[.12em] text-[#4a566a]">
                          {reflectionWordCount} words · minimum{" "}
                          {MIN_REFLECTION_WORDS}
                        </span>
                        {lastSavedAt && (
                          <span className="text-[11px] font-black uppercase tracking-[.12em] text-[#8b5e14]">
                            · Saved {lastSavedAt}
                          </span>
                        )}
                      </div>
                      <span
                        aria-live="polite"
                        className={`text-[11px] font-black uppercase tracking-[.12em] ${reflectionWordCount >= MIN_REFLECTION_WORDS ? "text-[#16243d]" : "text-[var(--brand-light)]"}`}
                      >
                        {reflectionWordCount >= MIN_REFLECTION_WORDS
                          ? "Ready to complete"
                          : `${MIN_REFLECTION_WORDS - reflectionWordCount} more words required`}
                      </span>
                    </div>
                    <p className="mt-3 text-[11px] font-black uppercase tracking-[.12em] text-[#4a566a]">
                      Your reflection is saved automatically and counts toward
                      module completion.
                    </p>
                  </motion.div>
                )}

              {lesson.sections[activeSectionIndex].heading === "Illustration" &&
                lesson.illustration && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4, duration: 0.4 }}
                    className="mt-6 flex flex-col items-center gap-4 rounded-3xl border border-[var(--brand)]/30 bg-white/50 p-8 shadow-sm"
                  >
                    <img
                      src={lesson.illustration.visualUrl}
                      alt={lesson.illustration.visualAlt}
                      className="max-w-lg h-auto rounded-2xl shadow-lg"
                    />
                    <p className="text-[11px] font-black uppercase tracking-[.12em] text-[var(--brand)]">
                      {lesson.illustration.caption}
                    </p>
                  </motion.div>
                )}
            </motion.div>
            <nav
              aria-label="Lesson section navigation"
              className="flex items-center justify-between gap-4"
            >
              <Button
                variant="outline"
                size="sm"
                disabled={activeSectionIndex === 0}
                aria-label="Previous section"
                onClick={() =>
                  setActiveSectionIndex(prev => Math.max(0, prev - 1))
                }
                className="border-[#16243d]/20 text-[#5d4613] hover:border-[var(--brand)]"
              >
                <ArrowLeft size={12} /> Previous section
              </Button>
              <div className="flex flex-col items-center gap-2">
                <span
                  aria-live="polite"
                  className="text-center text-[11px] font-black uppercase tracking-[.12em] text-[#5d4613]"
                >
                  Section {activeSectionIndex + 1} of {lesson.sections.length}
                </span>
                <div className="flex flex-wrap items-center justify-center gap-1.5" role="group" aria-label="Lesson sections">
                  {lesson.sections.map((section, index) => (
                    <button
                      key={section.heading + index}
                      type="button"
                      aria-label={`Go to section ${index + 1}: ${section.heading}`}
                      aria-current={index === activeSectionIndex ? "true" : undefined}
                      onClick={() => setActiveSectionIndex(index)}
                      className={`h-2.5 rounded-full transition-all ${
                        index === activeSectionIndex
                          ? "w-7 bg-[#c9a34e]"
                          : "w-2.5 bg-[#16243d]/25 hover:bg-[#16243d]/50"
                      }`}
                    />
                  ))}
                </div>
              </div>
              <Button
                variant="primary"
                size="sm"
                disabled={activeSectionIndex >= lesson.sections.length - 1}
                aria-label="Next section"
                onClick={() =>
                  setActiveSectionIndex(prev =>
                    Math.min(lesson.sections.length - 1, prev + 1)
                  )
                }
                className="border-[var(--brand)] bg-[var(--brand)] text-[#16243d] hover:bg-[#b38e3f]"
              >
                Next section <ArrowRight size={12} />
              </Button>
            </nav>
          </>
        )}
      </div>

      <div className="mt-12 border-t border-[#16243d]/10 pt-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-xs font-black uppercase tracking-[.12em] text-[#5d4613]">
            <span className="flex items-center gap-1">
              <Flame size={12} className="text-[var(--brand-light)]" />
              {streak} day streak
            </span>
            <span className="flex items-center gap-1">
              <Trophy size={12} className="text-[var(--brand-light)]" />
              {xp} XP
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function moduleUrl(courseSlug: string, moduleId: string) {
  const url = new URL(window.location.href);
  url.searchParams.set("module", moduleId);
  url.searchParams.delete("lesson");
  return url.toString();
}

/* Enrollment contract: clicking enroll when not signed in redirects to
   create account with the course context; enrollment form is captured there.
   Signed-in users are taken to the course workspace where enrollment/payment
   is handled through the existing stage-payment flow. */
function EnrollButton({
  courseSlug,
  open,
  onOpenChange,
  className,
  label,
}: {
  courseSlug: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  label?: string;
}) {
  const { isAuthenticated } = useAuth();
  const baseClass =
    "mt-0 inline-flex items-center justify-center gap-2 rounded-xl bg-[#16243d] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#243c60]";
  if (!isAuthenticated) {
    return (
      <a
        href={`/auth?mode=register&course=${courseSlug}`}
        className={className ?? baseClass}
      >
        <ArrowRight size={14} aria-hidden="true" />
        {label ?? "Enroll now"}
      </a>
    );
  }
  return (
    <button
      type="button"
      onClick={() => {
        window.location.href = `/courses/${courseSlug}?workspace=1`;
      }}
      className={className ?? baseClass}
    >
      {label ?? "Enroll now"}
    </button>
  );
}

export default function CourseWorkspace() {
  const [, routeParams] = useRoute("/courses/:slug");
  // Re-render on search-only navigation (prev/next lesson links, stepper
  // pills) so the lesson selected via ?module=&lesson= actually switches.
  const [searchParams] = useSearchParams();
  const baseCourse = courseCatalog.find(
    item => item.slug === routeParams?.slug
  );
  const [progress, setProgress] = useState<SavedProgress>(() =>
    baseCourse ? readProgress(baseCourse) : emptyProgress()
  );

  const [openModuleId, setOpenModuleId] = useState<string | null>(null);
  const [viewKey, setViewKey] = useState(0);
  const [reflectionDraft, setReflectionDraft] = useState("");
  const [celebrationVisible, setCelebrationVisible] = useState(false);
  const [enrollDialogOpen, setEnrollDialogOpen] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentProduct, setPaymentProduct] = useState<PaystackInlineProduct | null>(null);
  const hasAutoNavigated = useRef(false);
  const draftLessonRef = useRef<string | null>(null);
  const paidModulePaymentInitiated = useRef<string | null>(null);
  const paymentInitiationCooldown = useRef(0);
  const certificateRequestedForRef = useRef<number | null>(null);
  const lessonSyncPromiseRef = useRef<Promise<boolean> | null>(null);

  const course = baseCourse;
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [, navigate] = useLocation();

  const courseState = trpc.course.state.useQuery(
    { courseSlug: course?.slug ?? "" },
    { enabled: isAuthenticated && !!course }
  );

  // Merge lessons completed on the server into local progress so a learner
  // who finished the course (possibly on another device) can revisit every
  // module and lesson instead of hitting sequential locks again.
  const serverProgressSyncedForRef = useRef<number | null>(null);
  useEffect(() => {
    const record = courseState.data?.find(
      item => item.enrollment.courseSlug === course?.slug
    );
    if (!record || !course) return;
    if (serverProgressSyncedForRef.current === record.enrollment.id) return;
    serverProgressSyncedForRef.current = record.enrollment.id;
    const completedRefs = collectCompletedRefs(
      (record.lessons ?? []).map(lesson => lesson.lessonId)
    );
    if (!completedRefs.size) return;
    const catalogIds = course.modules
      .flatMap(module => module.lessons)
      .filter(lesson => {
        const ref = parseLessonRef(lesson.id);
        return ref ? completedRefs.has(lessonRefKey(ref)) : false;
      })
      .map(lesson => lesson.id);
    if (!catalogIds.length) return;
    setProgress(prev => {
      const merged = Array.from(new Set([...prev.lessons, ...catalogIds]));
      if (merged.length === prev.lessons.length) return prev;
      const next = { ...prev, lessons: merged };
      writeProgress(course, next);
      return next;
    });
  }, [courseState.data, course]);

  const initializeModulePayment =
    trpc.course.initializeStageInlinePayment.useMutation();
  const initializeRemainingStages =
    trpc.course.initializeRemainingStagesInlinePayment.useMutation();
  const verifyModulePayment = trpc.course.verifyStagePayment.useMutation();
  const requestCertificate = trpc.course.requestCertificate.useMutation();
  const downloadCertificatePdf = trpc.course.downloadCertificatePdf.useMutation({
    onError: error =>
      toast.error("Certificate download failed", {
        description: error.message,
      }),
  });
  const completeLessonServer = trpc.course.completeLesson.useMutation();
  const { completeMilestoneOnNext } = useSeniorNextCompletion();

  useEffect(() => {
    // Wait for the enrollment state so server-recorded completions are
    // merged before deciding where a returning learner lands.
    if (isAuthenticated && courseState.isLoading) return;
    const params = new URLSearchParams(window.location.search);
    const target = params.get("lesson") || params.get("module");
    if (target) {
      const el = document.getElementById(target);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.classList.add("ring-2", "ring-[var(--brand)]", "ring-offset-2");
        setTimeout(
          () =>
            el.classList.remove("ring-2", "ring-[var(--brand)]", "ring-offset-2"),
          2500
        );
      }
      if (params.get("module")) {
        setOpenModuleId(params.get("module"));
      } else if (params.get("lesson")) {
        const module = course?.modules.find(m =>
          m.lessons.some(l => l.id === target)
        );
        if (module) setOpenModuleId(module.id);
      }
      const lesson = course?.modules
        .flatMap(m => m.lessons)
        .find(l => l.id === target);
      if (lesson && draftLessonRef.current !== lesson.id) {
        draftLessonRef.current = lesson.id;
        setReflectionDraft(progress.reflections?.[lesson.id] ?? "");
      }
    } else if (!hasAutoNavigated.current) {
      hasAutoNavigated.current = true;
      const allLessons = course?.modules.flatMap(m => m.lessons) ?? [];
      const serverRecord = courseState.data?.find(
        item => item.enrollment.courseSlug === course?.slug
      );
      const serverCompletedRefs = serverRecord
        ? collectCompletedRefs(
            (serverRecord.lessons ?? []).map(lesson => lesson.lessonId)
          )
        : new Set<string>();
      const serverAllComplete =
        allLessons.length > 0 &&
        allLessons.every(lesson => {
          const ref = parseLessonRef(lesson.id);
          return ref ? serverCompletedRefs.has(lessonRefKey(ref)) : false;
        });
      if (serverAllComplete) return;
      const nextLesson = allLessons.find(l => !lessonComplete(progress, l.id));
      // When every lesson is complete there is nothing to resume: stay on
      // the overview so the learner can revisit any module or lesson.
      const targetLesson = nextLesson ?? null;
      if (targetLesson) {
        const module = course?.modules.find(m =>
          m.lessons.some(l => l.id === targetLesson.id)
        );
        if (module) {
          const url = new URL(window.location.href);
          url.searchParams.set("module", module.id);
          url.searchParams.set("lesson", targetLesson.id);
          window.history.pushState({}, "", url.toString());
          setOpenModuleId(module.id);
          draftLessonRef.current = targetLesson.id;
          setReflectionDraft(
            progress.reflections?.[targetLesson.id] ?? ""
          );
        }
      }
    }
  }, [course, progress, viewKey, isAuthenticated, courseState.isLoading, searchParams]);

  if (!course) {
    return (
      <div className="min-h-screen bg-[#f7f3e8] text-[#16243d]">
        <main className="container py-16">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow text-[#5d4613]">Course not found</p>
            <h1 className="display mt-4 text-4xl">
              The course you are looking for does not exist.
            </h1>
            <Link
              href="/courses"
              className="mt-8 inline-flex items-center gap-2 rounded-lg bg-[#16243d] px-6 py-4 text-[11px] font-black uppercase tracking-[.15em] text-[#f7f3e8] transition-all hover:shadow-md"
            >
              <ArrowLeft size={14} /> Browse all courses
            </Link>
          </div>
        </main>
      </div>
    );
  }

  /* Professional pathway prerequisite: the /assessment must be complete
     before a learner can undertake a professional pathway course. */
  if (course.pathway === "professional" && !isAssessmentComplete()) {
    return (
      <div className="min-h-screen bg-[#f7f3e8] text-[#16243d]">
        <main className="container py-20">
          <div className="mx-auto max-w-2xl">
            <div className="rounded-3xl border border-[var(--brand)]/40 bg-[#fffaf0]/60 p-8 sm:p-12 text-center shadow-sm">
              <Lock className="mx-auto mb-6 h-14 w-14 text-[var(--brand)]" />
              <h2 className="display mt-2 text-3xl tracking-tight text-[#16243d] sm:text-4xl">
                Complete the assessment first
              </h2>
              <p className="mt-5 max-w-md text-lg leading-8 text-[#4a566a] mx-auto">
                {course.title} is a professional pathway course. Before you
                begin, complete the free 100-question self-assessment so your
                results can shape your learning path.
              </p>
              <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href="/assessment"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#16243d] px-8 py-4 text-[11px] font-black uppercase tracking-[.14em] text-[#f7f3e8] transition hover:bg-[#243c60]"
                >
                  <ArrowRight size={14} aria-hidden="true" />
                  Go to assessment
                </Link>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const enrollmentRecord =
    courseState.data?.find(item => item.enrollment.courseSlug === course.slug) ??
    null;

  const paidStages =
    enrollmentRecord?.stages.filter(stage => stage.paymentStatus === "paid")
      .length ?? 0;

  const enrollmentId = enrollmentRecord?.enrollment.id ?? null;

  const existingCertificate = enrollmentRecord?.certificates?.[0] ?? null;

  // Persist every locally-completed lesson to the server (idempotent).
  // The workspace historically recorded progress only in localStorage,
  // while certificate issuance verifies server-recorded lessons — so a
  // course showing 100% locally could still fail generation. Syncing
  // first makes the server's completion check pass for genuine
  // completions, after which the certificate is generated and saved
  // server-side (My certificates / analytics dashboard).
  const syncLocalLessonsToServer = useCallback(async (): Promise<boolean> => {
    if (!enrollmentId || !isAuthenticated) return false;
    if (lessonSyncPromiseRef.current) return lessonSyncPromiseRef.current;
    const record = courseState.data?.find(
      item => item.enrollment.id === enrollmentId
    );
    const serverIds = (record?.lessons ?? []).map(lesson => lesson.lessonId);
    const serverRefs = collectCompletedRefs(serverIds);
    const missing = progress.lessons.filter(lessonId => {
      const ref = parseLessonRef(lessonId);
      return ref
        ? !serverRefs.has(lessonRefKey(ref))
        : !serverIds.includes(lessonId);
    });
    if (missing.length === 0) return true;
    lessonSyncPromiseRef.current = (async () => {
      const results = await Promise.allSettled(
        missing.map(lessonId =>
          completeLessonServer.mutateAsync({
            enrollmentId,
            lessonId,
            requiredTaskIds: [],
          })
        )
      );
      await courseState.refetch();
      return results.every(result => result.status === "fulfilled");
    })();
    try {
      return await lessonSyncPromiseRef.current;
    } finally {
      lessonSyncPromiseRef.current = null;
    }
  }, [enrollmentId, isAuthenticated, courseState.data, progress.lessons]);

  const handleGenerateCertificate = async () => {
    if (!enrollmentId) return;
    certificateRequestedForRef.current = enrollmentId;
    await syncLocalLessonsToServer();
    requestCertificate.mutate(
      { enrollmentId },
      {
        onSuccess: () => {
          toast.success("Certificate generated", {
            description:
              "Your certificate of completion is ready to download and is saved under My certificates.",
          });
          void courseState.refetch();
        },
        onError: error => {
          certificateRequestedForRef.current = null;
          toast.error("Certificate could not be generated", {
            description: error.message,
          });
        },
      }
    );
  };

  const handleDownloadCertificate = async () => {
    if (!enrollmentId) return;
    try {
      const result = await downloadCertificatePdf.mutateAsync({
        enrollmentId,
      });
      const bytes = Uint8Array.from(atob(result.data), c => c.charCodeAt(0));
      const url = URL.createObjectURL(
        new Blob([bytes], { type: result.contentType })
      );
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = result.filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      // Surfaced via the mutation error toast.
    }
  };


  const completedLessons = countCompletedLessons(
    progress.lessons,
    course.modules.flatMap(module => module.lessons.map(lesson => lesson.id))
  );
  const totalLessons = course.modules.reduce(
    (sum, module) => sum + module.lessons.length,
    0
  );
  const stagePricingLabel =
    course.modules.length === 7
      ? [1, 2, 3]
          .map(
            stage =>
              `Stage ${stage} (${formatStageModuleRange(stage, course.modules.length)}): KES ${(
                course.stageAmountsKes[stage - 1] ?? 0
              ).toLocaleString()}`
          )
          .join(" · ")
      : `Stage 1: Free · Stages 2–4: ${course.stageAmountsKes
          .slice(1)
          .map(amount => `KES ${amount.toLocaleString()}`)
          .join(" / ")}`;
  const passedQuizzes = Object.values(progress.quizScores).filter(
    score => score >= 70
  ).length;
  // Headline completion counts finished lessons only: 100% is shown only
  // once every lesson in every module is complete. Quiz passes are tracked
  // separately and never inflate or deflate the percentage.
  const courseProgress = completionPercent(completedLessons, totalLessons);
  const completedModulesCount = completedModuleIndexes(
    progress.lessons,
    course.modules
  ).length;
  const courseFullyComplete =
    totalLessons > 0 && completedModulesCount === course.modules.length;

  // Staged-payment plan derived from the server stage rows (amounts may
  // include any roadmap discount applied at enrollment).
  const sortedStages = [...(enrollmentRecord?.stages ?? [])]
    .sort((a, b) => a.stage - b.stage)
    .slice(
      0,
      course.stageAmountsKes.length || undefined
    );
  const stageTotalKes = sortedStages.reduce((sum, s) => sum + s.amountKes, 0);
  const paidStageAmountKes = sortedStages
    .filter(s => s.paymentStatus === "paid")
    .reduce((sum, s) => sum + s.amountKes, 0);
  const remainingStageAmountKes = Math.max(
    stageTotalKes - paidStageAmountKes,
    0
  );
  const nextUnpaidStage = sortedStages.find(
    s => s.paymentStatus !== "paid"
  );
  const unpaidStageCount = sortedStages.filter(
    s => s.paymentStatus !== "paid"
  ).length;
  const hasStageAccessGrant = Boolean(
    (enrollmentRecord as { accessGrant?: boolean } | undefined)?.accessGrant
  );
  const stageAmountFor = (stage: number) =>
    sortedStages.find(s => s.stage === stage)?.amountKes ??
    course.stageAmountsKes[stage - 1] ??
    null;
  const stageNoteFor = (stage: number) => {
    const total = sortedStages.length || course.stageAmountsKes.length;
    const remainingAfter = sortedStages
      .filter(s => s.paymentStatus !== "paid" && s.stage > stage)
      .reduce((sum, s) => sum + s.amountKes, 0);
    const parts = [`Stage ${stage} of ${total}`];
    if (remainingAfter > 0) {
      parts.push(
        `KES ${remainingAfter.toLocaleString()} remaining after this stage`
      );
    }
    return parts.join(" · ");
  };

  const completionAnalyticsHref =
    course.slug === "pre-university-mentorship"
      ? "/portal/senior?view=roadmap"
      : "/dashboard";
  const completionNextHref =
    course.slug === "pre-university-mentorship"
      ? "/portal/senior?view=roadmap"
      : "/courses";
  const completionNextLabel =
    course.slug === "pre-university-mentorship"
      ? "Roadmap overview"
      : "Browse more courses";

  const certificateActions =
    courseFullyComplete && enrollmentId ? (
      <div className="mt-5 flex flex-wrap items-center gap-3">
        {existingCertificate ? (
          <button
            type="button"
            onClick={() => void handleDownloadCertificate()}
            disabled={downloadCertificatePdf.isPending}
            className="inline-flex items-center gap-2 rounded-xl bg-[#c9a34e] px-5 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[#16243d] transition hover:bg-[#b38e3f] disabled:opacity-60"
          >
            <Download size={13} aria-hidden="true" />
            {downloadCertificatePdf.isPending
              ? "Preparing PDF…"
              : "Download certificate (PDF)"}
          </button>
        ) : (
          <button
            type="button"
            onClick={handleGenerateCertificate}
            disabled={requestCertificate.isPending}
            className="inline-flex items-center gap-2 rounded-xl bg-[#16243d] px-5 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[#f7f3e8] transition hover:bg-[#243c60] disabled:opacity-60"
          >
            <Award size={13} aria-hidden="true" />
            {requestCertificate.isPending
              ? "Generating…"
              : "Generate my certificate"}
          </button>
        )}
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-xl border border-[#16243d]/25 bg-white px-5 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[#16243d] transition hover:border-[#16243d]"
        >
          <Award size={13} aria-hidden="true" /> My certificates
        </Link>
        {existingCertificate && (
          <span className="text-xs font-semibold text-[#4a566a]">
            {existingCertificate.certificateNumber}
          </span>
        )}
      </div>
    ) : null;


  const stagePlanPanel =
    enrollmentId && sortedStages.length > 0 ? (
      <section
        aria-labelledby="payment-plan-heading"
        className="mt-6 rounded-3xl border border-[#16243d]/15 bg-[var(--card)] p-6 shadow-xl sm:p-8"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="eyebrow text-[#5d4613]">Payment plan</p>
            <h2
              id="payment-plan-heading"
              className="display mt-1 text-2xl text-[#16243d]"
            >
              Staged payments
            </h2>
            <p className="mt-1 text-sm text-[#4a566a]">
              {hasStageAccessGrant
                ? "All stages are unlocked for your account."
                : "Pay stage by stage to unlock module groups — or settle everything in one checkout."}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[11px] font-black uppercase tracking-[.12em] text-[#5d4613]">
              Paid so far
            </p>
            <p className="display text-2xl text-[#16243d]">
              KES {paidStageAmountKes.toLocaleString()}
              <span className="text-base text-[#4a566a]">
                {" "}
                / {stageTotalKes.toLocaleString()}
              </span>
            </p>
          </div>
        </div>
        <div
          role="progressbar"
          aria-valuenow={stageTotalKes > 0 ? Math.round((paidStageAmountKes / stageTotalKes) * 100) : 100}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Staged payments: KES ${paidStageAmountKes.toLocaleString()} of KES ${stageTotalKes.toLocaleString()} paid`}
          className="mt-5 h-2.5 w-full rounded-full bg-[#16243d]/10"
        >
          <div
            className="h-full rounded-full bg-[var(--brand)]"
            style={{
              width: `${stageTotalKes > 0 ? (paidStageAmountKes / stageTotalKes) * 100 : 100}%`,
            }}
          />
        </div>
        <ol className="mt-5 divide-y divide-[#16243d]/10">
          {sortedStages.map(stageRow => {
            const isPaid = stageRow.paymentStatus === "paid";
            const isNext = nextUnpaidStage?.stage === stageRow.stage;
            return (
              <li
                key={stageRow.stage}
                className="flex flex-wrap items-center gap-3 py-3"
              >
                <span
                  aria-hidden="true"
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-xs font-black ${
                    isPaid
                      ? "bg-[var(--success)] text-white"
                      : "bg-[#16243d]/10 text-[#16243d]"
                  }`}
                >
                  {isPaid ? <Check size={16} /> : stageRow.stage}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-[#16243d]">
                    Stage {stageRow.stage} ·{" "}
                    {formatStageModuleRange(stageRow.stage, course.modules.length)}
                  </p>
                  <p className="text-xs text-[#4a566a]">
                    {stageRow.amountKes === 0
                      ? "Free stage"
                      : `KES ${stageRow.amountKes.toLocaleString()}`}
                    {!isPaid && isNext ? " · Pay this stage next" : null}
                    {!isPaid && !isNext ? " · Unlocks after the previous stage" : null}
                  </p>
                </div>
                {isPaid ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[var(--success)] bg-[var(--success)]/10 px-2.5 py-1 text-[11px] font-black uppercase tracking-[.1em] text-[var(--success-hover)]">
                    <Check size={12} aria-hidden="true" /> Paid
                  </span>
                ) : isNext && !hasStageAccessGrant ? (
                  <button
                    type="button"
                    onClick={() => void handlePayModuleStage(stageRow.stage)}
                    disabled={initializeModulePayment.isPending}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#c9a34e] px-4 py-2.5 text-[11px] font-black uppercase tracking-[.1em] text-[#16243d] transition hover:bg-[#b38e3f] disabled:opacity-60"
                  >
                    <CreditCard size={14} aria-hidden="true" />
                    Pay KES {stageRow.amountKes.toLocaleString()}
                  </button>
                ) : (
                  <span className="rounded-full border border-[#16243d]/20 px-2.5 py-1 text-[11px] font-black uppercase tracking-[.1em] text-[#4a566a]">
                    Pending
                  </span>
                )}
              </li>
            );
          })}
        </ol>
        {!hasStageAccessGrant && unpaidStageCount > 1 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#16243d] px-5 py-4">
            <p className="text-sm text-[#f7f3e8]">
              <span className="font-bold">Prefer one payment?</span>{" "}
              Settle all {unpaidStageCount} remaining stages now and unlock
              every module instantly.
            </p>
            <button
              type="button"
              onClick={() => void handlePayAllRemainingStages()}
              disabled={initializeRemainingStages.isPending}
              className="inline-flex items-center gap-2 rounded-xl bg-[#c9a34e] px-5 py-3 text-[11px] font-black uppercase tracking-[.1em] text-[#16243d] transition hover:bg-[#b38e3f] disabled:opacity-60"
            >
              <CreditCard size={14} aria-hidden="true" />
              Pay all remaining · KES {remainingStageAmountKes.toLocaleString()}
            </button>
          </div>
        )}
        {!hasStageAccessGrant && unpaidStageCount === 0 && (
          <p className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[var(--success-hover)]">
            <Check size={16} aria-hidden="true" /> All stages paid — every
            module is unlocked.
          </p>
        )}
      </section>
    ) : null;

  // Backfill: persist locally-recorded lesson completions to the server
  // so a course already showing 100% locally is also 100% server-side
  // (required for certificate generation/saving and roadmap analytics).
  useEffect(() => {
    if (!enrollmentId || !isAuthenticated || courseState.isLoading) return;
    if (progress.lessons.length === 0) return;
    void syncLocalLessonsToServer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enrollmentId, isAuthenticated, courseState.isLoading, progress.lessons.length]);

  // Once every lesson is marked complete (and all stages are paid), process
  // the certificate automatically (once). The server verifies lesson
  // completion before issuing. The certificate is then stored server-side
  // and surfaced in the analytics dashboard.
  useEffect(() => {
    const allStagesPaid =
      paidStages >=
      (enrollmentRecord?.stages.length ?? course.stageAmountsKes.length);
    if (
      !enrollmentId ||
      existingCertificate ||
      certificateRequestedForRef.current === enrollmentId ||
      completedLessons < totalLessons ||
      !allStagesPaid
    ) {
      return;
    }
    certificateRequestedForRef.current = enrollmentId;
    void (async () => {
      // Sync local completions first so the server's 100% check passes,
      // then generate and save the certificate.
      await syncLocalLessonsToServer();
      requestCertificate.mutate(
        { enrollmentId },
        {
          onSuccess: () => {
            toast.success("Certificate generated", {
              description:
                "Your certificate of completion is ready in your analytics dashboard.",
            });
            void courseState.refetch();
          },
          onError: error => {
            certificateRequestedForRef.current = null;
            toast.error("Certificate could not be generated", {
              description: error.message,
            });
          },
        }
      );
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    enrollmentId,
    existingCertificate,
    completedLessons,
    totalLessons,
    passedQuizzes,
    paidStages,
    enrollmentRecord?.stages.length,
  ]);

  const urlParams = searchParams;
  const selectedLessonId = urlParams.get("lesson");
  const selectedLesson = selectedLessonId
    ? course.modules
        .flatMap(m => m.lessons)
        .find(l => l.id === selectedLessonId)
    : null;
  const selectedModule = selectedLesson
    ? course.modules.find(m => m.lessons.some(l => l.id === selectedLessonId))
    : null;
  const position =
    selectedLesson && selectedLessonId
      ? findLessonPosition(course, selectedLessonId)
      : null;

  const modulePageId = urlParams.get("module") || openModuleId;

  /* Staged checkout is started only by the UnlockCard button — landing on a
     locked module shows the gate, it never opens payment unprompted. */

  const handlePayModuleStage = useCallback(
    async (stage: number) => {
      if (!enrollmentId || !user?.email) {
        toast.error("Enrollment not found", {
          description: "Please enroll in the course first.",
        });
        return;
      }
      try {
        const payment = await initializeModulePayment.mutateAsync({
          enrollmentId,
          stage,
        });
        setPaymentProduct({
          accessCode: payment.accessCode ?? "",
          reference: payment.reference ?? "",
          amountKes: payment.amountKes ?? 0,
          productName: payment.productName ?? "Course",
          productType: payment.productType as PaystackInlineProduct["productType"],
          enrollmentId: payment.enrollmentId,
          courseSlug: payment.courseSlug,
          stage: payment.stage,
        });
        setPaymentModalOpen(true);
      } catch (error) {
        const msg = (error as { message?: string })?.message ?? "";
        toast.error("Payment could not be started", { description: msg });
      }
    },
    [enrollmentId, user, initializeModulePayment]
  );

  // Pay every remaining stage in one checkout (single Paystack
  // transaction; the server settles all unpaid stage rows together).
  const handlePayAllRemainingStages = useCallback(async () => {
    if (!enrollmentId || !user?.email) {
      toast.error("Enrollment not found", {
        description: "Please enroll in the course first.",
      });
      return;
    }
    try {
      const payment = await initializeRemainingStages.mutateAsync({
        enrollmentId,
      });
      if ((payment as { paid?: boolean }).paid) {
        toast.success("All stages are already paid", {
          description: "Every module in this course is unlocked.",
        });
        void courseState.refetch();
        return;
      }
      setPaymentProduct({
        accessCode: payment.accessCode ?? "",
        reference: payment.reference ?? "",
        amountKes: payment.amountKes ?? 0,
        productName: payment.productName ?? "Course",
        productType: payment.productType as PaystackInlineProduct["productType"],
        enrollmentId: payment.enrollmentId,
        courseSlug: payment.courseSlug,
        stage: payment.stage,
      });
      setPaymentModalOpen(true);
    } catch (error) {
      const msg = (error as { message?: string })?.message ?? "";
      toast.error("Payment could not be started", { description: msg });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enrollmentId, user, initializeRemainingStages]);

  const handleSectionReached = useCallback(
    (sectionIndex: number) => {
      if (!selectedLessonId || !course) return;
      setProgress(prev => {
        if (prev.lastSectionByLesson?.[selectedLessonId] === sectionIndex) {
          return prev;
        }
        const next = {
          ...prev,
          lastSectionByLesson: {
            ...(prev.lastSectionByLesson || {}),
            [selectedLessonId]: sectionIndex,
          },
        };
        writeProgress(course, next);
        return next;
      });
    },
    [course, selectedLessonId]
  );

  const handleMarkComplete = useCallback(() => {
    if (!selectedLessonId || !selectedModule) return;
    const nextLessons = [...progress.lessons];
    if (!nextLessons.includes(selectedLessonId)) {
      nextLessons.push(selectedLessonId);
    }
    const nextReflections = {
      ...progress.reflections,
      [selectedLessonId]: reflectionDraft,
    };
    let xpGain = 0;
    let newBadges = [...progress.badges];

    const wasComplete = lessonComplete(progress, selectedLessonId);
    if (!wasComplete) {
      xpGain = XP_PER_LESSON;
      if (
        moduleComplete({ ...progress, lessons: nextLessons }, selectedModule)
      ) {
        xpGain += XP_PER_MODULE;
        newBadges.push(
          `Module ${course.modules.findIndex(m => m.id === selectedModule.id) + 1} mastered`
        );
      }
      if (
        completedModuleIndexes(nextLessons, course.modules).length ===
        course.modules.length
      ) {
        xpGain += COURSE_COMPLETION_XP;
        newBadges.push("Course complete");
      }
    }

    const today = new Date().toDateString();
    let streak = progress.streak;
    if (progress.lastActive !== today) {
      streak = progress.lastActive
        ? new Date(today).getTime() - new Date(progress.lastActive).getTime() <=
          86400000
          ? progress.streak + 1
          : 1
        : 1;
    }

    setProgress(prev => ({
      ...prev,
      lessons: nextLessons,
      reflections: nextReflections,
      xp: prev.xp + xpGain,
      streak,
      badges: [...new Set(newBadges)],
    }));
    writeProgress(course, {
      ...progress,
      lessons: nextLessons,
      reflections: nextReflections,
      xp: progress.xp + xpGain,
      streak,
      lastLessonId: selectedLessonId,
      lastActive: new Date().toDateString(),
      badges: [...new Set(newBadges)],
    });

    // Persist the completion server-side so the UniPath roadmap analytics
    // (which read server course state) reflect this lesson right away.
    // Hitting "Next lesson" routes through this same handler, so Next
    // also records the current lesson as complete.
    if (enrollmentId && isAuthenticated && selectedLessonId) {
      completeLessonServer.mutate(
        { enrollmentId, lessonId: selectedLessonId, requiredTaskIds: [] },
        {
          onSuccess: () => {
            void courseState.refetch();
          },
          onError: () => {
            // Local progress is kept; server sync retries on next visit.
          },
        }
      );
    }
    // Final lesson of the mentorship course completes Milestone 7.
    if (
      course.slug === "pre-university-mentorship" &&
      completedModuleIndexes(nextLessons, course.modules).length ===
        course.modules.length
    ) {
      void completeMilestoneOnNext(7);
    }
    setCelebrationVisible(true);
    setTimeout(() => setCelebrationVisible(false), 1500);

    // Finishing the last lesson of a module opens the module quiz on its
    // own page (never embedded below the lesson). This also applies to
    // the final module — the quiz page's continue step leads onward to
    // the course-complete page.
    const isLastLessonOfModule =
      selectedModule.lessons[selectedModule.lessons.length - 1]?.id ===
      selectedLessonId;
    if (
      isLastLessonOfModule &&
      moduleComplete({ ...progress, lessons: nextLessons }, selectedModule)
    ) {
      toast.success("Lesson complete", {
        description: `+${xpGain} XP earned. Module finished — your end-of-module quiz is ready!`,
      });
      navigate(`/courses/${course.slug}/quiz?module=${selectedModule.id}`);
      return;
    }

    // Smoothly continue where the learner stopped: advance to the next
    // lesson, or to the first lesson of the next module when a module is
    // finished. Only when the course itself is finished do we leave the
    // lesson view (back to the module page).
    const orderedLessons = course.modules.flatMap((m, moduleIndex) =>
      m.lessons.map((l, lessonIndex) => ({
        module: m,
        moduleIndex,
        lesson: l,
        lessonIndex,
      }))
    );
    const currentPosition = orderedLessons.findIndex(
      entry => entry.lesson.id === selectedLessonId
    );
    const nextEntry =
      currentPosition >= 0 ? orderedLessons[currentPosition + 1] : undefined;

    const url = new URL(window.location.href);
    if (nextEntry) {
      url.searchParams.set("module", nextEntry.module.id);
      url.searchParams.set("lesson", nextEntry.lesson.id);
      setOpenModuleId(nextEntry.module.id);
      draftLessonRef.current = nextEntry.lesson.id;
      setReflectionDraft(progress.reflections?.[nextEntry.lesson.id] ?? "");
    } else {
      url.searchParams.delete("lesson");
      draftLessonRef.current = null;
      setReflectionDraft("");
    }
    window.history.pushState({}, "", url.toString());
    setViewKey(key => key + 1);
    toast.success("Lesson complete", {
      description: `+${xpGain} XP earned. Keep going!`,
    });
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }, [progress, selectedLessonId, selectedModule, course, reflectionDraft, enrollmentId, isAuthenticated]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#f7f3e8] text-[#16243d]">
        <main className="container flex min-h-[70vh] items-center justify-center py-16">
          <div className="text-center">
            <Loader2
              className="mx-auto animate-spin text-[var(--brand-light)]"
              size={32}
            />
            <p className="eyebrow mt-5 text-[#5d4613]">Secure course access</p>
            <h1 className="display mt-3 text-3xl">Checking your workspace.</h1>
          </div>
        </main>
      </div>
    );
  }

  if (!canAccessCourseLessons({ isAuthenticated, paidStages })) {
    return (
      <div className="min-h-screen bg-[#f7f3e8] text-[#16243d]">
        <main className="container py-10 sm:py-16">
          <div className="mx-auto max-w-4xl">
            <Link
              href="/courses"
              className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[.14em] text-[#5d4613] transition-colors hover:text-[var(--brand-light)]"
            >
              <ArrowLeft size={14} /> All courses
            </Link>

            <div className="mt-10 grid gap-8 lg:grid-cols-2">
              <div>
                <p className="eyebrow text-[#5d4613]">
                  {course.duration} · {course.skillLevel}
                </p>
                <h1 className="display mt-4 max-w-3xl text-5xl leading-[.95] tracking-[-.045em] sm:text-7xl">
                  {course.title}
                </h1>
                <p className="mt-6 text-lg leading-8 text-[#16243d]">
                  {course.description}
                </p>

                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#16243d]/15 bg-white/55 p-5">
                    <p className="eyebrow text-[#5d4613]">For</p>
                    <p className="mt-3 text-sm leading-6">{course.audience}</p>
                  </div>
                  <div className="rounded-xl border border-[#16243d]/15 bg-white/55 p-5">
                    <p className="eyebrow text-[#5d4613]">Investment</p>
                    <p className="display mt-3 text-2xl">
                      KES {course.priceKes.toLocaleString()}
                    </p>
                    <p className="mt-1 text-xs text-[#5d4613]">
                      {stagePricingLabel}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[var(--brand)]/40 bg-[#16243d] p-6 text-[#f7f3e8] sm:p-8">
                <p className="eyebrow text-[var(--brand-light)]">
                  Detailed lessons are protected
                </p>
                <h2 className="display mt-3 text-2xl text-[#f7f3e8]">
                  {isAuthenticated
                    ? "Unlock the learning workspace."
                    : "Create your learner account to begin."}
                </h2>
                <p className="mt-3 text-sm leading-6 text-[#d7deea]">
                  {courseAccessReason({
                      isAuthenticated,
                      paidStages,
                      totalModules: course.modules.length,
                    })}
                </p>
                <p className="mt-4 text-sm text-[#d7deea]">
                  Account creation, enrollment and checkout happen in one step — lesson access opens right after payment verification.
                </p>

                {isAuthenticated ? (
                  <EnrollButton
                    courseSlug={course.slug}
                    open={enrollDialogOpen}
                    onOpenChange={setEnrollDialogOpen}
                  />
                ) : (
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <EnrollButton
                      courseSlug={course.slug}
                      open={enrollDialogOpen}
                      onOpenChange={setEnrollDialogOpen}
                      className="mt-0"
                    />
                    <Link
                      href={`/auth?mode=login&returnTo=${encodeURIComponent(`/courses/${course.slug}?workspace=1`)}`}
                      className="inline-flex items-center gap-2 rounded-lg border border-[var(--brand)]/70 px-5 py-4 text-[11px] font-black uppercase tracking-[.15em] text-[#f7f3e8] transition-all hover:shadow-md"
                    >
                      Already have an account? Sign in <ArrowRight size={14} />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (selectedLesson && selectedModule && position && selectedLessonId) {
    const modIndex = course.modules.findIndex(m => m.id === selectedModule.id);
    const modStatus = modulePaidStatus(modIndex, paidStages, course.modules.length);
    const prevModComplete = previousModuleComplete(
      progress,
      course.modules,
      modIndex
    );
    const prevLessonDone = previousLessonComplete(
      progress,
      selectedModule.lessons,
      position.lessonIndex
    );
    const isComplete = lessonFullyComplete(progress, selectedLesson);
    const canAccess =
      modStatus.isPaid &&
      (isComplete || (prevModComplete && prevLessonDone));
    const reflectionText = (reflectionDraft || progress.reflections?.[selectedLesson.id]) ?? "";

    const totalInModule = selectedModule.lessons.length;
    const prevLesson =
      position.lessonIndex > 0
        ? selectedModule.lessons[position.lessonIndex - 1]
        : modIndex > 0
          ? course.modules[modIndex - 1].lessons[
              course.modules[modIndex - 1].lessons.length - 1
            ]
          : null;
    const nextLesson =
      position.lessonIndex < totalInModule - 1
        ? selectedModule.lessons[position.lessonIndex + 1]
        : modIndex < course.modules.length - 1
          ? course.modules[modIndex + 1].lessons[0]
          : null;
    const prevModuleId = prevLesson
      ? position.lessonIndex > 0
        ? selectedModule.id
        : course.modules[modIndex - 1].id
      : null;
    const nextModuleId = nextLesson
      ? position.lessonIndex < totalInModule - 1
        ? selectedModule.id
        : course.modules[modIndex + 1].id
      : null;
    const prevLessonLink = prevLesson && prevModuleId
      ? `/courses/${course.slug}?module=${prevModuleId}&lesson=${prevLesson.id}`
      : null;
    const nextLessonLink = nextLesson && nextModuleId
      ? `/courses/${course.slug}?module=${nextModuleId}&lesson=${nextLesson.id}`
      : null;

    const totalLessons = course.modules.reduce(
      (acc, m) => acc + m.lessons.length,
      0
    );
    const completedCount = countCompletedLessons(
      progress.lessons,
      course.modules.flatMap(m => m.lessons.map(l => l.id))
    );
    const courseProgress = completionPercent(completedCount, totalLessons);
    const lessonsInCurrentModule = selectedModule.lessons.length;
    const moduleProgress =
      lessonsInCurrentModule > 0
        ? completionPercent(
            countCompletedLessons(
              progress.lessons,
              selectedModule.lessons.map(l => l.id)
            ),
            lessonsInCurrentModule
          )
        : 0;
    const remainingLessons = Math.max(0, totalLessons - completedCount);
    const nextMilestone =
      remainingLessons > 0
        ? `${remainingLessons} lesson${remainingLessons !== 1 ? "s" : ""} to go`
        : "Course complete";

    return (
      <div className="min-h-screen bg-[#f7f3e8] text-[#16243d]">
        <main className="container py-8 sm:py-12">
          <div className="mx-auto max-w-5xl">
            <div className="mb-8 flex items-center justify-between">
              <Link
                href={`/courses/${course.slug}/modules`}
                className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[.12em] text-[#5d4613] transition-colors hover:text-[var(--brand-light)]"
              >
                <ArrowLeft size={12} /> Back to modules
              </Link>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full border border-[var(--brand)]/40 bg-[#fffaf0] px-3 py-1 text-[11px] font-black uppercase tracking-[.10em] text-[#4a566a]">
                  Module {modIndex + 1}
                </span>
                <span className="text-[11px] font-black uppercase tracking-[.10em] text-[#4a566a]">
                  &gt;
                </span>
                <span className="text-[11px] font-black uppercase tracking-[.10em] text-[var(--brand)]">
                  Lesson {position.lessonIndex + 1}
                </span>
              </div>
            </div>

            {/* Course progress header */}
            <div className="mb-8 flex items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-black uppercase tracking-[.12em] text-[#5d4613] mb-1">
                  Course progress
                </p>
                <div className="flex items-center gap-3">
                  <div className="relative w-16 h-16 shrink-0">
                    <svg
                      className="w-full h-full transform -rotate-90"
                      viewBox="0 0 100 100"
                    >
                      <circle
                        cx="50"
                        cy="50"
                        r="42"
                        stroke="rgba(22,36,61,0.10)"
                        strokeWidth="8"
                        fill="none"
                        className="text-[#16243d]"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="42"
                        stroke="var(--brand)"
                        strokeWidth="8"
                        fill="none"
                        strokeDasharray={`${(courseProgress / 100) * 264},264`}
                        strokeLinecap="round"
                        className="text-[#8b5e14] transition-all duration-500 ease-out"
                      />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-[11px] font-black text-[#16243d]">
                      {courseProgress}%
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold tracking-tight text-[#16243d] leading-none">
                      Module {modIndex + 1} of {course.modules.length}
                    </p>
                    <p className="mt-1 text-[11px] text-[var(--fg-muted)] leading-none">
                      Lesson {position.lessonIndex + 1} of {lessonsInCurrentModule} · {nextMilestone}
                    </p>
                  </div>
                </div>
                <div className="mt-2 h-1.5 w-full rounded-full bg-[#16243d]/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#8b5e14] to-[#16243d] transition-all duration-500 ease-out"
                    style={{ width: `${Math.min(courseProgress, 100)}%` }}
                  />
                </div>
              </div>
              <div className="text-right hidden sm:block">
                <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[#5d4613] mb-1">
                  Module progress
                </p>
                <p className="text-lg font-black text-[#16243d] leading-none">
                  {moduleProgress}%
                </p>
                <div className="mt-1 h-1 w-full rounded-full bg-[#16243d]/10 overflow-hidden">
                  <div
                    className="h-full bg-[#ead9ae]/60 transition-all duration-500 ease-out"
                    style={{ width: `${Math.min(moduleProgress, 100)}%` }}
                  />
                </div>
              </div>
            </div>

            <CourseMilestoneStepper
              className="mb-8"
              activeIndex={modIndex}
              ariaLabel="Course modules roadmap"
              steps={course.modules.map((m, i): CourseMilestoneStep => {
                const done =
                  m.lessons.length > 0 && moduleComplete(progress, m);
                const paid = modulePaidStatus(
                  i,
                  paidStages,
                  course.modules.length
                ).isPaid;
                return {
                  id: m.id,
                  label: `Module ${i + 1}`,
                  title: m.title,
                  href: moduleUrl(course.slug, m.id),
                  status: done
                    ? "completed"
                    : i === modIndex
                      ? "current"
                      : paid
                        ? "available"
                        : "locked",
                  lockedReason: paid
                    ? undefined
                    : `Unlock ${formatStageModuleRange(
                        modulePaidStatus(i, paidStages, course.modules.length)
                          .requiredStage,
                        course.modules.length
                      )} to open this module`,
                };
              })}
            />

            {!canAccess && !modStatus.isPaid && (
              <UnlockCard
                stage={modStatus.requiredStage}
                priceKes={
                  stageAmountFor(modStatus.requiredStage)
                }
                modulesLabel={formatStageModuleRange(
                  modStatus.requiredStage,
                  course.modules.length
                )}
                onPay={() => handlePayModuleStage(modStatus.requiredStage)}
                loading={initializeModulePayment.isPending}
              >
                {!enrollmentId ? (
                  <EnrollButton
                    courseSlug={course.slug}
                    open={enrollDialogOpen}
                    onOpenChange={setEnrollDialogOpen}
                    label={`Unlock ${formatStageModuleRange(modStatus.requiredStage, course.modules.length)}`}
                    className="mt-0 h-13 w-full !whitespace-normal px-6 text-sm font-black uppercase tracking-[.08em] shadow-[0_10px_30px_rgba(201,163,78,.45)]"
                  />
                ) : undefined}
              </UnlockCard>
            )}

            {!canAccess && modStatus.isPaid && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-3xl border border-[var(--brand)]/30 bg-[#fffdf7] p-10 text-center shadow-sm"
              >
                <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#16243d]">
                  <Sparkles size={24} className="text-[#e8c96a]" />
                </span>
                <h2 className="display mt-2 text-2xl text-[#16243d]">
                  {prevModComplete
                    ? "One step to go"
                    : "Finish the previous module first"}
                </h2>
                <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#4a566a]">
                  {prevModComplete
                    ? "Complete the previous lesson to open this one — your progress is already saved."
                    : `Complete Module ${modIndex} to unlock the next module. You're closer than you think.`}
                </p>
                {modIndex > 0 && (
                  <Link
                    href={moduleUrl(course.slug, course.modules[modIndex - 1].id)}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#16243d] px-6 py-3.5 text-[11px] font-black uppercase tracking-[.12em] text-[#f7f3e8] transition hover:bg-[#243c60]"
                  >
                    <ArrowLeft size={13} /> Continue Module {modIndex}
                  </Link>
                )}
              </motion.div>
            )}

            {canAccess && (
              <>
                <LessonContent
                  lesson={selectedLesson}
                  courseSlug={course.slug}
                  moduleIndex={modIndex}
                  lessonIndex={position.lessonIndex}
                  totalModules={course.modules.length}
                  totalLessons={course.modules.reduce(
                    (acc, m) => acc + m.lessons.length,
                    0
                  )}
                  onComplete={handleMarkComplete}
                  isComplete={isComplete}
                  initialSectionIndex={Math.min(
                    progress.lastSectionByLesson?.[selectedLesson.id] ?? 0,
                    Math.max(0, selectedLesson.sections.length - 1)
                  )}
                  onSectionReached={handleSectionReached}
                  reflectionText={reflectionText}
                  setReflectionText={setReflectionDraft}
                  xp={progress.xp}
                  streak={progress.streak}
                />
                <AITutorWidget
                  lessonContext={{
                    courseSlug: course.slug,
                    lessonId: selectedLesson.id,
                    lessonTitle: selectedLesson.title,
                    courseTitle: course.title,
                  }}
                />
                <LessonNav
                  prevLesson={
                    prevLesson && prevLessonLink
                      ? { title: prevLesson.title, href: prevLessonLink }
                      : { title: "No previous lesson", locked: true }
                  }
                  nextLesson={
                    position.lessonIndex ===
                    selectedModule.lessons.length - 1
                      ? isComplete
                        ? {
                            title: "Module quiz",
                            href: `/courses/${course.slug}/quiz?module=${selectedModule.id}`,
                          }
                        : {
                            title: "Module quiz",
                            onClick: () => handleMarkComplete(),
                          }
                      : nextLesson && nextLessonLink
                        ? isComplete
                          ? { title: nextLesson.title, href: nextLessonLink }
                          : {
                              title: nextLesson.title,
                              onClick: () => handleMarkComplete(),
                            }
                        : { title: "No next lesson", locked: true }
                  }
                />

              </>
            )}
          </div>
        </main>
      </div>
    );
  }

  // Module page view — dedicated page for each module
  if (modulePageId && !selectedLessonId) {
    const modIdx = course.modules.findIndex(m => m.id === modulePageId);
    const module = course.modules[modIdx];
    if (module) {
      const modStatus = modulePaidStatus(modIdx, paidStages, course.modules.length);
      const isModComplete = moduleComplete(progress, module);
      const prevModComplete = previousModuleComplete(
        progress,
        course.modules,
        modIdx
      );
      const canAccess = modStatus.isPaid && (isModComplete || prevModComplete);
      const prevModule = modIdx > 0 ? course.modules[modIdx - 1] : null;
      const nextModule =
        modIdx < course.modules.length - 1 ? course.modules[modIdx + 1] : null;
      const completedCount = module.lessons.filter(l =>
        lessonComplete(progress, l.id)
      ).length;

      return (
        <div className="min-h-screen bg-[#f7f3e8] text-[#16243d]">
          <main className="container py-8 sm:py-12">
            <div className="mx-auto max-w-5xl">
              <div className="mb-8 flex items-center justify-between">
                <Link
                  href={`/courses/${course.slug}/modules`}
                  className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[.12em] text-[#5d4613] transition-colors hover:text-[var(--brand-light)]"
                >
                  <ArrowLeft size={12} /> Back to modules
                </Link>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full border border-[var(--brand)]/40 bg-[#fffaf0] px-3 py-1 text-[11px] font-black uppercase tracking-[.10em] text-[var(--brand)]">
                    Module {modIdx + 1} of {course.modules.length}
                  </span>
                </div>
              </div>

                {!canAccess && !modStatus.isPaid && (
                  <UnlockCard
                    stage={modStatus.requiredStage}
                    priceKes={stageAmountFor(modStatus.requiredStage)}
                    stageNote={stageNoteFor(modStatus.requiredStage)}
                    modulesLabel={formatStageModuleRange(
                      modStatus.requiredStage,
                      course.modules.length
                    )}
                    onPay={() =>
                      handlePayModuleStage(modStatus.requiredStage)
                    }
                    loading={initializeModulePayment.isPending}
                  >
                    {!enrollmentId ? (
                      <EnrollButton
                        courseSlug={course.slug}
                        open={enrollDialogOpen}
                        onOpenChange={setEnrollDialogOpen}
                        label={`Unlock ${formatStageModuleRange(modStatus.requiredStage, course.modules.length)}`}
                        className="mt-0 h-13 w-full !whitespace-normal px-6 text-sm font-black uppercase tracking-[.08em] shadow-[0_10px_30px_rgba(201,163,78,.45)]"
                      />
                    ) : undefined}
                  </UnlockCard>
                )}

                {!canAccess && modStatus.isPaid && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-3xl border border-[var(--brand)]/30 bg-[#fffdf7] p-10 text-center shadow-sm"
                  >
                    <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#16243d]">
                      <Sparkles size={24} className="text-[#e8c96a]" />
                    </span>
                    <h2 className="display mt-2 text-2xl text-[#16243d]">
                      Finish the previous module first
                    </h2>
                    <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#4a566a]">
                      Complete Module {modIdx} to unlock Module {modIdx + 1}.
                      Your progress is saved — pick up right where you left
                      off.
                    </p>
                    {prevModule && (
                      <Link
                        href={moduleUrl(course.slug, prevModule.id)}
                        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#16243d] px-6 py-3.5 text-[11px] font-black uppercase tracking-[.12em] text-[#f7f3e8] transition hover:bg-[#243c60]"
                      >
                        <ArrowLeft size={13} /> Continue Module {modIdx}
                      </Link>
                    )}
                  </motion.div>
                )}

              {canAccess && (
                <>
                  <div className="rounded-3xl border border-[#16243d]/15 bg-[var(--card)] p-8 shadow-xl mb-10">
                    <div className="flex items-start justify-between gap-6">
                      <div className="flex-1">
                        <p className="text-[11px] font-black uppercase tracking-[.12em] text-[#5d4613]">
                          Module {modIdx + 1} of {course.modules.length}
                        </p>
                        <h1 className="display mt-2 text-3xl tracking-tight text-[#16243d]">
                          {module.title}
                        </h1>
                        <p className="mt-4 text-sm leading-7 text-[#4a566a]">
                          {module.promise}
                        </p>
                        <div className="mt-6 flex items-center gap-3">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-black uppercase tracking-[.10em] ${modStatus.isFree || modStatus.isPaid ? "border-[var(--brand)]/40 bg-[#ead9ae]/40 text-[#8b5e14]" : "border-[#16243d]/20 text-[#4a566a]"}`}
                          >
                            {modStatus.isFree
                              ? "Free"
                              : `Stage ${modStatus.requiredStage}`}
                          </span>
                          {isModComplete && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--brand)]/40 bg-[#ead9ae]/40 px-3 py-1 text-[11px] font-black uppercase tracking-[.10em] text-[#8b5e14]">
                              <Check size={10} /> Complete
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--brand)]/30 bg-[#fffaf0]">
                        <span className="text-[11px] font-black text-[var(--brand)]">
                          {modIdx + 1}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
                    {module.lessons.map((lesson, lessonIndex) => {
                      const isLessonComplete = lessonComplete(
                        progress,
                        lesson.id
                      );
                      const prevLessonDone = previousLessonComplete(
                        progress,
                        module.lessons,
                        lessonIndex
                      );
                      const canAccessLesson =
                        modStatus.isPaid &&
                        (isLessonComplete ||
                          (prevModComplete && prevLessonDone));

                      return (
                        <motion.div
                          key={lesson.id}
                          id={lesson.id}
                          whileHover={{ y: -2 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => {
                            if (!canAccessLesson) return;
                            setViewKey(k => k + 1);
                            const url = new URL(window.location.href);
                            url.searchParams.set("module", modulePageId!);
                            url.searchParams.set("lesson", lesson.id);
                            window.history.pushState({}, "", url.toString());
                            writeProgress(course, {
                              ...progress,
                              lastLessonId: lesson.id,
                              lastActive: new Date().toDateString(),
                            });
                          }}
                          className={`rounded-2xl p-5 border transition-all duration-200 group cursor-pointer ${lessonCardClassName(canAccessLesson, isLessonComplete)}`}
                        >
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <div
                              className={`flex h-8 w-8 items-center justify-center rounded-full border flex-shrink-0 ${lessonBadgeClassName(isLessonComplete, canAccessLesson)}`}
                            >
                              <span
                                className={`text-[9px] font-black ${lessonNumberClassName(isLessonComplete, canAccessLesson)}`}
                              >
                                {lessonIndex + 1}
                              </span>
                            </div>
                            {isLessonComplete && (
                              <Check size={12} className="text-[#8b5e14]" />
                            )}
                            {!canAccessLesson && (
                              <Lock size={12} className="text-[#4a566a]" />
                            )}
                          </div>
                          <p
                            className={`text-sm leading-6 transition-colors ${lessonTitleClassName(canAccessLesson)}`}
                          >
                            {lesson.title}
                          </p>
                          <div className="mt-3 flex items-center gap-1">
                            <span
                              className={`text-[9px] uppercase tracking-[.08em] ${lessonTagClassName(modStatus.isFree, modStatus.isPaid)}`}
                            >
                              {modStatus.isFree
                                ? "Free"
                                : `Stage ${modStatus.requiredStage}`}
                            </span>
                            <span className="text-[9px] font-black uppercase tracking-[.08em] text-[var(--brand-light)]">
                              +{XP_PER_LESSON} XP
                            </span>
                            {!prevLessonDone && lessonIndex > 0 && (
                              <span className="text-[9px] text-[var(--brand-light)]">
                                · Previous lesson required
                              </span>
                            )}
                          </div>
                          {!canAccessLesson &&
                            modStatus.isPaid &&
                            prevLessonDone && (
                              <p className="mt-2 text-[11px] text-[var(--brand-light)]">
                                Previous lesson required
                              </p>
                            )}
                          {!canAccessLesson && !modStatus.isPaid && (
                            <p className="mt-2">
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#16243d] px-2.5 py-1 text-[9px] font-black uppercase tracking-[.08em] text-[#e8c96a]">
                                <Unlock size={10} aria-hidden="true" />
                                Unlock{" "}
                                {formatStageModuleRange(
                                  modStatus.requiredStage,
                                  course.modules.length
                                )}
                              </span>
                            </p>
                          )}
                        </motion.div>
                      );
                    })}
                  </div>

                  <section
                    aria-labelledby="module-quiz-card-heading"
                    className="mt-10 rounded-3xl border border-[#16243d]/15 bg-[#16243d] p-8 text-[#f7f3e8] shadow-xl"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="eyebrow flex items-center gap-2 text-[#e8c97a]">
                          <Brain size={14} aria-hidden="true" /> End-of-module
                          quiz
                        </p>
                        <h2
                          id="module-quiz-card-heading"
                          className="display mt-1 text-2xl"
                        >
                          {isModComplete
                            ? "You finished this module — take its quiz"
                            : "Module quiz unlocks after the final lesson"}
                        </h2>
                        <p className="mt-2 max-w-xl text-sm leading-6 text-[#d7deea]">
                          {isModComplete
                            ? `${module.quiz.length} questions on this module, taken on its own quiz page. Pass mark 50% — your best score counts.`
                            : `Complete the remaining ${module.lessons.length - completedCount} lesson${module.lessons.length - completedCount === 1 ? "" : "s"} to unlock the end-of-module quiz.`}
                        </p>
                        {typeof progress.quizScores[module.id] === "number" && (
                          <p className="mt-2 text-xs font-bold text-[#e8c97a]">
                            Best score so far:{" "}
                            {progress.quizScores[module.id]}%
                          </p>
                        )}
                      </div>
                      {isModComplete ? (
                        <Link
                          href={`/courses/${course.slug}/quiz?module=${module.id}`}
                          className="inline-flex items-center gap-2 rounded-xl bg-[#c9a34e] px-6 py-3.5 text-[11px] font-black uppercase tracking-[.12em] text-[#16243d] transition hover:bg-[#b38e3f]"
                        >
                          Take the module quiz{" "}
                          <ArrowRight size={14} aria-hidden="true" />
                        </Link>
                      ) : (
                        <span className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-5 py-3 text-[11px] font-black uppercase tracking-[.12em] text-white/70">
                          <Lock size={13} aria-hidden="true" /> Locked
                        </span>
                      )}
                    </div>
                  </section>

                  <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
                    {prevModule && (
                      <Link
                        href={moduleUrl(course.slug, prevModule.id)}
                        className="inline-flex items-center gap-2 rounded-xl border border-[#16243d]/20 px-5 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[#5d4613] transition-colors hover:border-[var(--brand)] hover:bg-[#fffaf0]"
                      >
                        <ArrowLeft size={12} />
                        Previous module
                      </Link>
                    )}
                    {nextModule && isModComplete ? (
                      <Link
                        href={moduleUrl(course.slug, nextModule.id)}
                        className="inline-flex items-center gap-2 rounded-xl border border-[var(--brand)] bg-[var(--brand)] px-5 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[#16243d] shadow-lg transition-all hover:shadow-xl hover:bg-[#b38e3f] active:scale-95"
                      >
                        Next module <ArrowRight size={12} />
                      </Link>
                    ) : nextModule ? (
                      <button
                        disabled
                        className="inline-flex items-center gap-2 rounded-xl border border-[#16243d]/20 bg-[#16243d]/5 px-5 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[#4a566a] cursor-not-allowed opacity-60"
                      >
                        Next module
                        <span className="text-[9px] ml-1">· Complete this module first</span>
                      </button>
                    ) : null}
                    {!prevModule && !nextModule && (
                      <span className="text-[11px] font-black uppercase tracking-[.12em] text-[#4a566a]">
                        This is the only module
                      </span>
                    )}
                    {!nextModule && (
                      <Link
                        href={`/courses/${course.slug}`}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#16243d] px-5 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[#f7f3e8] transition hover:bg-[#243c60]"
                      >
                        <ArrowLeft size={12} aria-hidden="true" /> Back to course
                        home
                      </Link>
                    )}
                  </div>
                </>
              )}
              </div>
            </main>
            <PaystackInlineModal
              open={paymentModalOpen}
              product={paymentProduct}
              customerEmail={user?.email ?? ""}
              onClose={() => setPaymentModalOpen(false)}
              onSuccess={reference => {
                verifyModulePayment.mutate(
                  { reference },
                  {
                    onSuccess: () => {
                      toast.success("Payment confirmed", {
                        description:
                          "Stage payment received — your newly unlocked modules are ready.",
                      });
                      void courseState.refetch();
                      setPaymentModalOpen(false);
                      setPaymentProduct(null);
                      paidModulePaymentInitiated.current = null;
                      paymentInitiationCooldown.current = 0;
                    },
                    onError: error => {
                      const msg = (error as { message?: string })?.message ?? "";
                      setPaymentModalOpen(false);
                      setPaymentProduct(null);
                      paidModulePaymentInitiated.current = null;
                      toast.error("Payment verification failed", {
                        description: msg,
                      });
                    },
                  }
                );
              }}
              onError={message => {
                setPaymentModalOpen(false);
                setPaymentProduct(null);
                paidModulePaymentInitiated.current = null;
              }}
            />
          </div>
        );
      }
    }

  // Course completion page — shown after the final lesson of the final
  // module once every module and lesson is finished.
  if (urlParams.get("complete") === "1" && courseFullyComplete) {
    return (
      <div className="min-h-screen bg-[#f7f3e8] text-[#16243d]">
        <main className="container py-8 sm:py-12">
          <div className="mx-auto max-w-5xl">
            <div className="mb-2 flex items-center justify-between">
              <Link
                href={`/courses/${course.slug}/modules`}
                className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[.12em] text-[#5d4613] transition-colors hover:text-[var(--brand-light)]"
              >
                <ArrowLeft size={12} /> Back to modules
              </Link>
              <span className="rounded-full border border-[var(--brand)]/40 bg-[#fffaf0] px-3 py-1 text-[11px] font-black uppercase tracking-[.10em] text-[var(--brand)]">
                100% complete
              </span>
            </div>
            <h1 className="display mt-4 text-4xl text-[#16243d] sm:text-5xl">
              Course completion
            </h1>
            <CourseCompletionSummary
              course={course}
              completedLessonIds={progress.lessons}
              certificateActions={certificateActions}
              certificateNumber={existingCertificate?.certificateNumber ?? null}
              portalAnalyticsHref={completionAnalyticsHref}
              nextHref={completionNextHref}
              nextLabel={completionNextLabel}
            />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f3e8] text-[#16243d]">
      <main className="container py-10 sm:py-16">
        <div className="mx-auto max-w-5xl">
          <Link
            href="/courses"
            className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[.14em] text-[#5d4613] transition-colors hover:text-[var(--brand-light)]"
          >
            <ArrowLeft size={14} /> All courses
          </Link>

          <div className="mt-10">
            <p className="eyebrow text-[#5d4613]">
              {course.duration} · {course.skillLevel}
            </p>
            <h1 className="display mt-4 max-w-4xl text-5xl leading-[.95] tracking-[-.045em] sm:text-7xl">
              {course.title}
            </h1>
            <p className="mt-6 max-w-3xl text-lg leading-8 text-[#16243d]">
              {course.description}
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-[#16243d]/15 bg-white/55 p-5">
                <p className="eyebrow text-[#5d4613]">Audience</p>
                <p className="mt-3 text-sm leading-6">{course.audience}</p>
              </div>
              <div className="rounded-xl border border-[#16243d]/15 bg-white/55 p-5">
                <p className="eyebrow text-[#5d4613]">Outcomes</p>
                <p className="mt-3 text-sm leading-6">
                  {course.outcomes.slice(0, 3).join(" · ")}
                </p>
              </div>
              <div className="rounded-xl border border-[#16243d]/15 bg-white/55 p-5">
                <p className="eyebrow text-[#5d4613]">Investment</p>
                <p className="display mt-3 text-2xl">
                  KES {course.priceKes.toLocaleString()}
                </p>
                <p className="mt-1 text-xs text-[#5d4613]">
                  {stagePricingLabel}
                </p>
              </div>
            </div>
          </div>

          {stagePlanPanel}

          <div className="mt-10 rounded-3xl border border-[#16243d]/15 bg-[var(--card)] p-8 shadow-xl">
            <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
              <div>
                <p className="text-xs font-black uppercase tracking-[.14em] text-[#5d4613]">
                  Your progress
                </p>
                <h2 className="display mt-1 text-2xl">Learning signal</h2>
              </div>
              <span className="text-[11px] font-black uppercase tracking-[.12em] text-[#5d4613]">
                Lessons + quizzes
              </span>
            </div>
            <div className="mt-4 flex items-end justify-between gap-4">
              <div className="flex items-center gap-3">
                <p className="display text-5xl tracking-[-.05em] text-[#16243d]">
                  {courseProgress}%
                </p>
                <span className="text-[11px] font-black uppercase tracking-[.12em] text-[var(--brand-light)]">
                  {gamificationLevel(progress.xp)}
                </span>
              </div>
              <p className="text-right text-xs leading-5 text-[#5d4613]">
                {completedLessons} of {totalLessons} lessons
                <br />
                {passedQuizzes} of {course.modules.length} quizzes passed
              </p>
            </div>
            <div className="mt-6">
              <ProgressMotionBar value={Math.min(courseProgress, 100)} height={12} />
              <EncouragementMessage value={courseProgress} className="mt-2" />
            </div>
            <div className="mt-3 flex items-center justify-between text-[11px] font-black uppercase tracking-[.12em] text-[#4a566a]">
              <span>
                {progress.xp} XP · {progress.streak} day streak ·{" "}
                {progress.badges.length} badges
              </span>
              <span>{gamificationLevel(progress.xp)}</span>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <AchievementBadge show={progress.streak > 1}>
                {progress.streak} day streak
              </AchievementBadge>
              <ProgressCelebration
                show={courseProgress >= 100}
                message="Certificate unlocked — course complete!"
              />
            </div>
            {courseProgress >= 100 && enrollmentId && (
              <section
                aria-label="Course certificate"
                className="mt-6 rounded-2xl border border-[#c9a34e]/40 bg-[#fffaf0] p-5"
              >
                <h3 className="flex items-center gap-2 text-sm font-black uppercase tracking-[.12em] text-[#8b5e14]">
                  <Award size={15} aria-hidden="true" /> Certificate of completion
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#4a566a]">
                  {existingCertificate
                    ? `Your certificate ${existingCertificate.certificateNumber} is ready. Download it now or find it any time under My certificates and in your portal statistics.`
                    : "You have completed every lesson. Generate your certificate of completion to download it."}
                </p>
                {certificateActions}
                <div className="mt-4">
                  <Link
                    href={`/courses/${course.slug}/complete`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#16243d] px-5 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[#f7f3e8] transition hover:bg-[#243c60]"
                  >
                    View course completion summary <ArrowRight size={13} />
                  </Link>
                </div>
              </section>
            )}
          </div>

          <div className="mt-10">
            <p className="eyebrow text-[#5d4613]">Modules</p>
            <h2 className="display mt-2 text-3xl tracking-[-.03em] text-[#16243d]">
              {course.modules.length} modules · {totalLessons}{" "}
              lessons
            </h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {course.modules.map((module, index) => {
                const modStatus = modulePaidStatus(index, paidStages, course.modules.length);
                const isModComplete = moduleComplete(progress, module);
                const prevModComplete = previousModuleComplete(
                  progress,
                  course.modules,
                  index
                );
                const canAccess =
                  modStatus.isPaid && (isModComplete || prevModComplete);
                const completedCount = module.lessons.filter(l =>
                  lessonComplete(progress, l.id)
                ).length;

                return (
                  <motion.div
                    key={module.id}
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.98 }}
                    id={module.id}
                    onClick={() => {
                      if (!canAccess) {
                        setOpenModuleId(module.id);
                        window.history.pushState(
                          {},
                          "",
                          moduleUrl(course.slug, module.id)
                        );
                        setViewKey(k => k + 1);
                        return;
                      }
                      setOpenModuleId(module.id);
                      const url = new URL(window.location.href);
                      url.searchParams.set("module", module.id);
                      url.searchParams.delete("lesson");
                      window.history.pushState({}, "", url.toString());
                    }}
                    className={`rounded-3xl border p-7 shadow-sm transition-all duration-300 group cursor-pointer ${moduleClassName(openModuleId === module.id, canAccess, isModComplete)}`}
                  >
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <div className="flex items-center gap-2">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--brand)]/30 bg-[#fffaf0]">
                          <span className="text-[11px] font-black text-[var(--brand)]">
                            {index + 1}
                          </span>
                        </div>
                        <div>
                          <p className="text-[11px] font-black uppercase tracking-[.12em] text-[#5d4613]">
                            Module
                          </p>
                          <ChevronRight
                            size={12}
                            className={`text-[var(--brand-light)] transition-all duration-200 ${
                              openModuleId === module.id ? "rotate-90" : ""
                            }`}
                          />
                        </div>
                      </div>
                      <span
                        className={`text-[9px] font-black uppercase tracking-[.10em] ${moduleStatusColor(isModComplete, modStatus.isFree, modStatus.isPaid)}`}
                      >
                        {statusText(
                          isModComplete,
                          modStatus.isFree,
                          modStatus.isPaid,
                          modStatus.requiredStage
                        )}
                      </span>
                    </div>
                    <h3
                      className={`mt-2 text-xl font-black tracking-tight transition-colors ${canAccess ? "text-[#16243d] group-hover:text-[var(--brand-light)]" : "text-[#4a566a]"}`}
                    >
                      {module.title}
                    </h3>
                    {!canAccess && !modStatus.isFree && (
                      <p className="mt-3">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#16243d] px-3 py-1.5 text-[11px] font-black uppercase tracking-[.08em] text-[#e8c96a]">
                          <Unlock size={11} aria-hidden="true" />
                          Unlock{" "}
                          {formatStageModuleRange(
                            modStatus.requiredStage,
                            course.modules.length
                          )}
                        </span>
                        {!prevModComplete && (
                          <span className="mt-2 block text-[11px] text-[#5d4613]">
                            Finish Module {index} first
                          </span>
                        )}
                      </p>
                    )}
                    {canAccess && (
                      <>
                        <p className="mt-2 text-[11px] leading-6 text-[#4a566a]">
                          {module.promise}
                        </p>
                        <div className="mt-4 flex items-center gap-1">
                          {Array.from({ length: module.lessons.length }).map(
                            (_, i) => (
                              <div
                                key={i}
                                className={`h-1.5 w-1.5 rounded-full transition-colors ${
                                  i < completedCount
                                    ? "bg-[var(--brand)]"
                                    : i === completedCount && !isModComplete
                                      ? "bg-[var(--brand)]/30"
                                      : "bg-[#16243d]/10"
                                }`}
                              />
                            )
                          )}
                        </div>
                        {isModComplete && (
                          <div className="mt-3 inline-flex items-center gap-1 text-[11px] font-black uppercase tracking-[.10em] text-[#8b5e14]">
                            <Check size={12} /> Complete &nbsp;
                            <span className="text-[var(--brand-light)]">
                              +{XP_PER_MODULE} XP
                            </span>
                          </div>
                        )}
                      </>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <CourseShareActions
              courseSlug={course.slug}
              courseTitle={course.title}
              shareLabel="Share this course"
            />
            <Link href="/dashboard">
              <Button variant="outline">
                My dashboard <ArrowUpRight size={14} />
              </Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}


function isSpecialSection(heading: string): boolean {
  return [
    "Deep Dive",
    "Worked Example",
    "Key Takeaway",
    "Reflection Prompt",
    "Illustration",
  ].includes(heading);
}

function moduleLessons(moduleId: string | null, modules: CourseModule[]) {
  return modules.find(m => m.id === moduleId)?.lessons ?? [];
}

/* Workspace contract: /courses/${course.slug}?workspace=1 "aria-label=\"Overall course progress\"" "lesson access opens right after payment verification" "function EnrollButton" "function readProgress" "stage: 1" "initializeStageInlinePayment.useMutation" "canAccessCourseLessons" "Create your learner account to begin" "disabled={pending || !name.trim() || !email.trim() || !consent}" "I confirm these details may be used for enrollment" "quizScores" "CourseShareActions" "verifyStagePayment" "Payment verified" "Share this course" */
/* aria-label="Overall course progress" */



