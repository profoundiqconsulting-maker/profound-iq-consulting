/* Profound IQ — Senior Portal UniPath dashboard home (/portal/senior).
   Registry-driven (shared/unipathMilestones) via unipath.getHome.
   Sequential timeline: completed → paid → up-next (active) → available →
   locked (with the prerequisite named). No auto-redirect: this page IS the
   dashboard; ?view=roadmap (legacy links) scrolls to the roadmap timeline. */
import { useEffect } from "react";
import { Link } from "wouter";
import {
  ArrowRight,
  Award,
  BookOpen,
  Brain,
  Calculator,
  CheckCircle2,
  FileText,
  GraduationCap,
  Lock,
  Play,
  University,
} from "lucide-react";
import { UniPathShell } from "@/components/UniPathShell";
import { ExploreCourseCard } from "@/components/ExploreCourseCard";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useUnipathState } from "@/lib/useUnipathState";
import { useExploreCourses } from "@/lib/useExploreCourses";
import { featuredExploreCourses } from "@shared/seniorCourseExplore";
import {
  unipathMilestoneById,
  type MergedUnipathMilestone,
} from "@shared/unipathMilestones";
import { cn } from "@/lib/utils";

const ICONS: Record<number, typeof BookOpen> = {
  1: BookOpen,
  2: Calculator,
  3: GraduationCap,
  4: Brain,
  5: University,
  6: FileText,
  7: Award,
};

function statusChip(milestone: MergedUnipathMilestone, isNext: boolean) {
  if (milestone.status === "completed") {
    return (
      <Badge className="bg-[#2d6a4f] text-white">
        <CheckCircle2 className="mr-1 h-3 w-3" aria-hidden="true" /> Completed
      </Badge>
    );
  }
  if (milestone.status === "paid") {
    return <Badge className="bg-[#8b5e14] text-white">Paid — in progress</Badge>;
  }
  if (milestone.status === "locked") {
    return (
      <Badge variant="secondary" className="bg-[#16243d]/10 text-[#4a566a]">
        <Lock className="mr-1 h-3 w-3" aria-hidden="true" /> Locked
      </Badge>
    );
  }
  return (
    <Badge className="bg-[#16243d] text-white">
      {isNext ? "Up next" : "Available"}
    </Badge>
  );
}

function MilestoneTimelineItem({
  milestone,
  isNext,
  isLast,
}: {
  milestone: MergedUnipathMilestone;
  isNext: boolean;
  isLast: boolean;
}) {
  const Icon = ICONS[milestone.id] ?? BookOpen;
  const locked = milestone.status === "locked";
  const completed = milestone.status === "completed";
  const previous = unipathMilestoneById(milestone.id - 1);
  const priceLabel =
    milestone.priceKes > 0
      ? `KES ${milestone.priceKes.toLocaleString()}`
      : "Free";

  const ctaLabel = completed
    ? "Revisit"
    : milestone.status === "paid"
      ? "Continue"
      : isNext
        ? (milestone.id === 1 ? "Start now" : "Start milestone")
        : "Open milestone";

  const card = (
    <Card
      className={cn(
        "h-full p-5",
        locked && "border-dashed bg-[#16243d]/[0.03] opacity-80",
        isNext && !locked && "border-[#c9a34e] ring-1 ring-[#c9a34e]/60",
        !locked && !isNext && "hover:border-[#c9a34e]/60"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#c9a34e]/15 text-[#16243d]">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <h3 className="font-bold text-[#16243d]">
            {milestone.id}. {milestone.title}
          </h3>
        </div>
        {statusChip(milestone, isNext)}
      </div>
      <p className="mt-2 text-sm text-[#4a566a]">{milestone.description}</p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#4a566a]">{priceLabel}</span>
        {!locked && (
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#16243d]">
            {ctaLabel} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </span>
        )}
      </div>
      {locked && previous && (
        <p className="mt-3 text-xs text-[#4a566a]">
          Complete{" "}
          <Link
            href={previous.route}
            className="font-semibold text-[#16243d] underline underline-offset-2 hover:text-[#8b5e14] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e] rounded-sm"
          >
            {previous.title}
          </Link>{" "}
          to unlock this milestone.
        </p>
      )}
    </Card>
  );

  return (
    <li className="relative flex gap-4 pb-6 last:pb-0">
      {!isLast && (
        <span
          aria-hidden="true"
          className={cn(
            "absolute left-5 top-11 h-[calc(100%-2.75rem)] w-0.5 -translate-x-1/2",
            completed ? "bg-[#c9a34e]" : "bg-[#16243d]/15"
          )}
        />
      )}
      <span
        aria-hidden="true"
        className={cn(
          "relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold",
          completed && "border-[#c9a34e] bg-[#c9a34e] text-white",
          isNext && !completed && "border-[#16243d] bg-[#16243d] text-white ring-4 ring-[#c9a34e]/40",
          !completed && !isNext && locked && "border-[#16243d]/20 bg-white text-[#4a566a]",
          !completed && !isNext && !locked && "border-[#16243d]/40 bg-white text-[#16243d]"
        )}
      >
        {completed ? (
          <CheckCircle2 className="h-5 w-5" />
        ) : locked ? (
          <Lock className="h-4 w-4" />
        ) : (
          milestone.id
        )}
      </span>
      <div className="min-w-0 flex-1">
        {locked ? (
          <div aria-disabled="true">{card}</div>
        ) : (
          <Link
            href={milestone.route}
            aria-current={isNext ? "step" : undefined}
            className="block rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e]"
          >
            {card}
          </Link>
        )}
      </div>
    </li>
  );
}

export default function UniPathRoadmap() {
  const {
    user,
    isLoading,
    isError,
    milestones,
    nextMilestone,
    completedCount,
    progressPct,
    psychometricLatest,
    mentorship,
    refetch,
  } = useUnipathState();
  const explore = useExploreCourses();

  const displayName = user?.name || "Student";
  const featured = featuredExploreCourses(explore.courses, 3);

  // Legacy ?view=roadmap links land on the roadmap timeline.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("view") !== "roadmap") return;
    document.getElementById("roadmap-milestones")?.scrollIntoView({ block: "start" });
  }, [isLoading]);

  return (
    <UniPathShell
      title="UniPath Dashboard"
      subtitle={
        user
          ? `Welcome back, ${displayName}. Work through the milestones in order — each one unlocks the next.`
          : "Your seven-step route to university. Sign in to track progress and unlock each milestone in order."
      }
    >
      {user && isLoading ? (
        <div className="flex items-center justify-center py-16" role="status" aria-label="Loading your UniPath progress">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#c9a34e]" />
        </div>
      ) : isError ? (
        <Card className="p-6">
          <h2 className="font-bold text-[#16243d]">We couldn’t load your progress</h2>
          <p className="mt-1 text-sm text-[#4a566a]">Your milestones are safe — this is usually a temporary connection issue.</p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-[#16243d] px-4 text-sm font-semibold text-white hover:bg-[#16243d]/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e]"
          >
            Try again
          </button>
        </Card>
      ) : (
        <>
          {user && nextMilestone && (
            <Card className="mb-6 flex flex-col gap-4 border-[#c9a34e]/50 bg-[#fbf6ea] p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#c9a34e] text-white">
                  <Play className="ml-0.5 h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-bold text-[#16243d]">
                    {completedCount === 0 ? "Start" : "Continue"}: Milestone {nextMilestone.id} — {nextMilestone.title}
                  </p>
                  <p className="text-sm text-[#4a566a]">
                    {completedCount} of {milestones.length} completed · {progressPct}%
                  </p>
                </div>
              </div>
              <Link
                href={nextMilestone.route}
                className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg bg-[#c9a34e] px-4 text-sm font-semibold text-[#16243d] hover:bg-[#b2701e] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16243d]"
              >
                {completedCount === 0 ? "Start now" : "Resume"}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Card>
          )}

          {user && completedCount === milestones.length && milestones.length > 0 && (
            <Card className="mb-6 border-[#2d6a4f]/30 bg-[#2d6a4f]/10 p-5">
              <p className="flex items-center gap-2 font-bold text-[#16243d]">
                <CheckCircle2 className="h-5 w-5 text-[#2d6a4f]" aria-hidden="true" />
                All seven milestones completed — well done.
              </p>
              <p className="mt-1 text-sm text-[#4a566a]">
                Revisit any step below, or review your reports and analytics.
              </p>
            </Card>
          )}

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
            <section id="roadmap-milestones" aria-labelledby="roadmap-heading" className="scroll-mt-24">
              <h2 id="roadmap-heading" className="mb-4 text-xl font-bold text-[#16243d]">
                Your roadmap
              </h2>
              <ol className="list-none p-0">
                {milestones.map((milestone, index) => (
                  <MilestoneTimelineItem
                    key={milestone.id}
                    milestone={milestone}
                    isNext={milestone.id === nextMilestone?.id}
                    isLast={index === milestones.length - 1}
                  />
                ))}
              </ol>
            </section>

            <aside className="space-y-4 lg:sticky lg:top-24" aria-label="Your progress summary">
              <Card className="p-5">
                <h2 className="font-bold text-[#16243d]">At a glance</h2>
                <Progress value={progressPct} className="mt-3 h-2" aria-label={`Overall UniPath progress ${progressPct} percent`} />
                <p className="mt-2 text-sm text-[#4a566a]">
                  {completedCount} of {milestones.length} milestones completed ({progressPct}%)
                </p>
                {nextMilestone ? (
                  <p className="mt-1 text-sm text-[#4a566a]">
                    Next: <span className="font-semibold text-[#16243d]">{nextMilestone.title}</span>
                  </p>
                ) : (
                  <p className="mt-1 text-sm text-[#4a566a]">Roadmap complete.</p>
                )}
                <Link
                  href="/portal/senior/analytics"
                  className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[#16243d] underline underline-offset-4 hover:text-[#8b5e14] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e] rounded-sm"
                >
                  Reports &amp; analytics <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Card>

              <Card className="p-5">
                <h2 className="font-bold text-[#16243d]">Latest psychometric result</h2>
                {psychometricLatest ? (
                  <p className="mt-2 text-sm text-[#4a566a]">
                    {psychometricLatest.title || "Psychometric assessment"}
                    {psychometricLatest.overallBand ? ` — ${psychometricLatest.overallBand}` : ""}
                    {typeof psychometricLatest.overallScore === "number"
                      ? ` · Overall score ${psychometricLatest.overallScore}`
                      : ""}
                  </p>
                ) : (
                  <p className="mt-2 text-sm text-[#4a566a]">
                    No paid psychometric report yet. Milestone 4 unlocks your full assessment.
                  </p>
                )}
              </Card>

              <Card className="p-5">
                <h2 className="font-bold text-[#16243d]">Mentorship course progress</h2>
                {mentorship.enrolled ? (
                  <>
                    <Progress value={mentorship.pct} className="mt-3 h-2" aria-label={`Mentorship course progress ${mentorship.pct} percent`} />
                    <p className="mt-2 text-sm text-[#4a566a]">
                      {mentorship.completedLessons} of {mentorship.totalLessons} lessons completed ({mentorship.pct}%)
                    </p>
                    <Link
                      href="/courses/pre-university-mentorship?workspace=1"
                      className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[#16243d] underline underline-offset-4 hover:text-[#8b5e14] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e] rounded-sm"
                    >
                      Open course workspace <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </>
                ) : (
                  <p className="mt-2 text-sm text-[#4a566a]">
                    Not enrolled yet. The Mentorship Course is Milestone 7 — unlock it after Reports &amp; Analytics.
                  </p>
                )}
              </Card>
            </aside>
          </div>

          <section aria-labelledby="explore-heading" className="mt-10">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 id="explore-heading" className="text-xl font-bold text-[#16243d]">
                  Explore more courses
                </h2>
                <p className="mt-1 text-sm text-[#4a566a]">
                  Go further with courses from the full Profound IQ catalog.
                </p>
              </div>
              <Link
                href="/portal/senior/courses"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[#16243d]/20 bg-white px-4 text-sm font-semibold text-[#16243d] hover:bg-[#f7f3e8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e]"
              >
                Browse all courses <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            {explore.isLoading ? (
              <>
                <span className="sr-only" role="status">Loading courses…</span>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
                  {[0, 1, 2].map(i => (
                    <div key={i} className="h-72 animate-pulse rounded-xl bg-[#16243d]/10" />
                  ))}
                </div>
              </>
            ) : explore.isError ? (
              <p className="text-sm text-[#4a566a]">
                Courses couldn’t be loaded right now —{" "}
                <Link href="/courses" className="font-semibold text-[#16243d] underline underline-offset-2">open the full catalog</Link>.
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {featured.map(course => (
                  <ExploreCourseCard key={course.slug} course={course} />
                ))}
              </div>
            )}
          </section>

          {!user && (
            <Card className="mt-8 p-6 text-center">
              <h2 className="font-bold text-[#16243d]">Sign in to start Milestone 1</h2>
              <p className="mx-auto mt-1 max-w-md text-sm text-[#4a566a]">
                Track each step, save your cluster points and psychometric results, and unlock the Mentorship Course when you’re ready.
              </p>
              <Link
                href="/auth?mode=login&returnTo=/portal/senior"
                className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-[#16243d] px-5 text-sm font-semibold text-white hover:bg-[#16243d]/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e]"
              >
                Sign in to UniPath
              </Link>
            </Card>
          )}
        </>
      )}
    </UniPathShell>
  );
}

