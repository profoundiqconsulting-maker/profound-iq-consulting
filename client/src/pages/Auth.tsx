import { useEffect, useState } from "react";
import { PUBLISHED_SITE_ORIGIN } from "@shared/siteOrigin";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { Link, useLocation } from "wouter";
import { CourseEnrollmentForm } from "@/components/CourseEnrollmentForm";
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
  "h-11 w-full rounded-lg border border-neutral-300 bg-white px-3 text-base text-neutral-900 outline-none transition focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/15";
const labelClass = "block text-sm font-medium text-neutral-800";
const primaryButtonClass =
  "inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-neutral-900 px-5 text-sm font-semibold text-white transition hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2 disabled:cursor-wait disabled:opacity-60";
const secondaryLinkClass =
  "text-sm font-medium text-neutral-600 underline-offset-4 hover:text-neutral-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded-sm";

export default function Auth() {
  const { user, loading } = useAuth();
  const utils = trpc.useUtils();

  const [, navigate] = useLocation();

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
  const [mathA, setMathA] = useState(0);
  const [mathB, setMathB] = useState(0);
  const [mathUserAnswer, setMathUserAnswer] = useState("");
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
    onError: error => toast.error(error.message),
  });
  const register = trpc.auth.register.useMutation({
    onSuccess: async data => {
      utils.auth.me.setData(undefined, data.user as any);
      await utils.auth.me.refetch();
      navigate(returnTo);
    },
    onError: error => toast.error(error.message),
  });
  const reset = trpc.auth.requestPasswordReset.useMutation({
    onSuccess: result => toast.success(result.message),
    onError: error => toast.error(error.message),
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
      onError: error => toast.error(error.message),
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
      toast.error("Unable to check security questions. Please try again.");
    }
  }, [getSecurityQuestionsQuery.data, getSecurityQuestionsQuery.isError, mode]);

  const generateMath = () => {
    setMathA(Math.floor(Math.random() * 20) + 1);
    setMathB(Math.floor(Math.random() * 20) + 1);
    setMathUserAnswer("");
  };
  useEffect(() => {
    if (mode === "login") generateMath();
  }, [mode]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    if (mode === "login") {
      if (!identifier.trim() || !password)
        return setFormError(
          "Enter your email, phone, or username and password to continue."
        );
      const answer = parseInt(mathUserAnswer, 10);
      if (isNaN(answer) || answer !== mathA + mathB)
        return setFormError(
          "Please solve the verification question correctly."
        );
      return login.mutate({
        identifier: identifier.trim(),
        password,
        trustDevice: true,
        mathA,
        mathB,
        mathAnswer: answer,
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
      ? "bg-red-500"
      : strength < 4
        ? "bg-neutral-900"
        : "bg-emerald-600";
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
          className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-md text-neutral-500 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
        >
          {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
    </div>
  );

  return (
    <main className="min-h-screen bg-neutral-50 text-neutral-900">
      <div className="mx-auto w-full max-w-md px-4 pb-10 pt-6 sm:pt-12">
        <Link
          href="/"
          className="text-sm font-medium text-neutral-500 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded-sm"
        >
          Home
        </Link>

        <div className="mt-6 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-6">
          {pendingPortalChoice ? (
            <div>
              <h1 className="text-xl font-semibold">{heading}</h1>
              <p id="portal-choice-label" className="mt-2 text-sm text-neutral-600">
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
                      className={`flex min-h-11 items-center justify-between rounded-lg border px-3 py-2 text-left text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 ${
                        choicePortal === slug
                          ? "border-neutral-900 bg-neutral-900 text-white"
                          : "border-neutral-300 bg-white text-neutral-900 hover:border-neutral-500"
                      }`}
                    >
                      <span>{option.label}</span>
                      <span
                        className={
                          choicePortal === slug
                            ? "text-neutral-300"
                            : "text-neutral-500"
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
                  className="mb-5 grid grid-cols-2 rounded-lg bg-neutral-100 p-1"
                >
                  <button
                    type="button"
                    aria-pressed={mode === "login"}
                    onClick={() => {
                      setMode("login");
                      setConfirmPassword("");
                      setFormError(null);
                    }}
                    className={`min-h-10 rounded-md px-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 ${
                      mode === "login"
                        ? "bg-white text-neutral-900 shadow-sm"
                        : "text-neutral-500 hover:text-neutral-900"
                    }`}
                  >
                    Sign in
                  </button>
                  <button
                    type="button"
                    aria-pressed={mode === "register"}
                    onClick={() => {
                      setMode("register");
                      setConfirmPassword("");
                      setFormError(null);
                    }}
                    className={`min-h-10 rounded-md px-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 ${
                      mode === "register"
                        ? "bg-white text-neutral-900 shadow-sm"
                        : "text-neutral-500 hover:text-neutral-900"
                    }`}
                  >
                    Create account
                  </button>
                </div>
              )}

              <h1 className="text-xl font-semibold">{heading}</h1>

              {loading ? (
                <p className="mt-6 flex items-center gap-2 text-sm text-neutral-500">
                  <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                  Checking your account…
                </p>
              ) : user ? (
                <div className="mt-4">
                  <p className="text-sm leading-6 text-neutral-600">
                    You are signed in as{" "}
                    <strong className="text-neutral-900">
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
                    <p className="mt-4 rounded-lg border border-neutral-200 bg-neutral-50 p-3 text-sm leading-6 text-neutral-700">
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
                        <p className="border-l-2 border-neutral-900 bg-neutral-50 p-3 text-sm text-neutral-600">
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
                                className="mt-1.5 text-sm text-neutral-500"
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
                              Username <span className="font-normal text-neutral-500">(optional)</span>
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
                        <fieldset className="rounded-xl border border-neutral-200 bg-neutral-50 p-4">
                          <legend className="px-1 text-sm font-semibold text-neutral-900">
                            Learner account
                          </legend>
                          <p className="text-sm leading-6 text-neutral-600">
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
                                    className={`h-1.5 flex-1 rounded-full ${bar <= strength ? strengthColor : "bg-neutral-200"}`}
                                  />
                                ))}
                              </div>
                              <p
                                id="password-strength-hint"
                                className="mt-1.5 text-xs text-neutral-500"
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
                        <div>
                          <label htmlFor="login-verification" className={labelClass}>
                            Verification: {mathA} + {mathB} = ?
                          </label>
                          <input
                            id="login-verification"
                            name="verification"
                            required
                            type="number"
                            inputMode="numeric"
                            value={mathUserAnswer}
                            onChange={event => setMathUserAnswer(event.target.value)}
                            className={`${inputClass} mt-1.5`}
                          />
                        </div>
                      )}

                      {mode === "register" && !enrollmentCourseSlug && (
                        <div>
                          <p
                            id="portal-signup-label"
                            className="text-sm font-medium text-neutral-800"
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
                                className={`flex min-h-11 items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-[13px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 ${
                                  portal === portalOption.id
                                    ? "border-neutral-900 bg-neutral-900 text-white"
                                    : "border-neutral-300 bg-white text-neutral-900 hover:border-neutral-500"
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
                          <div className="flex items-center justify-between gap-4 rounded-xl border border-neutral-200 bg-neutral-50 p-3">
                            <div>
                              <p className="text-sm font-semibold text-neutral-900">
                                Password recovery questions
                              </p>
                              <p className="mt-0.5 text-xs text-neutral-500">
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
                              className="min-h-10 shrink-0 rounded-lg border border-neutral-300 bg-white px-3 text-sm font-semibold text-neutral-900 transition hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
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
                    {mode === "login" && (
                      <button
                        type="button"
                        onClick={() => {
                          setMode("forgot");
                          setFormError(null);
                        }}
                        className={secondaryLinkClass}
                      >
                        Forgot password?
                      </button>
                    )}
                    {mode === "register" && (
                      <button
                        type="button"
                        onClick={() => {
                          setMode("login");
                          setConfirmPassword("");
                          setFormError(null);
                        }}
                        className={secondaryLinkClass}
                      >
                        Already have an account? Sign in
                      </button>
                    )}
                    {mode === "forgot" && (
                      <button
                        type="button"
                        onClick={() => setMode("login")}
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
    </main>
  );
}
