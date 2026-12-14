import {
  Activity,
  Award,
  BarChart3,
  BookOpen,
  Bookmark,
  BrainCircuit,
  ClipboardCheck,
  ClipboardList,
  Database,
  FileText,
  Folder,
  Gauge,
  LayoutDashboard,
  Mail,
  MessageSquare,
  Route,
  ShieldCheck,
  Settings,
  Users,
  Building2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type RoleNavItem = {
  id: string;
  labelKey:
    | "overview"
    | "settings"
    | "messages"
    | "certificates"
    | "selfAssessment"
    | "selfAssessmentReports"
    | "psychometrics"
    | "psychometricReports"
    | "careerPath"
    | "careerPathReports"
    | "courses"
    | "myWorkspace"
    | "enrolledCourses"
    | "myRoadmap"
    | "myIllustrations"
    | "adminObservatory"
    | "inbox"
    | "intelligence"
    | "organization"
    | "reports"
    | "security"
    | "staffWorkspace"
    | "userManagement"
    | "cohortManagement"
    | "contactInquiries"
    | "assignedInquiries"
    | "lessonReviews"
    | "reviewAnalytics"
    | "resources"
    | "surveys"
    | "operations"
    | "revenue";
  fallbackLabel: string;
  path: string;
  icon: LucideIcon;
  group: string;
};

export const adminNavItems: RoleNavItem[] = [
  {
    id: "admin-observatory",
    labelKey: "adminObservatory",
    fallbackLabel: "Overview",
    path: "/admin/overview",
    icon: BarChart3,
    group: "platform",
  },
  {
    id: "admin-users",
    labelKey: "userManagement",
    fallbackLabel: "Users",
    path: "/admin/users",
    icon: Users,
    group: "platform",
  },
  {
    id: "admin-cohorts",
    labelKey: "cohortManagement",
    fallbackLabel: "Cohorts",
    path: "/admin/cohorts",
    icon: Users,
    group: "platform",
  },
  {
    id: "admin-portals",
    labelKey: "organization",
    fallbackLabel: "Portals",
    path: "/admin/organization",
    icon: Building2,
    group: "platform",
  },
  {
    id: "admin-intelligence",
    labelKey: "intelligence",
    fallbackLabel: "Intelligence",
    path: "/admin/intelligence",
    icon: Gauge,
    group: "insights",
  },
  {
    id: "admin-reports",
    labelKey: "reports",
    fallbackLabel: "Reports",
    path: "/admin/reports",
    icon: FileText,
    group: "insights",
  },
  {
    id: "admin-security",
    labelKey: "security",
    fallbackLabel: "Security",
    path: "/admin/security",
    icon: ShieldCheck,
    group: "insights",
  },
  {
    id: "admin-operations",
    labelKey: "operations",
    fallbackLabel: "Operations",
    path: "/admin/operations",
    icon: Activity,
    group: "operations",
  },
  {
    id: "admin-revenue",
    labelKey: "revenue",
    fallbackLabel: "Revenue",
    path: "/admin/revenue",
    icon: Database,
    group: "operations",
  },
  {
    id: "admin-inbox",
    labelKey: "inbox",
    fallbackLabel: "Inquiries",
    path: "/admin/inbox",
    icon: Mail,
    group: "operations",
  },
  {
    id: "admin-communications",
    labelKey: "messages",
    fallbackLabel: "Communications",
    path: "/admin/communications",
    icon: MessageSquare,
    group: "operations",
  },
  {
    id: "admin-certificates",
    labelKey: "certificates",
    fallbackLabel: "Certificates",
    path: "/admin/certificates",
    icon: Award,
    group: "learning",
  },
  {
    id: "admin-psychometrics",
    labelKey: "psychometrics",
    fallbackLabel: "Psychometrics",
    path: "/admin/psychometrics",
    icon: BrainCircuit,
    group: "learning",
  },
  {
    id: "admin-courses",
    labelKey: "courses",
    fallbackLabel: "Courses",
    path: "/admin/courses",
    icon: BookOpen,
    group: "learning",
  },
  {
    id: "admin-assessment",
    labelKey: "selfAssessmentReports",
    fallbackLabel: "Assessment",
    path: "/admin/assessment",
    icon: ClipboardCheck,
    group: "learning",
  },
  {
    id: "admin-careerpath",
    labelKey: "careerPathReports",
    fallbackLabel: "CareerPath",
    path: "/admin/careerpath",
    icon: Users,
    group: "learning",
  },
  {
    id: "admin-staff",
    labelKey: "staffWorkspace",
    fallbackLabel: "Staff",
    path: "/admin/staff",
    icon: Users,
    group: "operations",
  },
  {
    id: "admin-resources",
    labelKey: "resources",
    fallbackLabel: "Resources",
    path: "/admin/resources",
    icon: Folder,
    group: "learning",
  },
  {
    id: "admin-surveys",
    labelKey: "surveys",
    fallbackLabel: "Surveys",
    path: "/admin/surveys",
    icon: BarChart3,
    group: "learning",
  },
  {
    id: "admin-system",
    labelKey: "settings",
    fallbackLabel: "System",
    path: "/admin/system",
    icon: Settings,
    group: "system",
  },
];

export const staffNavItems: RoleNavItem[] = [
  {
    id: "staff-portals",
    labelKey: "organization",
    fallbackLabel: "My Portals",
    path: "/portal",
    icon: Building2,
    group: "workspace",
  },
  {
    id: "staff-workspace",
    labelKey: "staffWorkspace",
    fallbackLabel: "Staff Workspace",
    path: "/staff/dashboard",
    icon: LayoutDashboard,
    group: "workspace",
  },
  {
    id: "staff-psychometrics",
    labelKey: "psychometrics",
    fallbackLabel: "Psychometrics",
    path: "/psychometrics",
    icon: BrainCircuit,
    group: "workspace",
  },
  {
    id: "staff-inquiries",
    labelKey: "assignedInquiries",
    fallbackLabel: "Assigned Inquiries",
    path: "/staff/inquiries",
    icon: Mail,
    group: "operations",
  },
  {
    id: "staff-reviews",
    labelKey: "lessonReviews",
    fallbackLabel: "Lesson Reviews",
    path: "/staff/reviews",
    icon: ClipboardCheck,
    group: "operations",
  },
  {
    id: "staff-settings",
    labelKey: "settings",
    fallbackLabel: "Workspace Settings",
    path: "/staff/settings",
    icon: Settings,
    group: "account",
  },
];

// Junior Academy navigation — scoped exclusively to portal/junior/dashboard
export const juniorNavItems: RoleNavItem[] = [
  {
    id: "junior-dashboard",
    labelKey: "overview",
    fallbackLabel: "Dashboard",
    path: "/portal/junior/dashboard",
    icon: LayoutDashboard,
    group: "myLearning",
  },
  {
    id: "junior-kjsea",
    labelKey: "selfAssessment",
    fallbackLabel: "KJSEA Subjects",
    path: "/portal/junior/KJSEASubjects",
    icon: ClipboardCheck,
    group: "myLearning",
  },
  {
    id: "junior-careerpath",
    labelKey: "careerPath",
    fallbackLabel: "Career Path",
    path: "/portal/junior/careerpath",
    icon: Users,
    group: "explore",
  },
];

// Senior Academy navigation — scoped exclusively to portal/senior
export const seniorNavItems: RoleNavItem[] = [
  {
    id: "senior-dashboard",
    labelKey: "overview",
    fallbackLabel: "Dashboard",
    path: "/portal/senior",
    icon: LayoutDashboard,
    group: "myLearning",
  },
  {
    id: "senior-introduction",
    labelKey: "overview",
    fallbackLabel: "Introduction",
    path: "/portal/senior/introduction",
    icon: LayoutDashboard,
    group: "myLearning",
  },
  {
    id: "senior-cluster-points",
    labelKey: "selfAssessment",
    fallbackLabel: "Cluster Points",
    path: "/portal/senior/cluster-points",
    icon: BarChart3,
    group: "progress",
  },
  {
    id: "senior-subject-matcher",
    labelKey: "careerPath",
    fallbackLabel: "Subject Matcher",
    path: "/portal/senior/subject-matcher",
    icon: Users,
    group: "explore",
  },
  {
    id: "senior-university-match",
    labelKey: "careerPath",
    fallbackLabel: "University Match",
    path: "/portal/senior/university-match",
    icon: Building2,
    group: "explore",
  },
  {
    id: "senior-psychometric",
    labelKey: "psychometrics",
    fallbackLabel: "Psychometric Assessment",
    path: "/portal/senior/psychometric",
    icon: BrainCircuit,
    group: "progress",
  },
  {
    id: "senior-analytics",
    labelKey: "reports",
    fallbackLabel: "Analytics",
    path: "/portal/senior/analytics",
    icon: BarChart3,
    group: "progress",
  },
  {
    id: "senior-mentorship",
    labelKey: "courses",
    fallbackLabel: "Mentorship",
    path: "/portal/senior/mentorship",
    icon: BookOpen,
    group: "courses",
  },
];

// General learner navigation (for portals without dedicated scoping)
// Only points to routes that still exist.
export const learnerNavItems: RoleNavItem[] = [
  {
    id: "learner-portals",
    labelKey: "courses",
    fallbackLabel: "My Portals",
    path: "/portal",
    icon: Building2,
    group: "explore",
  },
  {
    id: "learner-courses",
    labelKey: "courses",
    fallbackLabel: "Courses",
    path: "/courses",
    icon: BookOpen,
    group: "explore",
  },
  {
    id: "learner-self-assessment",
    labelKey: "selfAssessment",
    fallbackLabel: "Take Self-assessment",
    path: "/assessment",
    icon: ClipboardCheck,
    group: "explore",
  },
  {
    id: "learner-psychometrics-standalone",
    labelKey: "psychometrics",
    fallbackLabel: "Take Psychometrics",
    path: "/psychometrics",
    icon: BrainCircuit,
    group: "explore",
  },
  {
    id: "learner-careerpath-standalone",
    labelKey: "careerPath",
    fallbackLabel: "Explore CareerPath",
    path: "/careerpath",
    icon: Users,
    group: "explore",
  },
];

export const adminGroups = [
  { id: "platform", fallbackLabel: "Platform" },
  { id: "learning", fallbackLabel: "Learning" },
  { id: "insights", fallbackLabel: "Insights" },
  { id: "operations", fallbackLabel: "Operations" },
  { id: "system", fallbackLabel: "System" },
] as const;

export const staffGroups = [
  { id: "workspace", fallbackLabel: "Workspace" },
  { id: "operations", fallbackLabel: "Operations" },
  { id: "account", fallbackLabel: "Account" },
] as const;

export const learnerGroups = [
  { id: "myLearning", fallbackLabel: "My learning" },
  { id: "progress", fallbackLabel: "Reports & achievements" },
  { id: "explore", fallbackLabel: "Explore & grow" },
  { id: "account", fallbackLabel: "Account" },
] as const;

const normalizeRole = (role: string | undefined) => role?.toLowerCase().trim();

export function visibleDashboardNavItems(
  role: string | undefined,
  portals: string[] = []
) {
  const normalizedRole = normalizeRole(role);
  if (normalizedRole === "admin") return adminNavItems;
  if (normalizedRole === "staff") return staffNavItems;

  // User role — scope by portal
  if (portals.includes("junior")) return juniorNavItems;
  if (portals.includes("senior")) return seniorNavItems;
  return learnerNavItems;
}

export function visibleDashboardNavGroups(
  role: string | undefined,
  portals: string[] = []
) {
  const normalizedRole = normalizeRole(role);
  if (normalizedRole === "admin") return adminGroups;
  if (normalizedRole === "staff") return staffGroups;
  return learnerGroups;
}

export function getDashboardPageCount(totalItems: number, pageSize: number) {
  if (!Number.isFinite(totalItems) || totalItems <= 0) return 1;
  if (!Number.isFinite(pageSize) || pageSize <= 0) return 1;
  return Math.max(1, Math.ceil(totalItems / pageSize));
}

export function paginateDashboardItems<T>(
  items: T[],
  page: number,
  pageSize: number
) {
  const safePageSize =
    Number.isFinite(pageSize) && pageSize > 0
      ? Math.floor(pageSize)
      : items.length || 1;
  const pageCount = getDashboardPageCount(items.length, safePageSize);
  const safePage = Math.min(Math.max(1, Math.floor(page)), pageCount);
  return {
    items: items.slice((safePage - 1) * safePageSize, safePage * safePageSize),
    page: safePage,
    pageCount,
    pageSize,
    totalItems: items.length,
  };
}
