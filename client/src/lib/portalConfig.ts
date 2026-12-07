/* Profound IQ — Portal Configuration */
export type PortalTier = "junior" | "senior" | "tertiary" | "professional" | "organisation";

export type PortalConfig = {
  id: PortalTier;
  label: string;
  description: string;
  icon: string;
  signupGroup: "student" | "professional" | "organisation";
  headline: string;
  subheadline: string;
  cta: string;
  aiFeatures: string[];
  routes: { path: string; label: string }[];
};

export const PORTAL_CONFIG: Record<PortalTier, PortalConfig> = {
  junior: {
    id: "junior",
    label: "Junior School",
    description: "Fun assessments, gamified learning, and parent dashboards for ages 8-12.",
    icon: "🎓",
    signupGroup: "student",
    headline: "Learn, Play, Grow — Your Junior Learning Adventure",
    subheadline: "Fun assessments and gamified lessons designed for curious minds aged 8-12.",
    cta: "Start Your Adventure",
    aiFeatures: [
      "AI Tutor 'Buddy' — child-friendly concept explanations via RAG",
      "Adaptive difficulty based on performance",
      "AI-generated weekly parent progress narratives",
    ],
    routes: [
      { path: "/portal/junior/dashboard", label: "Dashboard" },
      { path: "/portal/junior/assessments", label: "Assessments" },
      { path: "/portal/junior/learning", label: "Learning" },
      { path: "/portal/junior/parent", label: "Parent Portal" },
      { path: "/portal/junior/progress", label: "Progress" },
    ],
  },
  senior: {
    id: "senior",
    label: "Senior School",
    description: "Career guidance, subject matching, and university pathways for ages 13-18.",
    icon: "📚",
    signupGroup: "student",
    headline: "Discover Your Path. Own Your Future.",
    subheadline: "Career guidance, subject matching, and university pathways for students aged 13-18.",
    cta: "Explore Your Career Path",
    aiFeatures: [
      "CareerPath AI — RAG-powered career recommendations",
      "Subject Advisor — optimal subject combinations for target careers",
      "University Matcher — AI-ranked universities by fit, cost, admission probability",
    ],
    routes: [
      { path: "/portal/senior", label: "Dashboard" },
      { path: "/portal/senior/psychometric", label: "Psychometric Assessment" },
      { path: "/portal/senior/careerpath", label: "CareerPath" },
      { path: "/portal/senior/subject-matcher", label: "Subject Matcher" },
      { path: "/portal/senior/university-match", label: "University Match" },
      { path: "/portal/senior/progress", label: "Progress" },
      { path: "/portal/senior/ai-assistant", label: "AI Assistant" },
    ],
  },
  tertiary: {
    id: "tertiary",
    label: "Tertiary / University",
    description: "Advanced assessments, CV building, and internship matching for university students.",
    icon: "🏛️",
    signupGroup: "student",
    headline: "Build Your Career. Launch Your Future.",
    subheadline: "Advanced assessments, CV building, and internship matching for university students.",
    cta: "Build Your CV",
    aiFeatures: [
      "CV Reviewer — ATS compatibility, keyword gaps, improvement suggestions",
      "Internship Matcher — ranks opportunities by skill fit and career trajectory",
      "Skill Gap Analyzer — compares skills to job requirements; recommends courses",
    ],
    routes: [
      { path: "/portal/tertiary/dashboard", label: "Dashboard" },
      { path: "/portal/tertiary/assessments", label: "Assessments" },
      { path: "/portal/tertiary/cv-builder", label: "CV Builder" },
      { path: "/portal/tertiary/internships", label: "Internships" },
      { path: "/portal/tertiary/courses", label: "Courses" },
    ],
  },
  professional: {
    id: "professional",
    label: "Professional",
    description: "Executive assessments, professional courses, and career coaching.",
    icon: "💼",
    signupGroup: "professional",
    headline: "Elevate Your Career. Lead with Insight.",
    subheadline: "Executive assessments, professional courses, and career coaching for ambitious professionals.",
    cta: "Take Executive Assessment",
    aiFeatures: [
      "Executive Coach AI — conversational coaching via RAG over leadership frameworks",
      "Assessment Interpreter — explains psychometric results in business context",
      "Course Recommender — suggests courses based on assessment gaps and career goals",
    ],
    routes: [
      { path: "/portal/professional/dashboard", label: "Dashboard" },
      { path: "/portal/professional/assessment", label: "Executive Assessment" },
      { path: "/portal/professional/courses", label: "Courses" },
      { path: "/portal/professional/coaching", label: "Coaching" },
      { path: "/portal/professional/reports", label: "Reports" },
    ],
  },
  organisation: {
    id: "organisation",
    label: "Organisation",
    description: "Team assessments, talent analytics, and bulk licensing for organisations.",
    icon: "🏢",
    signupGroup: "organisation",
    headline: "Empower Your Team. Transform Your Organisation.",
    subheadline: "Team assessments, talent analytics, and bulk licensing for organisations of all sizes.",
    cta: "Request Organisation Demo",
    aiFeatures: [
      "Talent Analytics AI — identifies team strengths, gaps, succession risks",
      "Bulk Assessment Insights — AI summaries of cohort results",
      "Attrition Predictor — flags flight-risk employees",
      "Custom Report Generator — natural-language queries over org data",
    ],
    routes: [
      { path: "/portal/organisation/dashboard", label: "Dashboard" },
      { path: "/portal/organisation/bulk", label: "Bulk Assessments" },
      { path: "/portal/organisation/analytics", label: "Analytics" },
      { path: "/portal/organisation/users", label: "User Management" },
      { path: "/portal/organisation/billing", label: "Billing" },
    ],
  },
};

export const SIGNUP_GROUPS = [
  {
    id: "student" as const,
    label: "Student",
    description: "Junior, Senior, and Tertiary learning pathways",
    portals: ["junior", "senior", "tertiary"] as PortalTier[],
  },
  {
    id: "professional" as const,
    label: "Professional",
    description: "Executive assessments and career development",
    portals: ["professional"] as PortalTier[],
  },
  {
    id: "organisation" as const,
    label: "Organisation",
    description: "Team assessments, analytics, and bulk licensing",
    portals: ["organisation"] as PortalTier[],
  },
];

export function getPortalsForGroup(group: "student" | "professional" | "organisation"): PortalTier[] {
  return SIGNUP_GROUPS.find(g => g.id === group)?.portals ?? [];
}

export function getPortalConfig(tier: PortalTier): PortalConfig {
  return PORTAL_CONFIG[tier];
}