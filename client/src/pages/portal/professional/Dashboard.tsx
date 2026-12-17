/* Profound IQ — Professional Academy Dashboard (/portal/professional/dashboard)
 *
 * A modern, responsive dashboard for Professional Academy learners (working
 * professionals, managers, entrepreneurs). Built on the existing dashboard
 * design system (DashboardLayout, DashboardHero, StatCard, Section) and real
 * tRPC course data. Falls back to honest empty states when no data exists —
 * no invented statistics.
 */
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import {
  ArrowRight,
  BookOpen,
  BrainCircuit,
  Clock,
  GraduationCap,
  Layers,
  Lock,
  Play,
  Plus,
  Target,
  Trophy,
  Users,
  CheckCircle2,
  X,
} from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { courseCatalog } from "@shared/courseCatalog";
import { formatStageModuleRange } from "@shared/courseAccess";
import { requiredPaymentStageForModule } from "@shared/courseAccess";
import {
  mergeProfessionalMilestones,
  professionalMilestoneStatusLabel,
  professionalMilestoneLockReason,
  customMilestoneDef,
  categoryLabel,
  categoryIcon,
  customMilestoneIcon,
  type MergedProfessionalMilestone,
} from "@shared/professionalMilestones";
import DashboardLayout from "@/components/DashboardLayout";
import { DashboardHero } from "@/components/dashboard/DashboardHero";
import { Section } from "@/components/dashboard/Section";
import { StatCard } from "@/components/dashboard/StatCard";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";

interface CourseLessonProgress {
  lessonId: string;
  moduleId?: string;
  index?: number;
  lessonOrder?: number;
  completedAt: Date | null;
}

interface CourseStage {
  stage: number;
  paymentStatus: string;
  amountKes?: number;
}

interface CourseCertificate {
  certificateNumber: string;
  courseTitle?: string;
  createdAt: Date;
  emailedAt: Date | null;
}

interface EnrollmentState {
  enrollment: {
    id: number;
    courseSlug: string;
    userOpenId: string;
    updatedAt: Date;
  };
  lessons: CourseLessonProgress[];
  stages: CourseStage[];
  certificates: CourseCertificate[];
}

interface PaymentRow {
  id: number;
  enrollmentId: number;
  courseSlug: string;
  stage: number;
  amountKes: number;
  paymentStatus: string;
  paidAt: Date | null;
  transactionDate: Date;
}

interface SavedCourseRow {
  id: number;
  userOpenId: string;
  courseSlug: string;
  createdAt: Date;
}

interface AchievementData {
  badges: unknown[];
  earnedBadges: number;
  totalBadges: number;
  completedCourses: number;
}

function courseFor(slug: string) {
  return courseCatalog.find(c => c.slug === slug);
}

function progressOf(state: EnrollmentState) {
  const lessons = state.lessons ?? [];
  if (lessons.length === 0) return 0;
  const completed = lessons.filter(l => !!l.completedAt).length;
  return Math.round((completed / lessons.length) * 100);
}

function isFullyPaid(state: EnrollmentState) {
  const stages = state.stages ?? [];
  return stages.length > 0 && stages.every(s => s.paymentStatus === "paid");
}

function nextIncompleteLesson(state: EnrollmentState) {
  const lessons = (state.lessons ?? []).slice();
  lessons.sort((a, b) => {
    const aIdx = Number(a.lessonOrder ?? a.index ?? 0);
    const bIdx = Number(b.lessonOrder ?? b.index ?? 0);
    return aIdx - bIdx;
  });
  return lessons.find(l => !l.completedAt);
}

export default function ProfessionalDashboard() {
  const { user } = useAuth();

  const courseState = trpc.course.state.useQuery(undefined, {
    enabled: Boolean(user),
    retry: false,
  });
  const achievements = trpc.course.achievements.useQuery(undefined, {
    enabled: Boolean(user),
    retry: false,
  });
  const savedCourses = trpc.course.savedCoursesPage.useQuery(
    { page: 1, pageSize: 6 },
    { enabled: Boolean(user), retry: false }
  );
  const paymentHistory = trpc.course.paymentHistory.useQuery(
    { page: 1, pageSize: 5, sort: "date-desc" },
    { enabled: Boolean(user), retry: false }
  );

  const milestones = trpc.professionalMilestones.list.useQuery(undefined, {
    enabled: Boolean(user),
    retry: false,
  });
  const initializeMilestones = trpc.professionalMilestones.initialize.useMutation({
    onSuccess: () => {
      void milestones.refetch();
    },
  });
  const completeMilestone = trpc.professionalMilestones.complete.useMutation({
    onSuccess: () => {
      void milestones.refetch();
    },
  });
  const addCustomMilestone = trpc.professionalMilestones.addCustom.useMutation({
    onSuccess: () => {
      void milestones.refetch();
      setAddMilestoneOpen(false);
    },
  });
  const removeCustomMilestone = trpc.professionalMilestones.removeCustom.useMutation({
    onSuccess: () => {
      void milestones.refetch();
    },
  });

  // Initialize milestones on mount if not already done
  useEffect(() => {
    if (user && milestones.data?.totalMilestones === 0) {
      void initializeMilestones.mutateAsync();
    }
  }, [user, milestones.data?.totalMilestones, initializeMilestones]);

  const [addMilestoneOpen, setAddMilestoneOpen] = useState(false);
  const [selectedCourseForMilestone, setSelectedCourseForMilestone] = useState<
    string | null
  >(null);

  const professionalCourses = courseCatalog.filter(
    c => c.pathway === "professional"
  );

  const enrollments: EnrollmentState[] = (courseState.data ?? []) as EnrollmentState[];
  const paidEnrollments = enrollments.filter(isFullyPaid);
  const completedEnrollments = paidEnrollments.filter(e => progressOf(e) >= 100);
  const inProgressEnrollments = paidEnrollments.filter(
    e => progressOf(e) > 0 && progressOf(e) < 100
  );

  const resumeTarget = useMemo(() => {
    for (const e of inProgressEnrollments) {
      const lesson = nextIncompleteLesson(e);
      if (lesson) return { enrollment: e, lesson };
    }
    for (const e of paidEnrollments) {
      if (progressOf(e) === 0) {
        const lesson = nextIncompleteLesson(e);
        if (lesson) return { enrollment: e, lesson };
      }
    }
    return null;
  }, [inProgressEnrollments, paidEnrollments]);

  const allCertificates = enrollments.flatMap(e => e.certificates ?? []);
  const totalBadges =
    (achievements.data as AchievementData | undefined)?.totalBadges ?? 0;
  const completedCourses =
    (achievements.data as AchievementData | undefined)?.completedCourses ?? 0;

  return (
    <DashboardLayout role="user" title="Professional Dashboard">
      <main className="min-h-screen bg-[var(--bg)] px-4 py-8 text-[var(--fg)] sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">

          {/* Welcome hero */}
          <DashboardHero
            eyebrow="Professional Academy"
            title="Your professional dashboard"
            description="Track your courses, continue where you left off, and manage your professional development journey."
            showWelcome
            actions={
              <>
                <Button asChild size="sm" variant="brand">
                  <Link href="/courses">
                    <Layers size={15} aria-hidden="true" />
                    Browse courses
                  </Link>
                </Button>
                {resumeTarget && (
                  <Button
                    asChild
                    size="sm"
                    variant="outline"
                    className="ml-2"
                  >
                    <Link
                      href={`/courses/${resumeTarget.enrollment.enrollment.courseSlug}?module=${resumeTarget.lesson.moduleId ?? resumeTarget.lesson.lessonId}`}
                    >
                      <Play size={15} aria-hidden="true" />
                      Resume learning
                    </Link>
                  </Button>
                )}
              </>
            }
            stats={[
              {
                label: "Enrolled courses",
                value: enrollments.length,
                icon: <BookOpen size={18} />,
              },
              {
                label: "In progress",
                value: inProgressEnrollments.length,
                icon: <Clock size={18} />,
                trend:
                  inProgressEnrollments.length > 0
                    ? { value: 0, label: "active" }
                    : undefined,
              },
              {
                label: "Completed",
                value: completedEnrollments.length,
                icon: <Trophy size={18} />,
                trend:
                  completedEnrollments.length > 0
                    ? { value: 0, label: "finished" }
                    : undefined,
              },
              {
                label: "Certificates",
                value: allCertificates.length,
                icon: <GraduationCap size={18} />,
              },
            ]}
          />

          {/* Continue learning */}
          <Section
            id="continue-learning"
            eyebrow="Continue learning"
            title="Pick up where you left off"
            description="Resume your next lesson in an enrolled course."
            hidden={!resumeTarget}
            isEmpty={!resumeTarget}
            emptyMessage={
              "You have no in-progress courses. Explore the course catalogue to begin your next professional development programme."
            }
          >
            {resumeTarget && (
              <Card className="p-0">
                <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#16243d]/10 text-[var(--brand)]">
                    <BookOpen size={20} aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-black uppercase tracking-[.12em] text-[#5d4613]">
                      {courseFor(resumeTarget.enrollment.enrollment.courseSlug)?.category ?? "Professional"}
                    </p>
                    <h3 className="mt-1 font-serif text-xl font-bold tracking-tight text-[#16243d] leading-7">
                      {courseFor(resumeTarget.enrollment.enrollment.courseSlug)?.title ?? resumeTarget.enrollment.enrollment.courseSlug}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-[#4a566a]">
                      Resume your next lesson
                    </p>
                    <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#16243d]/10">
                      <div
                        className="h-full bg-gradient-to-r from-[#8b5e14] to-[#16243d] transition-all duration-500"
                        style={{ width: `${progressOf(resumeTarget.enrollment)}%` }}
                      />
                    </div>
                    <p className="mt-1 text-[11px] font-bold uppercase tracking-[.10em] text-[#4a566a]">
                      {progressOf(resumeTarget.enrollment)}% complete
                    </p>
                  </div>
                  <Link
                    href={`/courses/${resumeTarget.enrollment.enrollment.courseSlug}?module=${resumeTarget.lesson.moduleId ?? resumeTarget.lesson.lessonId}`}
                    className="ml-4 sm:ml-0 inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--brand)] bg-[#16243d] px-5 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[#f7f3e8] transition-all hover:bg-[#243c60] sm:min-w-[150px] sm:justify-center"
                  >
                    <Play size={13} aria-hidden="true" />
                    Resume lesson
                  </Link>
                </div>
              </Card>
            )}
          </Section>

          <Separator className="my-10" />

          {/* Enrolled courses */}
          <Section
            id="enrolled-courses"
            eyebrow="Enrolled courses"
            title="Your professional programmes"
            description="Manage enrolments, view payment stages, and access certificates."
            actions={
              <Button asChild size="sm" variant="outline">
                <Link href="/dashboard">
                  <ArrowRight size={14} aria-hidden="true" />
                  View all enrolments
                </Link>
              </Button>
            }
          >
            {enrollments.length === 0 ? (
              <div className="rounded-2xl border border-[#16243d]/15 bg-white p-12 sm:p-16 text-center">
                <Layers size={32} className="mx-auto mb-4 text-[#16243d]/10" aria-hidden="true" />
                <h3 className="font-serif text-2xl font-bold tracking-tight text-[#16243d]">
                  No enrolments yet
                </h3>
                <p className="mt-3 max-w-xs mx-auto text-sm leading-7 text-[#4a566a]">
                  You haven't enrolled in any courses. Browse the catalogue to
                  start building your professional capabilities.
                </p>
                <Button
                  asChild
                  className="mt-6 rounded-xl border border-[var(--brand)] bg-[#16243d] px-6 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[#f7f3e8] transition hover:bg-[#243c60]"
                >
                  <Link href="/courses">
                    <Layers size={15} aria-hidden="true" />
                    Browse courses
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {enrollments.map(enrollment => {
                  const course = courseFor(enrollment.enrollment.courseSlug);
                  if (!course) return null;
                  const pct = progressOf(enrollment);
                  const fullyPaid = isFullyPaid(enrollment);
                  const requiredStage = requiredPaymentStageForModule(
                    0,
                    course.modules.length
                  );
                  const stageRange =
                    requiredStage > 0
                      ? formatStageModuleRange(requiredStage, course.modules.length)
                      : "Free";
                  const certificate = (enrollment.certificates ?? [])[0];
                  return (
                    <Card key={enrollment.enrollment.id} className="p-5 hover:shadow-md transition-colors">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                        <div className="min-w-0 flex-1">
                          <span
                            className="inline-flex items-center gap-1 rounded-full border border-[#16243d]/20 bg-[#fffaf0] px-2.5 py-0.5 text-[11px] font-black uppercase tracking-[.08em] text-[#16243d]"
                          >
                            {course.skillLevel}
                          </span>
                          <span className="ml-auto inline-flex items-center gap-1 rounded-full border border-[#16243d]/20 bg-[#fffaf0] px-2.5 py-0.5 text-[11px] font-black uppercase tracking-[.08em] text-[var(--brand)]">
                            KES {course.priceKes.toLocaleString()}
                          </span>
                        </div>
                        <Badge
                          variant={fullyPaid ? "default" : "secondary"}
                          className="text-[9px] font-black uppercase tracking-[.08em]"
                        >
                          {fullyPaid ? "Access granted" : `Pay stage ${stageRange}`}
                        </Badge>
                      </div>
                      <h4 className="font-serif text-lg font-bold tracking-tight text-[#16243d] leading-7 sm:text-base">
                        {course.title}
                      </h4>
                      <p className="mt-2 text-sm leading-7 text-[#4a566a]">
                        {course.strapline ?? "Professional development course"}
                      </p>
                      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#16243d]/10">
                        <div
                          className="h-full bg-[#8b5e14] transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="mt-2 flex items-center justify-between text-[11px] font-bold uppercase tracking-[.10em] text-[#4a566a]">
                        <span>{pct}% complete</span>
                        <span>
                          {certificate ? "Certificate issued" : fullyPaid ? "In progress" : "Locked"}
                        </span>
                      </div>
                      <div className="mt-4 flex items-center gap-2">
                        <Link
                          href={`/courses/${course.slug}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#16243d]/15 px-3 py-2 text-[11px] font-bold uppercase tracking-[.10em] text-[#16243d] transition hover:bg-[#f7f3e8]"
                        >
                          <ArrowRight size={13} aria-hidden="true" />
                          Open course
                        </Link>
                        {certificate && (
                          <Button asChild size="sm" variant="outline" className="px-2.5 py-2 text-[11px] font-black">
                            <Link href="/careerpath/certificate">
                              <GraduationCap size={13} aria-hidden="true" />
                              Certificate
                            </Link>
                          </Button>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </Section>

          <Separator className="my-10" />

          {/* Professional achievements */}
          <Section
            id="achievements"
            eyebrow="Professional achievements"
            title="Badges and milestones"
            description="Recognition for completed courses and assessments."
            actions={
              <Button asChild size="sm" variant="outline">
                <Link href="/dashboard">
                  <ArrowRight size={14} aria-hidden="true" />
                  View all certificates
                </Link>
              </Button>
            }
          >
            {allCertificates.length === 0 && totalBadges === 0 && completedCourses === 0 ? (
              <div className="rounded-2xl border border-[#16243d]/15 bg-white p-12 sm:p-16 text-center">
                <Trophy size={32} className="mx-auto mb-4 text-[#16243d]/10" aria-hidden="true" />
                <h3 className="font-serif text-2xl font-bold tracking-tight text-[#16243d]">
                  No achievements yet
                </h3>
                <p className="mt-3 max-w-xs mx-auto text-sm leading-7 text-[#4a566a]">
                  Complete a course and pass its assessments to earn a
                  professional certificate and badges here.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {allCertificates.map(cert => (
                  <Card key={cert.certificateNumber} className="p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <GraduationCap size={18} className="text-[var(--brand)]" aria-hidden="true" />
                      <span className="text-[11px] font-black uppercase tracking-[.10em] text-[#5d4613]">
                        Certificate
                      </span>
                    </div>
                    <h4 className="font-serif text-lg font-bold tracking-tight text-[#16243d] leading-7">
                      {cert.courseTitle ?? "Professional course"}
                    </h4>
                    <p className="mt-1 text-sm leading-6 text-[#4a566a]">
                      Issued{" "}
                      {new Date(cert.emailedAt ?? cert.createdAt).toLocaleDateString(undefined, {
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                    <p className="mt-3 text-[11px] font-bold uppercase tracking-[.10em] text-[#4a566a]">
                      Reference: {cert.certificateNumber}
                    </p>
                  </Card>
                ))}
                {totalBadges > 0 && (
                  <Card className="p-5 bg-[#ead9ae]/40 border-[#16243d]/15">
                    <div className="flex items-center gap-3 mb-3">
                      <Trophy size={18} className="text-[#8b5e14]" aria-hidden="true" />
                      <span className="text-[11px] font-black uppercase tracking-[.10em] text-[#5d4613]">
                        Badges earned
                      </span>
                    </div>
                    <h4 className="font-serif text-lg font-bold tracking-tight text-[#16243d] leading-7">
                      {totalBadges}
                    </h4>
                    <p className="mt-1 text-sm leading-6 text-[#4a566a]">
                      {completedCourses} course{completedCourses === 1 ? "" : "s"} completed
                    </p>
                  </Card>
                )}
              </div>
            )}
          </Section>

          {/* Professional milestones */}
          <Section
            id="professional-milestones"
            eyebrow="Personalized milestones"
            title="Your development milestones"
            description="Track your progress across courses, psychometrics, and consulting. Milestones unlock sequentially after completing your assessment."
            actions={
              <>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setAddMilestoneOpen(true)}
                  disabled={!milestones.data || milestones.data.totalMilestones === 0}
                >
                  <Plus size={14} aria-hidden="true" />
                  Add milestone
                </Button>
              </>
            }
          >
            {milestones.isLoading ? (
              <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--brand)] border-t-transparent" />
                <p className="text-xs font-semibold text-[var(--muted-foreground)]">
                  Loading milestones…
                </p>
              </div>
            ) : milestones.data?.milestones.length === 0 ? (
              <div className="rounded-2xl border border-[#16243d]/15 bg-white p-12 sm:p-16 text-center">
                <Target size={32} className="mx-auto mb-4 text-[#16243d]/10" aria-hidden="true" />
                <h3 className="font-serif text-2xl font-bold tracking-tight text-[#16243d]">
                  Initialize milestones
                </h3>
                <p className="mt-3 max-w-xs mx-auto text-sm leading-7 text-[#4a566a]">
                  Complete your assessment to unlock personalized development
                  milestones.
                </p>
                <Button
                  asChild
                  className="mt-6 rounded-xl border border-[var(--brand)] bg-[#16243d] px-6 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[#f7f3e8] transition hover:bg-[#243c60]"
                >
                  <Link href="/assessment">
                    <Target size={15} aria-hidden="true" />
                    Take assessment
                  </Link>
                </Button>
              </div>
            ) : (
              <>
                <div className="mb-6 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-[var(--brand-muted)] flex items-center justify-center">
                      <Trophy size={16} className="text-[var(--brand)]" />
                    </div>
                    <div>
                      <p className="text-[11px] font-black uppercase tracking-[.12em] text-[var(--muted-foreground)]">
                        Overall progress
                      </p>
                      <p className="text-xl font-bold text-[var(--foreground)]">
                        {(milestones.data?.progressPct ?? 0)}%
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-bold uppercase tracking-[.10em] text-[var(--muted-foreground)]">
                    {(milestones.data?.completedCount ?? 0)} of {(milestones.data?.totalMilestones ?? 0)}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#16243d]/10 mb-8">
                  <div
                    className="h-full bg-gradient-to-r from-[#8b5e14] to-[#16243d] transition-all duration-500"
                    style={{ width: `${milestones.data?.progressPct ?? 0}%` }}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {milestones.data?.milestones.map((m: MergedProfessionalMilestone) => {
                    const isLocked = m.status === "locked";
                    const isCompleted = m.status === "completed";
                    const isCustom = m.isCustom;
                    return (
                      <Card
                        key={m.id}
                        className={`p-5 transition-all hover:border-[var(--brand)]/40 ${
                          isCompleted
                            ? "border-[var(--brand)]/40 bg-[#ead9ae]/40"
                            : isLocked
                            ? "border-[#16243d]/10 bg-[#16243d]/5 opacity-60 cursor-not-allowed"
                            : "border-[var(--brand)]/40 bg-white/70 hover:border-[var(--brand)]/50 hover:shadow-md"
                        }`}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--brand)]/10 text-[var(--brand)]">
                            {isCustom ? customMilestoneIcon(m.sourceType ?? "course") : categoryIcon(m.category)}
                          </div>
                          {isCompleted ? (
                            <CheckCircle2 size={16} className="text-[var(--brand)]" />
                          ) : (
                            <Lock size={16} className="text-[var(--muted-foreground)]" />
                          )}
                          {isCustom && !isCompleted && !isLocked && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                void removeCustomMilestone.mutateAsync({
                                  milestone: m.id,
                                });
                              }}
                              className="rounded-full hover:bg-[#16243d]/10 p-1 text-[var(--muted-foreground)] hover:text-[#c0392b] transition-colors"
                              aria-label="Remove milestone"
                            >
                              <X size={12} />
                            </button>
                          )}
                        </div>
                        <div className="mb-2">
                          <span
                            className="text-[10px] font-black uppercase tracking-[.12em] text-[var(--muted-foreground)]"
                          >
                            {categoryLabel(m.category)}
                          </span>
                          <h4
                            className={`mt-1 font-serif text-lg font-bold tracking-tight leading-7 ${
                              isCompleted ? "text-[#8b5e14]" : "text-[#16243d]"
                            }`}
                          >
                            {m.title}
                          </h4>
                          {isCustom && (
                            <p className="text-[10px] font-black uppercase tracking-[.10em] text-[var(--muted-foreground)] mt-1">
                              Custom milestone
                            </p>
                          )}
                        </div>
                        <p className="text-xs leading-6 text-[var(--muted-foreground)] mb-3">
                          {m.description}
                        </p>
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase tracking-[.08em] ${
                              isCompleted
                                ? "bg-[var(--brand)]/20 border border-[var(--brand)]/40 text-[#8b5e14]"
                                : isLocked
                                ? "bg-[#16243d]/10 border border-[#16243d]/20 text-[#4a566a]"
                                : "bg-white border border-[var(--brand)]/40 text-[var(--brand)]"
                            }`}
                          >
                            {professionalMilestoneStatusLabel(m.status)}
                          </span>
                          {!isLocked && !isCompleted && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                void completeMilestone.mutateAsync({
                                  milestone: m.id,
                                });
                              }}
                              className="px-2.5 py-1.5 text-[10px] font-black"
                            >
                              Mark complete
                            </Button>
                          )}
                        </div>
                        {isLocked && (
                          <p className="mt-2 text-[10px] text-[var(--muted-foreground)]">
                            {professionalMilestoneLockReason(
                              milestones.data?.milestones ?? [],
                              m
                            )}
                          </p>
                        )}
                      </Card>
                    );
                  })}
                </div>
              </>
            )}
          </Section>

          <Separator className="my-10" />

          {/* Recommended courses */}
          <Section
            id="recommended"
            eyebrow="Recommended for you"
            title="Continue your development"
            description="Courses saved to your profile appear here."
          >
            {savedCourses.isError ? (
              <p className="text-sm text-[#4a566a]">Recommendations unavailable at the moment.</p>
            ) : (savedCourses.data?.rows ?? []).length === 0 ? (
              <div className="rounded-2xl border border-[#16243d]/15 bg-white p-12 sm:p-16 text-center">
                <Layers size={32} className="mx-auto mb-4 text-[#16243d]/10" aria-hidden="true" />
                <h3 className="font-serif text-2xl font-bold tracking-tight text-[#16243d]">
                  No saved courses
                </h3>
                <p className="mt-3 max-w-xs mx-auto text-sm leading-7 text-[#4a566a]">
                  Save courses from the catalogue to receive personalised
                  recommendations here.
                </p>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {(savedCourses.data?.rows ?? []).map((row: SavedCourseRow) => {
                  const course = courseFor(row.courseSlug);
                  if (!course) return null;
                  return (
                    <Card key={course.slug} className="p-5 hover:shadow-md transition-colors">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-[11px] font-black uppercase tracking-[.08em] text-[var(--brand)]">
                          {course.category}
                        </span>
                        <span className="ml-auto inline-flex items-center gap-1 rounded-full border border-[#16243d]/20 bg-[#fffaf0] px-2.5 py-0.5 text-[11px] font-black uppercase tracking-[.08em] text-[var(--brand)]">
                          {course.skillLevel}
                        </span>
                      </div>
                      <h4 className="font-serif text-lg font-bold tracking-tight text-[#16243d] leading-7 sm:text-base">
                        {course.title}
                      </h4>
                      <p className="mt-2 text-sm leading-7 text-[#4a566a]">
                        {course.strapline ?? "Professional development course"}
                      </p>
                      <p className="mt-auto text-[11px] font-bold text-[#16243d] leading-6">
                        KES {course.priceKes.toLocaleString()}
                      </p>
                      <Link
                        href={`/courses/${course.slug}`}
                        className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-[#16243d]/15 px-3 py-2 text-[11px] font-bold uppercase tracking-[.10em] text-[#16243d] transition hover:bg-[#f7f3e8]"
                      >
                        <ArrowRight size={13} aria-hidden="true" />
                        Explore course
                      </Link>
                    </Card>
                  );
                })}
              </div>
            )}
          </Section>

          {/* Recent payments */}
          <Section
            id="payments"
            eyebrow="Enrollment payments"
            title="Payment history"
            description="Recent stage payments for your enrolled courses."
          >
            {paymentHistory.isError ? (
              <p className="text-sm text-[#4a566a]">Payment history unavailable at the moment.</p>
            ) : (paymentHistory.data?.rows ?? []).length === 0 ? (
              <p className="text-sm text-[#4a566a]">No recent payments.</p>
            ) : (
              <div className="overflow-x-auto border border-[#16243d]/15 rounded-2xl">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#16243d]/10 bg-[#f7f3e8]/40">
                      <th className="px-4 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[#4a566a]">
                        Course
                      </th>
                      <th className="px-4 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[#4a566a]">
                        Stage
                      </th>
                      <th className="px-4 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[#4a566a]">
                        Status
                      </th>
                      <th className="px-4 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[#4a566a]">
                        Amount
                      </th>
                      <th className="px-4 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[#4a566a]">
                        Date
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#16243d]/10">
                    {(paymentHistory.data?.rows ?? []).map((payment: PaymentRow) => {
                      const course = courseFor(payment.courseSlug);
                      return (
                        <tr key={payment.id}>
                          <td className="px-4 py-3 font-semibold text-[#16243d]">
                            {course?.title ?? payment.courseSlug}
                          </td>
                          <td className="px-4 py-3 text-[#4a566a]">
                            Stage {payment.stage}
                          </td>
                          <td className="px-4 py-3">
                            <Badge
                              variant={
                                payment.paymentStatus === "paid"
                                  ? "default"
                                  : payment.paymentStatus === "failed"
                                    ? "destructive"
                                    : "secondary"
                              }
                              className="text-[9px] font-black uppercase tracking-[.08em]"
                            >
                              {payment.paymentStatus}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-[#4a566a]">
                            KES {payment.amountKes.toLocaleString()}
                          </td>
                          <td className="px-4 py-3 text-[#4a566a]">
                            {new Date(payment.paidAt ?? payment.transactionDate).toLocaleDateString()}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </Section>

        </div>
      </main>

      {/* Add Milestone Dialog */}
      <Dialog open={addMilestoneOpen} onOpenChange={setAddMilestoneOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add milestone</DialogTitle>
            <DialogDescription>
              Select a course to add as a personalized milestone.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {professionalCourses.length === 0 ? (
              <p className="text-sm text-[var(--muted-foreground)]">
                No professional courses available to add.
              </p>
            ) : (
              professionalCourses.map(course => {
                const alreadyAdded = milestones.data?.milestones.some(
                  m => m.isCustom && m.sourceSlug === course.slug
                );
                return (
                  <Button
                    key={course.slug}
                    onClick={() => {
                      void addCustomMilestone.mutateAsync({
                        category: "courses",
                        title: course.title,
                        shortLabel: course.title,
                        description: course.strapline ?? course.description,
                        route: `/courses/${course.slug}`,
                        sourceType: "course",
                        sourceSlug: course.slug,
                      });
                      setSelectedCourseForMilestone(null);
                    }}
                    disabled={alreadyAdded}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left border rounded-lg transition-colors ${
                      alreadyAdded
                        ? "border-[#16243d]/15 bg-[#16243d]/5 text-[#4a566a] cursor-not-allowed"
                        : "border-[var(--border)] bg-white hover:border-[var(--brand)] hover:bg-[#f7f3e8]"
                    }`}
                  >
                    <div className="flex-1">
                      <p className="font-semibold text-[var(--foreground)]">
                        {course.title}
                      </p>
                      <p className="text-[10px] text-[var(--muted-foreground)]">
                        {course.strapline ?? course.description}
                      </p>
                    </div>
                    {alreadyAdded ? (
                      <span className="text-[var(--brand)] font-bold">
                        Added
                      </span>
                    ) : (
                      <Plus size={14} className="text-[var(--brand)]" />
                    )}
                  </Button>
                );
              })
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddMilestoneOpen(false)}>
              Cancel
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </DashboardLayout>
  );
}

