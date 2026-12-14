import { useEffect, useState } from "react";
import { PUBLISHED_SITE_ORIGIN } from "@shared/siteOrigin";
import { Award, Compass, Eye, EyeOff, Loader2, Lock, Sprout } from "lucide-react";
import { Link, useLocation } from "wouter";
import { CourseEnrollmentForm } from "@/components/CourseEnrollmentForm";
import { BrandLogo } from "@/components/BrandLogo";
import { courseCatalog } from "@shared/courseCatalog";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { PORTAL_CONFIG, type PortalTier } from "@/lib/portalConfig";
import { toast } from "sonner";
import { passwordStrength } from "../../../shared/localAuth";
import { courseEnrollmentAccountDetailsSchema } from "@shared/courseEnrollmentApplication";
import {
  isPortalSlug,
  resolvePostLoginStep,
  type UserPortalEnrollment,
} from "@shared/authPortal";

type Mode = "login" | "register" | "forgot" | "reset" | "signup";

const inputClass =
  "h-11 w-full rounded-lg border border-[#16243d]/25 bg-white px-3 text-base text-[#16243d] outline-none transition focus:border-[#8b5e14] focus:ring-2 focus:ring-[#c9a34e]/30";
const labelClass = "block text-sm font-medium text-[#16243d]";
const primaryButtonClass =
  "inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#16243d] px-5 text-sm font-semibold text-white transition hover:bg-[#101d35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e] focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60 btn-text-fluid-base";
const secondaryLinkClass =
  "text-sm font-medium text-[#4a566a] underline-offset-4 hover:text-[#16243d] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e] rounded-sm";

export default function Auth() {
  const { user, loading } = useAuth();
  const utils = trpc.useUtils();

  const [, navigate] = useLocation();

  // Switch auth mode while preserving the rest of the query string
  // (portal, returnTo, invite, course) so deep links keep working.
  const switchMode = (next: Mode) => {
    const url = new URL(window.location.href);
    url.searchParams.set("mode", next === "signup" ? "register" : next);
    navigate(url.pathname + url.search, { replace: true });
    setMode(next);
    setConfirmPassword("");
    setFormError(null);
  };

  const [mode, setMode] = useState<Mode>(() => {
    const requested = new URLSearchParams(window.location.search).get("mode");
    if (requested === "signup") return "register";
    return requested === "register" ||
      requested === "forgot" ||
      requested === "reset"
      ? requested
      : "login";
  });
  const [identifier, setIdentifier] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [rememberMe, setRememberMe] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [inviteToken] = useState(
    () => new URLSearchParams(window.location.search).get("invite") ?? ""
  );
  const [portal, setPortal] = useState<PortalTier | "">(() => {
    const requested = new URLSearchParams(window.location.search).get(
      "portal"
    ) as PortalTier | null;
    return requested && requested in PORTAL_CONFIG ? requested : "";
  });
  const [explicitReturnTo] = useState<string | null>(() => {
    const requested = new URLSearchParams(window.location.search).get(
      "returnTo"
    );
    if (
      requested &&
      requested.startsWith("/") &&
      !requested.startsWith("//") &&
      !requested.includes("\\")
    ) {
      return requested;
    }
    return null;
  });
  // Destination priority: an explicit returnTo wins; otherwise the chosen
  // portal's home (homepage/picker sign-up); otherwise the portal index.
  const returnTo =
    explicitReturnTo ??
    (portal ? PORTAL_CONFIG[portal].routes[0]?.path : undefined) ??
    "/portal";
  const [hasExplicitReturnTo] = useState(() =>
    new URLSearchParams(window.location.search).has("returnTo")
  );
  // Course-context registration: enrollment is completed during sign-up.
  // The course slug comes from the explicit `course` param (set by every
  // "enroll/unlock" entry point) or from a course returnTo, so deep links
  // from any portal or page behave identically.
  const enrollmentCourseSlug = (() => {
    const requested =
      new URLSearchParams(window.location.search).get("course") ?? "";
    const fromReturnTo = returnTo.match(/^\/courses\/([^/?]+)/)?.[1] ?? "";
    const slug = requested || fromReturnTo;
    return slug && courseCatalog.some(course => course.slug === slug)
      ? slug
      : "";
  })();

  // Portal-selection step: only shown when the signed-in account is
  // enrolled in multiple portals and no destination was requested.
  const [pendingPortalChoice, setPendingPortalChoice] = useState<
    UserPortalEnrollment[] | null
  >(null);
  const [choicePortal, setChoicePortal] = useState<PortalTier | "">("");

  useEffect(() => {
    if (!loading && user) {
      // Inline course enrollment (register + enroll + checkout) owns its
      // own navigation; redirecting mid-submit would split the flow.
      if (mode === "register" && enrollmentCourseSlug) return;
      const role = user.role?.toLowerCase();
      if (role === "admin") {
        navigate("/admin/overview", { replace: true });
      } else if (role === "staff") {
        navigate("/staff", { replace: true });
      } else if (
        !explicitReturnTo &&
        !portal &&
        (user.portals?.length ?? 0) > 1
      ) {
        setPendingPortalChoice(user.portals ?? []);
      } else {
        navigate(returnTo, { replace: true });
      }
    }
  }, [
    loading,
    user,
    navigate,
    mode,
    enrollmentCourseSlug,
    hasExplicitReturnTo,
    returnTo,
    explicitReturnTo,
    portal,
  ]);
  const [securityQuestion1, setSecurityQuestion1] = useState("");
  const [securityAnswer1, setSecurityAnswer1] = useState("");
  const [securityQuestion2, setSecurityQuestion2] = useState("");
  const [securityAnswer2, setSecurityAnswer2] = useState("");
  const [showRecoveryQuestions, setShowRecoveryQuestions] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [securityQuestions, setSecurityQuestions] = useState<{
    question1: string | null;
    question2: string | null;
  } | null>(null);

  const SECURITY_QUESTIONS = [
    "What is the name of your first school?",
    "What is your favorite color?",
    "What is the name of your childhood pet?",
    "What city were you born in?",
    "What is your mother's maiden name?",
    "What was the name of your first employer?",
    "What is the model of your first car?",
    "What is your favorite food?",
    "What is the name of the best friend in high school?",
    "What is your favorite movie?",
    "What is the name of the street you grew up on?",
    "What is your favorite book?",
  ];

  const login = trpc.auth.login.useMutation({
    onSuccess: async data => {
      utils.auth.me.setData(undefined, data.user as any);
      await utils.auth.me.refetch();
      const step = resolvePostLoginStep({
        portals: data.user.portals ?? [],
        explicitReturnTo,
        requestedPortal: portal || null,
        portalHome: slug => PORTAL_CONFIG[slug].routes[0]?.path,
      });
      if (step.action === "choose") {
        setPendingPortalChoice(step.portals);
        const first = step.portals[0]?.portal;
        setChoicePortal(isPortalSlug(first) ? first : "");
        return;
      }
      navigate(step.path);
    },
    onError: error => setFormError(error.message),
  });
  const register = trpc.auth.register.useMutation({
    onSuccess: async data => {
      utils.auth.me.setData(undefined, data.user as any);
      await utils.auth.me.refetch();
      navigate(returnTo);
    },
    onError: error => setFormError(error.message),
  });
  const reset = trpc.auth.requestPasswordReset.useMutation({
    onSuccess: result => toast.success(result.message),
    onError: error => setFormError(error.message),
  });
  const getSecurityQuestionsQuery = trpc.auth.getSecurityQuestions.useQuery(
    { email: resetEmail.trim() },
    { enabled: false, retry: false }
  );
  const verifySecurityQuestions = trpc.auth.verifySecurityQuestions.useMutation(
    {
      onSuccess: async () => {
        toast.success("Password reset successfully. Please sign in.");
        setMode("login");
        setPassword("");
        setSecurityQuestions(null);
        setResetEmail("");
        setSecurityAnswer1("");
        setSecurityAnswer2("");
      },
      onError: error => setFormError(error.message),
    }
  );

  // Debounced email-availability check for inline registration feedback.
  const [debouncedEmail, setDebouncedEmail] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedEmail(email.trim()), 400);
    return () => clearTimeout(timer);
  }, [email]);
  const emailLooksValid = /^\S+@\S+\.\S+$/.test(debouncedEmail);
  const emailAvailabilityQuery = trpc.auth.checkEmailAvailability.useQuery(
    { email: debouncedEmail },
    {
      enabled:
        mode === "register" && !enrollmentCourseSlug && emailLooksValid,
      retry: false,
    }
  );
  const emailTaken =
    mode === "register" &&
    emailLooksValid &&
    emailAvailabilityQuery.data?.available === false;

  useEffect(() => {
    if (getSecurityQuestionsQuery.data && mode === "forgot") {
      if (getSecurityQuestionsQuery.data.hasQuestions) {
        setSecurityQuestions({
          question1: getSecurityQuestionsQuery.data.question1,
          question2: getSecurityQuestionsQuery.data.question2,
        });
        setMode("reset");
      } else {
        reset.mutate({
          email: resetEmail.trim(),
          origin: PUBLISHED_SITE_ORIGIN,
        });
      }
    }
    if (getSecurityQuestionsQuery.isError && mode === "forgot") {
      setFormError("Unable to check security questions. Please try again.");
    }
  }, [getSecurityQuestionsQuery.data, getSecurityQuestionsQuery.isError, mode]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    if (mode === "login") {
      if (!identifier.trim() || !password)
        return setFormError(
          "Enter your email, phone, or username and password to continue."
        );
      return login.mutate({
        identifier: identifier.trim(),
        password,
        trustDevice: rememberMe,
      });
    }
    if (mode === "forgot") {
      if (!resetEmail.trim() || !/^\S+@\S+\.\S+$/.test(resetEmail.trim()))
        return setFormError("Enter a valid email address.");
      return getSecurityQuestionsQuery.refetch();
    }
    if (mode === "reset" && securityQuestions) {
      if (!password || passwordStrength(password) < 3)
        return setFormError(
          "Choose a stronger password with at least 10 characters, including letters and numbers."
        );
      return verifySecurityQuestions.mutate({
        email: resetEmail.trim(),
        answer1: securityAnswer1.trim(),
        answer2: securityAnswer2.trim(),
        newPassword: password,
      });
    }
    const accountDetails = courseEnrollmentAccountDetailsSchema.safeParse({
      fullName: name,
      email,
      phone,
    });
    if (!accountDetails.success)
      return setFormError(
        accountDetails.error.issues[0]?.message ?? "Check your account details."
      );
    if (emailTaken)
      return setFormError(
        "An account with this email already exists. Sign in instead."
      );
    if (passwordStrength(password) < 3)
      return setFormError(
        "Choose a stronger password with at least 10 characters, including letters and numbers."
      );
    if (password !== confirmPassword)
      return setFormError("Passwords do not match.");
    if (!acceptedTerms)
      return setFormError(
        "Please accept the Terms of Service and Privacy Policy to create an account."
      );
    const selectedQ1 = securityQuestion1.trim();
    const selectedA1 = securityAnswer1.trim();
    const selectedQ2 = securityQuestion2.trim();
    const selectedA2 = securityAnswer2.trim();
    if (Boolean(selectedQ1) !== Boolean(selectedA1))
      return setFormError(
        "Provide both security question 1 and its answer, or leave both empty."
      );
    if (Boolean(selectedQ2) !== Boolean(selectedA2))
      return setFormError(
        "Provide both security question 2 and its answer, or leave both empty."
      );
    if (selectedQ1.length < 5)
      return setFormError("Security question 1 must be at least 5 characters.");
    if (selectedA1.length < 1)
      return setFormError("Security answer 1 is required.");
    if (selectedQ2.length < 5)
      return setFormError("Security question 2 must be at least 5 characters.");
    if (selectedA2.length < 1)
      return setFormError("Security answer 2 is required.");
    return register.mutate({
      name: accountDetails.data.fullName,
      email: accountDetails.data.email.toLowerCase(),
      phone: accountDetails.data.phone,
      username: username.trim() || undefined,
      password,
      inviteToken: inviteToken || undefined,
      securityQuestion1: selectedQ1 || undefined,
      securityAnswer1: selectedA1 || undefined,
      securityQuestion2: selectedQ2 || undefined,
      securityAnswer2: selectedA2 || undefined,
      portal: portal || undefined,
      acceptedTerms: true,
    });
  };
  const pending =
    mode === "login"
      ? login.isPending
      : mode === "forgot"
        ? getSecurityQuestionsQuery.isPending
        : mode === "reset"
          ? verifySecurityQuestions.isPending
          : register.isPending;
  const strength = passwordStrength(password);
  const strengthLabel =
    strength < 2
      ? "Needs work"
      : strength < 4
        ? "Getting stronger"
        : "Strong password";
  const strengthColor =
    strength < 2
      ? "bg-red-600"
      : strength < 4
        ? "bg-[#8b5e14]"
        : "bg-emerald-700";
  const heading =
    pendingPortalChoice
      ? "Choose your portal"
      : mode === "login"
        ? "Sign in"
        : mode === "register"
          ? "Create account"
          : mode === "reset"
            ? "Reset password"
            : "Forgot password";

  const passwordField = (id: string, label: string) => (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <div className="relative mt-1.5">
        <input
          id={id}
          name="password"
          required
          type={showPassword ? "text" : "password"}
          value={password}
          onChange={event => setPassword(event.target.value)}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          aria-describedby={id === "password" ? "password-strength-hint" : undefined}
          className={`${inputClass} pr-11`}
        />
        <button
          type="button"
          aria-label={showPassword ? "Hide password" : "Show password"}
          onClick={() => setShowPassword(value => !value)}
          className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-md text-[#5b6b82] hover:text-[#16243d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e]"
        >
          {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
    </div>
  );

  return (
    <main className="min-h-screen bg-[#fbf6ea] text-[#16243d]">
      <div className="grid min-h-screen lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <aside className="relative hidden overflow-hidden bg-[#101d35] text-[#f7f3e8] lg:flex lg:flex-col lg:justify-between lg:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-40 -top-40 h-96 w-96 rounded-full border-[28px] border-[#c9a34e]/15"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-48 -left-32 h-96 w-96 rounded-full border-[36px] border-[#c9a34e]/10"
          />
          <div className="relative">
            <BrandLogo />
          </div>
          <div className="relative max-w-lg">
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-[#c9a34e]">
              Discover · Grow · Actualize
            </p>
            <p className="display mt-4 text-4xl font-semibold leading-tight xl:text-5xl">
              Your next chapter, engineered with insight.
            </p>
            <p className="mt-5 text-base leading-7 text-[#d8dee9]">
              Profound IQ Consulting helps learners move from self-discovery to
              university and career with structured assessments, expert
              guidance, and mentorship at every step.
            </p>
            <ul className="mt-8 grid gap-5">
              {[
                {
                  icon: Compass,
                  title: "Discover",
                  text: "Career-path and psychometric assessments that reveal strengths and direction.",
                },
                {
                  icon: Sprout,
                  title: "Grow",
                  text: "Subject matching, cluster points, and skills courses tailored to your goals.",
                },
                {
                  icon: Award,
                  title: "Actualize",
                  text: "University matching and mentorship that carries you through to graduation and beyond.",
                },
              ].map(step => (
                <li key={step.title} className="flex gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#c9a34e]/50 bg-[#16243d] text-[#c9a34e]">
                    <step.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block font-semibold text-white">{step.title}</span>
                    <span className="mt-0.5 block text-sm leading-6 text-[#d8dee9]">
                      {step.text}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="relative flex items-center gap-2 text-sm text-[#d8dee9]">
            <Lock className="h-4 w-4 text-[#c9a34e]" aria-hidden="true" />
            <span>
              Secure sign-in · Questions?{" "}
              <a
                href="mailto:admin@profoundiqconsulting.com"
                className="font-semibold text-white underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e] rounded-sm"
              >
                admin@profoundiqconsulting.com
              </a>
            </span>
          </div>
        </aside>

        <section className="flex flex-col px-4 py-6 sm:px-8 lg:items-center lg:justify-center lg:py-10">
          <div className="mb-5 flex items-center justify-between lg:hidden">
            <BrandLogo />
            <Link
              href="/"
              className="text-sm font-semibold text-[#5b6b82] hover:text-[#16243d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e] rounded-sm"
            >
              Back to home
            </Link>
          </div>
          <div className="mx-auto w-full max-w-md lg:mx-0">
            <Link
              href="/"
              className="hidden text-sm font-medium text-[#5b6b82] hover:text-[#16243d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e] rounded-sm lg:inline-block"
            >
              ← Back to home
            </Link>
            <div className="mt-4 rounded-2xl border border-[#16243d]/10 bg-white p-5 shadow-xl shadow-[#16243d]/10 sm:p-7 lg:mt-5">
          {pendingPortalChoice ? (
            <div>
              <h1 className="text-xl font-semibold">{heading}</h1>
              <p id="portal-choice-label" className="mt-2 text-sm text-[#4a566a]">
                This account belongs to more than one portal. Choose where to
                continue.
              </p>
              <div
                role="radiogroup"
                aria-labelledby="portal-choice-label"
                className="mt-4 grid gap-2"
              >
                {pendingPortalChoice.map(entry => {
                  const slug = entry.portal as PortalTier;
                  const option = PORTAL_CONFIG[slug];
                  if (!option) return null;
                  return (
                    <button
                      key={slug}
                      type="button"
                      role="radio"
                      aria-checked={choicePortal === slug}
                      onClick={() => setChoicePortal(slug)}
                      className={`flex min-h-11 items-center justify-between rounded-lg border px-3 py-2 text-left text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e] ${
                        choicePortal === slug
                          ? "border-[#8b5e14] bg-[#16243d] text-white"
                          : "border-[#16243d]/25 bg-white text-[#16243d] hover:border-[#8b5e14]"
                      }`}
                    >
                      <span>{option.label}</span>
                      <span
                        className={
                          choicePortal === slug
                            ? "text-[#f0d48a]"
                            : "text-[#5b6b82]"
                        }
                      >
                        {option.routes[0]?.label}
                      </span>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                disabled={!choicePortal}
                onClick={() => {
                  if (!choicePortal) return;
                  window.localStorage.setItem("piq-active-portal", choicePortal);
                  navigate(PORTAL_CONFIG[choicePortal].routes[0]?.path ?? "/portal");
                }}
                className={`${primaryButtonClass} mt-4`}
              >
                Continue
              </button>
            </div>
          ) : (
            <>
              {!loading && !user && (mode === "login" || mode === "register") && (
                <div
                  role="group"
                  aria-label="Account options"
                  className="mb-5 grid grid-cols-2 rounded-lg bg-[#f7f3e8] p-1"
                >
                  <button
                    type="button"
                    aria-pressed={mode === "login"}
                    onClick={() => {
                      switchMode("login");
                    }}
                    className={`min-h-10 rounded-md px-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e] ${
                      mode === "login"
                        ? "bg-white text-[#16243d] shadow-sm"
                        : "text-[#5b6b82] hover:text-[#16243d]"
                    }`}
                  >
                    Sign in
                  </button>
                  <button
                    type="button"
                    aria-pressed={mode === "register"}
                    onClick={() => {
                      switchMode("register");
                    }}
                    className={`min-h-10 rounded-md px-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e] ${
                      mode === "register"
                        ? "bg-white text-[#16243d] shadow-sm"
                        : "text-[#5b6b82] hover:text-[#16243d]"
                    }`}
                  >
                    Create account
                  </button>
                </div>
              )}

              <h1 className="text-xl font-semibold">{heading}</h1>

              {loading ? (
                <p className="mt-6 flex items-center gap-2 text-sm text-[#5b6b82]">
                  <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                  Checking your account…
                </p>
              ) : user ? (
                <div className="mt-4">
                  <p className="text-sm leading-6 text-[#4a566a]">
                    You are signed in as{" "}
                    <strong className="text-[#16243d]">
                      {user.email ?? user.name}
                    </strong>
                    .
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate(returnTo)}
                    className={`${primaryButtonClass} mt-4`}
                  >
                    Continue
                  </button>
                </div>
              ) : (
                <>
                  {mode === "register" && enrollmentCourseSlug && (
                    <p className="mt-4 rounded-lg border border-[#16243d]/15 bg-[#fbf6ea] p-3 text-sm leading-6 text-[#3d4a61]">
                      Create your account and complete your course enrollment
                      below in one step.
                    </p>
                  )}
                  {mode === "register" && enrollmentCourseSlug ? (
                    <div className="mt-5">
                      <CourseEnrollmentForm
                        variant="inline"
                        courseSlug={enrollmentCourseSlug}
                        portal={portal || undefined}
                      />
                    </div>
                  ) : (
                    <form onSubmit={submit} className="mt-5 grid gap-4" noValidate>
                      {mode === "register" && inviteToken && (
                        <p className="border-l-2 border-[#8b5e14] bg-[#fbf6ea] p-3 text-sm text-[#4a566a]">
                          You are joining as an invited team member. Register
                          with the invited email address to activate access.
                        </p>
                      )}

                      {mode === "register" && (
                        <div>
                          <label htmlFor="register-name" className={labelClass}>
                            Full name
                          </label>
                          <input
                            id="register-name"
                            name="name"
                            required
                            autoComplete="name"
                            value={name}
                            onChange={event => setName(event.target.value)}
                            className={`${inputClass} mt-1.5`}
                          />
                        </div>
                      )}

                      {mode === "login" && (
                        <div>
                          <label htmlFor="login-identifier" className={labelClass}>
                            Email, phone, or username
                          </label>
                          <input
                            id="login-identifier"
                            name="identifier"
                            required
                            value={identifier}
                            onChange={event => setIdentifier(event.target.value)}
                            autoComplete="username"
                            placeholder="Email, phone, or username"
                            className={`${inputClass} mt-1.5`}
                          />
                        </div>
                      )}

                      {mode !== "login" && (
                        <div>
                          <label htmlFor="register-email" className={labelClass}>
                            Email address
                          </label>
                          <input
                            id="register-email"
                            name="email"
                            required
                            type="email"
                            value={
                              mode === "forgot" || mode === "reset"
                                ? resetEmail
                                : email
                            }
                            onChange={event => {
                              if (mode === "forgot" || mode === "reset") {
                                setResetEmail(event.target.value);
                              } else {
                                setEmail(event.target.value);
                              }
                            }}
                            autoComplete="email"
                            aria-invalid={emailTaken || undefined}
                            aria-describedby={
                              mode === "register" && emailTaken
                                ? "register-email-feedback"
                                : undefined
                            }
                            className={`${inputClass} mt-1.5`}
                          />
                          {mode === "register" && emailTaken && (
                            <p
                              id="register-email-feedback"
                              aria-live="polite"
                              className="mt-1.5 text-sm text-red-700"
                            >
                              This email is already registered. Sign in instead.
                            </p>
                          )}
                          {mode === "register" &&
                            emailLooksValid &&
                            !emailTaken &&
                            emailAvailabilityQuery.isFetching && (
                              <p
                                aria-live="polite"
                                className="mt-1.5 text-sm text-[#5b6b82]"
                              >
                                Checking email…
                              </p>
                            )}
                        </div>
                      )}

                      {mode === "register" && (
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label htmlFor="register-phone" className={labelClass}>
                              Phone number
                            </label>
                            <input
                              id="register-phone"
                              name="phone"
                              required
                              value={phone}
                              onChange={event => setPhone(event.target.value)}
                              autoComplete="tel"
                              placeholder="+254..."
                              className={`${inputClass} mt-1.5`}
                            />
                          </div>
                          <div>
                            <label htmlFor="register-username" className={labelClass}>
                              Username <span className="font-normal text-[#5b6b82]">(optional)</span>
                            </label>
                            <input
                              id="register-username"
                              name="username"
                              value={username}
                              onChange={event => setUsername(event.target.value)}
                              autoComplete="username"
                              placeholder="your.handle"
                              className={`${inputClass} mt-1.5`}
                            />
                          </div>
                        </div>
                      )}

                      {mode === "register" && (
                        <fieldset className="rounded-xl border border-[#16243d]/15 bg-[#fbf6ea] p-4">
                          <legend className="px-1 text-sm font-semibold text-[#16243d]">
                            Learner account
                          </legend>
                          <p className="text-sm leading-6 text-[#4a566a]">
                            One step: the name, email, and phone above are
                            reused for sign-in, your dashboard, and course
                            enrollment.
                          </p>
                          <div className="mt-3 grid gap-4">
                            {passwordField("password", "Password")}
                            <div aria-live="polite">
                              <div
                                className="flex gap-1"
                                aria-label={`Password strength: ${strength} of 5`}
                                role="meter"
                                aria-valuemin={0}
                                aria-valuemax={5}
                                aria-valuenow={strength}
                              >
                                {[1, 2, 3, 4, 5].map(bar => (
                                  <span
                                    key={bar}
                                    className={`h-1.5 flex-1 rounded-full ${bar <= strength ? strengthColor : "bg-[#16243d]/10"}`}
                                  />
                                ))}
                              </div>
                              <p
                                id="password-strength-hint"
                                className="mt-1.5 text-xs text-[#5b6b82]"
                              >
                                {password
                                  ? `${strengthLabel}. At least 10 characters, including letters and numbers.`
                                  : "At least 10 characters, including letters and numbers."}
                              </p>
                            </div>
                            <div>
                              <label
                                htmlFor="register-confirm-password"
                                className={labelClass}
                              >
                                Confirm password
                              </label>
                              <input
                                id="register-confirm-password"
                                name="confirmPassword"
                                required
                                type={showPassword ? "text" : "password"}
                                value={confirmPassword}
                                onChange={event =>
                                  setConfirmPassword(event.target.value)
                                }
                                autoComplete="new-password"
                                className={`${inputClass} mt-1.5`}
                              />
                            </div>
                          </div>
                        </fieldset>
                      )}

                      {(mode === "login" || mode === "reset") &&
                        passwordField("password", mode === "login" ? "Password" : "New password")}

                      {mode === "login" && (
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium text-[#16243d]">
                            <input
                              type="checkbox"
                              checked={rememberMe}
                              onChange={event => setRememberMe(event.target.checked)}
                              className="h-4 w-4 rounded accent-[#8b5e14]"
                            />
                            Keep me signed in on this device
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              setMode("forgot");
                              setFormError(null);
                            }}
                            className={`${secondaryLinkClass} inline-flex min-h-11 items-center`}
                          >
                            Forgot password?
                          </button>
                        </div>
                      )}

                      {mode === "register" && !enrollmentCourseSlug && (
                        <div>
                          <p
                            id="portal-signup-label"
                            className="text-sm font-medium text-[#16243d]"
                          >
                            Portal
                          </p>
                          <div
                            role="radiogroup"
                            aria-labelledby="portal-signup-label"
                            className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-3"
                          >
                            {Object.values(PORTAL_CONFIG).map(portalOption => (
                              <button
                                key={portalOption.id}
                                type="button"
                                role="radio"
                                aria-checked={portal === portalOption.id}
                                onClick={() => {
                                  setPortal(portalOption.id);
                                  setFormError(null);
                                }}
                                className={`flex min-h-11 items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-[13px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e] ${
                                  portal === portalOption.id
                                    ? "border-[#8b5e14] bg-[#16243d] text-white"
                                    : "border-[#16243d]/25 bg-white text-[#16243d] hover:border-[#8b5e14]"
                                }`}
                              >
                                <span aria-hidden="true">{portalOption.icon}</span>
                                {portalOption.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {mode === "register" && (
                        <>
                          <div className="flex items-center justify-between gap-4 rounded-xl border border-[#16243d]/15 bg-[#fbf6ea] p-3">
                            <div>
                              <p className="text-sm font-semibold text-[#16243d]">
                                Password recovery questions
                              </p>
                              <p className="mt-0.5 text-xs text-[#5b6b82]">
                                Optional backup if you can’t access your email.
                              </p>
                            </div>
                            <button
                              type="button"
                              aria-expanded={showRecoveryQuestions}
                              aria-controls="recovery-questions-fields"
                              onClick={() => {
                                if (showRecoveryQuestions) {
                                  setSecurityQuestion1("");
                                  setSecurityAnswer1("");
                                  setSecurityQuestion2("");
                                  setSecurityAnswer2("");
                                }
                                setShowRecoveryQuestions(value => !value);
                              }}
                              className="min-h-10 shrink-0 rounded-lg border border-[#16243d]/25 bg-white px-3 text-sm font-semibold text-[#16243d] transition hover:bg-[#f7f3e8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e]"
                            >
                              {showRecoveryQuestions ? "Remove" : "Add"}
                            </button>
                          </div>
                          {showRecoveryQuestions && (
                            <div id="recovery-questions-fields" className="grid gap-4">
                              {[1, 2].map(n => (
                                <div key={n} className="grid gap-4 sm:grid-cols-2">
                                  <div>
                                    <label
                                      htmlFor={`security-question-${n}`}
                                      className={labelClass}
                                    >
                                      Security question {n}
                                    </label>
                                    <select
                                      id={`security-question-${n}`}
                                      name={`securityQuestion${n}`}
                                      value={
                                        n === 1 ? securityQuestion1 : securityQuestion2
                                      }
                                      onChange={event =>
                                        n === 1
                                          ? setSecurityQuestion1(event.target.value)
                                          : setSecurityQuestion2(event.target.value)
                                      }
                                      className={`${inputClass} mt-1.5`}
                                    >
                                      <option value="">Select a question</option>
                                      {SECURITY_QUESTIONS.map(question => (
                                        <option key={question} value={question}>
                                          {question}
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                  <div>
                                    <label
                                      htmlFor={`security-answer-${n}`}
                                      className={labelClass}
                                    >
                                      Answer
                                    </label>
                                    <input
                                      id={`security-answer-${n}`}
                                      name={`securityAnswer${n}`}
                                      value={n === 1 ? securityAnswer1 : securityAnswer2}
                                      onChange={event =>
                                        n === 1
                                          ? setSecurityAnswer1(event.target.value)
                                          : setSecurityAnswer2(event.target.value)
                                      }
                                      placeholder="Your answer"
                                      autoComplete="off"
                                      className={`${inputClass} mt-1.5`}
                                    />
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </>
                      )}

                      {mode === "reset" && securityQuestions && (
                        <>
                          {[1, 2].map(n => (
                            <div key={n}>
                              <label
                                htmlFor={`reset-security-answer-${n}`}
                                className={labelClass}
                              >
                                {n === 1
                                  ? `Question 1: ${securityQuestions.question1}`
                                  : `Question 2: ${securityQuestions.question2}`}
                              </label>
                              <input
                                id={`reset-security-answer-${n}`}
                                name={`securityAnswer${n}`}
                                required
                                value={n === 1 ? securityAnswer1 : securityAnswer2}
                                onChange={event =>
                                  n === 1
                                    ? setSecurityAnswer1(event.target.value)
                                    : setSecurityAnswer2(event.target.value)
                                }
                                placeholder="Your answer"
                                autoComplete="off"
                                className={`${inputClass} mt-1.5`}
                              />
                            </div>
                          ))}
                        </>
                      )}

                      {mode === "register" && (
                        <label className="flex cursor-pointer items-start gap-2.5 text-sm leading-6 text-[#3d4a61]">
                          <input
                            type="checkbox"
                            checked={acceptedTerms}
                            onChange={event => setAcceptedTerms(event.target.checked)}
                            className="mt-1 h-4 w-4 shrink-0 rounded accent-[#8b5e14]"
                            aria-required="true"
                          />
                          <span>
                            I agree to the{" "}
                            <a
                              href="/terms"
                              target="_blank"
                              rel="noreferrer"
                              className="font-semibold text-[#8b5e14] underline underline-offset-4 hover:text-[#16243d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e] rounded-sm"
                            >
                              Terms of Service
                            </a>{" "}
                            and{" "}
                            <a
                              href="/privacy"
                              target="_blank"
                              rel="noreferrer"
                              className="font-semibold text-[#8b5e14] underline underline-offset-4 hover:text-[#16243d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e] rounded-sm"
                            >
                              Privacy Policy
                            </a>
                            .
                          </span>
                        </label>
                      )}

                      {formError && (
                        <p
                          role="alert"
                          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm leading-6 text-red-800"
                        >
                          {formError}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={pending}
                        className={primaryButtonClass}
                      >
                        {pending && (
                          <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                        )}
                        {mode === "login"
                          ? "Sign in"
                          : mode === "register"
                            ? "Create account"
                            : mode === "reset"
                              ? "Reset password"
                              : "Send reset link"}
                      </button>
                    </form>
                  )}

                  <div className="mt-4">
                    {mode === "register" && (
                      <button
                        type="button"
                        onClick={() => {
                          switchMode("login");
                        }}
                        className={secondaryLinkClass}
                      >
                        Already have an account? Sign in
                      </button>
                    )}
                    {mode === "forgot" && (
                      <button
                        type="button"
                        onClick={() => {
                          switchMode("login");
                        }}
                        className={secondaryLinkClass}
                      >
                        Back to sign in
                      </button>
                    )}
                    {mode === "reset" && (
                      <button
                        type="button"
                        onClick={() => {
                          setMode("forgot");
                          setSecurityQuestions(null);
                          setSecurityAnswer1("");
                          setSecurityAnswer2("");
                        }}
                        className={secondaryLinkClass}
                      >
                        Back to email reset
                      </button>
                    )}
                  </div>
                </>
              )}
            </>
          )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

