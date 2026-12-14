import { describe, expect, it } from "vitest";
import { COURSE_COVERS, courseCoverFor } from "./courseCovers";

describe("courseCoverFor", () => {
  it("maps each catalog category to its category cover", () => {
    expect(courseCoverFor({ slug: "x", category: "AI & Digital" }).key).toBe("ai-digital");
    expect(courseCoverFor({ slug: "x", category: "Business & Analytics" }).key).toBe("business-analytics");
    expect(courseCoverFor({ slug: "x", category: "Education & Research" }).key).toBe("education-research");
    expect(courseCoverFor({ slug: "x", category: "Communication & Career" }).key).toBe("communication-career");
    expect(courseCoverFor({ slug: "x", category: "Leadership & Workplace" }).key).toBe("leadership-workplace");
    expect(courseCoverFor({ slug: "x", category: "Personal Development" }).key).toBe("personal-development");
  });

  it("prefers flagship subject covers over the category cover", () => {
    expect(
      courseCoverFor({ slug: "personal-finance-management-essentials", category: "Personal Development" }).key
    ).toBe("finance");
    expect(
      courseCoverFor({ slug: "digital-literacy-and-etiquette", category: "AI & Digital" }).key
    ).toBe("digital-literacy");
    expect(
      courseCoverFor({ slug: "creativity-and-innovation", category: "Personal Development" }).key
    ).toBe("creative-arts");
    expect(
      courseCoverFor({ slug: "emotional-intelligence-mastery", category: "Personal Development" }).key
    ).toBe("wellness");
    expect(
      courseCoverFor({ slug: "adaptability-and-resilience", category: "Personal Development" }).key
    ).toBe("resilience");
    expect(
      courseCoverFor({ slug: "pre-university-mentorship", category: "Leadership & Workplace" }).key
    ).toBe("lifelong-learning");
  });

  it("applies keyword fallback for future courses and defaults unknown categories", () => {
    expect(courseCoverFor({ slug: "household-finance-basics", category: "Personal Development" }).key).toBe("finance");
    expect(courseCoverFor({ slug: "my-new-course", category: "Something Else" }).key).toBe("personal-development");
    expect(courseCoverFor({ slug: "my-new-course" }).key).toBe("personal-development");
  });

  it("every cover has a distinct lightweight SVG under the course-covers path with alt text", () => {
    const covers = Object.values(COURSE_COVERS);
    expect(new Set(covers.map(c => c.src)).size).toBe(covers.length);
    for (const cover of covers) {
      expect(cover.src).toMatch(/^\/assets\/course-covers\/[a-z-]+\.svg$/);
      expect(cover.alt.length).toBeGreaterThan(30);
    }
  });
});
