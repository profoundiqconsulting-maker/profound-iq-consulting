import type { ReactNode } from "react";
import { Link } from "wouter";
import {
  ArrowRight,
  Award,
  BarChart3,
  CheckCircle2,
  Circle,
} from "lucide-react";
import { collectCompletedRefs, lessonRefKey, parseLessonRef } from "@shared/courseProgressIds";
import { SocialIcon } from "@/components/SocialMediaIcons";

export type CourseCompletionCourse = {
  slug: string;
  title: string;
  modules: readonly {
    id: string;
    title: string;
    lessons: readonly { id: string; title: string }[];
  }[];
};

type CourseCompletionSummaryProps = {
  course: CourseCompletionCourse;
  /** Lesson ids completed under either id scheme. */
  completedLessonIds: readonly string[];
  certificateActions: ReactNode;
  certificateNumber?: string | null;
  portalAnalyticsHref: string;
  nextHref: string;
  nextLabel: string;
};

/**
 * Course-end completion page: every module and lesson with its completion
 * status, the certificate generation section, social share buttons, and
 * navigation onward to portal analytics and the next milestone/course.
 */
export function CourseCompletionSummary({
  course,
  completedLessonIds,
  certificateActions,
  certificateNumber,
  portalAnalyticsHref,
  nextHref,
  nextLabel,
}: CourseCompletionSummaryProps) {
  const completedExact = new Set(completedLessonIds);
  const completedRefs = collectCompletedRefs(completedLessonIds);
  const isLessonComplete = (lessonId: string) => {
    if (completedExact.has(lessonId)) return true;
    const ref = parseLessonRef(lessonId);
    return ref ? completedRefs.has(lessonRefKey(ref)) : false;
  };

  const totalLessons = course.modules.reduce((sum, m) => sum + m.lessons.length, 0);
  const completedModules = course.modules.filter(m =>
    m.lessons.every(lesson => isLessonComplete(lesson.id)),
  ).length;
  const completedLessons = course.modules.reduce(
    (sum, m) => sum + m.lessons.filter(lesson => isLessonComplete(lesson.id)).length,
    0,
  );

  const pageUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/courses/${course.slug}`
      : `/courses/${course.slug}`;
  const shareText = `I completed ${course.title} on Profound IQ!`;
  const shareLinks = [
    {
      label: "Share on Facebook",
      shortLabel: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pageUrl)}&quote=${encodeURIComponent(shareText)}`,
      platform: "facebook",
    },
    {
      label: "Share on WhatsApp",
      shortLabel: "WhatsApp",
      href: `https://wa.me/?text=${encodeURIComponent(`${shareText} ${pageUrl}`)}`,
      platform: "whatsapp",
    },
    {
      label: "Share on TikTok",
      shortLabel: "TikTok",
      href: `https://www.tiktok.com/share/video?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(shareText)}`,
      platform: "tiktok",
    },
    {
      label: "Share on LinkedIn",
      shortLabel: "LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(pageUrl)}`,
      platform: "linkedin",
    },
  ];

  return (
    <section
      aria-label="Course completion summary"
      className="mt-6 rounded-3xl border border-[#c9a34e]/40 bg-[#fffaf0] p-6 shadow-sm sm:p-8"
    >
      <p className="text-[11px] font-black uppercase tracking-[.14em] text-[#5d4613]">
        Course complete
      </p>
      <h2 className="display mt-2 text-3xl text-[#16243d]">
        Well done — you finished {course.title}
      </h2>
      <p className="mt-2 max-w-xl text-sm leading-7 text-[#4a566a]">
        You completed all {course.modules.length} modules and {totalLessons} lessons
        ({completedLessons}/{totalLessons} lessons · {completedModules}/
        {course.modules.length} modules). Review your journey below, generate your
        certificate, and share your achievement.
      </p>

      {/* All modules and lessons with completion status */}
      <div className="mt-6 space-y-4">
        {course.modules.map((module, moduleIndex) => {
          const doneInModule = module.lessons.filter(lesson =>
            isLessonComplete(lesson.id),
          ).length;
          const moduleComplete = doneInModule === module.lessons.length && module.lessons.length > 0;
          const moduleStatus = moduleComplete
            ? "Complete"
            : doneInModule > 0
              ? `In progress · ${doneInModule}/${module.lessons.length}`
              : "Not started";
          return (
            <div
              key={module.id}
              className="rounded-2xl border border-[#16243d]/10 bg-white/80 p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-[#16243d]">
                  Module {moduleIndex + 1}: {module.title}
                </h3>
                <span
                  className={`rounded-full px-2.5 py-1 text-[11px] font-black uppercase tracking-wide ${
                    moduleComplete
                      ? "bg-emerald-100 text-emerald-800"
                      : doneInModule > 0
                        ? "bg-amber-100 text-amber-800"
                        : "bg-[#16243d]/5 text-[#4a566a]"
                  }`}
                >
                  {moduleStatus}
                </span>
              </div>
              <ul className="mt-3 space-y-1.5">
                {module.lessons.map((lesson, lessonIndex) => {
                  const complete = isLessonComplete(lesson.id);
                  const lessonHref = `/courses/${course.slug}?module=${module.id}&lesson=${lesson.id}`;
                  const row = (
                    <>
                      {complete ? (
                        <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600" aria-hidden="true" />
                      ) : (
                        <Circle size={16} className="mt-0.5 shrink-0 text-[#4a566a]/50" aria-hidden="true" />
                      )}
                      <span className="min-w-0">
                        <span className="block text-sm font-medium text-[#16243d]">
                          Lesson {lessonIndex + 1}: {lesson.title}
                        </span>
                        <span className="sr-only">{complete ? "completed" : "not completed"}</span>
                      </span>
                    </>
                  );
                  return (
                    <li key={lesson.id} className="flex">
                      {complete ? (
                        <Link
                          href={lessonHref}
                          className="flex min-h-11 flex-1 items-start gap-2 rounded-lg px-2 py-1.5 transition hover:bg-[#f7f3e8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e]"
                          aria-label={`Revisit lesson ${lessonIndex + 1}: ${lesson.title} (completed)`}
                        >
                          {row}
                        </Link>
                      ) : (
                        <span className="flex flex-1 items-start gap-2 px-2 py-1.5">{row}</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>

      {/* Certificate generation */}
      <section aria-label="Certificate of completion" className="mt-6 rounded-2xl border border-[#c9a34e]/40 bg-white/80 p-5">
        <h3 className="flex items-center gap-2 text-base font-black uppercase tracking-[.12em] text-[#8b5e14]">
          <Award size={17} aria-hidden="true" /> Certificate of completion
        </h3>
        <p className="mt-2 text-sm leading-6 text-[#4a566a]">
          {certificateNumber
            ? `Your certificate ${certificateNumber} has been generated and saved to your portal statistics.`
            : "Generate your certificate of completion to download it. It is also saved to your portal statistics and certificates page."}
        </p>
        {certificateActions}
      </section>

      {/* Navigation onward */}
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href={portalAnalyticsHref}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#16243d] px-5 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[#f7f3e8] transition hover:bg-[#243c60] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e]"
        >
          <BarChart3 size={14} aria-hidden="true" /> Portal analytics
        </Link>
        <Link
          href={nextHref}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#c9a34e] px-5 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[#16243d] transition hover:bg-[#b38e3f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#16243d]"
        >
          Next: {nextLabel} <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>

      {/* Social sharing */}
      <div className="mt-8 border-t border-[#16243d]/10 pt-5">
        <p className="text-[11px] font-black uppercase tracking-[.14em] text-[#5d4613]">
          Share your achievement
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {shareLinks.map(({ label, shortLabel, href, platform }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              title={label}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#16243d]/15 bg-white px-4 py-2 text-sm font-bold text-[#16243d] transition hover:border-[#c9a34e] hover:bg-[#f7f3e8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e]"
            >
              <SocialIcon platform={platform} size={16} /> {shortLabel}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

