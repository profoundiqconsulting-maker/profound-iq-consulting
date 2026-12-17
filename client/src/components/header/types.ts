export type NavSectionKey =
  | "about"
  | "academy"
  | "services"
  | "school-solutions"
  | "courses"
  | "psychometrics"
  | "assessment"
  | "careerpath"
  | "insights"
  | "resources"
  | "contact"
  | "portals"
  | "ai-learning"
  | "ai-teaching"
  | "course-studio"
  | "pathway-guidance";

export type MegaMenuSection = NavSectionKey;

export interface NavLink {
  label: string;
  href: string;
  section?: NavSectionKey;
  active?: boolean;
}

export interface NavSection {
  key: NavSectionKey;
  label: string;
  href?: string;
  description?: string;
  links: NavLink[];
  promo?: {
    label: string;
    href: string;
    ctaLabel: string;
    ctaHref: string;
  };
}

export interface HeaderVariant {
  variant: "home" | "public" | "journey" | "workspace";
}

export type PaystackInlineProductType =
  | "assessment"
  | "psychometric"
  | "careerpath"
  | "course"
  | "course_stage"
  | "pre_uni_mentorship_stage"
  | "resource";
