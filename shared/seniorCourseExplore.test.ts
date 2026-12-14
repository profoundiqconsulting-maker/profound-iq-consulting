import { describe, expect, it } from "vitest";
import {
  exploreCategories,
  featuredExploreCourses,
  filterExploreCourses,
  mergeExploreCourses,
  sortExploreCourses,
  type CodeCatalogCourse,
  type DbCatalogItem,
} from "./seniorCourseExplore";

const code = (
  overrides: Partial<CodeCatalogCourse>
): CodeCatalogCourse => ({
  slug: "alpha-course",
  title: "Alpha Course",
  strapline: "Start here",
  description: "A gentle introduction to study skills.",
  audience: "Senior students",
  duration: "4 weeks",
  outcomes: ["Plan your study"],
  priceKes: 4999,
  category: "Study Skills",
  skillLevel: "Foundation",
  modules: [{}, {}],
  ...overrides,
});

const dbItem = (overrides: Partial<DbCatalogItem>): DbCatalogItem => ({
  slug: "beta-new",
  title: "Beta New",
  strapline: "Just published",
  description: "A brand new addition for school leavers.",
  duration: "2 weeks",
  outcomes: ["Set goals"],
  priceKes: 1500,
  ...overrides,
});

describe("mergeExploreCourses", () => {
  it("merges code courses and DB additions; overlay fields win on slug match", () => {
    const merged = mergeExploreCourses(
      [code({})],
      [
        dbItem({}),
        dbItem({ slug: "alpha-course", title: "Alpha Course — Updated", priceKes: 5999 }),
      ]
    );
    expect(merged.map(c => c.slug)).toEqual(["alpha-course", "beta-new"]);
    expect(merged[0].title).toBe("Alpha Course — Updated");
    expect(merged[0].priceKes).toBe(5999);
    expect(merged[0].category).toBe("Study Skills");
    expect(merged[0].isDatabaseItem).toBe(true);
    expect(merged[1].skillLevel).toBeNull();
    expect(merged[0].moduleCount).toBe(2);
  });
});

describe("filterExploreCourses", () => {
  const courses = mergeExploreCourses(
    [
      code({}),
      code({
        slug: "gamma",
        title: "Gamma Leadership",
        strapline: "Lead teams well",
        description: "Advanced leadership practice for managers.",
        audience: "Team leads",
        category: "Leadership",
        skillLevel: "Advanced",
        priceKes: 14999,
      }),
    ],
    [dbItem({})]
  );

  it("matches every search term across title, strapline, and audience", () => {
    expect(filterExploreCourses(courses, { query: "study senior", category: "All categories", level: "All levels" }).map(c => c.slug)).toEqual(["alpha-course"]);
    expect(filterExploreCourses(courses, { query: "nope", category: "All categories", level: "All levels" })).toHaveLength(0);
  });

  it("filters by category and level; overlay items only appear under All levels", () => {
    expect(filterExploreCourses(courses, { query: "", category: "Leadership", level: "All levels" }).map(c => c.slug)).toEqual(["gamma"]);
    expect(filterExploreCourses(courses, { query: "", category: "All categories", level: "Foundation" }).map(c => c.slug)).toEqual(["alpha-course"]);
  });

  it("lists derived categories", () => {
    expect(exploreCategories(courses)).toEqual(["Latest additions", "Leadership", "Study Skills"]);
  });
});

describe("sortExploreCourses / featuredExploreCourses", () => {
  const courses = mergeExploreCourses([
    code({ slug: "b", title: "Bravo", priceKes: 9000, skillLevel: "Advanced" }),
    code({ slug: "a", title: "Alpha", priceKes: 1000 }),
    code({ slug: "c", title: "Charlie", priceKes: 5000, skillLevel: "Practitioner" }),
  ]);

  it("sorts by title and price without mutating input", () => {
    expect(sortExploreCourses(courses, "title").map(c => c.slug)).toEqual(["a", "b", "c"]);
    expect(sortExploreCourses(courses, "price-asc").map(c => c.slug)).toEqual(["a", "c", "b"]);
    expect(sortExploreCourses(courses, "price-desc").map(c => c.slug)).toEqual(["b", "c", "a"]);
    expect(courses.map(c => c.slug)).toEqual(["b", "a", "c"]);
  });

  it("features Foundation courses first", () => {
    expect(featuredExploreCourses(courses, 2).map(c => c.slug)).toEqual(["a", "b"]);
  });
});
