/* Profound IQ — Course Introduction Page
 * Displays course overview, modules, pricing, and enrollment CTA
 */
import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  GraduationCap,
  Lock,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Star,
  Target,
  Users,
  Zap,
} from "lucide-react";
import { getCourseBySlug } from "@shared/courseCatalog";
import { getPreUniCourse } from "@shared/preUniversityMentorshipCourse";
import type { CourseDefinition } from "@shared/courseCatalog";
import { SeniorMilestoneStepper } from "@/components/SeniorMilestoneStepper";

const MODULE_ICONS: Record<number, any> = {
  0: GraduationCap,
  1: Award,
  2: Users,
  3: Star,
  4: Target,
  5: Zap,
  6: ShieldCheck,
};

function formatPrice(amount: number): string {
  return `KES ${amount.toLocaleString()}`;
}

function getPaymentStageLabel(stage: number): string {
  if (stage === 1) return "Stage 1 — Unlock Modules 1–2";
  if (stage === 2) return "Stage 2 — Unlock Modules 3–5";
  if (stage === 3) return "Stage 3 — Unlock Modules 6–7";
  return `Stage ${stage}`;
}

export default function CourseIntroduction() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [gating, setGating] = useState<{ ok: boolean; msg?: string } | null>(null);
  const [course, setCourse] = useState<CourseDefinition | null>(null);
  const [enrollment, setEnrollment] = useState<{ enrolled: boolean; enrollmentId?: number } | null>(null);

  const [location, navigate] = useLocation();
  // This page is specifically for the pre-university mentorship course
  const courseSlug = "pre-university-mentorship";

  // Load course data - use the detailed pre-university mentorship course
  useEffect(() => {
    const c = getPreUniCourse();
    if (c) {
      // Convert to CourseDefinition shape for compatibility
      setCourse({
        ...c,
        modules: c.modules as any, // The modules have more detailed lesson info
      } as CourseDefinition);
    } else {
      setCourse(null);
    }
  }, [courseSlug]);

  // Check enrollment status
  const courseState = trpc.course.state.useQuery(
    { courseSlug },
    { enabled: isAuthenticated && !!user, retry: false }
  );

  useEffect(() => {
    if (courseState.data) {
      const enr = courseState.data.find(r => r.enrollment.courseSlug === courseSlug);
      if (enr) {
        setEnrollment({ enrolled: true, enrollmentId: enr.enrollment.id });
      } else {
        setEnrollment({ enrolled: false });
      }
    } else if (!authLoading && isAuthenticated) {
      setEnrollment({ enrolled: false });
    }
  }, [courseState.data, authLoading, isAuthenticated]);

  // Enrollment mutation
  const enroll = trpc.preUniMentorship.enroll.useMutation({
    onSuccess: (data) => {
      toast.success(data.alreadyEnrolled ? "Already enrolled!" : "Enrolled successfully!");
      setEnrollment({ enrolled: true, enrollmentId: data.enrollmentId });
      setTimeout(() => {
        navigate("/portal/senior/mentorship", { replace: true });
      }, 1000);
    },
    onError: (err) => {
      toast.error(err.message || "Enrollment failed");
    },
  });

  const handleEnroll = () => {
    if (!isAuthenticated) {
      navigate("/auth?mode=login&returnTo=/portal/senior/mentorship", { replace: true });
      return;
    }
    enroll.mutate();
  };

  const handleContinue = () => {
    if (!isAuthenticated) {
      navigate("/auth?mode=login&returnTo=/portal/senior/mentorship", { replace: true });
      return;
    }
    navigate("/portal/senior/mentorship", { replace: true });
  };

  // Gating check
  useEffect(() => {
    if (courseState.data) {
      setGating({ ok: true });
    } else if (!authLoading && isAuthenticated) {
      setGating({ ok: false, msg: "Unable to load course state. Please try again." });
    } else if (!authLoading && !isAuthenticated) {
      setGating({ ok: true }); // Allow viewing without auth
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
            <h2 className="text-xl font-bold text-[#16243d] mb-2">Course Unavailable</h2>
            <p className="text-[#4a566a] mb-6">{gating.msg}</p>
            <Link href="/portal/senior" className="inline-flex items-center gap-2 text-sm font-semibold text-[#16243d] hover:text-[#c9a34e]">
              <ArrowLeft className="h-4 w-4" /> Back to Roadmap
            </Link>
          </Card>
        </main>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-[var(--bg)]">
        <main className="container mx-auto px-4 py-12 sm:px-6 max-w-2xl">
          <Card className="p-8 text-center">
            <ShieldAlert className="h-10 w-10 mx-auto text-[#c0392b] mb-4" />
            <h2 className="text-xl font-bold text-[#16243d] mb-2">Course Not Found</h2>
            <p className="text-[#4a566a] mb-6">The requested course could not be found.</p>
            <Link href="/portal/senior" className="inline-flex items-center gap-2 text-sm font-semibold text-[#16243d] hover:text-[#c9a34e]">
              <ArrowLeft className="h-4 w-4" /> Back to Roadmap
            </Link>
          </Card>
        </main>
      </div>
    );
  }

  const isEnrolled = enrollment?.enrolled ?? false;

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <SeniorMilestoneStepper />
      <header className="sticky top-0 z-40 bg-[var(--bg)]/95 backdrop-blur-sm border-b border-[#16243d]/10">
        <div className="container mx-auto px-4 py-3 sm:px-6 flex items-center justify-between">
          <Link href="/portal/senior" className="inline-flex items-center gap-2 text-sm text-[#16243d] hover:text-[#c9a34e]">
            <ArrowLeft className="h-4 w-4" /> Roadmap
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 sm:px-6 max-w-4xl">
        {/* Course Hero */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-4">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[#c9a34e]/40 bg-[#fffaf0] text-[10px] font-black uppercase tracking-[.1em] text-[#c9a34e]">
              <Award className="h-3 w-3" /> Certificate Programme
            </span>
            {course.skillLevel && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-[#16243d]/20 bg-[#f7f3e8]/50 text-[10px] font-black uppercase tracking-[.1em] text-[#4a566a]">
                {course.skillLevel}
              </span>
            )}
          </div>
          <h1 className="display text-4xl sm:text-5xl tracking-[-.04em] text-[#16243d] mb-4">{course.title}</h1>
          <p className="text-lg leading-7 text-[#4a566a] max-w-2xl mb-6">{course.strapline}</p>
          <p className="text-base leading-7 text-[#4a566a] max-w-2xl">{course.description}</p>
        </div>

        {/* Quick Stats */}
        <div className="grid gap-4 sm:grid-cols-4 mb-12">
          <div className="p-4 rounded-xl border border-[#16243d]/10 bg-white/50">
            <div className="flex items-center gap-2 mb-1">
              <BookOpen className="h-5 w-5 text-[#c9a34e]" />
              <span className="text-xs font-semibold text-[#4a566a]">Duration</span>
            </div>
            <p className="text-lg font-bold text-[#16243d]">{course.duration}</p>
          </div>
          <div className="p-4 rounded-xl border border-[#16243d]/10 bg-white/50">
            <div className="flex items-center gap-2 mb-1">
              <Users className="h-5 w-5 text-[#c9a34e]" />
              <span className="text-xs font-semibold text-[#4a566a]">Audience</span>
            </div>
            <p className="text-sm font-medium text-[#16243d]">{course.audience}</p>
          </div>
          <div className="p-4 rounded-xl border border-[#16243d]/10 bg-white/50">
            <div className="flex items-center gap-2 mb-1">
              <Award className="h-5 w-5 text-[#c9a34e]" />
              <span className="text-xs font-semibold text-[#4a566a]">Price</span>
            </div>
            <p className="text-lg font-bold text-[#16243d]">{formatPrice(course.priceKes)}</p>
            <p className="text-xs text-[#4a566a]">{course.stageAmountsKes.length} installments of {formatPrice(course.stageAmountsKes[0])}</p>
          </div>
          <div className="p-4 rounded-xl border border-[#16243d]/10 bg-white/50">
            <div className="flex items-center gap-2 mb-1">
              <ShieldCheck className="h-5 w-5 text-[#c9a34e]" />
              <span className="text-xs font-semibold text-[#4a566a]">Certificate</span>
            </div>
            <p className="text-sm font-medium text-[#16243d]">Upon completion</p>
            <p className="text-xs text-[#4a566a]">Verifiable digital certificate</p>
          </div>
        </div>

        {/* Outcomes */}
        <Card className="mb-12 p-6">
          <h2 className="text-xl font-bold text-[#16243d] mb-4 flex items-center gap-2">
            <Target className="h-5 w-5 text-[#c9a34e]" /> What You'll Achieve
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {course.outcomes.map((outcome, i) => (
              <li key={i} className="flex items-start gap-3 p-3 rounded-lg border border-[#16243d]/10 bg-white/50">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#c9a34e]/10 text-[#16243d] shrink-0">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <span className="text-sm text-[#16243d]">{outcome}</span>
              </li>
            ))}
          </ul>
        </Card>

        {/* Course Modules */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-[#16243d]">Course Modules</h2>
            <span className="text-sm text-[#4a566a]">{course.modules.length} modules · {course.modules.reduce((acc, m) => acc + m.lessons.length, 0)} lessons</span>
          </div>
          <div className="space-y-4">
            {course.modules.map((module, mi) => {
              const IconComponent = MODULE_ICONS[mi] ?? BookOpen;
              const isFree = mi === 0;
              return (
                <Card key={module.id} className="p-5 rounded-xl border border-[#16243d]/10 hover:border-[#c9a34e]/40 transition-colors">
                  <div className="flex items-start gap-4">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl shrink-0 ${isFree ? "bg-[#2d6a4f]/10 text-[#2d6a4f]" : "bg-[#c9a34e]/10 text-[#16243d]"}`}>
                      <IconComponent className="h-6 w-6" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-semibold text-[#c9a34e] uppercase tracking-wide">Module {mi + 1}</span>
                        {isFree && (
                          <Badge variant="secondary" className="text-[9px]">Free</Badge>
                        )}
                        {!isFree && (
                          <Badge variant="outline" className="text-[9px]">Requires payment</Badge>
                        )}
                      </div>
                      <h3 className="font-bold text-lg text-[#16243d] mb-1">{module.title}</h3>
                      <p className="text-sm text-[#4a566a] mb-3">{module.promise}</p>
                      <div className="flex flex-wrap gap-2">
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full border border-[#16243d]/10 text-[10px] font-bold uppercase tracking-[.1em] text-[#4a566a]">
                          <Clock className="h-3 w-3" /> {module.lessons.length} lessons
                        </span>
                        {module.quiz && (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full border border-[#c9a34e]/40 bg-[#fffaf0] text-[10px] font-bold uppercase tracking-[.1em] text-[#c9a34e]">
                            <Award className="h-3 w-3" /> Quiz included
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="hidden sm:block text-right">
                      <span className="text-sm font-bold text-[#16243d]">
                        {module.lessons.reduce((acc, l) => acc + l.durationMinutes, 0)} min
                      </span>
                    </div>
                  </div>
                  <details className="mt-4">
                    <summary className="cursor-pointer text-sm font-medium text-[#c9a34e] hover:text-[#b2701e] flex items-center gap-1">
                      <ChevronRight className="h-4 w-4" /> View lessons
                    </summary>
                    <div className="mt-3 space-y-2">
                      {module.lessons.map((lesson, li) => (
                        <div key={lesson.id} className="flex items-center justify-between p-3 rounded-lg border border-[#16243d]/10 bg-[#16243d]/5">
                          <div className="flex items-center gap-3">
                            <span className="text-[10px] font-bold text-[#c9a34e] w-6 text-center">{li + 1}</span>
                            <div>
                              <p className="font-medium text-sm text-[#16243d]">{lesson.title}</p>
                              <p className="text-[10px] text-[#4a566a]">{lesson.durationMinutes} min · {lesson.outcome}</p>
                            </div>
                          </div>
                          <span className="text-[10px] text-[#4a566a]">
                            <Clock className="h-3 w-3 inline" /> {lesson.durationMinutes} min
                          </span>
                        </div>
                      ))}
                    </div>
                  </details>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Payment Stages */}
        <Card className="mb-12 p-6">
          <h2 className="text-xl font-bold text-[#16243d] mb-4 flex items-center gap-2">
            <Award className="h-5 w-5 text-[#c9a34e]" /> Payment Plan
          </h2>
          <p className="text-sm text-[#4a566a] mb-4">Pay in {course.stageAmountsKes.length} equal installments. Each stage unlocks the next set of modules.</p>
          <div className="grid gap-3 sm:grid-cols-3">
            {course.stageAmountsKes.map((amount, i) => (
              <div key={i} className="p-4 rounded-lg border border-[#16243d]/10 bg-white/50">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-[#4a566a] uppercase tracking-wide">{getPaymentStageLabel(i + 1)}</span>
                  <span className="text-lg font-bold text-[#16243d]">{formatPrice(amount)}</span>
                </div>
                <p className="text-xs text-[#4a566a]">
                  {i === 0 ? "Unlocks Module 1 (Free) & Module 2" : i === 1 ? "Unlocks Modules 3, 4 & 5" : "Unlocks Modules 6 & 7 + Certificate"}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-4 p-3 rounded-lg border border-[#c9a34e]/30 bg-[#fffaf0]">
            <p className="text-sm text-[#c9a34e]"><strong>Total:</strong> {formatPrice(course.priceKes)}</p>
          </div>
        </Card>

        {/* CTA Section */}
        <div className="text-center py-8">
          {isEnrolled ? (
            <Button
              onClick={handleContinue}
              className="w-full sm:w-auto bg-[#c9a34e] text-[#16243d] hover:bg-[#b2701e] py-4 px-8 text-lg font-semibold"
              size="lg"
            >
              <ArrowRight className="h-5 w-5 mr-2" /> Continue Learning
            </Button>
          ) : (
            <Button
              onClick={handleEnroll}
              className="w-full sm:w-auto bg-[#16243d] text-white hover:bg-[#0f1a33] py-4 px-8 text-lg font-semibold"
              size="lg"
            >
              <Award className="h-5 w-5 mr-2" /> Enroll Now — {formatPrice(course.priceKes)}
            </Button>
          )}
          <p className="mt-4 text-sm text-[#4a566a]">
            {isEnrolled
              ? "Your progress will be saved. Pick up where you left off."
              : "First module is free. Payment required to unlock subsequent modules."}
          </p>
        </div>

        {/* Footer Navigation */}
        <div className="pt-6 border-t border-[#16243d]/10 flex items-center justify-between">
          <Link href="/portal/senior" className="inline-flex items-center gap-2 text-sm text-[#4a566a] hover:text-[#16243d] hover:underline transition-colors">
            <ArrowLeft className="h-4 w-4 rotate-180" /> Back to Roadmap
          </Link>
        </div>
      </main>
    </div>
  );
}