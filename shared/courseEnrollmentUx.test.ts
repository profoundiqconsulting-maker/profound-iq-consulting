import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const workspaceSource = readFileSync(
  resolve(process.cwd(), "client/src/pages/CourseWorkspace.tsx"),
  "utf8"
);
const coursesSource = readFileSync(
  resolve(process.cwd(), "client/src/pages/Courses.tsx"),
  "utf8"
);
const enrollmentFormSource = readFileSync(
  resolve(process.cwd(), "client/src/components/CourseEnrollmentForm.tsx"),
  "utf8"
);
const appSource = readFileSync(
  resolve(process.cwd(), "client/src/App.tsx"),
  "utf8"
);
const accessSource = readFileSync(
  resolve(process.cwd(), "shared/courseAccess.ts"),
  "utf8"
);
const routerSource = readFileSync(
  resolve(process.cwd(), "server/routers.ts"),
  "utf8"
);
const authSource = readFileSync(
  resolve(process.cwd(), "client/src/pages/Auth.tsx"),
  "utf8"
);
const dashboardSource = readFileSync(
  resolve(process.cwd(), "client/src/pages/UserDashboard.tsx"),
  "utf8"
);
const dashboardLayoutSource = readFileSync(
  resolve(process.cwd(), "client/src/components/DashboardLayout.tsx"),
  "utf8"
);
const adminDashboardSource = readFileSync(
  resolve(process.cwd(), "client/src/pages/AdminDashboard.tsx"),
  "utf8"
);
const stepperSource = readFileSync(
  resolve(
    process.cwd(),
    "client/src/components/course/CourseMilestoneStepper.tsx"
  ),
  "utf8"
);
const seniorPreUniSource = readFileSync(
  resolve(
    process.cwd(),
    "client/src/pages/portal/senior/PreUniMentorship.tsx"
  ),
  "utf8"
);

describe("course enrollment access flow", () => {
  it("completes enrollment during registration and preserves a course return route", () => {
    expect(workspaceSource).toContain("<CourseEnrollmentForm");
    expect(workspaceSource).toContain("mode=login&returnTo=");
    expect(workspaceSource).not.toContain("mode=register&returnTo=");
    expect(authSource).toContain("const [explicitReturnTo]");
    expect(authSource).toContain("const returnTo =");
    expect(authSource).toContain("PORTAL_CONFIG[portal].routes[0]?.path");
    expect(authSource).toContain('role="radiogroup"');
    expect(authSource).toContain("portal-signup-label");
    expect(authSource).toContain("navigate(returnTo)");
    expect(authSource).toContain("enrollmentCourseSlug");
    // Plain registration is aligned with the enrollment form's Learner
    // account section: password + confirm, same one-step copy.
    expect(authSource).toContain("Learner account");
    expect(authSource).toContain("Confirm password");
    expect(authSource).toContain('id="register-confirm-password"');
    expect(authSource).toContain('return setFormError("Passwords do not match.");');
    expect(authSource).toContain('variant="inline"');
    expect(enrollmentFormSource).toContain("const signupHref =");
    expect(enrollmentFormSource).toContain(
      "`/auth?mode=register&course=${courseSlug}&returnTo=${encodeURIComponent("
    );
    expect(enrollmentFormSource).toContain(
      "`/courses/${courseSlug}?workspace=1`"
    );
    expect(appSource).toContain("function AuthAliasRedirect()");
    expect(appSource).toContain(
      'window.location.pathname === "/signup" ? "register" : "login"'
    );
    expect(appSource).toContain(
      '<Route path="/signup" component={AuthAliasRedirect} />'
    );
    expect(appSource).toContain('query.set("course", course)');
    const signupRedirect = enrollmentFormSource.indexOf("navigate(signupHref)");
    const openEnrollmentForm = enrollmentFormSource.indexOf("setIsOpen(true)");
    expect(signupRedirect).toBeGreaterThan(-1);
    expect(openEnrollmentForm).toBeGreaterThan(signupRedirect);
  });

  it("shows a single unlock gate naming the modules each stage opens", () => {
    expect(workspaceSource).toContain("<UnlockCard");
    expect(workspaceSource).toContain("formatStageModuleRange");
    expect(workspaceSource).not.toContain("Pay to unlock Stage");
    expect(workspaceSource).not.toContain("Enroll to unlock this lesson.");
    expect(accessSource).toContain("moduleRangeForStage");
  });

  it("connects sitewide signup links to registration and preserves the current page", () => {
    const enrollmentFormSource = readFileSync(
      resolve(process.cwd(), "client/src/components/CourseEnrollmentForm.tsx"),
      "utf8"
    );
    expect(enrollmentFormSource).toContain(
      "`/auth?mode=register&course=${courseSlug}&returnTo=${encodeURIComponent("
    );
  });

  it("shares required account details between signup and course enrollment", () => {
    expect(authSource).toContain(
      "courseEnrollmentAccountDetailsSchema.safeParse"
    );
    expect(authSource).toMatch(/id="register-email"[\s\S]{0,100}required/);
    expect(authSource).toMatch(/id="register-phone"[\s\S]{0,800}required/);
    expect(authSource).toContain("Email, phone, or username");
    expect(enrollmentFormSource).toContain(
      "email: user.email || current.email"
    );
    expect(enrollmentFormSource).toContain(
      "phone: current.phone || user.phone ||"
    );
  });

  it("routes catalog and course detail enrollment through shared checkout", () => {
    expect(coursesSource).toContain("<CourseEnrollmentForm");
    expect(enrollmentFormSource).toContain("trpc.course.enroll.useMutation");
    expect(enrollmentFormSource).toContain(
      "trpc.course.initializeStageInlinePayment.useMutation"
    );
    expect(enrollmentFormSource).toContain(
      "enrollmentId: result.enrollmentId,\n        stage: 1"
    );
    expect(enrollmentFormSource).toContain("setInlineModalOpen(true)");
    expect(enrollmentFormSource).toContain("<PaystackInlineModal");
  });

  it("uses a responsive, accessible dialog for course enrollment", () => {
    expect(enrollmentFormSource).toContain(
      "<Dialog open={isOpen} onOpenChange={setIsOpen}>"
    );
    expect(enrollmentFormSource).toContain("<DialogTitle");
    expect(enrollmentFormSource).toContain(
      'aria-label="Close enrollment form"'
    );
    expect(enrollmentFormSource).toContain("max-h-[92dvh]");
  });

  it("keeps lesson content behind auth-session resolution and staged payment gates", () => {
    expect(workspaceSource).toContain("loading: authLoading");
    expect(workspaceSource).toContain("Checking your workspace");
    expect(workspaceSource).toContain("canAccessCourseLessons");
    expect(accessSource).toContain("Detailed lessons are available");
  });

  it("keeps server lesson mutations behind the same staged-payment policy", () => {
    expect(routerSource).toMatch(
      /const requiredStage = requiredPaymentStageForModule\(\s*Math\.max\(moduleNumber - 1, 0\)/
    );
    expect(routerSource).toContain("Verify payment stage ${requiredStage}");
    expect(routerSource).toContain("canBypassCoursePayment");
    expect(routerSource).toContain("hasAccessGrant");
  });

  it("requires payment and ownership for certificate access", () => {
    expect(routerSource).toContain("canAccessAssessmentCertificate");
    expect(routerSource).toContain("certificateSvgPreview");
    expect(routerSource).toContain("downloadCompletionCertificatePdf");
    expect(routerSource).toContain("paymentStatus: attempt.paymentStatus");
    expect(routerSource).toContain("hasReport: Boolean(attempt.report)");
    expect(routerSource).not.toContain("isQualityControlAdmin");
  });

  it("removes Quality Control Mode indicators from the dashboard layout", () => {
    expect(dashboardLayoutSource).not.toContain("isQualityControlAdmin(user)");
    expect(dashboardLayoutSource).not.toContain(
      'aria-label="Quality Control Mode active"'
    );
    expect(dashboardLayoutSource).not.toContain("QC Mode");
    expect(dashboardLayoutSource).not.toContain("QC");
  });

  it("does not expose mock checkout in production code", () => {
    expect(workspaceSource).not.toContain(
      "trpc.course.mockFirstStagePayment.useMutation"
    );
    expect(workspaceSource).not.toContain(
      "trpc.course.resetMockCoursePayments.useMutation"
    );
    expect(routerSource).not.toContain("mockFirstStagePayment");
    expect(routerSource).not.toContain("resetMockCoursePayments");
  });

  it("links dashboard users to payment history", () => {
    expect(dashboardSource).toContain("/settings#payment-history");
  });

  it("shows a live course modules roadmap stepper in every lesson view", () => {
    expect(stepperSource).toContain('aria-label={ariaLabel}');
    expect(stepperSource).toContain('aria-current={isActive ? "step" : undefined}');
    expect(stepperSource).toContain('ariaLabel = "Course modules roadmap"');
    expect(workspaceSource).toContain("<CourseMilestoneStepper");
    expect(workspaceSource).toContain('ariaLabel="Course modules roadmap"');
    expect(workspaceSource).not.toContain("UniPath milestones");
    expect(seniorPreUniSource).toContain("<CourseMilestoneStepper");
    expect(seniorPreUniSource).toContain('ariaLabel="Course modules roadmap"');
    expect(seniorPreUniSource).not.toContain('label: `Milestone ${i + 1}`');
  });

  it("shows a course completion page after the final lesson with certificate and sharing", () => {
    const completionSource = readFileSync(
      resolve(
        process.cwd(),
        "client/src/components/course/CourseCompletionSummary.tsx"
      ),
      "utf8"
    );
    expect(workspaceSource).toContain("<CourseCompletionSummary");
    expect(workspaceSource).toContain('urlParams.get("complete") === "1"');
    expect(workspaceSource).toContain("courseFullyComplete");
    expect(workspaceSource).toContain("Back to modules");
    expect(workspaceSource).toContain("View course completion summary");
    // Full module/lesson status list, certificate section, share and nav
    expect(completionSource).toContain('aria-label="Course completion summary"');
    expect(completionSource).toContain("linkedin.com/sharing/share-offsite");
    expect(completionSource).toContain("tiktok.com/share/video");
    expect(completionSource).toContain("wa.me/?text=");
    expect(completionSource).toContain("facebook.com/sharer/sharer.php");
    expect(completionSource).toContain("Portal analytics");
    expect(completionSource).toContain("Certificate of completion");
    expect(workspaceSource).toContain('"/portal/senior?view=roadmap"');
  });
});
