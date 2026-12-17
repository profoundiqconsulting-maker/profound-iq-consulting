import type { NavSection, NavSectionKey } from "./types";

export const NAV_PRIMARY_ITEMS: { label: string; href: string; section?: NavSectionKey }[] = [
  { label: "AI Learning", href: "/discover", section: "ai-learning" },
  { label: "AI Teaching", href: "/TeachingIntelligence", section: "ai-teaching" },
  { label: "Course Studio", href: "/CourseCreationStudio", section: "course-studio" },
  { label: "Pathway Guidance", href: "/PathwayGuidance", section: "pathway-guidance" },
  { label: "Courses", href: "/courses" },
  { label: "About", href: "/about" },
];

export const PRIMARY_NAV_HREFS = [
  "/discover",
  "/TeachingIntelligence",
  "/CourseCreationStudio",
  "/PathwayGuidance",
  "/courses",
  "/about",
];

export const SEARCH_ITEMS = [
  { label: "AI Personal Tutor", service: "AI Learning", href: "/AITutorDashboard" },
  { label: "AI Study Assistant", service: "AI Learning", href: "/StudyAssistantDashboard" },
  { label: "Document Tutor", service: "AI Learning", href: "/DocumentTutor" },
  { label: "AI Assessments", service: "AI Learning", href: "/assessment" },
  { label: "Adaptive Learning", service: "AI Learning", href: "/StudyPlanPage" },
  { label: "Study Planner", service: "AI Learning", href: "/StudyPlanPage" },
  { label: "Scheme of Work Generator", service: "AI Teaching", href: "/TeachingIntelligence" },
  { label: "Lesson Plan Generator", service: "AI Teaching", href: "/LessonGenerator" },
  { label: "Teaching Resources", service: "AI Teaching", href: "/TeachingStudioDashboard" },
  { label: "Authentic Assessment Studio", service: "AI Teaching", href: "/AIAssessment" },
  { label: "Rubric Generator", service: "AI Teaching", href: "/AssessmentEngineDashboard" },
  { label: "Assessment Intelligence", service: "AI Teaching", href: "/AssessmentEngineDashboard" },
  { label: "AI Course Creator", service: "Course Studio", href: "/CourseCreationStudio" },
  { label: "Course Development", service: "Course Studio", href: "/CourseCreationStudio" },
  { label: "Learning Materials", service: "Course Studio", href: "/TeachingStudioDashboard" },
  { label: "Course Publishing", service: "Course Studio", href: "/CourseCreationStudio" },
  { label: "Course Commercialization", service: "Course Studio", href: "/CourseCreationStudio" },
  { label: "Junior to Senior Pathways", service: "Pathway Guidance", href: "/PathwayGuidance" },
  { label: "Senior to University", service: "Pathway Guidance", href: "/PathwayGuidance" },
  { label: "College and TVET Matching", service: "Pathway Guidance", href: "/PathwayGuidance" },
  { label: "Psychometric-Based Guidance", service: "Psychometrics", href: "/psychometrics" },
  { label: "Career personality", service: "Psychometrics", href: "/psychometrics" },
  { label: "Leadership potential", service: "Psychometrics", href: "/psychometrics" },
];

export const NAV_SECTIONS: NavSection[] = [
  {
    key: "ai-learning",
    label: "AI Learning",
    description: "Personalised tutoring, adaptive study tools and intelligent document Q&A for learners at every level.",
    links: [
      { label: "AI Personal Tutor", href: "/AITutorDashboard" },
      { label: "AI Study Assistant", href: "/StudyAssistantDashboard" },
      { label: "Document Tutor", href: "/DocumentTutor" },
      { label: "AI Assessments", href: "/assessment" },
      { label: "Adaptive Learning", href: "/StudyPlanPage" },
      { label: "Study Planner", href: "/StudyPlanPage" },
    ],
    promo: {
      label: "Start Learning with AI",
      href: "/discover",
      ctaLabel: "Explore AI Learning",
      ctaHref: "/discover",
    },
  },
  {
    key: "ai-teaching",
    label: "AI Teaching",
    description: "Curriculum-aligned tools for scheme of work, lesson planning, teaching resources, authentic assessment and rubric intelligence.",
    links: [
      { label: "Scheme of Work Generator", href: "/TeachingIntelligence" },
      { label: "Lesson Plan Generator", href: "/LessonGenerator" },
      { label: "Teaching Resources", href: "/TeachingStudioDashboard" },
      { label: "Authentic Assessment Studio", href: "/AIAssessment" },
      { label: "Rubric Generator", href: "/AssessmentEngineDashboard" },
      { label: "Assessment Intelligence", href: "/AssessmentEngineDashboard" },
    ],
    promo: {
      label: "Teach with Intelligence",
      href: "/TeachingIntelligence",
      ctaLabel: "Explore AI Teaching",
      ctaHref: "/TeachingIntelligence",
    },
  },
  {
    key: "course-studio",
    label: "Course Studio",
    description: "Turn expertise into structured, commercially viable courses with AI generation, quality review and integrated publishing.",
    links: [
      { label: "AI Course Creator", href: "/CourseCreationStudio" },
      { label: "Course Development", href: "/CourseCreationStudio" },
      { label: "Learning Materials", href: "/TeachingStudioDashboard" },
      { label: "Course Publishing", href: "/CourseCreationStudio" },
      { label: "Course Commercialization", href: "/CourseCreationStudio" },
    ],
    promo: {
      label: "Create Your Course",
      href: "/CourseCreationStudio",
      ctaLabel: "Create Your Course",
      ctaHref: "/CourseCreationStudio",
    },
  },
  {
    key: "pathway-guidance",
    label: "Pathway Guidance",
    description: "Educational progression guidance from junior to senior school and senior school to tertiary education, informed by psychometric insights.",
    links: [
      { label: "Junior to Senior Pathways", href: "/PathwayGuidance" },
      { label: "Senior to University", href: "/PathwayGuidance" },
      { label: "College and TVET Matching", href: "/PathwayGuidance" },
      { label: "Psychometric-Based Guidance", href: "/psychometrics" },
    ],
    promo: {
      label: "Find Your Pathway",
      href: "/PathwayGuidance",
      ctaLabel: "Explore Guidance",
      ctaHref: "/PathwayGuidance",
    },
  },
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
