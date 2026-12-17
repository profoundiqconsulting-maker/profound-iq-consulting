/* Profound IQ Consulting — Executive Observatory app shell. Keep the public landing page as the primary route and preserve the light theme provider so semantic tokens stay aligned with the custom global CSS. */
import { lazy, Suspense, useEffect } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Redirect, Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { CookieConsent } from "./components/CookieConsent";
import { WhatsAppSupportWidget } from "./components/WhatsAppSupportWidget";
import { SeoHead } from "./components/SeoHead";
import { Footer } from "./components/Footer";
import { RoleBasedRedirect } from "./components/RoleBasedRedirect";
import { AdminRouteGuard } from "./components/AdminRouteGuard";
import { DashboardRouteGuard } from "./components/DashboardRouteGuard";
import { UniPathMilestoneGuard } from "./components/UniPathMilestoneGuard";
import { useAuth } from "@/_core/hooks/useAuth";
import {
  isSeniorMilestonePath,
  seniorLastMilestoneStorageKey,
} from "@/lib/seniorResume";

const Toaster = lazy(() =>
  import("@/components/ui/sonner").then(({ Toaster }) => ({
    default: Toaster,
  }))
);

const Home = lazy(() => import("./pages/Home"));
const PortalDashboard = lazy(() =>
  import("@/components/portal/PortalDashboard").then(m => ({
    default: m.PortalDashboard,
  }))
);
const ProfessionalDashboard = lazy(() =>
  import("./pages/portal/professional/Dashboard")
);
const ProfessionalServices = lazy(() =>
  import("./pages/academy/ProfessionalServices")
);
const KJSEASubjects = lazy(() =>
  import("@/pages/portal/junior/KJSEASubjects")
);
const PortalHome = lazy(() =>
  import("@/components/portal/PortalHome").then(m => ({
    default: m.PortalHome,
  }))
);
const SeniorPsychometric = lazy(
  () => import("./pages/portal/SeniorPsychometric")
);
const SeniorSubjectMatcher = lazy(
  () => import("./pages/portal/SeniorSubjectMatcher")
);
const SeniorUniversityMatch = lazy(
  () => import("./pages/portal/SeniorUniversityMatch")
);
const SeniorClusterPoints = lazy(() => import("./pages/portal/SeniorClusterPoints"));
const SeniorDashboard = lazy(() => import("./pages/portal/SeniorDashboard"));
const UniPathRoadmap = lazy(() => import("./pages/portal/UniPathRoadmap"));
const VerifyPayment = lazy(() => import("./pages/portal/senior/VerifyPayment"));
const UniPathIntroduction = lazy(
  () => import("./pages/portal/UniPathIntroduction")
);
const UniPathMentorship = lazy(
  () => import("./pages/portal/UniPathMentorship")
);
const SeniorAnalytics = lazy(() => import("./pages/portal/SeniorAnalytics"));
const UniPathCourses = lazy(() => import("./pages/portal/UniPathCourses"));
const About = lazy(() => import("./pages/About"));
const Services = lazy(() => import("./pages/Services"));
const SchoolSolutions = lazy(() => import("./pages/SchoolSolutions"));
const Resources = lazy(() => import("./pages/Resources"));
const Surveys = lazy(() => import("./pages/Surveys"));
const Blog = lazy(() => import("./pages/Blog"));
const InsightArticle = lazy(() => import("./pages/InsightArticle"));
const Contact = lazy(() => import("./pages/Contact"));
const Assessment = lazy(() => import("./pages/Assessment"));
const CareerPath = lazy(() => import("./pages/CareerPath"));
const Discover = lazy(() => import("./pages/Discover"));
const Pathways = lazy(() => import("./pages/Pathways"));
const Psychometrics = lazy(() => import("./pages/Psychometrics"));
const CourseComparison = lazy(() => import("./pages/CourseComparison"));
const CoursePaymentSuccess = lazy(() => import("./pages/CoursePaymentSuccess"));
const Auth = lazy(() => import("./pages/Auth"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const SharedReport = lazy(() => import("./pages/SharedReport"));
const CertificateVerification = lazy(
  () => import("./pages/CertificateVerification")
);
const AssessmentVerification = lazy(
  () => import("./pages/AssessmentVerification")
);
const PsychometricVerification = lazy(
  () => import("./pages/PsychometricVerification")
);
const CareerPathVerification = lazy(
  () => import("./pages/CareerPathVerification")
);
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const TermsOfService = lazy(() => import("./pages/TermsOfService"));
const CookiePolicy = lazy(() => import("./pages/CookiePolicy"));
const AccessibilityStatement = lazy(
  () => import("./pages/AccessibilityStatement")
);
const NotFound = lazy(() => import("./pages/NotFound"));
const NewsletterAction = lazy(() => import("./pages/NewsletterAction"));

const Courses = lazy(() => import("./pages/Courses"));
const CourseModules = lazy(() => import("./pages/CourseModules"));
const CourseComplete = lazy(() => import("./pages/CourseComplete"));
const CourseQuizPage = lazy(() => import("./pages/CourseQuizPage"));
const CoursePlayer = lazy(() => import("./pages/CoursePlayer/CoursePlayer"));
const CoursePlayerRedirect = lazy(() =>
  import("./pages/CoursePlayer/CoursePlayerRedirect")
);
const CourseRecommendations = lazy(() =>
  import("./pages/CourseRecommendations")
);
const CourseEnrollment = lazy(() => import("./pages/CourseEnrollment"));
const StaffDashboard = lazy(() => import("./pages/StaffDashboard"));
const AdminApp = lazy(() => import("./pages/admin/AdminApp"));
const Academy = lazy(() => import("./pages/academy/Academy"));
const AcademyJunior = lazy(() => import("./pages/academy/Junior"));
const AcademySenior = lazy(() => import("./pages/academy/Senior"));
const AcademyProfessional = lazy(() => import("./pages/academy/Professional"));
const GuardianDashboard = lazy(() => import("./pages/GuardianDashboard"));
const InstructorDashboard = lazy(() => import("./pages/InstructorDashboard"));

// AI Tutor module pages
const AITutorDashboard = lazy(() => import("./pages/AITutorDashboard"));
const StudyAssistantDashboard = lazy(() => import("./pages/StudyAssistantDashboard"));
const DocumentTutor = lazy(() => import("./pages/DocumentTutor"));
const LessonGenerator = lazy(() => import("./pages/LessonGenerator"));
const TeachingStudioDashboard = lazy(() => import("./pages/TeachingStudioDashboard"));
const AIAssessment = lazy(() => import("./pages/AIAssessment"));
const AssessmentEngineDashboard = lazy(() => import("./pages/AssessmentEngineDashboard"));
const CourseCreationStudio = lazy(() => import("./pages/CourseCreationStudio"));
const PathwayGuidance = lazy(() => import("./pages/PathwayGuidance"));
const TeacherDashboard = lazy(() => import("./pages/TeacherWorkspace"));
const InstitutionManagement = lazy(() => import("./pages/InstitutionManagement"));
const TeachingIntelligence = lazy(() => import("./pages/TeachingIntelligence"));

/** Legacy /riasec URLs redirect to their /careerpath equivalents,
 * preserving any query string (e.g. ?reference= on reports). */
function CareerPathRedirect({ to }: { to: string }) {
  return <Redirect to={`${to}${window.location.search}`} />;
}

function MySpace() {
  const [, navigate] = useLocation();
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    if (!isAuthenticated || !user?.role) {
      navigate("/auth?mode=login", { replace: true });
      return;
    }
    const role = user.role?.toLowerCase();
    if (role === "admin") {
      navigate("/admin/overview", { replace: true });
    } else if (role === "staff") {
      navigate("/staff", { replace: true });
    } else {
      navigate("/dashboard/overview", { replace: true });
    }
  }, [isAuthenticated, user?.role, navigate]);

  return null;
}

function AuthAliasRedirect() {
  const [, navigate] = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const query = new URLSearchParams();
    query.set(
      "mode",
      window.location.pathname === "/signup" ? "register" : "login"
    );
    const returnTo = params.get("returnTo");
    const invite = params.get("invite");
    const course = params.get("course");
    const portal = params.get("portal");
    if (returnTo) query.set("returnTo", returnTo);
    if (invite) query.set("invite", invite);
    if (course) query.set("course", course);
    if (portal) query.set("portal", portal);
    navigate(`/auth?${query.toString()}`, { replace: true });
  }, [navigate]);

  return null;
}

function JuniorAssessmentsRedirect() {
  const [, navigate] = useLocation();

  useEffect(() => {
    navigate("/portal/junior/careerpath", { replace: true });
  }, [navigate]);

  return null;
}

function RouteLoading() {
  return (
    <main
      className="min-h-[70vh] bg-[#f7f3e8] px-4 py-8 text-[var(--fg)] sm:px-6 lg:px-8"
      role="status"
      aria-live="polite"
      aria-label="Loading page"
    >
      <div className="mx-auto max-w-7xl animate-pulse space-y-8 motion-reduce:animate-none">
        <div className="flex items-center justify-between border-b border-[#16243d]/10 pb-5">
          <div className="h-7 w-40 rounded-sm bg-[#16243d]/10" />
          <div className="hidden gap-3 sm:flex">
            <div className="h-3 w-16 rounded bg-[#16243d]/10" />
            <div className="h-3 w-20 rounded bg-[#16243d]/10" />
            <div className="h-3 w-14 rounded bg-[#16243d]/10" />
          </div>
          <div className="h-9 w-9 rounded-full bg-[var(--brand)]/25 sm:hidden" />
        </div>
        <div className="grid gap-8 lg:grid-cols-[1.05fr_.95fr] lg:items-center">
          <div className="space-y-5">
            <div className="h-3 w-28 rounded bg-[var(--brand)]/35" />
            <div className="h-12 w-full max-w-xl rounded bg-[#16243d]/12 sm:h-16" />
            <div className="h-4 w-full max-w-lg rounded bg-[#16243d]/8" />
            <div className="h-4 w-4/5 max-w-md rounded bg-[#16243d]/8" />
            <div className="flex gap-3 pt-2">
              <div className="h-11 w-32 rounded bg-[#16243d]/12" />
              <div className="h-11 w-28 rounded border border-[#16243d]/10 bg-white/50" />
            </div>
          </div>
          <div className="min-h-56 rounded-sm border border-[var(--brand)]/25 bg-white/55 p-5">
            <div className="h-full min-h-48 rounded-sm bg-[#16243d]/6" />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="h-28 rounded-sm border border-[#16243d]/10 bg-white/55" />
          <div className="h-28 rounded-sm border border-[#16243d]/10 bg-white/55" />
          <div className="h-28 rounded-sm border border-[#16243d]/10 bg-white/55" />
        </div>
        <span className="sr-only">Loading workspace</span>
      </div>
    </main>
  );
}

function Router() {
  const [location] = useLocation();
  const { user } = useAuth();
  const userKey =
    (user as { openId?: string; id?: string | number } | null)?.openId ??
    (user as { id?: string | number } | null)?.id ??
    user?.email ??
    null;

  useEffect(() => {
    if (!isSeniorMilestonePath(location)) return;
    try {
      localStorage.setItem(
        seniorLastMilestoneStorageKey(userKey ? String(userKey) : null),
        location,
      );
    } catch {
      return;
    }
  }, [location, userKey]);

  // Public marketing footer — hidden inside portals/workspaces/admin and
  // on checkout flows where it would distract from the task.
  const hideSiteFooter =
    [
      "/portal",
      "/dashboard",
      "/junior/dashboard",
      "/senior/dashboard",
      "/professional/dashboard",
      "/admin/dashboard",
      "/staff/dashboard",
      "/instructor/dashboard",
      "/organisation/dashboard",
      "/admin",
      "/staff",
      "/settings",
      // No site footer on learning/assessment journeys: portal, courses,
      // psychometrics, and CareerPath (incl. legacy /riasec redirects).
      "/courses",
      "/psychometrics",
      "/careerpath",
      "/riasec",
    ].some(prefix => location.startsWith(prefix)) ||
    location.includes("/checkout") ||
    // No site footer anywhere in the assessment flow (taking the
    // assessment, paying, and viewing results stay distraction-free).
    location === "/assessment" ||
    location.startsWith("/assessment/") ||
    location === "/assessments" ||
    location.startsWith("/verify/assessment") ||
    location === "/careerpath/assessment" ||
    location === "/riasec/assessment";

  return (
    <>
      <Suspense fallback={<RouteLoading />}>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/about" component={About} />
        <Route path="/services" component={Services} />
        <Route path="/school-solutions" component={SchoolSolutions} />
        <Route path="/resources" component={Resources} />
        <Route path="/surveys" component={Surveys} />
        <Route path="/blog" component={Blog} />
        <Route path="/blog/:slug" component={InsightArticle} />
        <Route path="/contact" component={Contact} />
        <Route
          path="/newsletter/confirm"
          component={() => <NewsletterAction action="confirm" />}
        />
        <Route
          path="/newsletter/unsubscribe"
          component={() => <NewsletterAction action="unsubscribe" />}
        />
        <Route path="/assessment" component={Assessment} />
        <Route path="/assessments" component={Assessment} />
        <Route path="/careerpath" component={CareerPath} />
        <Route path="/careerpath/assessment" component={CareerPath} />
        <Route path="/careerpath/checkout" component={CareerPath} />
        <Route path="/careerpath/reports" component={CareerPath} />
        <Route path="/careerpath/certificate" component={CareerPath} />
        <Route path="/discover" component={Discover} />
        <Route path="/pathways" component={Pathways} />
        <Route path="/riasec" component={() => <CareerPathRedirect to="/careerpath" />} />
        <Route path="/riasec/assessment" component={() => <CareerPathRedirect to="/careerpath/assessment" />} />
        <Route path="/riasec/checkout" component={() => <CareerPathRedirect to="/careerpath/checkout" />} />
        <Route path="/riasec/reports" component={() => <CareerPathRedirect to="/careerpath/reports" />} />
        <Route path="/riasec/certificate" component={() => <CareerPathRedirect to="/careerpath/certificate" />} />
        <Route path="/psychometrics" component={Psychometrics} />
        <Route path="/psychometrics/:slug" component={Psychometrics} />
        <Route path="/courses" component={Courses} />
        <Route path="/courses/compare" component={CourseComparison} />
        <Route
          path="/courses/payment-success"
          component={CoursePaymentSuccess}
        />
        <Route path="/courses/:slug/complete" component={CourseComplete} />
        <Route path="/courses/:slug/quiz" component={CourseQuizPage} />
        <Route path="/courses/:slug/modules" component={CourseModules} />
        <Route path="/courses/:slug/quiz" component={CourseQuizPage} />
        <Route path="/courses/:slug/player" component={CoursePlayer} />
        <Route path="/courses/:slug/enroll" component={CourseEnrollment} />
        <Route path="/courses/recommendations" component={CourseRecommendations} />
        <Route path="/courses/:slug" component={CoursePlayerRedirect} />

        {/* Academy routes */}
        <Route path="/academy" component={Academy} />
        <Route path="/academy/junior" component={AcademyJunior} />
        <Route path="/academy/senior" component={AcademySenior} />
        <Route path="/academy/professional" component={AcademyProfessional} />
        <Route path="/academy/professional/services" component={ProfessionalServices} />

        {/* AI Tutor module routes */}
        <Route path="/AITutorDashboard" component={AITutorDashboard} />
        <Route path="/StudyAssistantDashboard" component={StudyAssistantDashboard} />
        <Route path="/DocumentTutor" component={DocumentTutor} />
        <Route path="/LessonGenerator" component={LessonGenerator} />
        <Route path="/TeachingStudioDashboard" component={TeachingStudioDashboard} />
        <Route path="/AIAssessment" component={AIAssessment} />
        <Route path="/AssessmentEngineDashboard" component={AssessmentEngineDashboard} />
        <Route path="/CourseCreationStudio" component={CourseCreationStudio} />
        <Route path="/PathwayGuidance" component={PathwayGuidance} />
        <Route path="/TeacherDashboard" component={TeacherDashboard} />
        <Route path="/InstitutionManagement" component={InstitutionManagement} />
        <Route path="/TeachingIntelligence" component={TeachingIntelligence} />

        {/* Guardian and instructor dashboards */}
        <Route path="/guardian" component={() => (
          <DashboardRouteGuard requireAuth>
            <GuardianDashboard />
          </DashboardRouteGuard>
        )} />
        <Route path="/guardian/dashboard" component={() => (
          <DashboardRouteGuard requireAuth>
            <GuardianDashboard />
          </DashboardRouteGuard>
        )} />
        <Route path="/instructor" component={() => <Redirect to="/instructor/dashboard" />} />
        <Route path="/instructor/dashboard" component={() => (
          <DashboardRouteGuard requireAuth>
            <InstructorDashboard />
          </DashboardRouteGuard>
        )} />

        {/* Harmonized dashboard routes (canonical paths) */}
        <Route
          path="/junior/dashboard"
          component={() => (
            <DashboardRouteGuard requireAuth={false} allowedPortals={["junior"]}>
              <PortalDashboard portal="junior" />
            </DashboardRouteGuard>
          )}
        />
        <Route
          path="/senior/dashboard"
          component={() => (
            <DashboardRouteGuard requireAuth allowedPortals={["senior"]}>
              <UniPathRoadmap />
            </DashboardRouteGuard>
          )}
        />
        <Route
          path="/professional/dashboard"
          component={() => (
            <DashboardRouteGuard requireAuth allowedPortals={["professional"]}>
              <ProfessionalDashboard />
            </DashboardRouteGuard>
          )}
        />
        <Route
          path="/admin/dashboard"
          component={() => (
            <DashboardRouteGuard requireAuth allowedRoles={["admin"]}>
              <AdminApp />
            </DashboardRouteGuard>
          )}
        />
        <Route
          path="/staff/dashboard"
          component={() => (
            <DashboardRouteGuard requireAuth allowedRoles={["staff"]}>
              <StaffDashboard />
            </DashboardRouteGuard>
          )}
        />
        <Route
          path="/organisation/dashboard"
          component={() => (
            <DashboardRouteGuard requireAuth allowedPortals={["organisation"]}>
              <PortalDashboard portal="organisation" />
            </DashboardRouteGuard>
          )}
        />

        {/* Portal routes (backward-compatible redirects to canonical paths) */}
        <Route path="/portal" component={() => <Redirect to="/junior/dashboard" />} />
        <Route
          path="/portal/junior/KJSEASubjects"
          component={KJSEASubjects}
        />
        <Route
          path="/portal/junior/careerpath"
          component={CareerPath}
        />
        <Route
          path="/portal/junior/careerpath/assessment"
          component={CareerPath}
        />
        <Route
          path="/portal/junior/careerpath/checkout"
          component={CareerPath}
        />
        <Route
          path="/portal/junior/careerpath/reports"
          component={CareerPath}
        />
        <Route
          path="/portal/junior/careerpath/certificate"
          component={CareerPath}
        />
        <Route
          path="/portal/junior/assessments"
          component={JuniorAssessmentsRedirect}
        />
        <Route
          path="/portal/junior/dashboard"
          component={() => <PortalDashboard portal="junior" />}
        />
        <Route
          path="/portal/junior"
          component={() => <Redirect to="/junior/dashboard" />}
        />
        <Route
          path="/portal/junior/:rest*"
          component={() => (
            <DashboardRouteGuard requireAuth={false} allowedPortals={["junior"]}>
              <PortalDashboard portal="junior" />
            </DashboardRouteGuard>
          )}
        />
<Route
          path="/portal/senior/cluster-points"
          component={() => (
            <UniPathMilestoneGuard milestoneId={2}>
              <SeniorClusterPoints />
            </UniPathMilestoneGuard>
          )}
        />
<Route
          path="/portal/senior/introduction"
          component={() => (
            <UniPathMilestoneGuard milestoneId={1}>
              <UniPathIntroduction />
            </UniPathMilestoneGuard>
          )}
        />
        <Route path="/portal/senior" component={() => <UniPathRoadmap />} />
        <Route
          path="/portal/senior/courses"
          component={() => <UniPathCourses />}
        />
        <Route
          path="/portal/senior/mentorship"
          component={() => (
            <UniPathMilestoneGuard milestoneId={7}>
              <UniPathMentorship />
            </UniPathMilestoneGuard>
          )}
        />
        <Route
          path="/portal/senior/dashboard"
          component={() => <SeniorDashboard />}
        />
        <Route
          path="/portal/senior/psychometric"
          component={() => (
            <UniPathMilestoneGuard milestoneId={4}>
              <SeniorPsychometric />
            </UniPathMilestoneGuard>
          )}
        />
        <Route
          path="/portal/senior/subject-matcher"
          component={() => (
            <UniPathMilestoneGuard milestoneId={3}>
              <SeniorSubjectMatcher />
            </UniPathMilestoneGuard>
          )}
        />
        <Route
          path="/portal/senior/university-match"
          component={() => (
            <UniPathMilestoneGuard milestoneId={5}>
              <SeniorUniversityMatch />
            </UniPathMilestoneGuard>
          )}
        />
        <Route
          path="/portal/senior/progress"
          component={() => <Redirect to="/portal/senior" />}
        />
        <Route
          path="/portal/senior/ai-assistant"
          component={() => <Redirect to="/portal/senior" />}
        />
        <Route
          path="/portal/senior/analytics"
          component={() => (
            <UniPathMilestoneGuard milestoneId={6}>
              <SeniorAnalytics />
            </UniPathMilestoneGuard>
          )}
        />
        <Route
          path="/portal/senior/verify-payment"
          component={() => <VerifyPayment />}
        />
        <Route
          path="/portal/tertiary/:rest*"
          component={() => <Redirect to="/senior/dashboard" />}
        />
        <Route
          path="/portal/tertiary"
          component={() => <Redirect to="/senior/dashboard" />}
        />
        <Route
          path="/portal/professional/dashboard"
          component={() => <Redirect to="/professional/dashboard" />}
        />
        <Route
          path="/portal/professional/:rest*"
          component={() => (
            <DashboardRouteGuard requireAuth allowedPortals={["professional"]}>
              <PortalDashboard portal="professional" />
            </DashboardRouteGuard>
          )}
        />
        <Route
          path="/portal/professional"
          component={() => <Redirect to="/professional/dashboard" />}
        />
        <Route
          path="/portal/organisation/dashboard"
          component={() => <Redirect to="/organisation/dashboard" />}
        />
        <Route
          path="/portal/organisation/:rest*"
          component={() => (
            <DashboardRouteGuard requireAuth allowedPortals={["organisation"]}>
              <PortalDashboard portal="organisation" />
            </DashboardRouteGuard>
          )}
        />
        <Route
          path="/portal/organisation"
          component={() => <Redirect to="/organisation/dashboard" />}
        />
        <Route
          path="/admin/*"
          component={() => (
            <AdminRouteGuard>
              <AdminApp />
            </AdminRouteGuard>
          )}
        />
        <Route
          path="/staff"
          component={() => (
            <Suspense fallback={<RouteLoading />}>
              <StaffDashboard />
            </Suspense>
          )}
        />
        <Route
          path="/staff/inquiries"
          component={() => (
            <Suspense fallback={<RouteLoading />}>
              <StaffDashboard defaultTab="inquiries" />
            </Suspense>
          )}
        />
        <Route
          path="/staff/reviews"
          component={() => (
            <Suspense fallback={<RouteLoading />}>
              <StaffDashboard defaultTab="review" />
            </Suspense>
          )}
        />
        <Route path="/dashboard" component={RoleBasedRedirect} />
        <Route path="/settings" component={RoleBasedRedirect} />
        <Route path="/auth" component={Auth} />
        <Route path="/login" component={AuthAliasRedirect} />
        <Route path="/signup" component={AuthAliasRedirect} />
        <Route path="/reset-password" component={ResetPassword} />
        <Route path="/shared-report" component={SharedReport} />
        <Route path="/verify/assessment" component={AssessmentVerification} />
        <Route path="/verify/certificate" component={CertificateVerification} />
        <Route
          path="/verify/psychometric"
          component={PsychometricVerification}
        />
        <Route path="/verify/careerpath" component={CareerPathVerification} />
        <Route path="/privacy" component={PrivacyPolicy} />
        <Route path="/privacy-policy" component={PrivacyPolicy} />
        <Route path="/terms" component={TermsOfService} />
        <Route path="/terms-of-service" component={TermsOfService} />
        <Route path="/cookies" component={CookiePolicy} />
        <Route path="/accessibility" component={AccessibilityStatement} />
        <Route path="/404" component={NotFound} />
        <Route component={NotFound} />
      </Switch>
      </Suspense>
      {!hideSiteFooter && <Footer />}
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light" switchable>
        <TooltipProvider>
          <Suspense fallback={null}>
            <Toaster />
          </Suspense>
          <SeoHead />
          <Router />
          <WhatsAppSupportWidget />
          <CookieConsent />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

/* Route contract: path="/courses/compare" path="/careerpath/assessment" path="/careerpath/checkout" path="/careerpath/reports" path="/careerpath" "/dashboard/print-pathways" */

