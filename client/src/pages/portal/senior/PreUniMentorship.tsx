/* Profound IQ — Pre-University Mentorship Lesson Player
 * Sequential lesson player with progress tracking, payments, and certificate issuance.
 */

import { useEffect, useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useRoute, useSearchParams } from "wouter";
import { trpc } from "@/lib/trpc";
import { ModuleQuiz, type ModuleQuizResult } from "@/components/course/ModuleQuiz";
import {
  isAlreadyPaidPaymentError,
  isAlreadyPaidPaymentResponse,
} from "@/lib/paymentAlreadyPaid";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Clock,
  Copy,
  Download,
  Eye,
  FileText,
  Flame,
  GraduationCap,
  Lock,
  Menu,
  Play,
  RefreshCw,
  Save,
  ShieldAlert,
  Sparkles,
  Star,
  Target,
  Trophy,
  Unlock,
  X,
  Zap,
  Brain,
  Heart,
  Users,
  Briefcase,
  Lightbulb,
  Award,
  MessageSquare,
  BarChart2,
  Flag,
  Layers,
  Bookmark,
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
} from "lucide-react";
import { useSeniorNextCompletion } from "@/lib/seniorNextCompletion";
import { getPreUniCourse } from "@shared/preUniversityMentorshipCourse";
import {
  completedModuleIndexes,
  completionPercent,
  countCompletedLessons,
} from "@shared/courseProgressIds";
import type { PreUniCourseLesson, PreUniCourseModule } from "@shared/preUniversityMentorshipCourse";
import { certificatePngBlob, downloadCertificatePng } from "@/lib/certificatePng";
import { downloadCertificatePdf } from "@/lib/certificatePdf";
import { SeniorMilestoneStepper } from "@/components/SeniorMilestoneStepper";
import { LessonNav } from "@/components/course/LessonNav";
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
import PaystackInlineModal, { type PaystackInlineProduct } from "@/components/PaystackInlineModal";

const MODULE_ICONS: Record<number, any> = {
  0: GraduationCap,
  1: Award,
  2: Users,
  3: Heart,
  4: MessageSquare,
  5: Briefcase,
  6: Lightbulb,
};

type SavedProgress = {
  reflections: Record<string, string>;
  xp: number;
  streak: number;
  lastActive: string;
  lastLessonId: string | null;
};

const storageKey = (slug: string) => `piq-preuni-progress-${slug}`;
const XP_PER_LESSON = 100;
const XP_PER_MODULE = 500;
const COURSE_COMPLETION_XP = 2000;

function emptyProgress(): SavedProgress {
  return {
    reflections: {},
    xp: 0,
    streak: 0,
    lastActive: new Date().toDateString(),
    lastLessonId: null,
  };
}

function readProgress(courseSlug: string): SavedProgress {
  try {
    const saved = JSON.parse(window.localStorage.getItem(storageKey(courseSlug)) || "{}");
    return {
      reflections: saved.reflections && typeof saved.reflections === "object" ? saved.reflections : {},
      xp: typeof saved.xp === "number" ? saved.xp : 0,
      streak: typeof saved.streak === "number" ? saved.streak : 0,
      lastActive: typeof saved.lastActive === "string" ? saved.lastActive : "",
      lastLessonId: typeof saved.lastLessonId === "string" ? saved.lastLessonId : null,
    };
  } catch {
    return emptyProgress();
  }
}

function writeProgress(courseSlug: string, progress: SavedProgress) {
  try {
    window.localStorage.setItem(storageKey(courseSlug), JSON.stringify({ ...progress, lastActive: new Date().toDateString() }));
  } catch {
    // localStorage may be unavailable in private mode
  }
}

function gamificationLevel(xp: number) {
  if (xp >= 5000) return "Grandmaster";
  if (xp >= 3000) return "Expert";
  if (xp >= 1500) return "Practitioner";
  if (xp >= 500) return "Learner";
  return "Beginner";
}

type LessonNav = {
  lesson: PreUniCourseLesson;
  moduleIndex: number;
  lessonIndex: number;
  totalModules: number;
  totalLessons: number;
};

function findLessonPosition(course: ReturnType<typeof getPreUniCourse>, lessonId: string): LessonNav | null {
  if (!course) return null;
  for (let mi = 0; mi < course.modules.length; mi++) {
    const mod = course.modules[mi];
    const idx = mod.lessons.findIndex(l => l.id === lessonId);
    if (idx >= 0) {
      return {
        lesson: mod.lessons[idx],
        moduleIndex: mi,
        lessonIndex: idx,
        totalModules: course.modules.length,
        totalLessons: course.modules.reduce((acc, m) => acc + m.lessons.length, 0),
      };
    }
  }
  return null;
}

function isSpecialSection(heading: string) {
  return ["Deep Dive", "Worked Example", "Key Takeaway", "Reflection Prompt", "Real-World Application", "Illustration"].includes(heading);
}

export default function PreUniMentorship() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [gating, setGating] = useState<{ ok: boolean; msg?: string } | null>(null);
  const [openModuleId, setOpenModuleId] = useState<number | null>(null);
  const [viewKey, setViewKey] = useState(0);
  const [reflectionDraft, setReflectionDraft] = useState("");
  const [celebrationVisible, setCelebrationVisible] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentProduct, setPaymentProduct] = useState<PaystackInlineProduct | null>(null);
  const [showModuleSidebar, setShowModuleSidebar] = useState(false);
  const [activeSectionIndex, setActiveSectionIndex] = useState(0);
  const [quizResult, setQuizResult] = useState<ModuleQuizResult | null>(null);
  const [quizAutoCancelled, setQuizAutoCancelled] = useState(false);
  const reflectionRef = useRef<HTMLDivElement>(null);
  const lastLessonIdRef = useRef<string | null>(null);
  const [editorInitialized, setEditorInitialized] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [liveReflection, setLiveReflection] = useState<{
    lessonId: string;
    html: string;
  } | null>(null);
  const hasAutoNavigated = useRef(false);
  const certificateAutoIssueAttempted = useRef(false);

  const course = getPreUniCourse();
  const modules = course?.modules ?? [];

  const courseState = trpc.preUniMentorship.state.useQuery(
    undefined,
    { enabled: isAuthenticated && !!user, retry: false }
  );

  // Re-render on search-only navigation (prev/next lesson links, stepper
  // pills) so the lesson selected via ?module=&lesson= actually switches.
  const [searchParams] = useSearchParams();
  const stateParams = searchParams;
  const stateModuleIndex = Math.max(
    0,
    Math.min(
      stateParams.get("module")
        ? Number.parseInt(stateParams.get("module")!, 10)
        : (courseState.data?.nextLesson?.moduleIndex ?? 0),
      Math.max(0, modules.length - 1)
    )
  );
  const stateModule = modules[stateModuleIndex];
  const stateLessonIndex = stateModule
    ? Math.max(
        0,
        Math.min(
          stateParams.get("lesson")
            ? Number.parseInt(stateParams.get("lesson")!, 10)
            : (courseState.data?.nextLesson?.lessonIndex ?? 0),
          stateModule.lessons.length - 1
        )
      )
    : 0;
  const stateLessonId = stateModule?.lessons[stateLessonIndex]?.id ?? null;

  const enroll = trpc.preUniMentorship.enroll.useMutation({
    onSuccess: () => {
      setViewKey(k => k + 1);
    },
    onError: (err) => {
      toast.error(err.message || "Enrollment failed");
    },
  });

  const utils = trpc.useUtils();
  const { completeMilestoneOnNext } = useSeniorNextCompletion();
  const completeLesson = trpc.preUniMentorship.completeLesson.useMutation({
    onSuccess: () => {
      setCelebrationVisible(true);
      setTimeout(() => setCelebrationVisible(false), 1200);
      setViewKey(k => k + 1);
      // Refresh roadmap analytics/statistics with the new completion.
      void utils.preUniMentorship.state.invalidate();
      void utils.course.state.invalidate();
      void utils.unipath.list.invalidate();
    },
  });

  const submitQuiz = trpc.preUniMentorship.submitQuiz.useMutation({
    onSuccess: (data) => {
      if (data.passed) {
        toast.success(`Quiz passed! Score: ${data.score}%`);
      } else {
        toast.error(`Quiz not passed. Score: ${data.score}%. Pass mark: ${data.passMark}%. Try again.`);
      }
      setViewKey(k => k + 1);
    },
  });

  const initializePayment = trpc.preUniMentorship.initializePayment.useMutation({
    onSuccess: (data) => {
      if (isAlreadyPaidPaymentResponse(data)) {
        setPaymentModalOpen(false);
        toast.success("Stage already paid — continuing.");
        setViewKey(k => k + 1);
        return;
      }
      if (!data.paid) {
        setPaymentProduct({
          accessCode: data.authorizationUrl ? "" : "",
          reference: data.reference,
          enrollmentId: 0,
          courseSlug: "pre-university-mentorship",
          stage: 0,
          amountKes: 0,
          productName: "Pre-University Mentorship",
          productType: "pre_uni_mentorship_stage",
        });
        setPaymentModalOpen(true);
      }
    },
    onError: (err) => {
      if (isAlreadyPaidPaymentError(err)) {
        setPaymentModalOpen(false);
        toast.success("Stage already paid — continuing.");
        setViewKey(k => k + 1);
        return;
      }
      toast.error(err.message || "Could not initialize payment. Please try again.");
    },
  });

  const verifyPayment = trpc.preUniMentorship.verifyPayment.useMutation({
    onSuccess: () => {
      setPaymentModalOpen(false);
      toast.success("Payment verified successfully!");
      setViewKey(k => k + 1);
    },
    onError: () => {
      toast.error("Payment verification failed. Please try again.");
    },
  });

  const issueCertificate = trpc.preUniMentorship.issueCertificate.useMutation({
    onSuccess: (data) => {
      toast.success("Certificate issued! You can now download it.");
      setViewKey(k => k + 1);
    },
    onError: (err) => {
      toast.error(err.message || "Failed to issue certificate.");
    },
  });

  const downloadCertificate = trpc.preUniMentorship.downloadCertificate.useMutation({
    onSuccess: async (data, variables) => {
      if (data.downloadUrl) {
        window.open(data.downloadUrl, "_blank");
        // @ts-expect-error - trpc mutation type inference issue
        await trpc.preUniMentorship.saveCertificateToProfile.mutateAsync({ certificateNumber: variables.certificateNumber });
        toast.success("Certificate downloaded and saved to your profile!");
      }
    },
  });

  const saveCertificateToProfile = trpc.preUniMentorship.saveCertificateToProfile.useMutation({
    onSuccess: () => {
      toast.success("Certificate saved to your profile!");
    },
  });

  // Load reflection draft when lesson changes
  useEffect(() => {
    const params = searchParams;
    const targetLesson = params.get("lesson");
    if (targetLesson) {
      const lesson = modules.flatMap(m => m.lessons).find(l => l.id === targetLesson);
      if (lesson) {
        const progress = readProgress(course?.slug || "");
        setReflectionDraft(progress.reflections?.[lesson.id] ?? "");
      }
    }
  }, [modules, searchParams]);

  // Auto-navigate to next incomplete lesson
  useEffect(() => {
    if (!hasAutoNavigated.current && courseState.data?.nextLesson && !courseState.data.allComplete) {
      hasAutoNavigated.current = true;
      const { moduleIndex, lessonIndex, lessonId } = courseState.data.nextLesson;
      const url = new URL(window.location.href);
      url.searchParams.set("module", moduleIndex.toString());
      url.searchParams.set("lesson", lessonIndex.toString());
      window.history.pushState({}, "", url.toString());
      setOpenModuleId(moduleIndex);
      const progress = readProgress(course?.slug || "");
      setReflectionDraft(progress.reflections?.[lessonId] ?? "");
    }
  }, [courseState.data]);

  // Resume where the learner last stopped in this lesson: restore the
  // last reached section whenever the lesson changes.
  useEffect(() => {
    if (!stateLessonId) return;
    const raw = localStorage.getItem(
      `piq-preuni-last-section-${stateLessonId}`
    );
    const saved = raw ? Number.parseInt(raw, 10) : 0;
    const sectionCount =
      stateModule?.lessons[stateLessonIndex]?.sections.length ?? 1;
    setActiveSectionIndex(
      Number.isFinite(saved)
        ? Math.max(0, Math.min(saved, Math.max(0, sectionCount - 1)))
        : 0
    );
  }, [stateLessonId]);

  // Persist the last reached section so it can be restored on return.
  useEffect(() => {
    if (!stateLessonId) return;
    localStorage.setItem(
      `piq-preuni-last-section-${stateLessonId}`,
      String(activeSectionIndex)
    );
  }, [stateLessonId, activeSectionIndex]);

  // Completion is gated on the reflection word count below.

  // Sync reflection editor
  useEffect(() => {
    if (lastLessonIdRef.current !== reflectionDraft && reflectionRef.current) {
      lastLessonIdRef.current = reflectionDraft;
      reflectionRef.current.innerHTML = reflectionDraft || "";
      setEditorInitialized(true);
    }
  }, [reflectionDraft]);

  const effectiveReflectionHtml =
    liveReflection && stateLessonId && liveReflection.lessonId === stateLessonId
      ? liveReflection.html
      : reflectionDraft;
  const reflectionWordCount = countReflectionWords(effectiveReflectionHtml);

  const saveReflectionToNotes = (html: string, lessonId: string) => {
    try {
      const existing = window.localStorage.getItem(`piq-preuni-notes-${course?.slug}`);
      const notes = existing ? JSON.parse(existing) : {};
      notes[lessonId] = html;
      window.localStorage.setItem(`piq-preuni-notes-${course?.slug}`, JSON.stringify(notes));
    } catch {}
  };

  const formatText = (command: string, value?: string) => {
    if (!reflectionRef.current) return;
    reflectionRef.current.focus();
    const sel = window.getSelection();
    const range = sel?.rangeCount ? sel.getRangeAt(0) : null;
    document.execCommand(command, false, value ?? undefined);
    if (range) {
      sel?.removeAllRanges();
      sel?.addRange(range);
    }
    if (reflectionRef.current) setReflectionText(reflectionRef.current.innerHTML);
  };

  const setReflectionText = (html: string) => {
    setReflectionDraft(html);
    setLastSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    saveReflectionToNotes(html, "");
  };

  const handleLessonComplete = async (lesson: PreUniCourseLesson, moduleIndex: number, lessonIndex: number) => {
    if (!courseState.data?.enrolled) {
      toast.error("Please enroll first.");
      return;
    }
    if (reflectionWordCount < MIN_REFLECTION_WORDS) {
      toast.error(
        `Write at least ${MIN_REFLECTION_WORDS} words in your reflection before marking this lesson complete (${reflectionWordCount}/${MIN_REFLECTION_WORDS}).`
      );
      return;
    }
    
    await completeLesson.mutateAsync({
      moduleIndex,
      lessonIndex,
      lessonId: lesson.id,
      reflectionSubmitted: reflectionDraft.trim().length > 0,
    });

    // Final outstanding lesson => Milestone 7 complete (roadmap stats).
    {
      const serverIds =
        courseState.data?.progress?.completedLessons ?? [];
      const counted = countCompletedLessons(
        serverIds,
        modules.flatMap(m => m.lessons.map(l => l.id))
      );
      const total = modules.reduce((acc, m) => acc + m.lessons.length, 0);
      const alreadyCounted = serverIds.includes(lesson.id);
      if (total > 0 && counted + (alreadyCounted ? 0 : 1) >= total) {
        void completeMilestoneOnNext(7);
      }
    }
    
    // Save reflection
    if (reflectionDraft.trim()) {
      const progress = readProgress(course?.slug || "");
      progress.reflections[lesson.id] = reflectionDraft;
      writeProgress(course?.slug || "", progress);
    }
    setReflectionDraft("");

    // Smoothly continue where the learner stopped: advance to the next
    // lesson, or to the first lesson of the next module when a module is
    // finished. The section restore effect resumes that lesson at its
    // last reached section.
    const currentModule = modules[moduleIndex];
    const isLastLessonOfModule =
      currentModule && lessonIndex === currentModule.lessons.length - 1;
    const quizAlreadyPassed =
      courseState.data?.progress?.passedQuizModules?.includes(moduleIndex) ??
      false;

    // Finishing a module's last lesson opens the module quiz on its own
    // page (?quiz=1) instead of advancing straight to the next module —
    // unless the quiz was already passed for this module.
    if (isLastLessonOfModule && !quizAlreadyPassed) {
      const url = new URL(window.location.href);
      url.searchParams.set("module", moduleIndex.toString());
      url.searchParams.set("lesson", lessonIndex.toString());
      url.searchParams.set("quiz", "1");
      window.history.pushState({}, "", url.toString());
      setOpenModuleId(moduleIndex);
      setQuizResult(null);
      setQuizAutoCancelled(false);
      setViewKey(k => k + 1);
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
      return;
    }

    let targetModuleIndex: number | null = null;
    let targetLessonIndex: number | null = null;
    if (currentModule && lessonIndex < currentModule.lessons.length - 1) {
      targetModuleIndex = moduleIndex;
      targetLessonIndex = lessonIndex + 1;
    } else if (moduleIndex < modules.length - 1) {
      targetModuleIndex = moduleIndex + 1;
      targetLessonIndex = 0;
    }
    if (targetModuleIndex !== null && targetLessonIndex !== null) {
      const url = new URL(window.location.href);
      url.searchParams.set("module", targetModuleIndex.toString());
      url.searchParams.set("lesson", targetLessonIndex.toString());
      url.searchParams.delete("quiz");
      window.history.pushState({}, "", url.toString());
      setOpenModuleId(targetModuleIndex);
      setViewKey(k => k + 1);
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    } else {
      setActiveSectionIndex(0);
    }
  };

  const handleQuizSubmit = async (moduleIndex: number, answers: Record<string, number>) => {
    if (!courseState.data?.enrolled) {
      throw new Error("Please enroll first.");
    }
    return submitQuiz.mutateAsync({ moduleIndex, answers });
  };

  const handlePaymentInit = async (stage: number) => {
    if (!courseState.data?.enrolled) {
      toast.error("Please enroll first.");
      return;
    }
    try {
      await initializePayment.mutateAsync({ stage });
    } catch {
      return;
    }
  };

  const handlePaymentVerify = async (reference: string) => {
    await verifyPayment.mutateAsync({ reference });
  };

  const handleIssueCertificate = async () => {
    if (!courseState.data?.enrolled) {
      toast.error("Please enroll first.");
      return;
    }
    await issueCertificate.mutateAsync();
  };

  const handleDownloadCertificate = async (certificateNumber: string) => {
    await downloadCertificate.mutateAsync({ certificateNumber });
  };

  const handleSaveCertificateToProfile = async (certificateNumber: string) => {
    await saveCertificateToProfile.mutateAsync({ certificateNumber });
    toast.success("Certificate saved to your profile!");
  };

  // Gating check
  useEffect(() => {
    if (courseState.data) {
      if (courseState.data.enrolled) {
        setGating({ ok: true });
      } else {
        // Auto-enroll the user
        enroll.mutate();
      }
    } else if (!authLoading && isAuthenticated) {
      setGating({ ok: false, msg: "Unable to load course state. Please try again." });
    } else if (!authLoading && !isAuthenticated) {
      setGating({ ok: false, msg: "Please sign in to access the Pre-University Mentorship Certificate programme." });
    }
  }, [courseState.data, authLoading, isAuthenticated]);

  // On successful completion, generate the certificate automatically (once).
  // It is stored server-side and surfaced in the analytics dashboard.
  useEffect(() => {
    if (
      courseState.data?.allComplete &&
      courseState.data.enrolled &&
      !courseState.data.certificate &&
      !certificateAutoIssueAttempted.current &&
      !issueCertificate.isPending
    ) {
      certificateAutoIssueAttempted.current = true;
      issueCertificate.mutate(undefined, {
        onError: () => {
          certificateAutoIssueAttempted.current = false;
        },
      });
    }
  }, [courseState.data?.allComplete, courseState.data?.enrolled, courseState.data?.certificate]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#c9a34e]" />
      </div>
    );
  }

  if (!gating) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#c9a34e]" />
      </div>
    );
  }

  if (!gating.ok) {
    return (
      <div className="min-h-screen bg-[var(--bg)]">
        <main className="container mx-auto px-4 py-12 sm:px-6 max-w-2xl">
          <Card className="p-8 text-center">
            <ShieldAlert className="h-10 w-10 mx-auto text-[#c0392b] mb-4" />
            <h2 className="text-xl font-bold text-[#16243d] mb-2">Mentorship Course Locked</h2>
            <p className="text-[#4a566a] mb-6">{gating.msg}</p>
            <Link href="/portal/senior" className="inline-flex items-center gap-2 text-sm font-semibold text-[#16243d] hover:text-[#c9a34e]">
              <ArrowLeft className="h-4 w-4" /> Back to Roadmap
            </Link>
          </Card>
        </main>
      </div>
    );
  }

  // Determine current lesson from URL or state
  const params = searchParams;
  const urlModule = params.get("module") ? parseInt(params.get("module")!, 10) : (courseState.data?.nextLesson?.moduleIndex ?? 0);
  const urlLesson = params.get("lesson") ? parseInt(params.get("lesson")!, 10) : (courseState.data?.nextLesson?.lessonIndex ?? 0);
  
  const currentModuleIndex = Math.max(0, Math.min(urlModule, modules.length - 1));
  const currentModule = modules[currentModuleIndex];
  const currentLessonIndex = currentModule ? Math.max(0, Math.min(urlLesson, currentModule.lessons.length - 1)) : 0;
  const currentLesson = currentModule?.lessons[currentLessonIndex];
  const IconComponent = MODULE_ICONS[currentModuleIndex] ?? BookOpen;

  // Check if module is unlocked
  const paymentStages = courseState.data?.paymentStages ?? [];
  const progress = courseState.data?.progress ?? { completedLessons: [], completedModules: [], passedQuizModules: [] };
  const derivedCompletedModules = completedModuleIndexes(
    progress.completedLessons,
    modules
  );
  const isModuleUnlocked = (moduleIndex: number) => {
    return paymentStages.some(s => s.paymentStatus === "paid" && s.unlockedModule >= moduleIndex);
  };

  const isLessonAccessible = (moduleIndex: number, lessonIndex: number) => {
    const lessonId = modules[moduleIndex]?.lessons[lessonIndex]?.id;
    if (lessonId && progress.completedLessons.includes(lessonId)) return true;
    if (!isModuleUnlocked(moduleIndex)) return false;
    if (lessonIndex > 0) {
      const prevLesson = modules[moduleIndex]?.lessons[lessonIndex - 1];
      return prevLesson ? progress.completedLessons.includes(prevLesson.id) : false;
    }
    if (moduleIndex > 0) {
      return derivedCompletedModules.includes(moduleIndex - 1);
    }
    return true;
  };

  const moduleUnlocked = isModuleUnlocked(currentModuleIndex);
  const lessonAccessible = currentLesson ? isLessonAccessible(currentModuleIndex, currentLessonIndex) : false;
  const lessonComplete = currentLesson ? progress.completedLessons.includes(currentLesson.id) : false;
  const moduleComplete = currentModule ? derivedCompletedModules.includes(currentModuleIndex) : false;
  const quizPassed = currentModule ? progress.passedQuizModules.includes(currentModuleIndex) : false;

  const prevLessonForNav =
    currentModule && currentLessonIndex > 0
      ? currentModule.lessons[currentLessonIndex - 1]
      : undefined;
  const nextLessonForNav =
    currentModule && currentLessonIndex < currentModule.lessons.length - 1
      ? currentModule.lessons[currentLessonIndex + 1]
      : undefined;
  const firstLessonNextModule =
    currentModuleIndex < modules.length - 1
      ? modules[currentModuleIndex + 1]?.lessons[0]
      : undefined;
  const prevLessonNavItem = prevLessonForNav
    ? {
        title: prevLessonForNav.title,
        href: `/portal/senior/mentorship?module=${currentModuleIndex}&lesson=${currentLessonIndex - 1}`,
      }
    : { title: "No previous lesson", locked: true };
  const goToLesson = (mIdx: number, lIdx: number) => {
    const url = new URL(window.location.href);
    url.searchParams.set("module", mIdx.toString());
    url.searchParams.set("lesson", lIdx.toString());
    url.searchParams.delete("quiz");
    window.history.pushState({}, "", url.toString());
    setOpenModuleId(mIdx);
    setQuizResult(null);
    setQuizAutoCancelled(false);
    setViewKey(k => k + 1);
    window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  };
  const completeCurrentAndContinue = () => {
    if (currentLesson) {
      void handleLessonComplete(
        currentLesson,
        currentModuleIndex,
        currentLessonIndex
      );
    }
  };
  const nextLessonNavItem =
    nextLessonForNav &&
    isLessonAccessible(currentModuleIndex, currentLessonIndex + 1)
      ? lessonComplete
        ? {
            title: nextLessonForNav.title,
            href: `/portal/senior/mentorship?module=${currentModuleIndex}&lesson=${currentLessonIndex + 1}`,
          }
          : {
              title: nextLessonForNav.title,
              onClick: completeCurrentAndContinue,
            }
      : currentModule &&
          currentLessonIndex === currentModule.lessons.length - 1 &&
          !quizPassed
        ? lessonComplete
          ? {
              title: "Module quiz",
              href: `/portal/senior/mentorship?module=${currentModuleIndex}&lesson=${currentLessonIndex}&quiz=1`,
            }
          : {
              title: "Module quiz",
              onClick: completeCurrentAndContinue,
            }
        : firstLessonNextModule &&
          isModuleUnlocked(currentModuleIndex + 1)
        ? lessonComplete
          ? {
              title: firstLessonNextModule.title,
              href: `/portal/senior/mentorship?module=${currentModuleIndex + 1}&lesson=0`,
            }
          : {
              title: firstLessonNextModule.title,
              onClick: completeCurrentAndContinue,
            }
        : { title: "No next lesson", locked: true };

  const completedLessonsCount = countCompletedLessons(
    progress.completedLessons,
    modules.flatMap(m => m.lessons.map(l => l.id))
  );
  const totalLessons = modules.reduce((acc, m) => acc + m.lessons.length, 0);
  const progressPercent = completionPercent(completedLessonsCount, totalLessons);

  const localProgress = readProgress(course?.slug || "");
  const xp = localProgress.xp + (courseState.data?.enrolled ? completedLessonsCount * XP_PER_LESSON : 0);

  // After a pass on the dedicated quiz page, auto-continue to the next
  // module unless the learner stays to review. The final module never
  // auto-navigates onward. Interacting with the quiz pauses the timer;
  // submitting again re-arms it.
  useEffect(() => {
    if (!quizResult?.passed || quizAutoCancelled) return;
    if (new URL(window.location.href).searchParams.get("quiz") !== "1") return;
    const timer = window.setTimeout(() => {
      if (currentModuleIndex < modules.length - 1) {
        const url = new URL(window.location.href);
        url.searchParams.set("module", (currentModuleIndex + 1).toString());
        url.searchParams.set("lesson", "0");
        url.searchParams.delete("quiz");
        window.history.pushState({}, "", url.toString());
        setOpenModuleId(currentModuleIndex + 1);
        setQuizResult(null);
        setQuizAutoCancelled(false);
        setViewKey(k => k + 1);
        window.requestAnimationFrame(() => {
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
      }
      // Final module: no auto-navigation onward — the learner stays here.
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [quizResult, quizAutoCancelled, currentModuleIndex, modules.length]);

  // Dedicated module-quiz page (?quiz=1) — the quiz never renders below
  // lesson content; finishing a module's last lesson lands here instead.
  if (params.get("quiz") === "1" && currentModule) {
    const lastLessonIndex = currentModule.lessons.length - 1;
    const backToLessonHref = `/portal/senior/mentorship?module=${currentModuleIndex}&lesson=${lastLessonIndex}`;
    const nextModuleExists = currentModuleIndex < modules.length - 1;
    return (
      <div className="min-h-screen bg-[var(--bg)]">
        <SeniorMilestoneStepper />
        <main className="container mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
          <Link
            href={backToLessonHref}
            className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[.14em] text-[#5d4613] transition-colors hover:text-[#8b5e14]"
          >
            <ArrowLeft size={14} aria-hidden="true" /> Back to last lesson
          </Link>

          <section
            aria-labelledby="preuni-quiz-heading"
            className="mt-6 overflow-hidden rounded-3xl bg-[#16243d] p-8 text-[#f7f3e8] shadow-xl sm:p-10"
          >
            <div className="flex flex-wrap items-center gap-4">
              <span
                aria-hidden="true"
                className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-[#c9a34e]"
              >
                <Brain size={30} className="text-[#16243d]" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-black uppercase tracking-[.18em] text-[#e8c97a]">
                  Module {currentModuleIndex + 1} of {modules.length} · Quiz
                </p>
                <h1 id="preuni-quiz-heading" className="display mt-1 text-3xl sm:text-4xl">
                  {currentModule.title}
                </h1>
              </div>
            </div>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-[#d7deea]">
              {currentModule.quiz.length} questions on this module. Pass mark
              50% — your score is saved to your dashboard and roadmap
              analytics.
            </p>
          </section>

          {!moduleComplete ? (
            <section
              aria-labelledby="preuni-quiz-lessons-heading"
              className="mt-8 rounded-3xl border border-[#16243d]/15 bg-white/70 p-8 text-center shadow-xl"
            >
              <h2 id="preuni-quiz-lessons-heading" className="display text-2xl text-[#16243d]">
                Finish the module lessons first
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#4a566a]">
                Complete every lesson in this module, then come back here for
                its quiz.
              </p>
              <Link
                href={backToLessonHref}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#c9a34e] px-6 py-3.5 text-[11px] font-black uppercase tracking-[.12em] text-[#16243d] transition hover:bg-[#b2701e]"
              >
                Back to the last lesson <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </section>
          ) : (
            <>
              <div
                className="mt-8"
                onPointerDownCapture={() => {
                  if (quizResult?.passed) setQuizAutoCancelled(true);
                }}
              >
                <ModuleQuiz
                  questions={currentModule.quiz}
                  passMark={50}
                  onSubmit={async answers => {
                    const outcome = await handleQuizSubmit(currentModuleIndex, answers);
                    setQuizAutoCancelled(false);
                    setQuizResult(outcome);
                    return outcome;
                  }}
                  isSubmitting={submitQuiz.isPending}
                />
              </div>
              {quizResult?.passed && (
                <section
                  aria-label="After the quiz"
                  className="mt-6 rounded-3xl bg-[#16243d] px-6 py-5"
                >
                  <p className="text-sm font-bold text-[#f7f3e8]">
                    {nextModuleExists
                      ? `Module ${currentModuleIndex + 1} quiz passed at ${quizResult.score}% — nicely done.`
                      : `Final module quiz passed at ${quizResult.score}% — nicely done!`}
                  </p>
                  {nextModuleExists ? (
                    <p className="mt-1 text-sm text-[#d7deea]" aria-live="polite">
                      {quizAutoCancelled
                        ? "Auto-continue is paused — use the button when you're ready to move on."
                        : `Taking you to Module ${currentModuleIndex + 2} in a few seconds…`}
                    </p>
                  ) : (
                    <p className="mt-1 text-sm text-[#d7deea]">
                      That was the final module — every lesson and quiz is complete.
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap gap-3">
                    {nextModuleExists ? (
                      <>
                        <Link
                          href={`/portal/senior/mentorship?module=${currentModuleIndex + 1}&lesson=0`}
                          className="inline-flex items-center gap-2 rounded-xl bg-[#c9a34e] px-6 py-3.5 text-[11px] font-black uppercase tracking-[.12em] text-[#16243d] transition hover:bg-[#b2701e]"
                        >
                          Continue to Module {currentModuleIndex + 2}{" "}
                          <ArrowRight size={14} aria-hidden="true" />
                        </Link>
                        {quizAutoCancelled ? (
                          <button
                            type="button"
                            onClick={() => setQuizAutoCancelled(false)}
                            className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-5 py-3.5 text-[11px] font-black uppercase tracking-[.12em] text-[#f7f3e8] transition hover:bg-white/10"
                          >
                            Resume auto-continue
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setQuizAutoCancelled(true)}
                            className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-5 py-3.5 text-[11px] font-black uppercase tracking-[.12em] text-[#f7f3e8] transition hover:bg-white/10"
                          >
                            Stay and review
                          </button>
                        )}
                      </>
                    ) : (
                      <>
                        <Link
                          href={backToLessonHref}
                          className="inline-flex items-center gap-2 rounded-xl bg-[#c9a34e] px-6 py-3.5 text-[11px] font-black uppercase tracking-[.12em] text-[#16243d] transition hover:bg-[#b2701e]"
                        >
                          <ArrowLeft size={14} aria-hidden="true" /> Back to last lesson
                        </Link>
                        <Link
                          href="/portal/senior/analytics"
                          className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-5 py-3.5 text-[11px] font-black uppercase tracking-[.12em] text-[#f7f3e8] transition hover:bg-white/10"
                        >
                          Analytics dashboard <ArrowRight size={14} aria-hidden="true" />
                        </Link>
                      </>
                    )}
                  </div>
                </section>
              )}
              {quizResult && !quizResult.passed && (
                <section
                  aria-label="After the quiz"
                  className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#16243d]/15 bg-[#fffaf0] px-6 py-5"
                >
                  <p className="text-sm text-[#4a566a]">
                    <span className="font-bold text-[#16243d]">Not passed yet.</span>{" "}
                    Revisit the lessons, then retake — your best score counts.
                  </p>
                  <Link
                    href={backToLessonHref}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#16243d] px-6 py-3.5 text-[11px] font-black uppercase tracking-[.12em] text-[#f7f3e8] transition hover:bg-[#243c60]"
                  >
                    Back to last lesson <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </section>
              )}
              <nav
                aria-label="Quiz navigation"
                className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#16243d]/10 pt-6"
              >
                <Link
                  href={backToLessonHref}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#16243d]/25 bg-white px-5 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[#16243d] transition hover:border-[#c9a34e]"
                >
                  <ArrowLeft size={14} aria-hidden="true" /> Back to last lesson
                </Link>
                <Link
                  href="/portal/senior/analytics"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#16243d] px-5 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[#f7f3e8] transition hover:bg-[#243c60]"
                >
                  Analytics dashboard <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </nav>
            </>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <SeniorMilestoneStepper />
      <header className="sticky top-0 z-40 bg-[var(--bg)]/95 backdrop-blur-sm border-b border-[#16243d]/10">
        <div className="container mx-auto px-4 py-3 sm:px-6 flex items-center justify-between">
          <Link href="/portal/senior" className="inline-flex items-center gap-2 text-sm text-[#16243d] hover:text-[#c9a34e]">
            <ArrowLeft className="h-4 w-4" /> Roadmap
          </Link>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-3 px-3 py-1.5 rounded-full bg-[#f7f3e8]/50 border border-[#16243d]/10">
              <span className="text-xs font-bold text-[#5d4613]">{gamificationLevel(xp)}</span>
              <span className="text-xs text-[#4a566a]">•</span>
              <span className="flex items-center gap-1 text-xs font-bold text-[#5d4613]">
                <Flame className="h-3 w-3 text-[#c9a34e]" /> {localProgress.streak} day streak
              </span>
              <span className="text-xs text-[#4a566a]">•</span>
              <span className="flex items-center gap-1 text-xs font-bold text-[#5d4613]">
                <Target className="h-3 w-3 text-[#c9a34e]" /> {xp} XP
              </span>
            </div>
            <Button
              onClick={() => setShowModuleSidebar(!showModuleSidebar)}
              variant="outline"
              size="sm"
              className="border-[#16243d]/20 text-[#16243d] hover:border-[var(--brand)]"
            >
              <Menu className="h-4 w-4 mr-1" /> Modules
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 sm:px-6 max-w-5xl">
        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-semibold text-[#16243d]">Course Progress</span>
            <span className="text-sm text-[#4a566a]">{progressPercent}% complete</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#16243d]/10">
            <motion.div
              className="h-full bg-gradient-to-r from-[#c9a34e] to-[#b2701e]"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-[#4a566a]">
            <span>{completedLessonsCount} / {totalLessons} lessons</span>
            <span>{progress.completedModules.length ?? 0} / {modules.length} modules</span>
          </div>
        </div>

        {courseState.data?.allComplete && (
          <Card className="mb-6 p-6 border-[#2d6a4f] bg-[#2d6a4f]/10">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-8 w-8 shrink-0 text-[#2d6a4f]" aria-hidden="true" />
                <div>
                  <h2 className="text-lg font-bold text-[#16243d]">Certificate Awarded!</h2>
                  <p className="mt-1 text-sm text-[#4a566a]">
                    You have completed the Pre-University Mentorship Certificate
                    programme. You can revisit any module or lesson below.
                  </p>
                  {courseState.data.certificate && (
                    <p className="mt-1 text-sm font-medium text-[#16243d]">
                      Certificate: {courseState.data.certificate.certificateNumber}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {courseState.data.certificate && (
                  <>
                    <Button
                      onClick={() => handleDownloadCertificate(courseState.data.certificate!.certificateNumber)}
                      className="bg-[#c9a34e] text-[#16243d] hover:bg-[#b2701e]"
                    >
                      <Download className="h-4 w-4 mr-2" /> Download Certificate
                    </Button>
                    <Button
                      onClick={() => handleSaveCertificateToProfile(courseState.data.certificate!.certificateNumber)}
                      variant="outline"
                      className="border-[#16243d] text-[#16243d] hover:bg-[#16243d]/10"
                    >
                      <Save className="h-4 w-4 mr-2" /> Save to Profile
                    </Button>
                  </>
                )}
                <Link href="/courses/pre-university-mentorship?workspace=1" className="inline-flex items-center gap-2 rounded-xl bg-[#16243d] px-5 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[#f7f3e8] transition hover:bg-[#243c60]">
                  <ArrowLeft className="h-4 w-4" /> Course overview
                </Link>
              </div>
            </div>
          </Card>
        )}

        <div className="grid gap-6 lg:grid-cols-4">
          {/* Module Sidebar */}
          <AnimatePresence>
            {showModuleSidebar && (
              <motion.aside
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="lg:col-span-1"
              >
                <Card className="p-4 sticky top-24 h-fit">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-lg text-[#16243d]">Course Modules</h3>
                    <Button
                      onClick={() => setShowModuleSidebar(false)}
                      variant="ghost"
                      size="sm"
                      className="text-[#4a566a]"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {modules.map((module, mi) => {
                      const unlocked = isModuleUnlocked(mi);
                      const complete = progress.completedModules.includes(mi) ?? false;
                      const IconComponent = MODULE_ICONS[mi] ?? BookOpen;
                      return (
                        <Button
                          key={module.id}
                          onClick={() => {
                            if (unlocked) {
                              setOpenModuleId(mi);
                              const url = new URL(window.location.href);
                              url.searchParams.set("module", mi.toString());
                              url.searchParams.delete("lesson");
                              window.history.pushState({}, "", url.toString());
                              setShowModuleSidebar(false);
                            }
                          }}
                          disabled={!unlocked}
                          variant={mi === currentModuleIndex ? "primary" : "outline"}
                          className={`w-full justify-start text-left gap-3 ${
                            !unlocked ? "opacity-50 cursor-not-allowed" : ""
                          }`}
                          size="sm"
                        >
                          <div
                            className={`flex h-8 w-8 items-center justify-center rounded-full shrink-0 ${
                              complete ? "bg-[#2d6a4f] text-white" :
                              unlocked ? "bg-[#c9a34e]/10 text-[#16243d]" : "bg-[#16243d]/10 text-[#4a566a]"
                            }`}
                          >
                            {complete ? (
                              <CheckCircle2 className="h-4 w-4" />
                            ) : !unlocked ? (
                              <Lock className="h-4 w-4" />
                            ) : (
                              <IconComponent className="h-4 w-4" />
                            )}
                          </div>
                          <div className="flex-1 text-left">
                            <p className="font-medium text-sm text-[#16243d] truncate">{module.title}</p>
                            <p className="text-[10px] text-[#4a566a]">{module.lessons.length} lessons</p>
                          </div>
                          {!unlocked && <Lock className="h-4 w-4 text-[#4a566a]" />}
                        </Button>
                      );
                    })}
                  </div>
                  {/* Payment Stages */}
                  <div className="mt-6 pt-4 border-t border-[#16243d]/10">
                    <h4 className="font-semibold text-sm text-[#16243d] mb-3">Payment Stages</h4>
                    <div className="space-y-2">
                      {paymentStages.map((stage, idx) => (
                        <div key={stage.stage} className="p-3 rounded-lg border text-sm">
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-[#16243d]">Stage {stage.stage}</span>
                            <Badge variant={stage.paymentStatus === "paid" ? "default" : "outline"}>
                              {stage.paymentStatus === "paid" ? "Paid" : stage.paymentStatus}
                            </Badge>
                          </div>
                          <p className="text-xs text-[#4a566a] mt-1">KES {stage.amountKes.toLocaleString()} • Unlocks Module {stage.unlockedModule + 1}</p>
                          {stage.paymentStatus !== "paid" && (
                            <Button
                              onClick={() => handlePaymentInit(stage.stage)}
                              size="sm"
                              className="mt-2 w-full bg-[#c9a34e] text-[#16243d] hover:bg-[#b2701e]"
                              disabled={idx > 0 && paymentStages[idx - 1].paymentStatus !== "paid"}
                            >
                              {idx > 0 && paymentStages[idx - 1].paymentStatus !== "paid" 
                                ? "Complete previous stage first" 
                                : `Pay KES ${stage.amountKes}`}
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </Card>
              </motion.aside>
            )}
          </AnimatePresence>

          {/* Lesson Content */}
          <div className="lg:col-span-3">
            {!currentLesson ? (
              <Card className="p-8 text-center">
                <BookOpen className="h-12 w-12 mx-auto text-[#c9a34e] mb-4" />
                <h2 className="text-xl font-bold text-[#16243d] mb-2">Select a lesson to begin</h2>
                <p className="text-[#4a566a]">Choose a module from the sidebar or continue from where you left off.</p>
              </Card>
            ) : (
              <>
                {/* Module Header */}
                <Card className="p-4 mb-6">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#c9a34e]/10 text-[#16243d] shrink-0">
                      <IconComponent className="h-6 w-6" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-[#c9a34e] uppercase tracking-wide">Module {currentModuleIndex + 1} of {modules.length}</p>
                      <h2 className="font-bold text-lg text-[#16243d]">{currentModule?.title}</h2>
                      <p className="text-sm text-[#4a566a] mt-1">{currentModule?.promise}</p>
                    </div>
                    {!moduleUnlocked && (
                      <Badge variant="outline" className="text-xs">Locked</Badge>
                    )}
                  </div>
                </Card>

                <CourseMilestoneStepper
                  className="mb-6"
                  activeIndex={currentModuleIndex}
                  ariaLabel="Course modules roadmap"
                  steps={modules.map((m, i): CourseMilestoneStep => {
                    const done = progress.completedModules.includes(i);
                    const unlocked = isModuleUnlocked(i);
                    return {
                      id: m.id,
                      label: `Module ${i + 1}`,
                      title: m.title,
                      href: `/portal/senior/mentorship?module=${i}&lesson=0`,
                      status: done
                        ? "completed"
                        : i === currentModuleIndex
                          ? "current"
                          : unlocked
                            ? "available"
                            : "locked",
                      lockedReason: unlocked
                        ? undefined
                        : "Complete the payment stage to unlock this module",
                    };
                  })}
                />

                {/* Lesson Player */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={viewKey}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                    id={currentLesson.id}
                    className="rounded-3xl border border-[#16243d]/15 bg-[var(--card)] p-5 shadow-xl sm:p-8"
                  >
                    <AnimatePresence>
                      {celebrationVisible && (
                        <motion.div
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="fixed top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-full border-[#c9a34e]/60 bg-[#ead9ae]/90 px-6 py-2 shadow-2xl"
                        >
                          <Sparkles className="h-4 w-4 text-[#b2701e] animate-bounce" />
                          <span className="text-[10px] font-black uppercase tracking-widest text-[#8b5e14]">
                            +{XP_PER_LESSON} XP earned
                          </span>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="flex items-start justify-between gap-4 mb-6">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-black ${
                            lessonComplete ? "border-[#c9a34e] bg-[#ead9ae]/40 text-[#8b5e14]" : "border-[#16243d]/20 text-[#4a566a]"
                          }`}>
                            {lessonComplete ? <CheckCircle2 className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                            {lessonComplete ? " Complete" : " In progress"}
                          </span>
                        </div>
                        <h1 className="display text-3xl tracking-[-.04em] text-[#16243d]">{currentLesson.title}</h1>
                        <p className="mt-3 text-base leading-7 text-[#4a566a]">{currentLesson.summary}</p>
                        <div className="mt-4 flex items-center gap-4 text-[10px] font-black uppercase tracking-[.12em] text-[#5d4613]">
                          <span className="flex items-center gap-1 opacity-50">
                            <GraduationCap className="h-4 w-4 text-[#c9a34e]" />
                            Lesson {currentLessonIndex + 1} of {currentModule?.lessons.length}
                          </span>
                        </div>
                        <div className="mt-3 flex items-center gap-3">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[#c9a34e]/40 bg-[#fffaf0] text-[10px] font-black uppercase tracking-[.1em] text-[#c9a34e]">
                            <Trophy className="h-3 w-3 text-[#c9a34e]" /> {gamificationLevel(xp)}
                          </span>
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[#c9a34e]/40 bg-[#fffaf0] text-[10px] font-black uppercase tracking-[.1em] text-[#c9a34e]">
                            <Flame className="h-3 w-3 text-[#c9a34e]" /> {localProgress.streak} day streak
                          </span>
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[#c9a34e]/40 bg-[#fffaf0] text-[10px] font-black uppercase tracking-[.1em] text-[#c9a34e]">
                            <Target className="h-3 w-3 text-[#c9a34e]" /> {xp} XP
                          </span>
                        </div>
                      </div>
                      <div className="flex items-end gap-3">
                        {!lessonComplete && reflectionWordCount < MIN_REFLECTION_WORDS && (
                          <button
                            type="button"
                            disabled
                            aria-label={`Mark complete available after ${MIN_REFLECTION_WORDS} words in the reflection (${reflectionWordCount} of ${MIN_REFLECTION_WORDS} words entered)`}
                            className="inline-flex items-center gap-2 rounded-xl border border-[#16243d]/20 px-5 py-3 text-[10px] font-black uppercase tracking-[.12em] text-[#4a566a] cursor-not-allowed opacity-60"
                          >
                            <Lock className="h-4 w-4 text-[#4a566a]" /> {reflectionWordCount}/{MIN_REFLECTION_WORDS} words required
                          </button>
                        )}
                        {!lessonComplete && reflectionWordCount >= MIN_REFLECTION_WORDS && (
                          <button
                            onClick={() => handleLessonComplete(currentLesson, currentModuleIndex, currentLessonIndex)}
                            disabled={completeLesson.isPending || !lessonAccessible}
                            aria-label="Mark as complete"
                            className="inline-flex items-center gap-2 rounded-xl border border-[#c9a34e] bg-[#c9a34e] px-5 py-3 text-[10px] font-black uppercase tracking-[.12em] text-[#16243d] shadow-lg transition-all hover:shadow-xl hover:bg-[#b2701e] active:scale-95 disabled:opacity-60"
                          >
                            <CheckCircle2 className="h-4 w-4" /> Mark complete
                          </button>
                        )}
                        {lessonComplete && (
                          <span className="inline-flex items-center gap-2 rounded-full border border-[#c9a34e]/40 bg-[#ead9ae]/40 px-4 py-2 text-[10px] font-black uppercase tracking-[.10em] text-[#8b5e14]">
                            <CheckCircle2 className="h-4 w-4 text-[#c9a34e]" /> Complete
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Lesson Sections */}
                    <div className="mt-8">
                      <h2 className="display text-2xl tracking-[-.03em] text-[#16243d] mb-6">Lesson Content</h2>

                      {(activeSectionIndex === 0 ||
                        activeSectionIndex ===
                          currentLesson.sections.length - 1) &&
                        currentLesson.sections.length > 0 && (
                          <ObjectivesList objectives={currentLesson.objectives} />
                        )}

                      {currentLesson.sections.length > 0 && (
                        <motion.div
                          key={activeSectionIndex}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.3 }}
                          className="rounded-2xl border border-[#16243d]/15 bg-white/50 p-5 shadow-sm mb-6 sm:p-8"
                        >
                          <div className="flex items-start justify-between gap-4 mb-4">
                            <div>
                              <p className="text-[10px] font-black uppercase tracking-[.18em] text-[#8b5e14]">
                                Section {activeSectionIndex + 1} of {currentLesson.sections.length}
                              </p>
                              <h3 className="display mt-1.5 text-2xl leading-tight tracking-[-.02em] text-[#16243d] sm:text-[28px]">
                                {currentLesson.sections[activeSectionIndex].heading}
                              </h3>
                              <div aria-hidden="true" className="mt-3 h-1 w-14 rounded-full bg-[#c9a34e]" />
                              {!isSpecialSection(currentLesson.sections[activeSectionIndex].heading) && !(currentLesson.sections[activeSectionIndex].heading === "Scenario Application" && currentLesson.simulation) && (
                                <RichText
                                  dropCap
                                  text={currentLesson.sections[activeSectionIndex].body}
                                  className="mt-4 text-[15px] leading-8 text-[#16243d]"
                                />
                              )}
                            </div>
                          </div>
                          {currentLesson.sections[activeSectionIndex].callout && (
                            <div className="mt-4 rounded-2xl border border-[#c9a34e]/30 bg-[#fffaf0] p-5">
                              <div className="flex items-start gap-3">
                                <Bookmark className="h-5 w-5 text-[#c9a34e] shrink-0" />
                                <RichText
                                  text={currentLesson.sections[activeSectionIndex].callout}
                                  className="text-[15px] font-semibold leading-8 text-[#5d4613]"
                                />
                              </div>
                            </div>
                          )}

                          {/* Enhanced learning panels, rendered inside the section they enrich */}
                          {currentLesson.sections[activeSectionIndex].heading === "Core Concept" && (
                            <QuotePanel quote={currentLesson.quote} />
                          )}
                          {currentLesson.sections[activeSectionIndex].heading === "How It Works in Practice" && (
                            <FrameworkPanel framework={currentLesson.framework} />
                          )}
                          {currentLesson.sections[activeSectionIndex].heading === "Practice Experiment" && (
                            <>
                              <VariedExercise exercise={currentLesson.exercise} lessonId={currentLesson.id} />
                              <ResponseTasksPanel
                                tasks={currentLesson.responseTasks}
                                storageKey={`piq-preuni-tasks-${currentLesson.id}`}
                              />
                            </>
                          )}
                          {currentLesson.sections[activeSectionIndex].heading === "Scenario Application" && currentLesson.simulation && (
                            <ScenarioExercise simulation={currentLesson.simulation} lessonId={currentLesson.id} />
                          )}

                          {/* Special Sections */}
                          {currentLesson.sections[activeSectionIndex].heading === "Deep Dive" && currentLesson.deepDive && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} className="mt-6 rounded-3xl border border-[#16243d]/15 bg-white/60 p-8 shadow-sm">
                              <div className="flex items-center gap-2 mb-3">
                                <Zap className="h-5 w-5 text-[#c9a34e] shrink-0" />
                                <h4 className="text-sm font-black uppercase tracking-[.14em] text-[#5d4613]">Deep Dive</h4>
                              </div>
                              <RichText text={currentLesson.deepDive} className="text-[15px] leading-8 text-[#16243d]" />
                            </motion.div>
                          )}

                          {currentLesson.sections[activeSectionIndex].heading === "Deep Dive" && (
                            <WorkedChart chart={currentLesson.chart} />
                          )}

                          {currentLesson.sections[activeSectionIndex].heading === "Worked Example" && currentLesson.example && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1, duration: 0.4 }} className="mt-6 rounded-3xl border border-[#c9a34e]/30 bg-white/50 p-8 shadow-sm">
                              <h4 className="display mb-4 text-xl text-[#c9a34e]">Worked Example</h4>
                              <div className="grid gap-4 sm:grid-cols-3">
                                <div className="rounded-2xl border border-[#c9a34e]/30 bg-[#fffaf0] p-5">
                                  <p className="text-[10px] font-black uppercase tracking-[.14em] text-[#c9a34e]">Context</p>
                                  <RichText text={currentLesson.example.context} className="mt-2 text-[15px] leading-8 text-[#16243d]" />
                                </div>
                                <div className="rounded-2xl border border-[#c9a34e]/30 bg-[#fffaf0] p-5">
                                  <p className="text-[10px] font-black uppercase tracking-[.14em] text-[#c9a34e]">Move</p>
                                  <RichText text={currentLesson.example.move} className="mt-2 text-[15px] leading-8 text-[#16243d]" />
                                </div>
                                <div className="rounded-2xl border border-[#c9a34e]/30 bg-[#fffaf0] p-5">
                                  <p className="text-[10px] font-black uppercase tracking-[.14em] text-[#c9a34e]">Result</p>
                                  <RichText text={currentLesson.example.result} className="mt-2 text-[15px] leading-8 text-[#16243d]" />
                                 </div>
                               </div>
                             </motion.div>
                           )}

                           {currentLesson.sections[activeSectionIndex].heading === "Key Takeaway" && currentLesson.keyTakeaway && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2, duration: 0.4 }} className="mt-6 rounded-3xl border-l-4 border-[#c9a34e] bg-[#ead9ae]/20 p-7 shadow-sm">
                              <h4 className="display mb-3 text-lg text-[#c9a34e]">Key Takeaway</h4>
                              <RichText text={currentLesson.keyTakeaway} className="display text-lg italic leading-8 text-[#16243d]" />
                            </motion.div>
                          )}

                          {currentLesson.sections[activeSectionIndex].heading === "Reflection Prompt" && currentLesson.reflectionPrompt && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3, duration: 0.4 }} className="mt-6 rounded-3xl border border-[#c9a34e]/30 bg-[#fffaf0] p-8 shadow-lg">
                              <div className="flex items-start gap-3 mb-4">
                                <Star className="h-5 w-5 text-[#c9a34e] shrink-0" />
                                <div>
                                  <h4 className="display text-lg text-[#c9a34e]">Reflection — required to complete</h4>
                                  <RichText text={currentLesson.reflectionPrompt} className="mt-1 text-sm leading-6 text-[#4a566a]" />
                                </div>
                              </div>
                              <div className="mt-4 rounded-2xl border border-[#c9a34e]/30 bg-white p-5 relative">
                                <div className="flex flex-wrap items-center gap-1 mb-3">
                                  {/* Text formatting toolbar */}
                                  <div className="flex items-center gap-1 px-1 py-1 rounded-lg border border-[#16243d]/15 bg-[#16243d]/5">
                                    <button onMouseDown={e => { e.preventDefault(); formatText("bold"); }} className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors" title="Bold (Ctrl+B)" aria-label="Bold"><b>B</b></button>
                                    <button onMouseDown={e => { e.preventDefault(); formatText("italic"); }} className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors" title="Italic (Ctrl+I)" aria-label="Italic"><i>I</i></button>
                                    <button onMouseDown={e => { e.preventDefault(); formatText("underline"); }} className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors" title="Underline (Ctrl+U)" aria-label="Underline"><u>U</u></button>
                                    <button onMouseDown={e => { e.preventDefault(); formatText("strikeThrough"); }} className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors" title="Strikethrough" aria-label="Strikethrough"><span className="line-through">S</span></button>
                                  </div>
                                  <div className="px-1 h-4 border-[#16243d]/20" />
                                  <div className="flex items-center gap-1 px-1 py-1 rounded-lg border border-[#16243d]/15 bg-[#16243d]/5">
                                    <button onMouseDown={e => { e.preventDefault(); formatText("justifyLeft"); }} className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors" title="Align left" aria-label="Align left"><AlignLeft className="h-4 w-4" /></button>
                                    <button onMouseDown={e => { e.preventDefault(); formatText("justifyCenter"); }} className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors" title="Align center" aria-label="Align center"><AlignCenter className="h-4 w-4" /></button>
                                    <button onMouseDown={e => { e.preventDefault(); formatText("justifyRight"); }} className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors" title="Align right" aria-label="Align right"><AlignRight className="h-4 w-4" /></button>
                                    <button onMouseDown={e => { e.preventDefault(); formatText("justifyFull"); }} className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors" title="Justify" aria-label="Justify"><AlignJustify className="h-4 w-4" /></button>
                                  </div>
                                  <div className="px-1 h-4 border-[#16243d]/20" />
                                  <div className="flex items-center gap-1 px-1 py-1 rounded-lg border border-[#16243d]/15 bg-[#16243d]/5">
                                    <button onMouseDown={e => { e.preventDefault(); formatText("insertUnorderedList"); }} className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors" title="Bullet list" aria-label="Bullet list"><List className="h-4 w-4" /></button>
                                    <button onMouseDown={e => { e.preventDefault(); formatText("insertOrderedList"); }} className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors" title="Numbered list" aria-label="Numbered list"><ListOrdered className="h-4 w-4" /></button>
                                    <button onMouseDown={e => { e.preventDefault(); formatText("formatBlock", "blockquote"); }} className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors" title="Quote" aria-label="Quote"><Quote className="h-4 w-4" /></button>
                                    <button onMouseDown={e => { e.preventDefault(); formatText("insertHorizontalRule"); }} className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors" title="Horizontal rule" aria-label="Horizontal rule"><Minus className="h-4 w-4" /></button>
                                  </div>
                                  <div className="px-1 h-4 border-[#16243d]/20" />
                                  <button onMouseDown={e => { e.preventDefault(); formatText("removeFormat"); }} className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors" title="Clear formatting" aria-label="Clear formatting"><Eraser className="h-4 w-4" /></button>
                                </div>
                                <div
                                  ref={reflectionRef}
                                  contentEditable
                                  suppressContentEditableWarning
                                  onInput={() => {
                                    if (reflectionRef.current && stateLessonId) {
                                      setLiveReflection({
                                        lessonId: stateLessonId,
                                        html: reflectionRef.current.innerHTML,
                                      });
                                    }
                                  }}
                                  onBlur={() => {
                                    if (reflectionRef.current) {
                                      const html = reflectionRef.current.innerHTML;
                                      const words = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().split(/\s+/).filter(Boolean);
                                      const finalHtml = words.join(" ") || "";
                                      setReflectionText(finalHtml);
                                      setLiveReflection({
                                        lessonId: currentLesson.id,
                                        html: finalHtml,
                                      });
                                      saveReflectionToNotes(finalHtml, currentLesson.id);
                                    }
                                  }}
                                  onKeyDown={e => {
                                    if ((e.metaKey || e.ctrlKey) && !e.shiftKey) {
                                      switch (e.key.toLowerCase()) {
                                        case "b": e.preventDefault(); formatText("bold"); break;
                                        case "i": e.preventDefault(); formatText("italic"); break;
                                        case "u": e.preventDefault(); formatText("underline"); break;
                                        case "z": e.preventDefault(); document.execCommand("undo"); break;
                                        case "l": e.preventDefault(); formatText("justifyLeft"); break;
                                        case "e": e.preventDefault(); formatText("justifyCenter"); break;
                                        case "r": e.preventDefault(); formatText("justifyRight"); break;
                                      }
                                    }
                                    if ((e.metaKey || e.ctrlKey) && e.shiftKey) {
                                      switch (e.key.toLowerCase()) {
                                        case "s": e.preventDefault(); formatText("strikeThrough"); break;
                                        case "l": e.preventDefault(); formatText("justifyFull"); break;
                                        case "z": e.preventDefault(); document.execCommand("redo"); break;
                                        case "7": e.preventDefault(); formatText("insertOrderedList"); break;
                                        case "8": e.preventDefault(); formatText("insertUnorderedList"); break;
                                      }
                                    }
                                  }}
                                  className="w-full min-h-[160px] rounded-xl border border-[#c9a34e]/30 bg-[#fffaf0]/50 p-5 text-sm leading-7 text-[#16243d] outline-none focus:outline-none break-words"
                                />
                                {(!reflectionDraft || reflectionDraft.trim() === "") && (
                                  <p className="absolute inset-0 flex items-center pt-8 pl-6 text-[#9aa3b4] text-sm pointer-events-none">Write your reflection here…</p>
                                )}
                              </div>
                              <div className="mt-4 flex items-center justify-between gap-4">
                                <div className="flex items-center gap-2">
                                  <span className="text-[10px] font-black uppercase tracking-[.12em] text-[#4a566a]">
                                    {reflectionWordCount} words · minimum {MIN_REFLECTION_WORDS}
                                  </span>
                                  {lastSavedAt && (
                                    <span className="text-[10px] font-black uppercase tracking-[.12em] text-[#8b5e14]">· Saved {lastSavedAt}</span>
                                  )}
                                </div>
                                <span
                                  aria-live="polite"
                                  className={`text-[10px] font-black uppercase tracking-[.12em] ${reflectionWordCount >= MIN_REFLECTION_WORDS ? "text-[#16243d]" : "text-[#c9a34e]"}`}
                                >
                                  {reflectionWordCount >= MIN_REFLECTION_WORDS
                                    ? "Ready to complete"
                                    : `${MIN_REFLECTION_WORDS - reflectionWordCount} more words required`}
                                </span>
                              </div>
                              {!lessonComplete && (
                                <div className="mt-4 flex justify-end">
                                  <button
                                    onClick={() => handleLessonComplete(currentLesson, currentModuleIndex, currentLessonIndex)}
                                    disabled={completeLesson.isPending || !lessonAccessible || reflectionWordCount < MIN_REFLECTION_WORDS}
                                    className="inline-flex items-center gap-2 rounded-xl border border-[#c9a34e] bg-[#c9a34e] px-5 py-3 text-[10px] font-black uppercase tracking-[.12em] text-[#16243d] shadow-lg transition-all hover:shadow-xl hover:bg-[#b2701e] active:scale-95 disabled:opacity-60"
                                  >
                                    <CheckCircle2 className="h-4 w-4" /> Save Reflection & Mark Complete
                                  </button>
                                </div>
                              )}
                            </motion.div>
                            )}

                            {currentLesson.sections[activeSectionIndex].heading === "Illustration" && currentLesson.illustration && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4, duration: 0.4 }} className="mt-6 flex flex-col items-center gap-4 rounded-3xl border border-[#c9a34e]/30 bg-white/50 p-8 shadow-sm">
                              <img src={currentLesson.illustration.visualUrl} alt={currentLesson.illustration.visualAlt} className="max-w-lg h-auto rounded-2xl shadow-lg" />
                              <p className="text-[10px] font-black uppercase tracking-[.12em] text-[#c9a34e]">{currentLesson.illustration.caption}</p>
                            </motion.div>
                          )}
                        </motion.div>
                      )}

                      <nav
                        aria-label="Lesson section navigation"
                        className="flex items-center justify-between gap-4"
                      >
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={activeSectionIndex === 0}
                          aria-label="Previous section"
                          onClick={() => setActiveSectionIndex(prev => Math.max(0, prev - 1))}
                          className="border-[#16243d]/20 text-[#5d4613] hover:border-[var(--brand)]"
                        >
                          <ChevronLeft className="h-4 w-4 mr-1" /> Previous section
                        </Button>
                        <div className="flex flex-col items-center gap-2">
                          <span
                            aria-live="polite"
                            className="text-center text-[10px] font-black uppercase tracking-[.12em] text-[#5d4613]"
                          >
                            Section {activeSectionIndex + 1} of {currentLesson.sections.length}
                          </span>
                          <div className="flex flex-wrap items-center justify-center gap-1.5" role="group" aria-label="Lesson sections">
                            {currentLesson.sections.map((section, index) => (
                              <button
                                key={section.heading + index}
                                type="button"
                                aria-label={`Go to section ${index + 1}: ${section.heading}`}
                                aria-current={index === activeSectionIndex ? "true" : undefined}
                                onClick={() => setActiveSectionIndex(index)}
                                className={`h-2.5 rounded-full transition-all ${index === activeSectionIndex ? "w-7 bg-[#c9a34e]" : "w-2.5 bg-[#16243d]/25 hover:bg-[#16243d]/50"}`}
                              />
                            ))}
                          </div>
                        </div>
                        <Button
                          variant="primary"
                          size="sm"
                          disabled={activeSectionIndex >= currentLesson.sections.length - 1}
                          aria-label="Next section"
                          onClick={() => setActiveSectionIndex(prev => Math.min(currentLesson.sections.length - 1, prev + 1))}
                          className="border-[#c9a34e] bg-[#c9a34e] text-[#16243d] hover:bg-[#b2701e]"
                        >
                          Next section <ChevronRight className="h-4 w-4 ml-1" />
                        </Button>
                      </nav>
                    </div>

                    {/* Module Quiz — opens on its own page */}
                    {lessonComplete && currentLessonIndex === currentModule!.lessons.length - 1 && !quizPassed && (
                      <div className="mt-12 rounded-3xl bg-[#16243d] p-8 text-[#f7f3e8] shadow-xl">
                        <h3 className="display text-2xl flex items-center gap-2">
                          <Brain className="h-6 w-6 text-[#e8c97a]" aria-hidden="true" /> Module quiz — your final step
                        </h3>
                        <p className="mt-2 max-w-xl text-sm leading-7 text-[#d7deea]">
                          You have finished every lesson in this module. Take
                          its quiz on its own page to complete the module.
                          Pass mark: 50%.
                        </p>
                        <Link
                          href={`/portal/senior/mentorship?module=${currentModuleIndex}&lesson=${currentLessonIndex}&quiz=1`}
                          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#c9a34e] px-6 py-3.5 text-[11px] font-black uppercase tracking-[.12em] text-[#16243d] transition hover:bg-[#b2701e]"
                        >
                          Take the module quiz <ArrowRight size={14} aria-hidden="true" />
                        </Link>
                      </div>
                    )}

                    {/* Navigation */}
                    <div className="mt-12 flex flex-wrap items-center gap-4 border-t border-[#16243d]/10 pt-8 text-xs font-black uppercase tracking-[.12em] text-[#5d4613]">
                          <span className="flex items-center gap-1"><Flame className="h-4 w-4 text-[#c9a34e]" /> {localProgress.streak} day streak</span>
                          <span className="flex items-center gap-1"><Trophy className="h-4 w-4 text-[#c9a34e]" /> {xp} XP</span>
                        </div>
                    <LessonNav
                      prevLesson={prevLessonNavItem}
                      nextLesson={nextLessonNavItem}
                    />

                  </motion.div>
                </AnimatePresence>
              </>
            )}
          </div>
        </div>
      </main>

      {/* Payment Modal */}
      <PaystackInlineModal
        open={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        product={paymentProduct}
        onSuccess={handlePaymentVerify}
        customerEmail={courseState.data?.enrollment?.email || user?.email || ""}
        onError={(err: unknown) => toast.error(err instanceof Error ? err.message : typeof err === "string" ? err : "Payment failed")}
      />

      {/* Certificate Completion Banner */}
      {courseState.data?.certificate && !courseState.data.allComplete && (
        <div className="fixed bottom-4 right-4 z-50 animate-slide-in">
          <Card className="p-4 border-[#2d6a4f] bg-[#2d6a4f]/10 shadow-xl max-w-sm">
            <div className="flex items-center gap-3">
              <Award className="h-6 w-6 text-[#2d6a4f]" />
              <div>
                <p className="font-bold text-[#16243d]">Certificate Ready!</p>
                <p className="text-sm text-[#4a566a]">Your certificate has been issued. Download it now.</p>
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <Button
                onClick={() => handleDownloadCertificate(courseState.data.certificate!.certificateNumber)}
                size="sm"
                className="flex-1 bg-[#2d6a4f] text-white hover:bg-[#1e5a3f]"
              >
                <Download className="h-4 w-4 mr-1" /> Download
              </Button>
              <Button
                onClick={() => handleSaveCertificateToProfile(courseState.data.certificate!.certificateNumber)}
                size="sm"
                variant="outline"
                className="flex-1 border-[#2d6a4f] text-[#2d6a4f]"
              >
                <Save className="h-4 w-4 mr-1" /> Save
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

