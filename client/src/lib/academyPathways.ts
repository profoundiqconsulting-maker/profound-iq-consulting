/* Profound IQ Academy — shared pathway data.
 *
 * Defines the three Academy learning pathways (Junior, Senior, Professional)
 * and the real, published courses surfaced on each pathway page. Course
 * metadata (title, strapline, price, duration) is read from
 * @shared/courseCatalog at render time so the Academy never publishes
 * invented pricing, enrolment statistics, or placeholder courses.
 *
 * Pathway → authenticated portal mapping:
 *   Junior   → /portal/junior
 *   Senior   → /portal/senior
 *   Professional → /portal/professional
 */
import { courseCatalog, type CourseDefinition } from "@shared/courseCatalog";

export type AcademyPathwayId = "junior" | "senior" | "professional";

export type AcademyPathway = {
  id: AcademyPathwayId;
  name: string;
  tagline: string;
  audience: string;
  description: string;
  portalHref: string;
  portalLabel: string;
  learningAreas: string[];
  featuredCourseSlugs: string[];
  safeguardingNote?: string;
  icon: "GraduationCap" | "Compass" | "BriefcaseBusiness";
};

const course = (slug: string): CourseDefinition | undefined =>
  courseCatalog.find(item => item.slug === slug);

export const ACADEMY_PATHWAYS: readonly AcademyPathway[] = [
  {
    id: "junior",
    name: "Junior Academy",
    tagline: "Discover. Explore. Build.",
    audience: "Junior School learners",
    description:
      "Foundational learning for Junior School learners. Age-appropriate courses in digital literacy, creative thinking, communication and personal development.",
    portalHref: "/portal/junior",
    portalLabel: "Enter Junior Academy",
    learningAreas: [
      "Digital Literacy",
      "Introduction to Artificial Intelligence",
      "Financial Literacy",
      "Creative Thinking",
      "Communication Skills",
      "Entrepreneurship for Young Learners",
      "Self-Confidence and Personal Development",
      "Problem-Solving Skills",
      "Study and Learning Skills",
      "Science and Innovation",
      "Digital Citizenship and Online Safety",
    ],
    featuredCourseSlugs: [
      "personal-growth-self-discovery",
      "building-a-growth-mindset",
    ],
    safeguardingNote:
      "Junior Academy is for Junior School learners. Accounts and enrolment for minors require a parent or guardian and appropriate consent — no minor enrolment workflow is enabled until those protections are in place.",
    icon: "GraduationCap",
  },
  {
    id: "senior",
    name: "Senior Academy",
    tagline: "Discover Your Strengths. Prepare for Your Future.",
    audience: "Senior School learners",
    description:
      "Career-oriented learning for Senior School learners. Build self-knowledge, explore careers, and prepare for university, college or work.",
    portalHref: "/portal/senior",
    portalLabel: "Enter Senior Academy",
    learningAreas: [
      "Career Exploration and Planning",
      "Leadership Skills",
      "Advanced Digital Literacy",
      "Artificial Intelligence Fundamentals",
      "Entrepreneurship",
      "Financial Management",
      "Communication and Public Speaking",
      "Critical Thinking",
      "Research Skills",
      "University and College Preparation",
      "Personal Effectiveness",
      "Innovation and Problem-Solving",
    ],
    featuredCourseSlugs: [
      "pre-university-mentorship",
      "effective-communication-essentials",
      "digital-marketing",
    ],
    icon: "Compass",
  },
  {
    id: "professional",
    name: "Professional Academy",
    tagline: "Develop Expertise. Advance Your Career. Create Impact.",
    audience:
      "College students, university students, graduates, professionals, entrepreneurs, managers",
    description:
      "Professional development for working life. Leadership, business, project and financial management, data analytics, communication and strategic thinking.",
    portalHref: "/academy/professional/services",
    portalLabel: "Enter Professional Academy",
    learningAreas: [
      "Leadership and Management",
      "Business and Entrepreneurship",
      "Project Management",
      "Financial Management",
      "Personal Development",
      "Career Development",
      "Data Analytics",
      "Artificial Intelligence and Digital Skills",
      "Communication and Emotional Intelligence",
      "Strategic Thinking",
      "Decision-Making",
      "Professional Effectiveness",
      "Workplace Productivity",
    ],
    featuredCourseSlugs: [
      "lead-with-clarity",
      "strategic-growth-mindset",
      "professional-presence-influence",
      "from-insight-to-action",
    ],
    icon: "BriefcaseBusiness",
  },
] as const;

export function getAcademyPathway(id: AcademyPathwayId): AcademyPathway {
  return ACADEMY_PATHWAYS.find(p => p.id === id)!;
}

export function featuredCoursesFor(slugs: readonly string[]) {
  return slugs
    .map(slug => course(slug))
    .filter((c): c is CourseDefinition => Boolean(c));
}
