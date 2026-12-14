/* UniPath explore-courses — pure merge/filter/sort over the two catalog sources:
   the code-defined course catalog (shared/courseCatalog via course.catalogList)
   and the DB overlay published by admins (catalog.listPublished). */

export type ExploreCourse = {
  slug: string;
  title: string;
  strapline: string;
  description: string;
  audience: string;
  duration: string;
  outcomes: string[];
  priceKes: number;
  category: string;
  skillLevel: string | null;
  coverImage: string | null;
  isDatabaseItem: boolean;
  moduleCount: number;
};

export type CodeCatalogCourse = {
  slug: string;
  title: string;
  strapline: string;
  description: string;
  audience: string;
  duration: string;
  outcomes: readonly string[];
  priceKes: number;
  category: string;
  skillLevel: string;
  coverImage?: string | null;
  modules?: unknown[];
};

export type DbCatalogItem = {
  slug: string;
  title: string;
  strapline: string;
  description: string;
  audience?: string | null;
  duration: string;
  outcomes: readonly string[];
  priceKes: number;
  coverImageUrl?: string | null;
};

export const EXPLORE_OVERLAY_CATEGORY = "Latest additions";

export function mergeExploreCourses(
  codeCourses: readonly CodeCatalogCourse[] = [],
  dbItems: readonly DbCatalogItem[] = []
): ExploreCourse[] {
  const overlayBySlug = new Map(dbItems.map(item => [item.slug, item]));
  const merged = codeCourses.map(course => {
    const overlay = overlayBySlug.get(course.slug);
    overlayBySlug.delete(course.slug);
    return {
      slug: course.slug,
      title: overlay?.title ?? course.title,
      strapline: overlay?.strapline ?? course.strapline,
      description: overlay?.description ?? course.description,
      audience: overlay?.audience ?? course.audience,
      duration: overlay?.duration ?? course.duration,
      outcomes: overlay ? [...overlay.outcomes] : [...course.outcomes],
      priceKes: overlay?.priceKes ?? course.priceKes,
      category: course.category,
      skillLevel: course.skillLevel,
      coverImage: overlay?.coverImageUrl ?? course.coverImage ?? null,
      isDatabaseItem: Boolean(overlay),
      moduleCount: course.modules?.length ?? 0,
    } satisfies ExploreCourse;
  });
  return [
    ...merged,
    ...[...overlayBySlug.values()].map(
      (item): ExploreCourse => ({
        slug: item.slug,
        title: item.title,
        strapline: item.strapline,
        description: item.description,
        audience: item.audience ?? "",
        duration: item.duration,
        outcomes: [...item.outcomes],
        priceKes: item.priceKes,
        category: EXPLORE_OVERLAY_CATEGORY,
        skillLevel: null,
        coverImage: item.coverImageUrl ?? null,
        isDatabaseItem: true,
        moduleCount: 0,
      })
    ),
  ];
}

export type ExploreFilters = {
  query: string;
  category: string; // "All categories" or a category name
  level: string; // "All levels" or a skill level name
};

export function filterExploreCourses(
  courses: readonly ExploreCourse[],
  filters: ExploreFilters
): ExploreCourse[] {
  const terms = filters.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return courses.filter(course => {
    if (filters.category !== "All categories" && course.category !== filters.category) {
      return false;
    }
    if (filters.level !== "All levels" && course.skillLevel !== filters.level) {
      return false;
    }
    if (terms.length === 0) return true;
    const haystack = [
      course.title,
      course.strapline,
      course.description,
      course.audience,
      course.category,
    ]
      .join(" ")
      .toLowerCase();
    return terms.every(term => haystack.includes(term));
  });
}

export type ExploreSort = "recommended" | "title" | "price-asc" | "price-desc";

export function sortExploreCourses(
  courses: readonly ExploreCourse[],
  sort: ExploreSort
): ExploreCourse[] {
  const copy = [...courses];
  switch (sort) {
    case "title":
      return copy.sort((a, b) => a.title.localeCompare(b.title));
    case "price-asc":
      return copy.sort((a, b) => a.priceKes - b.priceKes);
    case "price-desc":
      return copy.sort((a, b) => b.priceKes - a.priceKes);
    default:
      return copy;
  }
}

export function exploreCategories(courses: readonly ExploreCourse[]): string[] {
  return [...new Set(courses.map(course => course.category))].sort((a, b) =>
    a.localeCompare(b)
  );
}

export function exploreLevels(courses: readonly ExploreCourse[]): string[] {
  return [
    ...new Set(
      courses
        .map(course => course.skillLevel)
        .filter((level): level is string => Boolean(level))
    ),
  ];
}

/** Dashboard showcase: Foundation-level courses first (senior-friendly entry points), then catalog order. */
export function featuredExploreCourses(
  courses: readonly ExploreCourse[],
  count = 3
): ExploreCourse[] {
  const foundation = courses.filter(course => course.skillLevel === "Foundation");
  const rest = courses.filter(course => course.skillLevel !== "Foundation");
  return [...foundation, ...rest].slice(0, count);
}
