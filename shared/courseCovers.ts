/* Course cover illustrations for the senior learner portal.
   One consistent 4:3 SVG system: cream ground, gold sun, navy hill, and a
   single large high-contrast motif per subject/category (full design spec in
   docs/SENIOR_COURSE_COVERS.md). Files live in
   client/public/assets/course-covers/ and are ~1-1.5 KB each. */

export type CourseCoverKey =
  | "ai-digital"
  | "business-analytics"
  | "education-research"
  | "communication-career"
  | "leadership-workplace"
  | "personal-development"
  | "finance"
  | "digital-literacy"
  | "creative-arts"
  | "wellness"
  | "resilience"
  | "lifelong-learning";

export type CourseCover = {
  key: CourseCoverKey;
  src: string;
  /** Descriptive alternative text; the adjacent card title carries the course name. */
  alt: string;
};

const BASE = "/assets/course-covers";

export const COURSE_COVERS: Record<CourseCoverKey, CourseCover> = {
  "ai-digital": {
    key: "ai-digital",
    src: `${BASE}/ai-digital.svg`,
    alt: "Illustration of a computer screen with a gold spark and circuit dots, representing artificial intelligence and digital skills",
  },
  "business-analytics": {
    key: "business-analytics",
    src: `${BASE}/business-analytics.svg`,
    alt: "Illustration of three rising bars with an upward arrow and a magnifying glass, representing business data and analytics",
  },
  "education-research": {
    key: "education-research",
    src: `${BASE}/education-research.svg`,
    alt: "Illustration of an open book with reading lines and a magnifying glass, representing education and research",
  },
  "communication-career": {
    key: "communication-career",
    src: `${BASE}/communication-career.svg`,
    alt: "Illustration of two speech bubbles, representing communication and career skills",
  },
  "leadership-workplace": {
    key: "leadership-workplace",
    src: `${BASE}/leadership-workplace.svg`,
    alt: "Illustration of a gold flag on a pole above two small hills, representing leadership and workplace success",
  },
  "personal-development": {
    key: "personal-development",
    src: `${BASE}/personal-development.svg`,
    alt: "Illustration of a green sprout with two leaves growing from a mound of soil, representing personal growth",
  },
  finance: {
    key: "finance",
    src: `${BASE}/finance.svg`,
    alt: "Illustration of a piggy bank with a gold coin dropping into the slot, representing personal finance",
  },
  "digital-literacy": {
    key: "digital-literacy",
    src: `${BASE}/digital-literacy.svg`,
    alt: "Illustration of a smartphone with a tick on screen and a protective shield, representing safe digital literacy",
  },
  "creative-arts": {
    key: "creative-arts",
    src: `${BASE}/creative-arts.svg`,
    alt: "Illustration of an artist palette with colourful paint dots and a brush, representing creative arts",
  },
  wellness: {
    key: "wellness",
    src: `${BASE}/wellness.svg`,
    alt: "Illustration of a heart with leaf veins, representing emotional wellbeing and wellness",
  },
  resilience: {
    key: "resilience",
    src: `${BASE}/resilience.svg`,
    alt: "Illustration of a strong tree with wind swirls on both sides, representing resilience and adaptability",
  },
  "lifelong-learning": {
    key: "lifelong-learning",
    src: `${BASE}/lifelong-learning.svg`,
    alt: "Illustration of a graduation cap resting on a stack of books, representing lifelong learning and university readiness",
  },
};

const CATEGORY_COVERS: Record<string, CourseCoverKey> = {
  "AI & Digital": "ai-digital",
  "Business & Analytics": "business-analytics",
  "Education & Research": "education-research",
  "Communication & Career": "communication-career",
  "Leadership & Workplace": "leadership-workplace",
  "Personal Development": "personal-development",
};

/** Flagship senior-relevant courses get their own subject illustration. */
const SLUG_COVERS: Record<string, CourseCoverKey> = {
  "personal-finance-management-essentials": "finance",
  "digital-literacy-and-etiquette": "digital-literacy",
  "creativity-and-innovation": "creative-arts",
  "emotional-intelligence-mastery": "wellness",
  "adaptability-and-resilience": "resilience",
  "pre-university-mentorship": "lifelong-learning",
};

/** Keyword fallback for future/admin-published courses. Order matters: most specific first. */
const KEYWORD_COVERS: [keyword: string, key: CourseCoverKey][] = [
  ["finance", "finance"],
  ["digital-literacy", "digital-literacy"],
  ["creativ", "creative-arts"],
  ["wellness", "wellness"],
  ["emotional-intelligence", "wellness"],
  ["resilien", "resilience"],
  ["adaptab", "resilience"],
  ["mentorship", "lifelong-learning"],
  ["lifelong", "lifelong-learning"],
];

export function courseCoverFor({
  slug,
  category,
}: {
  slug: string;
  category?: string | null;
}): CourseCover {
  const slugKey = SLUG_COVERS[slug];
  if (slugKey) return COURSE_COVERS[slugKey];
  for (const [keyword, key] of KEYWORD_COVERS) {
    if (slug.includes(keyword)) return COURSE_COVERS[key];
  }
  const categoryKey = category ? CATEGORY_COVERS[category] : undefined;
  return COURSE_COVERS[categoryKey ?? "personal-development"];
}
