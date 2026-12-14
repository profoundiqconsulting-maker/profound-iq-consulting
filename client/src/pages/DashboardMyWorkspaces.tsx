import { useMemo, useState } from "react";
import { Link } from "wouter";
import DashboardLayout from "@/components/DashboardLayout";
import { DashboardHero, Section, StatCard } from "@/components/dashboard";
import { DashboardSectionContent } from "@/components/DashboardSection";
import { courseCatalog } from "@shared/courseCatalog";
import { CourseEnrollmentForm } from "@/components/CourseEnrollmentForm";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";

import { BookOpen, ChevronRight, Layers3, ListChecks } from "lucide-react";

type WorkspaceRecord = {
  enrollment: {
    id: number;
    courseSlug: string;
    name: string;
    email: string;
    createdAt: Date | string;
    updatedAt: Date | string | null;
  };
  lessons: Array<{ lessonId: string }>;
  accessGrant: boolean;
};

export default function DashboardMyWorkspaces() {
  const { isAuthenticated } = useAuth();
  const utils = trpc.useUtils();
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [enrollCourseSlug, setEnrollCourseSlug] = useState("");

  const courseState = trpc.course.state.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const enrollments = (courseState.data ?? []) as WorkspaceRecord[];
  const enrollmentBySlug = new Map(
    enrollments.map(e => [e.enrollment.courseSlug, e])
  );

  const courses = useMemo(() => courseCatalog, []);
  const moduleCount = courses.reduce(
    (total, course) => total + course.modules.length,
    0
  );
  const lessonCount = courses.reduce(
    (total, course) =>
      total +
      course.modules.reduce(
        (moduleTotal, module) => moduleTotal + module.lessons.length,
        0
      ),
    0
  );
  const enrolledCount = enrollments.length;

  return (
    <DashboardLayout role="user" title="Course Workspaces">
      <DashboardHero
        showWelcome={false}
        eyebrow="Learning"
        title="Course workspaces"
        description="Browse available learning spaces. Your enrolled courses page focuses on courses you have already joined."
        stats={[
          {
            label: "Available courses",
            value: courses.length,
            icon: <BookOpen size={18} />,
          },
          {
            label: "Enrolled",
            value: enrolledCount,
            icon: <Layers3 size={18} />,
          },
          {
            label: "Lessons",
            value: lessonCount,
            icon: <ListChecks size={18} />,
          },
        ]}
      />

      <Section
        eyebrow="Course catalog"
        title="Choose a workspace"
        description="Open a course to review its learning materials and saved progress."
        className="mb-8"
      >
        <DashboardSectionContent>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {courses.map(course => {
              const record = enrollmentBySlug.get(course.slug);
              const enrolled = Boolean(record);
              const completedLessons = record?.lessons.length ?? 0;
              const totalLessons = course.modules.reduce(
                (sum, m) => sum + m.lessons.length,
                0
              );
              const progress = totalLessons
                ? Math.round((completedLessons / totalLessons) * 100)
                : 0;

              return (
                <div
                  key={course.slug}
                  className="group border border-[var(--border)] bg-[var(--bg-card)] p-5 transition-all hover:border-[var(--brand)]/40 hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-black uppercase tracking-[.1em] text-[var(--fg-muted)]">
                        {course.duration}
                      </p>
                      <h3 className="mt-1 display text-xl leading-tight text-[var(--fg)]">
                        {course.title}
                      </h3>
                      <p className="mt-2 text-xs leading-5 text-[var(--fg-muted)]">
                        {course.description}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2 gap-y-1 text-[11px] font-black uppercase tracking-[.1em] text-[var(--fg-muted)]">
                        <span>{course.modules.length} modules</span>
                        <span>
                          {course.modules.reduce(
                            (sum, m) => sum + m.lessons.length,
                            0
                          )}{" "}
                          lessons
                        </span>
                        <span>KES {course.priceKes.toLocaleString()}</span>
                      </div>
                      {enrolled && record?.accessGrant && progress > 0 && (
                        <div className="mt-3 mb-1 flex items-center justify-between text-[11px] font-bold uppercase tracking-[.12em] text-[var(--muted-foreground)]">
                          <span>
                            {completedLessons} of {totalLessons} lessons
                          </span>
                          <span>{progress}%</span>
                        </div>
                      )}
                    </div>
                    <Link
                      href={`/courses/${course.slug}?workspace=1`}
                      className="mt-1 shrink-0 text-[var(--fg-muted)] transition-transform group-hover:translate-x-1"
                    >
                      <ChevronRight size={18} />
                    </Link>
                  </div>
                  <div className="mt-4 pt-4 border-t border-[var(--border)]/30">
                    {enrolled && record?.accessGrant ? (
                      <Link
                        href={`/courses/${course.slug}?workspace=1`}
                        className="w-full"
                      >
                        <Button size="sm" variant="brand">
                          Continue
                        </Button>
                      </Link>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEnrollCourseSlug(course.slug);
                          setEnrollOpen(true);
                        }}
                      >
                        Enroll
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </DashboardSectionContent>
      </Section>

      <CourseEnrollmentForm
        courseSlug={enrollCourseSlug}
        open={enrollOpen}
        onOpenChange={setEnrollOpen}
        className="mt-0 !whitespace-nowrap !text-xs !leading-none !tracking-normal"
      />
    </DashboardLayout>
  );
}

