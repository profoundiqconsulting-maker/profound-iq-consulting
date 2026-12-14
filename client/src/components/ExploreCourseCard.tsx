/* Profound IQ — course card for UniPath explore surfaces (dashboard + page). */
import { Link } from "wouter";
import { ArrowRight, Clock, Layers } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { ExploreCourse } from "@shared/seniorCourseExplore";
import { courseCoverFor } from "@shared/courseCovers";
import { UNIPATH_MENTORSHIP_COURSE_SLUG } from "@shared/unipathMilestones";

export function ExploreCourseCard({ course }: { course: ExploreCourse }) {
  const isMentorship = course.slug === UNIPATH_MENTORSHIP_COURSE_SLUG;
  const href = isMentorship
    ? "/portal/senior/mentorship"
    : `/courses/${course.slug}`;
  const hasPhoto = Boolean(course.coverImage?.trim());
  const illustration = courseCoverFor({ slug: course.slug, category: course.category });

  return (
    <Card className="flex h-full flex-col overflow-hidden p-0 hover:border-[#c9a34e]/60">
      {hasPhoto ? (
        <img
          src={course.coverImage ?? undefined}
          alt=""
          width={800}
          height={600}
          className="h-36 w-full object-cover"
          loading="lazy"
        />
      ) : (
        <img
          src={illustration.src}
          alt={illustration.alt}
          width={800}
          height={600}
          className="h-44 w-full bg-[#fbf6ea] object-contain"
          loading="lazy"
        />
      )}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="secondary" className="bg-[#f7f3e8] text-[#16243d]">
            {course.category}
          </Badge>
          {course.skillLevel && (
            <Badge variant="outline" className="border-[#16243d]/20 text-[#4a566a]">
              {course.skillLevel}
            </Badge>
          )}
          {course.isDatabaseItem && course.moduleCount === 0 && (
            <Badge variant="outline" className="border-[#16243d]/20 text-[#4a566a]">
              Just published
            </Badge>
          )}
        </div>
        <h3 className="mt-3 font-bold text-[#16243d]">
          <Link
            href={href}
            className="rounded-sm hover:text-[#8b5e14] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e]"
          >
            {course.title}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-2 text-sm text-[#4a566a]">{course.strapline}</p>
        <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#4a566a]">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {course.duration}
          </span>
          {course.moduleCount > 0 && (
            <span className="inline-flex items-center gap-1">
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              {course.moduleCount} modules
            </span>
          )}
        </p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <p className="text-sm font-bold text-[#16243d]">
            KES {course.priceKes.toLocaleString()}
            {course.priceKes > 0 && (
              <span className="block text-[11px] font-medium text-[#4a566a]">
                staged payments available
              </span>
            )}
          </p>
          <Link
            href={href}
            aria-label={`View ${course.title}`}
            className="inline-flex min-h-11 items-center gap-1 rounded-lg bg-[#16243d] px-3 text-sm font-semibold text-white hover:bg-[#16243d]/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e]"
          >
            View <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </Card>
  );
}

export default ExploreCourseCard;

