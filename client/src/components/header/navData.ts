import type { NavSection, NavSectionKey } from "./types";

export const NAV_PRIMARY_ITEMS: { label: string; href: string; section?: NavSectionKey }[] = [
  { label: "Career Path", href: "/portal/junior", section: "careerpath" },
  { label: "Uni Path", href: "/portal/senior", section: "portals" },
  { label: "Academy", href: "/academy", section: "courses" },
  { label: "Best Fit", href: "/assessment", section: "assessment" },
  { label: "About", href: "/about" },
];

export const PRIMARY_NAV_HREFS = [
  "/portal/junior",
  "/portal/senior",
  "/academy",
  "/assessment",
  "/about",
];

export const SEARCH_ITEMS = [
  { label: "Clarity and direction", service: "Self Assessment", href: "/assessment" },
  { label: "Leadership and influence", service: "Self Assessment", href: "/assessment" },
  { label: "Learning and adaptability", service: "Self Assessment", href: "/assessment" },
  { label: "Career pathway and talent fit", service: "CareerPath", href: "/careerpath" },
  { label: "Pure Sciences", service: "CareerPath", href: "/careerpath" },
  { label: "Applied Sciences", service: "CareerPath", href: "/careerpath" },
  { label: "Technical Studies", service: "CareerPath", href: "/careerpath" },
  { label: "Languages and Humanities", service: "CareerPath", href: "/careerpath" },
  { label: "Arts and Sports", service: "CareerPath", href: "/careerpath" },
  { label: "Psychometric testing", service: "Psychometrics", href: "/psychometrics" },
  { label: "Career personality", service: "Psychometrics", href: "/psychometrics" },
  { label: "Leadership potential", service: "Psychometrics", href: "/psychometrics" },
];

export const NAV_SECTIONS: NavSection[] = [
  {
    key: "courses",
    label: "Courses",
    links: [
      { label: "Browse all courses", href: "/courses" },
      { label: "My courses", href: "/dashboard?tab=courses" },
      { label: "Course catalog", href: "/courses?view=catalog" },
    ],
    promo: {
      label: "Featured",
      href: "/courses",
      ctaLabel: "View all courses",
      ctaHref: "/courses",
    },
  },
  {
    key: "psychometrics",
    label: "Psychometrics",
    links: [
      { label: "Psychometric tests", href: "/psychometrics" },
      { label: "My results", href: "/dashboard?tab=psychometrics" },
    ],
    promo: {
      label: "Featured",
      href: "/psychometrics",
      ctaLabel: "Take an assessment",
      ctaHref: "/psychometrics",
    },
  },
  {
    key: "assessment",
    label: "Self Assessment",
    links: [
      { label: "Start assessment", href: "/assessment" },
      { label: "Assessment roadmap", href: "/assessment?tab=roadmap" },
    ],
  },
  {
    key: "careerpath",
    label: "CareerPath",
    links: [
      { label: "CareerPath report", href: "/careerpath" },
      { label: "My pathway", href: "/dashboard?tab=careerpath" },
    ],
  },
  {
    key: "services",
    label: "Services",
    links: [
      { label: "Service offerings", href: "/services" },
    ],
  },
  {
    key: "insights",
    label: "Insights",
    href: "/blog",
    links: [{ label: "Read the blog", href: "/blog" }],
  },
  {
    key: "resources",
    label: "Resources",
    href: "/resources",
    links: [{ label: "Resource library", href: "/resources" }],
  },
  {
    key: "portals",
    label: "Portals",
    links: [
      { label: "Junior School", href: "/portal/junior/dashboard" },
      { label: "Senior School", href: "/portal/senior/dashboard" },
      { label: "Professional", href: "/portal/professional/dashboard" },
      { label: "Organisation", href: "/portal/organisation/dashboard" },
    ],
    promo: {
      label: "Choose your portal",
      href: "/",
      ctaLabel: "Get started",
      ctaHref: "/auth?mode=signup",
    },
  },
  {
    key: "academy",
    label: "Academy",
    links: [
      { label: "Academy overview", href: "/academy" },
      { label: "Junior Academy", href: "/academy/junior" },
      { label: "Senior Academy", href: "/academy/senior" },
      { label: "Professional Academy", href: "/academy/professional" },
      { label: "Browse all courses", href: "/courses" },
    ],
    promo: {
      label: "Profound IQ Academy",
      href: "/academy",
      ctaLabel: "Explore the Academy",
      ctaHref: "/academy",
    },
  },
  {
    key: "contact",
    label: "Contact",
    href: "/contact",
    links: [{ label: "Start a conversation", href: "/contact" }],
  },
];

export function getSectionByKey(key: NavSectionKey): NavSection | undefined {
  return NAV_SECTIONS.find(section => section.key === key);
}
