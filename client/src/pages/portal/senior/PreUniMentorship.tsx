/* Profound IQ — Pre-University Mentorship Lesson Player
 * Sequential lesson player with progress tracking, payments, and certificate issuance.
 */

import { useEffect, useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useRoute } from "wouter";
import { trpc } from "@/lib/trpc";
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
} from "lucide-react";
import { getPreUniCourse } from "@shared/preUniversityMentorshipCourse";
import type { PreUniCourseLesson, PreUniCourseModule } from "@shared/preUniversityMentorshipCourse";
import { certificatePngBlob, downloadCertificatePng } from "@/lib/certificatePng";
import { downloadCertificatePdf } from "@/lib/certificatePdf";
import { SeniorMilestoneStepper } from "@/components/SeniorMilestoneStepper";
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

type LessonTimerState = { startedAt: number; completedAt?: number };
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
  const reflectionRef = useRef<HTMLDivElement>(null);
  const lastLessonIdRef = useRef<string | null>(null);
  const [editorInitialized, setEditorInitialized] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerStarted, setTimerStarted] = useState(false);
  const hasAutoNavigated = useRef(false);

  const course = getPreUniCourse();
  const modules = course?.modules ?? [];

  const courseState = trpc.preUniMentorship.state.useQuery(
    undefined,
    { enabled: isAuthenticated && !!user, retry: false }
  );

  const enroll = trpc.preUniMentorship.enroll.useMutation({
    onSuccess: () => {
      setViewKey(k => k + 1);
    },
    onError: (err) => {
      toast.error(err.message || "Enrollment failed");
    },
  });

  const completeLesson = trpc.preUniMentorship.completeLesson.useMutation({
    onSuccess: () => {
      setCelebrationVisible(true);
      setTimeout(() => setCelebrationVisible(false), 1200);
      setViewKey(k => k + 1);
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
    const params = new URLSearchParams(window.location.search);
    const targetLesson = params.get("lesson");
    if (targetLesson) {
      const lesson = modules.flatMap(m => m.lessons).find(l => l.id === targetLesson);
      if (lesson) {
        const progress = readProgress(course?.slug || "");
        setReflectionDraft(progress.reflections?.[lesson.id] ?? "");
      }
    }
  }, [modules]);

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
      setActiveSectionIndex(0);
      const progress = readProgress(course?.slug || "");
      setReflectionDraft(progress.reflections?.[lessonId] ?? "");
    }
  }, [courseState.data]);

  // Timer
  useEffect(() => {
    if (!timerStarted) {
      setTimerStarted(true);
      const start = Date.now();
      const id = setInterval(() => {
        setTimerSeconds(Math.floor((Date.now() - start) / 1000));
      }, 1000);
      return () => clearInterval(id);
    }
  }, [timerStarted]);

  // Sync reflection editor
  useEffect(() => {
    if (lastLessonIdRef.current !== reflectionDraft && reflectionRef.current) {
      lastLessonIdRef.current = reflectionDraft;
      reflectionRef.current.innerHTML = reflectionDraft || "";
      setEditorInitialized(true);
    }
  }, [reflectionDraft]);

  const MAX_REFLECTION_WORDS = 100;
  const reflectionWordCount = reflectionDraft
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const reflectionOverLimit = reflectionWordCount > MAX_REFLECTION_WORDS;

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
    
    await completeLesson.mutateAsync({
      moduleIndex,
      lessonIndex,
      lessonId: lesson.id,
      reflectionSubmitted: reflectionDraft.trim().length > 0,
    });
    
    // Save reflection
    if (reflectionDraft.trim()) {
      const progress = readProgress(course?.slug || "");
      progress.reflections[lesson.id] = reflectionDraft;
      writeProgress(course?.slug || "", progress);
    }
    setReflectionDraft("");
    setActiveSectionIndex(0);
  };

  const handleQuizSubmit = async (moduleIndex: number, answers: Record<string, number>) => {
    if (!courseState.data?.enrolled) {
      toast.error("Please enroll first.");
      return;
    }
    await submitQuiz.mutateAsync({ moduleIndex, answers });
  };

  const handlePaymentInit = async (stage: number) => {
    if (!courseState.data?.enrolled) {
      toast.error("Please enroll first.");
      return;
    }
    await initializePayment.mutateAsync({ stage });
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

  if (courseState.data?.allComplete) {
    return (
      <div className="min-h-screen bg-[var(--bg)]">
        <main className="container mx-auto px-4 py-12 sm:px-6 max-w-3xl">
          <Card className="p-8 text-center border-[#2d6a4f] bg-[#2d6a4f]/10">
            <CheckCircle2 className="h-14 w-14 mx-auto text-[#2d6a4f] mb-4 animate-bounce" />
            <h2 className="text-2xl font-bold text-[#16243d] mb-2">Certificate Awarded!</h2>
            <p className="text-[#4a566a] mb-6">
              Congratulations! You have completed the Pre-University Mentorship Certificate programme.
            </p>
            {courseState.data.certificate && (
              <>
                <div className="space-y-4 mb-6">
                  <p className="text-sm text-[#16243d] font-medium">Certificate: {courseState.data.certificate.certificateNumber}</p>
                  <div className="flex gap-3 justify-center">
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
                  </div>
                </div>
              </>
            )}
            <Link href="/portal/senior/feedback-evaluation" className="inline-flex items-center gap-2 text-sm font-semibold text-[#16243d] hover:text-[#c9a34e]">
              Next: Feedback &amp; Evaluation <ArrowRight className="h-4 w-4" />
            </Link>
          </Card>
        </main>
      </div>
    );
  }

  // Determine current lesson from URL or state
  const params = new URLSearchParams(window.location.search);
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
  const isModuleUnlocked = (moduleIndex: number) => {
    if (moduleIndex === 0) return true; // First module free
    return paymentStages.some(s => s.paymentStatus === "paid" && s.unlockedModule >= moduleIndex);
  };

  const isLessonAccessible = (moduleIndex: number, lessonIndex: number) => {
    if (!isModuleUnlocked(moduleIndex)) return false;
    if (lessonIndex > 0) {
      const prevLesson = modules[moduleIndex]?.lessons[lessonIndex - 1];
      return prevLesson ? progress.completedLessons.includes(prevLesson.id) : false;
    }
    if (moduleIndex > 0) {
      return progress.completedModules.includes(moduleIndex - 1);
    }
    return true;
  };

  const moduleUnlocked = isModuleUnlocked(currentModuleIndex);
  const lessonAccessible = currentLesson ? isLessonAccessible(currentModuleIndex, currentLessonIndex) : false;
  const lessonComplete = currentLesson ? progress.completedLessons.includes(currentLesson.id) : false;
  const moduleComplete = currentModule ? progress.completedModules.includes(currentModuleIndex) : false;
  const quizPassed = currentModule ? progress.passedQuizModules.includes(currentModuleIndex) : false;

  const completedLessonsCount = progress.completedLessons.length ?? 0;
  const totalLessons = modules.reduce((acc, m) => acc + m.lessons.length, 0);
  const progressPercent = totalLessons > 0 ? Math.round((completedLessonsCount / totalLessons) * 100) : 0;

  const localProgress = readProgress(course?.slug || "");
  const xp = localProgress.xp + (courseState.data?.enrolled ? completedLessonsCount * XP_PER_LESSON : 0);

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

                {/* Lesson Player */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={viewKey}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                    id={currentLesson.id}
                    className="rounded-3xl border border-[#16243d]/15 bg-[var(--card)] p-8 shadow-xl"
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
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full border border-[#c9a34e]/40 bg-[#fffaf0] text-[10px] font-black uppercase tracking-[.1em] text-[#c9a34e]">
                            {currentLesson.durationMinutes} min
                          </span>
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
                          <span className="flex items-center gap-1">
                            <Target className="h-4 w-4 text-[#c9a34e]" />
                            Outcome: {currentLesson.outcome}
                          </span>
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
                        {!lessonComplete && !reflectionDraft.trim() && (
                          <button disabled className="inline-flex items-center gap-2 rounded-xl border border-[#16243d]/20 px-5 py-3 text-[10px] font-black uppercase tracking-[.12em] text-[#4a566a] cursor-not-allowed opacity-60">
                            <Lock className="h-4 w-4 text-[#4a566a]" /> Reflection required
                          </button>
                        )}
                        {!lessonComplete && reflectionDraft.trim() && (
                          <button
                            onClick={() => handleLessonComplete(currentLesson, currentModuleIndex, currentLessonIndex)}
                            disabled={completeLesson.isPending || !lessonAccessible}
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

                      <div className="mb-6">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={activeSectionIndex === 0}
                          onClick={() => setActiveSectionIndex(prev => Math.max(0, prev - 1))}
                          className="border-[#16243d]/20 text-[#5d4613] hover:border-[var(--brand)]"
                        >
                          <ChevronLeft className="h-4 w-4 mr-1" /> Previous Section
                        </Button>
                      </div>

                      {currentLesson.sections.length > 0 && (
                        <motion.div
                          key={activeSectionIndex}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.3 }}
                          className="rounded-2xl border border-[#16243d]/15 bg-white/50 p-8 shadow-sm mb-6"
                        >
                          <div className="flex items-start justify-between gap-4 mb-4">
                            <div>
                              <h3 className="text-xs font-black uppercase tracking-[.16em] text-[#c9a34e]">
                                Section {activeSectionIndex + 1}: {currentLesson.sections[activeSectionIndex].heading}
                              </h3>
                              {!isSpecialSection(currentLesson.sections[activeSectionIndex].heading) && (
                                <p className="mt-3 text-sm leading-7 text-[#16243d]">
                                  {currentLesson.sections[activeSectionIndex].body}
                                </p>
                              )}
                            </div>
                          </div>
                          {currentLesson.sections[activeSectionIndex].callout && (
                            <div className="mt-4 rounded-2xl border border-[#c9a34e]/30 bg-[#fffaf0] p-5">
                              <div className="flex items-start gap-3">
                                <Bookmark className="h-5 w-5 text-[#c9a34e] shrink-0" />
                                <p className="text-sm leading-7 text-[#c9a34e]">{currentLesson.sections[activeSectionIndex].callout}</p>
                              </div>
                            </div>
                          )}

                          {/* Special Sections */}
                          {currentLesson.sections[activeSectionIndex].heading === "Deep Dive" && currentLesson.deepDive && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} className="mt-6 rounded-3xl border border-[#16243d]/15 bg-white/60 p-8 shadow-sm">
                              <div className="flex items-center gap-2 mb-3">
                                <Zap className="h-5 w-5 text-[#c9a34e] shrink-0" />
                                <h4 className="text-sm font-black uppercase tracking-[.14em] text-[#5d4613]">Deep Dive</h4>
                              </div>
                              <p className="text-sm leading-7 text-[#16243d]">{currentLesson.deepDive}</p>
                            </motion.div>
                          )}

                          {currentLesson.sections[activeSectionIndex].heading === "Worked Example" && currentLesson.example && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1, duration: 0.4 }} className="mt-6 rounded-3xl border border-[#c9a34e]/30 bg-white/50 p-8 shadow-sm">
                              <h4 className="display mb-4 text-xl text-[#c9a34e]">Worked Example</h4>
                              <div className="grid gap-4 sm:grid-cols-3">
                                <div className="rounded-2xl border border-[#c9a34e]/30 bg-[#fffaf0] p-5">
                                  <p className="text-[10px] font-black uppercase tracking-[.14em] text-[#c9a34e]">Context</p>
                                  <p className="mt-2 text-sm leading-7 text-[#16243d]">{currentLesson.example.context}</p>
                                </div>
                                <div className="rounded-2xl border border-[#c9a34e]/30 bg-[#fffaf0] p-5">
                                  <p className="text-[10px] font-black uppercase tracking-[.14em] text-[#c9a34e]">Move</p>
                                  <p className="mt-2 text-sm leading-7 text-[#16243d]">{currentLesson.example.move}</p>
                                </div>
                                <div className="rounded-2xl border border-[#c9a34e]/30 bg-[#fffaf0] p-5">
                                  <p className="text-[10px] font-black uppercase tracking-[.14em] text-[#c9a34e]">Result</p>
                                  <p className="mt-2 text-sm leading-7 text-[#16243d]">{currentLesson.example.result}</p>
                                 </div>
                               </div>
                             </motion.div>
                           )}

                           {currentLesson.sections[activeSectionIndex].heading === "Key Takeaway" && currentLesson.keyTakeaway && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2, duration: 0.4 }} className="mt-6 rounded-3xl border-l-4 border-[#c9a34e] bg-[#ead9ae]/20 p-7 shadow-sm">
                              <h4 className="display mb-3 text-lg text-[#c9a34e]">Key Takeaway</h4>
                              <p className="text-sm leading-7 text-[#16243d] italic">{currentLesson.keyTakeaway}</p>
                            </motion.div>
                          )}

                          {currentLesson.sections[activeSectionIndex].heading === "Reflection Prompt" && currentLesson.reflectionPrompt && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3, duration: 0.4 }} className="mt-6 rounded-3xl border border-[#c9a34e]/30 bg-[#fffaf0] p-8 shadow-lg">
                              <div className="flex items-start gap-3 mb-4">
                                <Star className="h-5 w-5 text-[#c9a34e] shrink-0" />
                                <div>
                                  <h4 className="display text-lg text-[#c9a34e]">Reflection — required to complete</h4>
                                  <p className="mt-1 text-sm leading-6 text-[#4a566a]">{currentLesson.reflectionPrompt}</p>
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
                                    <button onMouseDown={e => { e.preventDefault(); formatText("justifyLeft"); }} className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors" title="Align left" aria-label="Align left"><span className="text-[10px]">≡</span></button>
                                    <button onMouseDown={e => { e.preventDefault(); formatText("justifyCenter"); }} className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors" title="Align center" aria-label="Align center"><span className="text-[10px]">≡</span></button>
                                    <button onMouseDown={e => { e.preventDefault(); formatText("justifyRight"); }} className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors" title="Align right" aria-label="Align right"><span className="text-[10px]">≡</span></button>
                                    <button onMouseDown={e => { e.preventDefault(); formatText("justifyFull"); }} className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors" title="Justify" aria-label="Justify"><span className="text-[10px]">≡</span></button>
                                  </div>
                                  <div className="px-1 h-4 border-[#16243d]/20" />
                                  <div className="flex items-center gap-1 px-1 py-1 rounded-lg border border-[#16243d]/15 bg-[#16243d]/5">
                                    <button onMouseDown={e => { e.preventDefault(); formatText("insertUnorderedList"); }} className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors" title="Bullet list" aria-label="Bullet list"><span className="font-mono text-[10px]">•</span></button>
                                    <button onMouseDown={e => { e.preventDefault(); formatText("insertOrderedList"); }} className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors" title="Numbered list" aria-label="Numbered list"><span className="font-mono text-[10px]">1.</span></button>
                                    <button onMouseDown={e => { e.preventDefault(); formatText("formatBlock", "blockquote"); }} className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors" title="Quote" aria-label="Quote"><span className="text-[10px] italic">"</span></button>
                                    <button onMouseDown={e => { e.preventDefault(); formatText("insertHorizontalRule"); }} className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors" title="Horizontal rule" aria-label="Horizontal rule"><span className="text-[10px]">—</span></button>
                                  </div>
                                  <div className="px-1 h-4 border-[#16243d]/20" />
                                  <button onMouseDown={e => { e.preventDefault(); formatText("removeFormat"); }} className="rounded border border-transparent px-2.5 py-1.5 text-xs font-black text-[#4a566a] hover:bg-[#16243d]/10 active:bg-[#16243d]/20 transition-colors" title="Clear formatting" aria-label="Clear formatting"><span className="text-[10px]">T×</span></button>
                                </div>
                                <div
                                  ref={reflectionRef}
                                  contentEditable
                                  suppressContentEditableWarning
                                  onBlur={() => {
                                    if (reflectionRef.current) {
                                      const html = reflectionRef.current.innerHTML;
                                      const words = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().split(/\s+/).filter(Boolean);
                                      const capped = words.length > MAX_REFLECTION_WORDS ? words.slice(0, MAX_REFLECTION_WORDS).join(" ") : words.join(" ");
                                      const finalHtml = capped || "";
                                      setReflectionText(finalHtml);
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
                                  <span className={`text-[10px] font-black uppercase tracking-[.12em] ${reflectionOverLimit ? "text-[#b80000]" : "text-[#4a566a]"}`}>
                                    {Math.min(reflectionWordCount, MAX_REFLECTION_WORDS)} / {MAX_REFLECTION_WORDS} words
                                  </span>
                                  {lastSavedAt && (
                                    <span className="text-[10px] font-black uppercase tracking-[.12em] text-[#8b5e14]">· Saved {lastSavedAt}</span>
                                  )}
                                </div>
                                <span className={`text-[10px] font-black uppercase tracking-[.12em] ${reflectionDraft.trim() && !reflectionOverLimit ? "text-[#16243d]" : "text-[#c9a34e]"}`}>
                                  {reflectionDraft.trim() && !reflectionOverLimit ? "Ready to complete" : "Reflection required"}
                                </span>
                              </div>
                              {!lessonComplete && (
                                <div className="mt-4 flex justify-end">
                                  <button
                                    onClick={() => handleLessonComplete(currentLesson, currentModuleIndex, currentLessonIndex)}
                                    disabled={completeLesson.isPending || !lessonAccessible || !reflectionDraft.trim()}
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

                      <div className="flex items-center justify-between gap-4">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={activeSectionIndex === 0}
                          onClick={() => setActiveSectionIndex(prev => Math.max(0, prev - 1))}
                          className="border-[#16243d]/20 text-[#5d4613] hover:border-[var(--brand)]"
                        >
                          <ChevronLeft className="h-4 w-4 mr-1" /> Previous section
                        </Button>
                        <span className="text-[10px] font-black uppercase tracking-[.12em] text-[#5d4613]">
                          Section {activeSectionIndex + 1} of {currentLesson.sections.length}
                        </span>
                        <Button
                          variant="primary"
                          size="sm"
                          disabled={activeSectionIndex >= currentLesson.sections.length - 1}
                          onClick={() => setActiveSectionIndex(prev => Math.min(currentLesson.sections.length - 1, prev + 1))}
                          className="border-[#c9a34e] bg-[#c9a34e] text-[#16243d] hover:bg-[#b2701e]"
                        >
                          Next section <ChevronRight className="h-4 w-4 ml-1" />
                        </Button>
                      </div>
                    </div>

                    {/* Module Quiz */}
                    {lessonComplete && currentLessonIndex === currentModule!.lessons.length - 1 && !quizPassed && (
                      <div className="mt-12 border-t border-[#16243d]/10 pt-8">
                        <h3 className="display text-xl text-[#16243d] mb-4 flex items-center gap-2">
                          <Brain className="h-5 w-5 text-[#c9a34e]" /> Module Quiz
                        </h3>
                        <p className="text-[#4a566a] mb-6">Complete the quiz to unlock the next module. Pass mark: 50%</p>
                        <ModuleQuiz
                          module={currentModule!}
                          moduleIndex={currentModuleIndex}
                          onSubmit={handleQuizSubmit}
                          isSubmitting={submitQuiz.isPending}
                        />
                      </div>
                    )}

                    {/* Navigation */}
                    <div className="mt-12 border-t border-[#16243d]/10 pt-8">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-4 text-xs font-black uppercase tracking-[.12em] text-[#5d4613]">
                          <span className="flex items-center gap-1"><Flame className="h-4 w-4 text-[#c9a34e]" /> {localProgress.streak} day streak</span>
                          <span className="flex items-center gap-1"><Trophy className="h-4 w-4 text-[#c9a34e]" /> {xp} XP</span>
                          <span className="flex items-center gap-1">
                            <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
                              <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
                            </svg>
                            {Math.floor(timerSeconds / 60)}:{String(timerSeconds % 60).padStart(2, "0")}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          {currentLessonIndex > 0 && (
                            <Link
                              href={`/portal/senior/mentorship?module=${currentModuleIndex}&lesson=${currentLessonIndex - 1}`}
                              className="inline-flex items-center gap-2 rounded-xl border border-[#16243d]/20 px-4 py-3 text-[10px] font-black uppercase tracking-[.12em] text-[#5d4613] transition-colors hover:border-[var(--brand)]"
                            >
                              <ChevronLeft className="h-4 w-4" /> Previous
                            </Link>
                          )}
                          {currentLessonIndex < currentModule!.lessons.length - 1 && isLessonAccessible(currentModuleIndex, currentLessonIndex + 1) && (
                            <Link
                              href={`/portal/senior/mentorship?module=${currentModuleIndex}&lesson=${currentLessonIndex + 1}`}
                              className="inline-flex items-center gap-2 rounded-xl border border-[#c9a34e] bg-[#c9a34e] px-5 py-3 text-[10px] font-black uppercase tracking-[.12em] text-[#16243d] shadow-lg transition-all hover:shadow-xl hover:bg-[#b2701e] active:scale-95"
                            >
                              Next <ChevronRight className="h-4 w-4" />
                            </Link>
                          )}
                          {currentLessonIndex === currentModule!.lessons.length - 1 && currentModuleIndex < modules.length - 1 && isModuleUnlocked(currentModuleIndex + 1) && (
                            <Link
                              href={`/portal/senior/mentorship?module=${currentModuleIndex + 1}&lesson=0`}
                              className="inline-flex items-center gap-2 rounded-xl border border-[#c9a34e] bg-[#c9a34e] px-5 py-3 text-[10px] font-black uppercase tracking-[.12em] text-[#16243d] shadow-lg transition-all hover:shadow-xl hover:bg-[#b2701e] active:scale-95"
                            >
                              Next Module <ChevronRight className="h-4 w-4" />
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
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

function ModuleQuiz({
  module,
  moduleIndex,
  onSubmit,
  isSubmitting,
}: {
  module: PreUniCourseModule;
  moduleIndex: number;
  onSubmit: (moduleIndex: number, answers: Record<string, number>) => Promise<void>;
  isSubmitting: boolean;
}) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState<number | null>(null);

  const handleOptionSelect = (questionId: string, optionIndex: number) => {
    setAnswers(prev => ({ ...prev, [questionId]: optionIndex }));
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length < module.quiz.length) {
      toast.error("Please answer all questions before submitting.");
      return;
    }
    setSubmitted(true);
    await onSubmit(moduleIndex, answers);
  };

  return (
    <Card className="p-6">
      <div className="space-y-6">
        {module.quiz.map((question, idx) => (
          <div key={question.id} className="rounded-xl border border-[#16243d]/15 bg-white/50 p-5">
            <p className="font-medium text-sm text-[#16243d] mb-4">{idx + 1}. {question.prompt}</p>
            <div className="space-y-2">
              {question.options.map((option, optIdx) => {
                const isSelected = answers[question.id] === optIdx;
                const isCorrect = question.correctOption === optIdx;
                const showResult = submitted && (isSelected || isCorrect);
                return (
                  <button
                    key={optIdx}
                    onClick={() => !submitted && handleOptionSelect(question.id, optIdx)}
                    disabled={submitted}
                    className={`w-full text-left p-4 rounded-lg border transition-colors ${
                      showResult
                        ? isCorrect
                          ? "border-[#2d6a4f] bg-[#2d6a4f]/10"
                          : isSelected
                            ? "border-[#c0392b] bg-[#c0392b]/10"
                            : "border-[#16243d]/10"
                        : isSelected
                          ? "border-[#c9a34e] bg-[#ead9ae]/40"
                          : "border-[#16243d]/10 hover:border-[#c9a34e] hover:bg-[#f7f3e8]/50"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`flex h-6 w-6 items-center justify-center rounded-full border shrink-0 ${
                        showResult
                          ? isCorrect
                            ? "border-[#2d6a4f] bg-[#2d6a4f] text-white"
                            : isSelected
                              ? "border-[#c0392b] bg-[#c0392b] text-white"
                              : "border-[#4a566a] bg-[#4a566a] text-white"
                          : isSelected
                            ? "border-[#c9a34e] bg-[#c9a34e] text-[#16243d]"
                            : "border-[#16243d]/20 text-[#4a566a]"
                      }`}>
                        {showResult && isCorrect ? <CheckCircle2 className="h-3 w-3" /> : String.fromCharCode(65 + optIdx)}
                      </span>
                      <span className="text-sm text-[#16243d]">{option}</span>
                    </div>
                  </button>
                );
              })}
            </div>
            {submitted && (
              <p className="mt-3 text-sm text-[#4a566a]">
                {question.explanation}
              </p>
            )}
          </div>
        ))}
        {!submitted ? (
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || Object.keys(answers).length < module.quiz.length}
            className="w-full bg-[#c9a34e] text-[#16243d] hover:bg-[#b2701e] py-3 text-lg font-semibold"
          >
            {isSubmitting ? "Submitting…" : "Submit Quiz"}
          </Button>
        ) : (
          <div className="text-center py-4">
            <p className={`text-lg font-bold ${score !== null && score >= 50 ? "text-[#2d6a4f]" : "text-[#c0392b]"}`}>
              {score !== null ? `Score: ${score}%` : "Quiz submitted!"}
            </p>
            {score !== null && score >= 50 && (
              <p className="text-sm text-[#2d6a4f] mt-1">Congratulations! You passed. The next module is now unlocked.</p>
            )}
            {score !== null && score < 50 && (
              <p className="text-sm text-[#c0392b] mt-1">Keep studying and try again. You need 50% to pass.</p>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}