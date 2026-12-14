/* Profound IQ — UniPath "Explore courses" (/portal/senior/courses).
   Browses the full platform catalog (code catalog + admin-published overlay)
   with URL-synced search, category/level filters, and sort. Admins can add a
   new course here via the existing admin-only catalog.create mutation;
   everyone else gets a “Request a course” path to /contact. */
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link } from "wouter";
import { Plus, Search, X } from "lucide-react";
import { toast } from "sonner";
import { UniPathShell } from "@/components/UniPathShell";
import { ExploreCourseCard } from "@/components/ExploreCourseCard";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { useExploreCourses } from "@/lib/useExploreCourses";
import {
  exploreCategories,
  exploreLevels,
  filterExploreCourses,
  sortExploreCourses,
  type ExploreSort,
} from "@shared/seniorCourseExplore";
import { cn } from "@/lib/utils";

const ALL_CATEGORIES = "All categories";
const ALL_LEVELS = "All levels";
const FOCUS =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e]";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function AddCourseForm() {
  const utils = trpc.useUtils();
  const create = trpc.catalog.create.useMutation({
    onSuccess: () => {
      toast.success("Course added to the catalog.");
      void utils.catalog.listPublished.invalidate();
      void utils.course.catalogList.invalidate();
    },
    onError: error => toast.error(error.message || "Could not add the course."),
  });
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [strapline, setStrapline] = useState("");
  const [description, setDescription] = useState("");
  const [audience, setAudience] = useState("");
  const [duration, setDuration] = useState("");
  const [outcomesText, setOutcomesText] = useState("");
  const [priceKes, setPriceKes] = useState("");
  const [published, setPublished] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const slug = slugify(title);
    if (!slug) {
      toast.error("Enter a course title first.");
      return;
    }
    create.mutate({
      slug,
      itemType: "course",
      title: title.trim(),
      strapline: strapline.trim(),
      description: description.trim(),
      audience: audience.trim(),
      duration: duration.trim(),
      outcomes: outcomesText
        .split("\n")
        .map(line => line.trim())
        .filter(Boolean)
        .slice(0, 8),
      priceKes: Number(priceKes) || 0,
      published,
    });
  };

  const inputClass =
    "mt-1 block w-full rounded-lg border border-[#16243d]/20 bg-white px-3 py-2.5 text-sm text-[#16243d] " + FOCUS;
  const labelClass = "block text-sm font-semibold text-[#16243d]";

  return (
    <Card className="mb-6 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-bold text-[#16243d]">Add a course to the catalog</h2>
          <p className="mt-1 text-sm text-[#4a566a]">
            Administrator tools — new courses appear in Explore once published.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(o => !o)}
          aria-expanded={open}
          className={cn(
            "inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-[#16243d] px-4 text-sm font-semibold text-white hover:bg-[#16243d]/90",
            FOCUS
          )}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          {open ? "Close form" : "Add course"}
        </button>
      </div>
      {open && (
        <form onSubmit={submit} className="mt-5 grid gap-4 sm:grid-cols-2" aria-label="Add a new catalog course">
          <div>
            <label htmlFor="new-course-title" className={labelClass}>Course title</label>
            <input id="new-course-title" required value={title} onChange={e => setTitle(e.target.value)} className={inputClass} autoComplete="off" />
            <p className="mt-1 text-xs text-[#4a566a]">URL slug: <span className="font-mono">{slugify(title) || "—"}</span></p>
          </div>
          <div>
            <label htmlFor="new-course-strapline" className={labelClass}>Strapline</label>
            <input id="new-course-strapline" required value={strapline} onChange={e => setStrapline(e.target.value)} className={inputClass} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="new-course-description" className={labelClass}>Description</label>
            <textarea id="new-course-description" required rows={3} value={description} onChange={e => setDescription(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="new-course-audience" className={labelClass}>Audience</label>
            <input id="new-course-audience" required value={audience} onChange={e => setAudience(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="new-course-duration" className={labelClass}>Duration</label>
            <input id="new-course-duration" required value={duration} onChange={e => setDuration(e.target.value)} className={inputClass} placeholder="e.g. 4 weeks" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="new-course-outcomes" className={labelClass}>Learning outcomes (one per line)</label>
            <textarea id="new-course-outcomes" required rows={3} value={outcomesText} onChange={e => setOutcomesText(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label htmlFor="new-course-price" className={labelClass}>Price (KES)</label>
            <input id="new-course-price" type="number" min={0} step={1} required value={priceKes} onChange={e => setPriceKes(e.target.value)} className={inputClass} />
          </div>
          <label className="flex items-center gap-2 self-end pb-2 text-sm font-medium text-[#16243d]">
            <input type="checkbox" checked={published} onChange={e => setPublished(e.target.checked)} className="h-4 w-4 accent-[#8b5e14]" />
            Publish immediately
          </label>
          <div className="flex items-center gap-3 sm:col-span-2">
            <button
              type="submit"
              disabled={create.isPending}
              aria-busy={create.isPending}
              className={cn(
                "inline-flex min-h-11 items-center rounded-lg bg-[#c9a34e] px-5 text-sm font-semibold text-[#16243d] hover:bg-[#b2701e] disabled:opacity-60",
                FOCUS
              )}
            >
              {create.isPending ? "Adding…" : "Add course"}
            </button>
            <Link href="/admin/courses" className="text-sm font-semibold text-[#16243d] underline underline-offset-4 hover:text-[#8b5e14]">
              Open full admin workspace
            </Link>
          </div>
        </form>
      )}
    </Card>
  );
}

export default function UniPathCourses() {
  const { user } = useAuth();
  const isAdmin = (user as { role?: string } | null)?.role === "admin";
  const { courses, isLoading, isError, refetch } = useExploreCourses();

  const initial = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return {
      query: params.get("q") ?? "",
      category: params.get("category") ?? ALL_CATEGORIES,
      level: params.get("level") ?? ALL_LEVELS,
      sort: (params.get("sort") as ExploreSort | null) ?? "recommended",
    };
  }, []);
  const [query, setQuery] = useState(initial.query);
  const [category, setCategory] = useState(initial.category);
  const [level, setLevel] = useState(initial.level);
  const [sort, setSort] = useState<ExploreSort>(
    ["recommended", "title", "price-asc", "price-desc"].includes(initial.sort)
      ? initial.sort
      : "recommended"
  );

  // Keep the URL shareable without triggering a route change.
  useEffect(() => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (category !== ALL_CATEGORIES) params.set("category", category);
    if (level !== ALL_LEVELS) params.set("level", level);
    if (sort !== "recommended") params.set("sort", sort);
    const qs = params.toString();
    window.history.replaceState(null, "", qs ? `/portal/senior/courses?${qs}` : "/portal/senior/courses");
  }, [query, category, level, sort]);

  const categories = useMemo(() => exploreCategories(courses), [courses]);
  const levels = useMemo(() => exploreLevels(courses), [courses]);
  const visible = useMemo(
    () => sortExploreCourses(filterExploreCourses(courses, { query, category, level }), sort),
    [courses, query, category, level, sort]
  );
  const hasFilters = query.trim() !== "" || category !== ALL_CATEGORIES || level !== ALL_LEVELS;
  const clearFilters = () => {
    setQuery("");
    setCategory(ALL_CATEGORIES);
    setLevel(ALL_LEVELS);
  };

  const chipClass = (active: boolean) =>
    cn(
      "inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold transition-colors",
      active
        ? "border-[#16243d] bg-[#16243d] text-white"
        : "border-[#16243d]/20 bg-white text-[#16243d] hover:bg-[#f7f3e8]",
      FOCUS
    );
  const selectClass =
    "min-h-11 rounded-lg border border-[#16243d]/20 bg-white px-3 text-sm text-[#16243d] " + FOCUS;

  return (
    <UniPathShell
      title="Explore courses"
      subtitle="Browse the full Profound IQ catalog — search, filter by category or level, and open any course to enrol."
      containerClassName="container mx-auto px-4 py-8 sm:px-6 max-w-6xl"
    >
      {isAdmin ? (
        <AddCourseForm />
      ) : (
        <p className="mb-6 text-sm text-[#4a566a]">
          Looking for a course we don’t list yet?{" "}
          <Link href="/contact?category=courses" className="font-semibold text-[#16243d] underline underline-offset-4 hover:text-[#8b5e14]">
            Request a course
          </Link>
          .
        </p>
      )}

      <div className="mb-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto_auto] lg:items-end">
        <div>
          <label htmlFor="explore-search" className="block text-sm font-semibold text-[#16243d]">
            Search courses
          </label>
          <div className="relative mt-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4a566a]" aria-hidden="true" />
            <input
              id="explore-search"
              type="search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Try “study skills”, “leadership”, “senior students”…"
              className={cn("min-h-11 w-full rounded-lg border border-[#16243d]/20 bg-white py-2.5 pl-10 pr-10 text-sm text-[#16243d]", FOCUS)}
              autoComplete="off"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className={cn("absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[#4a566a] hover:bg-[#f7f3e8]", FOCUS)}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
        <div>
          <label htmlFor="explore-level" className="block text-sm font-semibold text-[#16243d]">Level</label>
          <select id="explore-level" value={level} onChange={e => setLevel(e.target.value)} className={cn("mt-1", selectClass)}>
            <option>{ALL_LEVELS}</option>
            {levels.map(l => (
              <option key={l}>{l}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="explore-sort" className="block text-sm font-semibold text-[#16243d]">Sort by</label>
          <select id="explore-sort" value={sort} onChange={e => setSort(e.target.value as ExploreSort)} className={cn("mt-1", selectClass)}>
            <option value="recommended">Recommended</option>
            <option value="title">Title A–Z</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </select>
        </div>
      </div>

      <div className="mb-2 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        {[ALL_CATEGORIES, ...categories].map(c => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            aria-pressed={category === c}
            className={chipClass(category === c)}
          >
            {c}
          </button>
        ))}
      </div>

      <p className="mb-4 text-sm text-[#4a566a]" role="status">
        {isLoading
          ? "Loading courses…"
          : `${visible.length} of ${courses.length} courses shown`}
      </p>

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
          {[0, 1, 2, 3, 4, 5].map(i => (
            <div key={i} className="h-72 animate-pulse rounded-xl bg-[#16243d]/10" />
          ))}
        </div>
      ) : isError ? (
        <Card className="p-6">
          <h2 className="font-bold text-[#16243d]">Courses couldn’t be loaded</h2>
          <p className="mt-1 text-sm text-[#4a566a]">This is usually a temporary connection issue.</p>
          <div className="mt-4 flex gap-3">
            <button type="button" onClick={refetch} className={cn("inline-flex min-h-11 items-center rounded-lg bg-[#16243d] px-4 text-sm font-semibold text-white hover:bg-[#16243d]/90", FOCUS)}>
              Try again
            </button>
            <Link href="/courses" className="inline-flex min-h-11 items-center rounded-lg border border-[#16243d]/20 bg-white px-4 text-sm font-semibold text-[#16243d] hover:bg-[#f7f3e8]">
              Open full catalog
            </Link>
          </div>
        </Card>
      ) : visible.length === 0 ? (
        <Card className="p-8 text-center">
          <h2 className="font-bold text-[#16243d]">No courses match your filters</h2>
          <p className="mt-1 text-sm text-[#4a566a]">Try a different search term, or clear the filters to see everything.</p>
          {hasFilters && (
            <button type="button" onClick={clearFilters} className={cn("mt-4 inline-flex min-h-11 items-center rounded-lg bg-[#16243d] px-4 text-sm font-semibold text-white hover:bg-[#16243d]/90", FOCUS)}>
              Clear filters
            </button>
          )}
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map(course => (
            <ExploreCourseCard key={course.slug} course={course} />
          ))}
        </div>
      )}
    </UniPathShell>
  );
}

