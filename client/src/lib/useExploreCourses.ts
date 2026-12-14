/* Profound IQ — merged course sources for UniPath explore (dashboard section + page). */
import { trpc } from "@/lib/trpc";
import {
  mergeExploreCourses,
  type ExploreCourse,
} from "@shared/seniorCourseExplore";

export function useExploreCourses(): {
  courses: ExploreCourse[];
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
} {
  const codeCatalog = trpc.course.catalogList.useQuery(undefined, { retry: false });
  const overlay = trpc.catalog.listPublished.useQuery(undefined, { retry: false });

  const courses = mergeExploreCourses(
    (codeCatalog.data ?? []).map(course => ({
      slug: course.slug,
      title: course.title,
      strapline: course.strapline,
      description: course.description,
      audience: course.audience,
      duration: course.duration,
      outcomes: course.outcomes,
      priceKes: course.priceKes,
      category: course.category,
      skillLevel: course.skillLevel,
      coverImage: course.coverImage ?? null,
      modules: course.modules,
    })),
    overlay.data ?? []
  );

  return {
    courses,
    isLoading: codeCatalog.isLoading || overlay.isLoading,
    isError: codeCatalog.isError,
    refetch: () => {
      void codeCatalog.refetch();
      void overlay.refetch();
    },
  };
}
