import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { BrandLogo } from "@/components/BrandLogo";
import {
  ArrowLeft,
  Bell,
  Calendar,
  Check,
  ChevronRight,
  Clock,
  FileText,
  FlaskConical,
  Globe2,
  GraduationCap,
  LockKeyhole,
  Loader2,
  LogOut,
  Mail,
  Monitor,
  Phone,
  RefreshCw,
  Save,
  ShieldCheck,
  Target,
  User,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import { toast } from "sonner";
import {
  isQaFixtureEnabled,
  QA_FIXTURE_STORAGE_KEY,
  qaFixtureStorageValue,
} from "@shared/qaFixture";
import type { CourseEnrollmentApplication } from "@shared/courseEnrollmentApplication";
import { useTheme } from "@/contexts/ThemeContext";
import DashboardLayout from "@/components/DashboardLayout";
import { DashboardHero, Section } from "@/components/dashboard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { courseCatalog } from "@shared/courseCatalog";

const defaults = {
  assessmentUpdates: true,
  courseAnnouncements: true,
  monthlyInsights: false,
  showAvatar: true,
  instructorFeedbackEmail: true,
  instructorFeedbackInApp: true,
};
const timezoneOptions = [
  "Africa/Nairobi",
  "Africa/Johannesburg",
  "Europe/London",
  "Europe/Paris",
  "America/New_York",
  "America/Los_Angeles",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Singapore",
  "Australia/Sydney",
  "UTC",
];
const learningGoalOptions = [
  { value: "leadership", label: "Leadership" },
  { value: "career-transition", label: "Career transition" },
  { value: "communication", label: "Communication" },
  { value: "productivity", label: "Productivity" },
  { value: "emotional-intelligence", label: "Emotional intelligence" },
  { value: "entrepreneurship", label: "Entrepreneurship" },
  { value: "critical-thinking", label: "Critical thinking" },
  { value: "digital-confidence", label: "Digital confidence" },
] as const;

export default function Settings() {
  const { user, loading: authLoading } = useAuth();
  const { theme, setTheme } = useTheme();
  const profile = trpc.profile.get.useQuery(undefined, {
    enabled: Boolean(user),
    retry: false,
  });
  const courseState = trpc.course.state.useQuery(undefined, {
    enabled: Boolean(user),
    retry: false,
  });
  const utils = trpc.useUtils();
  const update = trpc.profile.update.useMutation();
  const updateEnrollmentApplication =
    trpc.course.updateEnrollmentApplication.useMutation();
  const uploadAvatar = trpc.profile.uploadAvatar.useMutation();
  const removeAvatar = trpc.profile.removeAvatar.useMutation({
    onSuccess: () => {
      setAvatarUrl(null);
      profile.refetch();
      toast.success("Profile picture removed", {
        description: "Your navigation now uses your initials.",
      });
    },
    onError: () =>
      toast.error("Could not remove profile picture", {
        description: "Please try again.",
      }),
  });
  const [activityDevice, setActivityDevice] = useState<
    "all" | "desktop" | "mobile" | "tablet" | "unknown"
  >("all");
  const [activityLocation, setActivityLocation] = useState("");
  const activityInput = useMemo(
    () => ({
      deviceType: activityDevice,
      locationSearch: activityLocation.trim() || undefined,
    }),
    [activityDevice, activityLocation]
  );
  const loginHistory = trpc.profile.loginHistory.useQuery(activityInput, {
    enabled: Boolean(user),
    retry: false,
  });
  const sessions = trpc.profile.sessions.useQuery(undefined, {
    enabled: Boolean(user),
    retry: false,
  });
  const revokeSession = trpc.profile.revokeSession.useMutation({
    onSuccess: () => {
      sessions.refetch();
      toast.success("Session revoked", {
        description: "That device can no longer access your workspace.",
      });
    },
    onError: () =>
      toast.error("Could not revoke session", {
        description: "Refresh the page and try again.",
      }),
  });
  const revokeOtherSessions = trpc.profile.revokeOtherSessions.useMutation({
    onSuccess: () => {
      sessions.refetch();
      toast.success("Other sessions signed out", {
        description: "Only this device remains active.",
      });
    },
    onError: () =>
      toast.error("Could not sign out other sessions", {
        description: "Refresh the page and try again.",
      }),
  });
  const revokeCurrentSession = trpc.profile.revokeCurrentSession.useMutation({
    onSuccess: () => {
      window.location.href = "/auth";
    },
  });

  /* Profile fields */
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [timezone, setTimezone] = useState("Africa/Nairobi");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [cropZoom, setCropZoom] = useState(1);
  const [cropX, setCropX] = useState(0);
  const [cropY, setCropY] = useState(0);
  const [cropError, setCropError] = useState("");
  const today = new Date().toISOString().slice(0, 10);
  const cropImageRef = useRef<HTMLImageElement | null>(null);
  const cropCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [preferences, setPreferences] = useState(defaults);
  const [learningGoals, setLearningGoals] = useState<string[]>([]);
<<<<<<< ours
=======

>>>>>>> theirs
  /* Enrollment application fields — pre-populated from profile + existing application */
  const [enrollmentApplication, setEnrollmentApplication] =
    useState<CourseEnrollmentApplication>({
      fullName: "",
      preferredName: "",
      dob: "",
      nationality: "",
      idNumber: "",
      email: "",
      phone: "",
      altPhone: "",
      city: "",
      address: "",
      country: "",
      postal: "",
      qualification: "",
      fieldOfStudy: "",
      institution: "",
      gradYear: "",
      credentials: [{ title: "", issuer: "", date: "", id: "" }],
      ecName: "",
      ecRelation: "",
      ecPhone: "",
      ecEmail: "",
      declaration: true,
      signature: "",
      signDate: new Date().toISOString().slice(0, 10),
    });
  const [enrollmentEditing, setEnrollmentEditing] = useState(false);
  const [enrollmentSaved, setEnrollmentSaved] = useState(false);
  const [enrollmentCourseSlug, setEnrollmentCourseSlug] = useState(
    "leadership"
  );
  const [declarationAccepted, setDeclarationAccepted] = useState(true);

  const addCredential = () => {
    setEnrollmentApplication(current => ({
      ...current,
      credentials: [
        ...current.credentials,
        { title: "", issuer: "", date: "", id: "" },
      ],
    }));
  };
  const removeCredential = (index: number) => {
    if (enrollmentApplication.credentials.length <= 1) return;
    setEnrollmentApplication(current => ({
      ...current,
      credentials: current.credentials.filter((_, i) => i !== index),
    }));
  };
  const updateCredential = (index: number, field: string, value: string) => {
    setEnrollmentApplication(current => {
      const next = [...current.credentials];
      next[index] = { ...next[index], [field]: value };
      return { ...current, credentials: next };
    });
  };
<<<<<<< ours
=======

>>>>>>> theirs
  const [qaFixtureEnabled, setQaFixtureEnabled] = useState(
    () =>
      import.meta.env.DEV &&
      isQaFixtureEnabled(window.localStorage.getItem(QA_FIXTURE_STORAGE_KEY))
  );
  const [pendingRevoke, setPendingRevoke] = useState<{
    kind: "session" | "others" | "current";
    sessionId?: number;
    label: string;
  } | null>(null);
  const [saved, setSaved] = useState(false);
  const currentSessionId = sessions.data?.currentSessionId ?? null;

  /* Pre-populate profile + enrollment fields from profile and existing enrollment data */
  useEffect(() => {
    if (!profile.data) return;
    const p = profile.data;
    setName(p.name ?? "");
    setPhone(p.phone ?? "");
    setTimezone(p.timezone ?? "Africa/Nairobi");
    setAvatarUrl(p.avatarUrl ?? null);
    setPreferences({ ...defaults, ...p.notificationPreferences });
    setLearningGoals(
      (p.learningGoals as string[] | null | undefined) ?? []
    );

    /* Seed enrollment fields from profile data */
    setEnrollmentApplication(current => ({
      ...current,
      fullName: p.name ?? current.fullName,
      email: p.email ?? current.email,
      phone: p.phone ?? current.phone,
    }));
  }, [profile.data]);

  /* Seed enrollment fields from any existing enrollment application on course state load */
  useEffect(() => {
    if (!courseState.data || courseState.data.length === 0) return;
    /* Use the first enrolled course as the default enrollment course */
    const firstCourse = courseState.data[0];
    if (firstCourse.enrollment) {
      setEnrollmentCourseSlug(firstCourse.enrollment.courseSlug);
    }
  }, [courseState.data]);

  useEffect(() => {
    const image = cropImageRef.current;
    const canvas = cropCanvasRef.current;
    if (!image || !canvas || !image.complete || !image.naturalWidth) return;
    const size = 512;
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d");
    if (!context) return;
    const sourceSize =
      Math.min(image.naturalWidth, image.naturalHeight) / cropZoom;
    const maxX = Math.max(0, image.naturalWidth - sourceSize);
    const maxY = Math.max(0, image.naturalHeight - sourceSize);
    const sourceX = maxX / 2 + (maxX / 2) * cropX;
    const sourceY = maxY / 2 + (maxY / 2) * cropY;
    context.clearRect(0, 0, size, size);
    context.drawImage(
      image,
      sourceX,
      sourceY,
      sourceSize,
      sourceSize,
      0,
      0,
      size,
      size
    );
  }, [cropSrc, cropZoom, cropX, cropY]);

  if (authLoading) return <LoadingState />;
  if (!user) return <AccessState />;

  const sessionLabel = (userAgent: string | null) =>
    userAgent?.split(" ").slice(0, 3).join(" ") || "Unknown device";

  const handleAvatarFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.match(/^image\/(png|jpeg|webp)$/)) {
      setCropError("Choose a PNG, JPEG, or WebP image.");
      toast.error("Unsupported avatar format", {
        description: "Choose a PNG, JPEG, or WebP image.",
      });
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setCropError("Choose an image smaller than 2MB.");
      toast.error("Avatar is too large", {
        description: "Choose an image smaller than 2MB.",
      });
      return;
    }
    setCropError("");
    setCropZoom(1);
    setCropX(0);
    setCropY(0);
    setCropSrc(URL.createObjectURL(file));
  };

  const confirmCrop = () => {
    const canvas = cropCanvasRef.current;
    if (!canvas) return;
    uploadAvatar.mutate(
      { dataUrl: canvas.toDataURL("image/jpeg", 0.9) },
      {
        onSuccess: next => {
          setAvatarUrl(next?.avatarUrl ?? null);
          setCropSrc(null);
          toast.success("Avatar updated", {
            description: "Your new profile image is now saved.",
          });
        },
        onError: () => {
          setCropError("The avatar could not be uploaded. Please try again.");
          toast.error("Avatar upload failed", {
            description: "Please try again in a moment.",
          });
        },
      }
    );
  };

  const toggleQaFixture = (enabled: boolean) => {
    setQaFixtureEnabled(enabled);
    const storageValue = qaFixtureStorageValue(enabled);
    if (storageValue)
      window.localStorage.setItem(QA_FIXTURE_STORAGE_KEY, storageValue);
    else window.localStorage.removeItem(QA_FIXTURE_STORAGE_KEY);
    toast.success(enabled ? "QA fixture enabled" : "QA fixture disabled", {
      description: enabled
        ? "Open My dashboard to review populated versions."
        : "The dashboard will use your real history.",
    });
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaved(false);
    update.mutate(
      {
        name,
        phone: phone.trim() || null,
        timezone,
        learningGoals: learningGoals as Array<
          (typeof learningGoalOptions)[number]["value"]
        >,
        notificationPreferences: preferences,
      },
      {
        onSuccess: async () => {
          await profile.refetch();
          setSaved(true);
        },
        onError: error =>
          toast.error("Could not save profile", {
            description: error.message,
          }),
      }
    );
  };

  const handleEnrollmentSave = () => {
    const hasValidCredential = enrollmentApplication.credentials.some(
      c => c.title.trim() && c.issuer.trim() && c.date.trim()
    );
    if (!hasValidCredential) {
      return toast.error("Incomplete credentials", {
        description: "Complete at least one prior coursework/certification row (title, institution, and date).",
      });
    }
    updateEnrollmentApplication.mutate(
      {
        courseSlug: enrollmentCourseSlug,
        application: {
          ...enrollmentApplication,
          declaration: declarationAccepted as true,
        },
      },
      {
        onSuccess: () => {
          void utils.course.state.invalidate();
          void utils.profile.get.invalidate();
          setEnrollmentSaved(true);
          setEnrollmentEditing(false);
          toast.success("Enrollment details saved", {
            description: "Your enrollment information has been synced to your profile.",
          });
        },
        onError: error =>
          toast.error("Could not save enrollment details", {
            description: error.message,
          }),
      }
    );
  };

  const confirmPendingRevoke = () => {
    if (!pendingRevoke) return;
    const closeAfterSuccess = () => setPendingRevoke(null);
    if (pendingRevoke.kind === "current")
      revokeCurrentSession.mutate(undefined, {
        onSuccess: () => {
          closeAfterSuccess();
          window.location.href = "/auth";
        },
      });
    else if (pendingRevoke.kind === "others")
      revokeOtherSessions.mutate(undefined, { onSuccess: closeAfterSuccess });
    else if (pendingRevoke.sessionId)
      revokeSession.mutate(
        { sessionId: pendingRevoke.sessionId },
        { onSuccess: closeAfterSuccess }
      );
  };

  const courseForSlug = (slug: string) =>
    courseCatalog.find(c => c.slug === slug);

  return (
    <DashboardLayout role="user" title="Settings">
      <DashboardHero
        showWelcome={false}
        eyebrow="Workspace"
        title="Settings"
        description="Keep your account details current and choose the development signals you want to receive."
      />
      <main className="min-w-0 flex-1 p-3 sm:p-4 lg:p-6">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Profile Section */}
          <Section
            eyebrow="Profile"
            title="Profile details"
            description="Your sign-in email is managed by your account provider."
          >
            <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-start">
              {/* Avatar */}
              <div className="flex flex-col items-center gap-3 shrink-0">
                <div className="relative group">
                  <div
                    className={`h-24 w-24 shrink-0 overflow-hidden rounded-full border border-[#16243d]/20 bg-[#f7f3e8] flex items-center justify-center text-xl font-black text-[#16243d] transition-all group-hover:border-[#16243d]/50`}
                  >
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt="Profile avatar"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span>
                        {(name || user.name || "P").slice(0, 1).toUpperCase()}
                      </span>
                    )}
                  </div>
                  {uploadAvatar.isPending && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm rounded-full">
                      <Loader2 size={16} className="animate-spin text-[#f7f3e8]" />
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    document.querySelector<HTMLInputElement>(
                        'input[accept="image/png,image/jpeg,image/webp"]'
                      )?.click()
                  }
                  disabled={uploadAvatar.isPending}
                  className="flex items-center gap-2 border border-[#16243d]/20 px-4 py-2.5 text-[10px] font-black uppercase tracking-[.14em] text-[#16243d] hover:bg-[#16243d]/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <User size={14} className="mr-1" />
                  {uploadAvatar.isPending ? "Uploading…" : "Choose avatar"}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    onChange={handleAvatarFile}
                  />
                </button>
                {avatarUrl && (
                  <button
                    type="button"
                    onClick={() => removeAvatar.mutate()}
                    disabled={removeAvatar.isPending}
                    className="flex items-center gap-2 border border-red-800/25 px-3 py-2 text-[10px] font-black uppercase tracking-[.14em] text-red-800 hover:bg-red-50 transition-colors disabled:opacity-50"
                  >
                    <LogOut size={14} className="mr-1" />
                    {removeAvatar.isPending ? "Removing…" : "Remove picture"}
                  </button>
                )}
                <p className="mt-1 text-[10px] text-[#4a566a] leading-5 max-w-xs text-center">
                  PNG, JPEG, or WebP. Maximum 2MB.
                </p>
                {cropError && (
                  <p className="mt-1 text-[10px] font-semibold text-red-800">
                    {cropError}
                  </p>
                )}
              </div>

              {/* Profile fields */}
              <div className="flex-1 space-y-5">
                <div className="space-y-2">
                  <label className="block text-[10px] font-black uppercase tracking-[.14em] text-[#16243d]">
                    Full name
                  </label>
                  <Input
                    value={name}
                    onChange={event => {
                      setName(event.target.value);
                      setEnrollmentApplication(current => ({
                        ...current,
                        fullName: event.target.value,
                      }));
                    }}
                    minLength={2}
                    maxLength={160}
                    required
                    className="mt-1"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-black uppercase tracking-[.14em] text-[#16243d]">
                    Account email
                  </label>
                  <Input
                    value={user.email ?? ""}
                    readOnly
                    className="mt-1 cursor-not-allowed border border-[#16243d]/10 bg-[#ebe7dc] text-[#16243d]"
                  />
                  <p className="text-[10px] text-[#4a566a]">
                    Managed by your account provider — cannot be changed here.
                  </p>
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-black uppercase tracking-[.14em] text-[#16243d]">
                    Phone number
                  </label>
                  <Input
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={event => {
                      setPhone(event.target.value);
                      setEnrollmentApplication(current => ({
                        ...current,
                        phone: event.target.value,
                      }));
                    }}
                    minLength={phone ? 7 : undefined}
                    maxLength={32}
                    className="mt-1"
                  />
                  <p className="text-[10px] text-[#4a566a]">
                    Used for account recovery and course communications.
                  </p>
                </div>
                <div className="space-y-2">
                  <label className="block text-[10px] font-black uppercase tracking-[.14em] text-[#16243d]">
                    Timezone
                  </label>
                  <Select value={timezone} onValueChange={setTimezone}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select timezone" />
                    </SelectTrigger>
                    <SelectContent>
                      {timezoneOptions.map(option => (
                        <SelectItem key={option} value={option}>
                          {option.replace("_", " ")}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Connected account card */}
            <Card className="mt-6 border border-[#16243d]/10 bg-[#ebe7dc]/60 p-5">
              <div className="flex items-start gap-3">
                <Globe2 size={17} className="mt-0.5 text-[#7d5e1e]" />
                <div className="flex-1">
                  <p className="text-[10px] font-black uppercase tracking-[.12em] text-[#16243d]">
                    Connected account
                  </p>
                  <p className="mt-1.5 text-sm font-semibold text-[#16243d]">
                    {user.loginMethod === "google"
                      ? "Google account connected"
                      : user.loginMethod
                        ? `${user.loginMethod} account connected`
                        : "Email and password account"}
                  </p>
                  <p className="mt-1 text-[10px] leading-5 text-[#16243d]">
                    {user.loginMethod === "google"
                      ? "Your Google profile email and picture are used for secure sign-in. You can hide the picture below without disconnecting the account."
                      : "Your current sign-in method is shown here for account clarity."}
                  </p>
                </div>
              </div>
            </Card>
          </Section>

          {/* Learning Goals Section */}
          <Section
            eyebrow="Growth"
            title="Learning goals"
            description="Select up to five priorities to make psychometric course recommendations more relevant."
          >
            <div className="mt-6 flex flex-wrap gap-2">
              {learningGoalOptions.map(goal => {
                const selected = learningGoals.includes(goal.value);
                return (
                  <button
                    key={goal.value}
                    type="button"
                    onClick={() =>
                      setLearningGoals(current =>
                        selected
                          ? current.filter(item => item !== goal.value)
                          : current.length < 5
                            ? [...current, goal.value]
                            : current
                      )
                    }
                    className={`border px-3 py-2 text-[10px] font-black uppercase tracking-[.08em] transition-all ${selected ? "border-[#16243d] bg-[#16243d] text-[#f7f3e8]" : "border-[#16243d]/20 text-[#16243d] hover:border-[#16243d]/50 hover:bg-[#16243d]/5"}`}
                    aria-pressed={selected}
                  >
                    {goal.label}
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-[10px] text-[#4a566a]">
              {learningGoals.length === 0
                ? "No goals selected. Recommendations will be based on your assessment results."
                : `${learningGoals.length} goal${learningGoals.length === 1 ? "" : "s"} selected.`}
            </p>
          </Section>

          {/* Enrollment Section */}
          <Section
            eyebrow="Enrollment"
            title="Enrollment application details"
            description="Review and update your learner enrollment information. These details are saved to your course enrollment record and profile."
          >
            <div className="mt-6 space-y-5">
              {/* Enrollment summary / edit trigger */}
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#16243d] mb-1">
                    Manage your enrollment application details below. These
                    sync to your course enrollment record and profile.
                  </p>
                  {enrollmentCourseSlug && (
                    <p className="text-[10px] text-[#4a566a] mb-0">
                      Course:{ " "}
                      <span className="font-semibold text-[#16243d]">
                        {courseForSlug(enrollmentCourseSlug)?.title ?? enrollmentCourseSlug}
                      </span>
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setEnrollmentEditing(true)}
                  disabled={updateEnrollmentApplication.isPending}
                  className="inline-flex items-center gap-2 border border-[#16243d]/20 px-3 py-2 text-[10px] font-black uppercase tracking-[.14em] text-[#7d5e1e] hover:bg-[#16243d]/5 transition-colors disabled:opacity-50"
                >
                  <User size={14} className="mr-1" />
                  Edit enrollment details
                </button>
              </div>

              {/* Empty state */}
              {!enrollmentEditing && !enrollmentApplication.fullName && (
                <Card className="mt-4 border border-[#16243d]/10 bg-[#f7f3e8] p-6 text-center">
                  <User size={32} className="mx-auto mb-3 text-[#16243d]/30" />
                  <p className="text-xs text-[#16243d] mb-0">
                    No enrollment details yet. Click "Edit enrollment details"
                    to add your information.
                  </p>
                </Card>
              )}

              {/* Enrollment form (edit mode) */}
              {enrollmentEditing && (
                <div className="space-y-4">
                  {/* Personal Information */}
                  <div className="border border-[#16243d]/10 rounded-xl bg-white p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <User size={16} className="text-[#16243d]" />
                      <h3 className="text-xs font-black uppercase tracking-[.12em] text-[#16243d]">
                        Personal information
                      </h3>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      <EnrollmentField
                        label="Full name"
                        value={enrollmentApplication.fullName}
                        onChange={value =>
                          setEnrollmentApplication(current => ({
                            ...current,
                            fullName: value,
                          }))                        }
                        required
                      />
                      <EnrollmentField
                        label="Preferred name"
                        value={enrollmentApplication.preferredName}
                        onChange={value =>
                          setEnrollmentApplication(current => ({
                            ...current,
                            preferredName: value,
                          }))
                        }
                      />
                      <EnrollmentField
                        label="Date of birth"
                        type="date"
                        value={enrollmentApplication.dob}
                        onChange={value =>
                          setEnrollmentApplication(current => ({
                            ...current,
                            dob: value,
                          }))                        }
                        required
                      />
                      <EnrollmentField
                        label="Nationality"
                        value={enrollmentApplication.nationality}
                        onChange={value =>
                          setEnrollmentApplication(current => ({
                            ...current,
                            nationality: value,
                          }))                        }
                        required
                      />
                      <EnrollmentField
                        label="ID / Passport number"
                        value={enrollmentApplication.idNumber}
                        onChange={value =>
                          setEnrollmentApplication(current => ({
                            ...current,
                            idNumber: value,
                          }))                        }
                        required
                      />
                      <EnrollmentField
                        label="Email"
                        type="email"
                        value={enrollmentApplication.email}
                        onChange={value =>
                          setEnrollmentApplication(current => ({
                            ...current,
                            email: value,
                          }))                        }
                        required
                      />
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div className="border border-[#16243d]/10 rounded-xl bg-white p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <Phone size={16} className="text-[#16243d]" />
                      <h3 className="text-xs font-black uppercase tracking-[.12em] text-[#16243d]">
                        Contact information
                      </h3>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      <EnrollmentField
                        label="Phone"
                        type="tel"
                        value={enrollmentApplication.phone}
                        onChange={value =>
                          setEnrollmentApplication(current => ({
                            ...current,
                            phone: value,
                          }))                        }
                        required
                      />
                      <EnrollmentField
                        label="Alternate phone"
                        type="tel"
                        value={enrollmentApplication.altPhone}
                        onChange={value =>
                          setEnrollmentApplication(current => ({
                            ...current,
                            altPhone: value,
                          }))
                        }
                      />
                      <EnrollmentField
                        label="City"
                        value={enrollmentApplication.city}
                        onChange={value =>
                          setEnrollmentApplication(current => ({
                            ...current,
                            city: value,
                          }))                        }
                        required
                      />
                      <EnrollmentField
                        label="Address"
                        value={enrollmentApplication.address}
                        onChange={value =>
                          setEnrollmentApplication(current => ({
                            ...current,
                            address: value,
                          }))                        }
                        required
                      />
                      <EnrollmentField
                        label="Country"
                        value={enrollmentApplication.country}
                        onChange={value =>
                          setEnrollmentApplication(current => ({
                            ...current,
                            country: value,
                          }))                        }
                        required
                      />
                      <EnrollmentField
                        label="Postal code"
                        value={enrollmentApplication.postal}
                        onChange={value =>
                          setEnrollmentApplication(current => ({
                            ...current,
                            postal: value,
                          }))
                        }
                      />
                    </div>
                  </div>

                  {/* Education History */}
                  <div className="border border-[#16243d]/10 rounded-xl bg-white p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <GraduationCap size={16} className="text-[#16243d]" />
                      <h3 className="text-xs font-black uppercase tracking-[.12em] text-[#16243d]">
                        Education history
                      </h3>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      <EnrollmentField
                        label="Highest qualification"
                        value={enrollmentApplication.qualification}
                        onChange={value =>
                          setEnrollmentApplication(current => ({
                            ...current,
                            qualification: value,
                          }))                        }
                        required
                      />
                      <EnrollmentField
                        label="Field of study"
                        value={enrollmentApplication.fieldOfStudy}
                        onChange={value =>
                          setEnrollmentApplication(current => ({
                            ...current,
                            fieldOfStudy: value,
                          }))                        }
                        required
                      />
                      <EnrollmentField
                        label="Institution"
                        value={enrollmentApplication.institution}
                        onChange={value =>
                          setEnrollmentApplication(current => ({
                            ...current,
                            institution: value,
                          }))                        }
                        required
                      />
                      <EnrollmentField
                        label="Graduation year"
                        type="text"
                        value={enrollmentApplication.gradYear}
                        onChange={value =>
                          setEnrollmentApplication(current => ({
                            ...current,
                            gradYear: value,
                          }))                        }
                        required
                        maxLength={4}
                      />
                    </div>
                  </div>

                  {/* Prior Coursework */}
                  <div className="border border-[#16243d]/10 rounded-xl bg-white p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <GraduationCap size={16} className="text-[#16243d]" />
                      <h3 className="text-xs font-black uppercase tracking-[.12em] text-[#16243d]">
                        Prior coursework & certifications
                      </h3>
                    </div>
                    <p className="text-[10px] leading-5 text-[#4a566a] mb-3">
                      List at least one prior coursework or certification row.
                    </p>
                    <div className="space-y-2">
                      {enrollmentApplication.credentials.map((cred, i) => (
                        <div
                          key={i}
                          className="border border-[#16243d]/10 rounded-lg p-3 bg-white"
                        >
                          <div className="grid gap-2 sm:grid-cols-4 mb-2">
                            <div>
                              <label className="text-[9px] font-bold uppercase tracking-[.08em] text-[#4a566a] block mb-1">
                                Title <span className="text-[#c0392b]">*</span>
                              </label>
                              <input
                                value={cred.title}
                                onChange={e =>
                                  updateCredential(i, "title", e.target.value)
                                }
                                required
                                className="mt-1 w-full rounded border border-[#16243d]/15 bg-white px-3 py-2 text-sm focus:border-[var(--brand)] outline-none"
                              />
                            </div>
                            <div>
                              <label className="text-[9px] font-bold uppercase tracking-[.08em] text-[#4a566a] block mb-1">
                                Issuing institution <span className="text-[#c0392b]">*</span>
                              </label>
                              <input
                                value={cred.issuer}
                                onChange={e =>
                                  updateCredential(i, "issuer", e.target.value)
                                }
                                required
                                className="mt-1 w-full rounded border border-[#16243d]/15 bg-white px-3 py-2 text-sm focus:border-[var(--brand)] outline-none"
                              />
                            </div>
                            <div>
                              <label className="text-[9px] font-bold uppercase tracking-[.08em] text-[#4a566a] block mb-1">
                                Completion date <span className="text-[#c0392b]">*</span>
                              </label>
                              <input
                                type="date"
                                max={today}
                                value={cred.date}
                                onChange={e =>
                                  updateCredential(i, "date", e.target.value)
                                }
                                required
                                className="mt-1 w-full rounded border border-[#16243d]/15 bg-white px-3 py-2 text-sm focus:border-[var(--brand)] outline-none"
                              />
                            </div>
                            <div>
                              <label className="text-[9px] font-bold uppercase tracking-[.08em] text-[#4a566a] block mb-1">
                                Credential ID
                              </label>
                              <input
                                value={cred.id}
                                onChange={e => updateCredential(i, "id", e.target.value)}
                                className="mt-1 w-full rounded border border-[#16243d]/15 bg-white px-3 py-2 text-sm focus:border-[var(--brand)] outline-none"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={addCredential}
                        className="text-[10px] font-bold text-[var(--brand)] hover:text-[var(--fg-light)] flex items-center gap-1 mt-1"
                      >
                        <span>+</span> Add another credential
                      </button>
                      {enrollmentApplication.credentials.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeCredential(enrollmentApplication.credentials.length - 1)}
                          className="text-[10px] font-bold text-[#c0392b] hover:text-[var(--fg)] flex items-center gap-1 mt-1"
                        >
                          <span>–</span> Remove last credential
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Emergency Contact */}
                  <div className="border border-[#16243d]/10 rounded-xl bg-white p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <Mail size={16} className="text-[#16243d]" />
                      <h3 className="text-xs font-black uppercase tracking-[.12em] text-[#16243d]">
                        Emergency contact
                      </h3>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      <EnrollmentField
                        label="Emergency contact name"
                        value={enrollmentApplication.ecName}
                        onChange={value =>
                          setEnrollmentApplication(current => ({
                            ...current,
                            ecName: value,
                          }))                        }
                        required
                      />
                      <EnrollmentField
                        label="Relationship"
                        value={enrollmentApplication.ecRelation}
                        onChange={value =>
                          setEnrollmentApplication(current => ({
                            ...current,
                            ecRelation: value,
                          }))                        }
                        required
                      />
                      <EnrollmentField
                        label="Emergency contact phone"
                        type="tel"
                        value={enrollmentApplication.ecPhone}
                        onChange={value =>
                          setEnrollmentApplication(current => ({
                            ...current,
                            ecPhone: value,
                          }))                        }
                        required
                      />
                      <EnrollmentField
                        label="Emergency contact email"
                        type="email"
                        value={enrollmentApplication.ecEmail}
                        onChange={value =>
                          setEnrollmentApplication(current => ({
                            ...current,
                            ecEmail: value,
                          }))
                        }
                      />
                    </div>
                  </div>

                  {/* Declaration & Signature */}
                  <div className="border border-[#16243d]/10 rounded-xl bg-[#f7f3e8] p-5">
                    <div className="flex items-start gap-3 mb-5">
                      <Check size={16} className="mt-0.5 shrink-0 text-[#7d5e1e]" />
                      <div>
                        <h3 className="text-xs font-black uppercase tracking-[.12em] text-[#16243d]">
                          Declaration and signature
                        </h3>
                        <p className="mt-1 text-[10px] text-[#16243d] leading-5">
                          I confirm that the information provided is true and
                          accurate to the best of my knowledge.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mb-4">
                      <input
                        type="checkbox"
                        checked={declarationAccepted}
                        onChange={event =>
                          setDeclarationAccepted(event.target.checked)
                        }
                        className="h-4 w-4 accent-[#7d5e1e]"
                      />
                      <label className="text-xs font-bold text-[#16243d] cursor-pointer">
                        I accept the declaration terms
                      </label>
                    </div>
                    <div className="space-y-2">
                      <EnrollmentField
                        label="Legal signature"
                        value={enrollmentApplication.signature}
                        onChange={value =>
                          setEnrollmentApplication(current => ({
                            ...current,
                            signature: value,
                          }))                        }
                        required
                      />
                      <div className="flex items-center gap-2">
                        <label className="text-[10px] font-black uppercase tracking-[.14em] text-[#16243d]">
                          Signature date
                        </label>
                        <Input
                          type="date"
                          value={enrollmentApplication.signDate}
                          onChange={event =>
                            setEnrollmentApplication(current => ({
                              ...current,
                              signDate: event.target.value,
                            }))                          }
                          required
                          className="ml-2"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Enrollment action buttons */}
                  <div className="flex flex-col sm:flex-row sm:justify-end gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setEnrollmentEditing(false)}
                      className="text-xs font-bold text-[#4a566a] underline hover:text-[#16243d] transition-colors"
                    >
                      Cancel editing
                    </button>
                    <Button
                      type="button"
                      onClick={handleEnrollmentSave}
                      disabled={
                        updateEnrollmentApplication.isPending ||
                        declarationAccepted === false
                      }
                      className="text-[11px] font-black uppercase tracking-[.15em]"
                    >
                      {updateEnrollmentApplication.isPending ? (
                        <>
                          <Loader2 size={14} className="animate-spin mr-2" />
                          Saving…
                        </>
                      ) : (
                        <>Save enrollment details</>
                      )}
                    </Button>
                  </div>
                  {enrollmentSaved && (
                    <div className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 bg-emerald-50/50 px-3 py-2 rounded-lg">
                      <Check size={16} />
                      Enrollment details saved
                    </div>
                  )}
                  {updateEnrollmentApplication.isError && (
                    <div className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-red-800 bg-red-50/50 px-3 py-2 rounded-lg">
                      Could not save enrollment details. Please try again.
                    </div>
                  )}
                </div>
              )}
            </div>
          </Section>

          {/* Display Section */}
          <Section
            eyebrow="Display"
            title="Display preference"
            description="Choose light, dark, or automatic system-synced appearance."
          >
            <div className="mt-6 grid grid-cols-3 border border-[#16243d]/15 bg-[#f7f3e8]/30 p-1">
              <button
                type="button"
                onClick={() => setTheme("light")}
                className={`px-3 py-3 text-[10px] font-black uppercase tracking-[.12em] transition-colors ${theme === "light" ? "bg-[#16243d] text-[#f7f3e8]" : "text-[#16243d] hover:bg-[#16243d]/10"}`}
              >
                Light
              </button>
              <button
                type="button"
                onClick={() => setTheme("dark")}
                className={`px-3 py-3 text-[10px] font-black uppercase tracking-[.12em] transition-colors ${theme === "dark" ? "bg-[#16243d] text-[#f7f3e8]" : "text-[#16243d] hover:bg-[#16243d]/10"}`}
              >
                Dark
              </button>
              <button
                type="button"
                onClick={() => setTheme("auto")}
                className={`px-3 py-3 text-[10px] font-black uppercase tracking-[.12em] transition-colors ${theme === "auto" ? "bg-[#7d5e1e] text-[#f7f3e8]" : "text-[#16243d] hover:bg-[#16243d]/10"}`}
              >
                Auto
              </button>
            </div>
          </Section>

          {/* Notifications Section */}
          <Section
            eyebrow="Notifications"
            title="Notification preferences"
            description="Choose what is useful. You can change these preferences at any time."
          >
            <div className="mt-6 space-y-3">
              <Preference
                label="Assessment updates"
                description="Payment confirmations and report availability."
                checked={preferences.assessmentUpdates}
                onChange={checked =>
                  setPreferences(current => ({
                    ...current,
                    assessmentUpdates: checked,
                  }))
                }
              />
              <Preference
                label="Course announcements"
                description="New professional courses and enrollment windows."
                checked={preferences.courseAnnouncements}
                onChange={checked =>
                  setPreferences(current => ({
                    ...current,
                    courseAnnouncements: checked,
                  }))
                }
              />
              <Preference
                label="Instructor feedback by email"
                description="Receive an email when a staff reviewer posts new feedback on one of your lesson responses."
                checked={preferences.instructorFeedbackEmail}
                onChange={checked =>
                  setPreferences(current => ({
                    ...current,
                    instructorFeedbackEmail: checked,
                  }))
                }
              />
              <Preference
                label="Instructor feedback in workspace"
                description="Show new feedback alerts and unread status inside your course workspace."
                checked={preferences.instructorFeedbackInApp}
                onChange={checked =>
                  setPreferences(current => ({
                    ...current,
                    instructorFeedbackInApp: checked,
                  }))
                }
              />
              <Preference
                label="Monthly insights"
                description="Occasional prompts for reflective professional development."
                checked={preferences.monthlyInsights}
                onChange={checked =>
                  setPreferences(current => ({
                    ...current,
                    monthlyInsights: checked,
                  }))
                }
              />
              <Preference
                label="Show Google profile picture"
                description="Your Google image is stored on your account and shown only in authenticated navigation when enabled. Turn this off to use initials without deleting it; use Remove picture to permanently clear the stored image."
                checked={preferences.showAvatar !== false}
                onChange={checked =>
                  setPreferences(current => ({
                    ...current,
                    showAvatar: checked,
                  }))
                }
              />
            </div>
          </Section>

          {import.meta.env.DEV && (
            <Section
              eyebrow="Reviewer tools"
              title="QA fixture mode"
              description="Use three local-only paid report versions to verify trend charts and legend toggles. No database records are created and this control is unavailable in production."
            >
              <label className="mt-5 flex items-start gap-3 text-sm font-semibold text-[#16243d]">
                <input
                  type="checkbox"
                  checked={qaFixtureEnabled}
                  onChange={event => toggleQaFixture(event.target.checked)}
                  className="mt-1 h-4 w-4 accent-[#a27e2e]"
                />
                Enable populated version preview on My dashboard
              </label>
            </Section>
          )}

          {/* Save actions */}
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center pt-2">
            <Button
              type="submit"
              disabled={update.isPending}
              className="text-[11px] font-black uppercase tracking-[.15em]"
            >
              {update.isPending ? (
                <>
                  <RefreshCw size={15} className="animate-spin mr-2" /> Saving…
                </>
              ) : (
                <>
                  <Save size={15} /> {"Save preferences"}
                </>
              )}
            </Button>
            {saved && (
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 bg-emerald-50/50 px-3 py-2 rounded-lg">
                <Check size={16} /> Changes saved
              </span>
            )}
            {update.isError && (
              <span className="text-sm font-semibold text-red-800">
                Could not save changes. Please try again.
              </span>
            )}
          </div>
        </form>

        {/* Course Enrollments Section */}
        <Section
          id="payment-history"
          eyebrow="Enrollment"
          title={
            courseState.data?.length
              ? `${courseState.data.length} active course${courseState.data.length === 1 ? "" : "s"}`
              : "No course enrollments yet."
          }
          description={
            "Review your active courses and the staged payments attached to each enrollment."
          }
        >
          {courseState.isLoading ? (
            <div className="flex items-center gap-3 text-sm text-[#16243d]">
              <Loader2 size={16} className="animate-spin text-[#7d5e1e]" />{" "}
              {"Course enrollment status"}…
            </div>
          ) : courseState.data?.length === 0 ? (
            <Card className="mt-6 border border-[#16243d]/10 bg-[#f7f3e8] p-8 text-center">
              <UsersIcon size={32} className="mx-auto mb-3 text-[#16243d]/30" />
              <h3 className="text-sm font-black text-[#16243d] mb-2">
                No course enrollments yet
              </h3>
              <p className="text-[10px] text-[#4a566a] leading-5 mb-5 max-w-sm mx-auto">
                Explore available courses and enroll to start your learning
                journey.
              </p>
              <Link href="/courses">
                <Button variant="brand" size="sm">
                  Explore courses
                </Button>
              </Link>
            </Card>
          ) : (
            <div className="mt-6 space-y-4">
              {courseState.data?.map(record => {
                const paid = record.stages.filter(
                  stage => stage.paymentStatus === "paid"
                ).length;
                const course = courseForSlug(record.enrollment.courseSlug);
                return (
                  <Card
                    key={record.enrollment.id}
                    className="border border-[#16243d]/10 bg-white p-5 hover:border-[#16243d]/30 hover:shadow-md transition-all"
                  >
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-sm font-bold text-[#16243d] truncate">
                            {course?.title ?? record.enrollment.courseSlug}
                          </h3>
                          {paid === record.stages.length && record.stages.length > 0 ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-100 text-[10px] font-black uppercase tracking-[.08em]">
                              <Check size={10} />
                              Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#f7f3e8] text-[#7d5e1e] border border-[#16243d]/20 text-[10px] font-black uppercase tracking-[.08em]">
                              <Clock size={10} />
                              Payment pending
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-[#4a566a] leading-5">
                          {paid} / {record.stages.length} staged payments
                          complete
                        </p>
                      </div>
                      <span
                        className={`inline-flex w-fit items-center gap-2 border px-3 py-2 text-[10px] font-black uppercase tracking-[.1em] ${paid > 0 ? "border-emerald-800/30 text-emerald-800" : "border-[#7d5e1e]/40 text-[#7d5e1e]"}`}
                      >
                        {paid > 0 ? "Paid" : "Payment pending"}
                      </span>
                    </div>
                    <div className="mt-4 grid gap-2 sm:grid-cols-2">
                      {record.stages.slice(0, 4).map(stage => (
                        <div
                          key={stage.id}
                          className="flex items-center justify-between border-t border-[#16243d]/10 pt-2 text-xs"
                        >
                          <span className="text-[#4a566a]">
                            Stage {stage.stage} · KES{" "}
                            {stage.amountKes.toLocaleString()}
                          </span>
                          <span
                            className={
                              stage.paymentStatus === "paid"
                                ? "font-bold text-emerald-700"
                                : "text-[#4a566a]"
                            }
                          >
                            {stage.paymentStatus === "paid"
                              ? `Paid · ${stage.paidAt ? new Date(stage.paidAt).toLocaleDateString() : ""}`
                              : "Payment pending"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </Section>

        {/* Security Section */}
        <Section
          eyebrow="Security"
          title="Recent activity"
          description="Review your own sign-in history, check device and location signals, and revoke any session you do not recognize."
        >
          <div className="mt-6 flex flex-wrap gap-2">
            {currentSessionId && (
              <Button
                type="button"
                onClick={() =>
                  setPendingRevoke({ kind: "current", label: "this device" })
                }
                disabled={revokeCurrentSession.isPending}
                variant="outline"
                size="sm"
                className="text-[10px] font-black uppercase tracking-[.1em] text-red-800 hover:text-red-800 border-red-800/20 hover:border-red-800/40"
              >
                {revokeCurrentSession.isPending ? (
                  <RefreshCw size={12} className="animate-spin" />
                ) : (
                  <LogOut size={12} />
                )}{" "}
                Sign out this device
              </Button>
            )}
            {(sessions.data?.sessions.length ?? 0) > 1 && (
              <Button
                type="button"
                onClick={() =>
                  setPendingRevoke({
                    kind: "others",
                    label: "all other active sessions",
                  })
                }
                disabled={revokeOtherSessions.isPending}
                variant="outline"
                size="sm"
                className="text-[10px] font-black uppercase tracking-[.1em] text-red-800 hover:text-red-800 border-red-800/20 hover:border-red-800/40"
              >
                {revokeOtherSessions.isPending ? (
                  <RefreshCw size={12} className="animate-spin" />
                ) : (
                  <LogOut size={12} />
                )}{" "}
                Sign out other sessions
              </Button>
            )}
          </div>
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[.12em] text-[#16243d]">
                    Active sessions · revoke unrecognized access
                  </p>
                  <p className="mt-1 text-[10px] text-[#4a566a]">
                    Manage all devices signed into your account.
                  </p>
                </div>
                {(sessions.data?.sessions.length ?? 0) === 0 && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#f7f3e8] text-[#7d5e1e] text-[10px] font-black uppercase tracking-[.08em]">
                    No sessions
                  </span>
                )}
              </div>
              <div className="mt-3 divide-y divide-[#16243d]/10 border-y border-[#16243d]/10">
                {(sessions.data?.sessions.length ?? 0) === 0 ? (
                  <p className="py-4 text-sm text-[#4a566a] text-center">
                    No active session records yet.
                  </p>
                ) : (
                  sessions.data?.sessions.map(session => (
                    <div
                      key={session.id}
                      className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-start gap-3">
                        <Monitor size={16} className="mt-0.5 text-[#7d5e1e]" />
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#16243d] truncate">
                            {session.id === currentSessionId
                              ? "This device"
                              : sessionLabel(session.userAgent)}
                          </p>
                          <p className="mt-1 text-[10px] capitalize text-[#4a566a]">
                            {session.deviceType ?? "unknown"} device
                            {session.estimatedLocation
                              ? ` · estimated location ${session.estimatedLocation}`
                              : " · location unavailable"}
                          </p>
                          <p className="mt-1 text-xs text-[#4a566a]">
                            Last active{" "}
                            {new Date(session.lastSeenAt).toLocaleString()}
                          </p>
                          {session.trustedDevice && (
                            <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-[.1em] text-emerald-700">
                              <ShieldCheck size={11} /> Trusted device
                            </span>
                          )}
                        </div>
                      </div>
                      {session.id === currentSessionId ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-100 text-[10px] font-black uppercase tracking-[.08em]">
                          Current
                        </span>
                      ) : (
                        <Button
                          type="button"
                          onClick={() =>
                            setPendingRevoke({
                              kind: "session",
                              sessionId: session.id,
                              label: sessionLabel(session.userAgent),
                            })
                          }
                          disabled={revokeSession.isPending}
                          variant="outline"
                          size="sm"
                          className="self-start text-[10px] font-black uppercase tracking-[.1em] text-red-800 hover:text-red-800 border-red-800/20 hover:border-red-800/40"
                        >
                          {revokeSession.isPending
                            ? "Revoking…"
                            : "Revoke access"}
                        </Button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[.12em] text-[#16243d]">
                  Recent login history
                </p>
                <p className="mt-1 text-[10px] text-[#4a566a]">
                  Search by the device classification or estimated location
                  recorded at sign-in.
                </p>
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-[.1em] text-[#16243d] block mb-1">
                    Device
                  </label>
                  <Select
                    value={activityDevice}
                    onValueChange={value =>
                      setActivityDevice(value as typeof activityDevice)
                    }
                  >
                    <SelectTrigger className="mt-0">
                      <SelectValue placeholder="All devices" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All devices</SelectItem>
                      <SelectItem value="desktop">Desktop</SelectItem>
                      <SelectItem value="mobile">Mobile</SelectItem>
                      <SelectItem value="tablet">Tablet</SelectItem>
                      <SelectItem value="unknown">Unknown</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-[.1em] text-[#16243d] block mb-1">
                    Location
                  </label>
                  <Input
                    value={activityLocation}
                    onChange={event =>
                      setActivityLocation(event.target.value)
                    }
                    placeholder="e.g. KE"
                    maxLength={80}
                    className="mt-0"
                  />
                </div>
              </div>
              <div className="mt-3 divide-y divide-[#16243d]/10 border-y border-[#16243d]/10">
                {(loginHistory.data?.length ?? 0) === 0 ? (
                  <p className="py-4 text-sm text-[#4a566a] text-center">
                    No recent login events to display.
                  </p>
                ) : (
                  loginHistory.data?.map(event => (
                    <div
                      key={event.id}
                      className="flex items-start justify-between gap-3 py-4"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#16243d]">
                          {event.success
                            ? "Successful sign-in"
                            : "Sign-in blocked"}
                        </p>
                        <p className="mt-1 text-[10px] capitalize text-[#4a566a]">
                          {event.identifierType} ·{" "}
                          {event.failureCode?.replaceAll("_", " ") ??
                            "Authenticated"}
                        </p>
                        <p className="mt-1 text-xs text-[#4a566a]">
                          {event.deviceType ?? "Unknown device"} ·{" "}
                          {event.estimatedLocation
                            ? `estimated location ${event.estimatedLocation}`
                            : "location unavailable"}
                        </p>
                      </div>
                      <time className="shrink-0 text-right text-[11px] text-[#4a566a]">
                        {new Date(event.createdAt).toLocaleString()}
                      </time>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </Section>

        {/* Privacy card */}
        <Card className="mt-8 border-l-4 border-[#c9a34e] bg-[#16243d] p-5 text-sm leading-6 text-[#f7f3e8]">
          <div className="flex items-start gap-3">
            <LockKeyhole size={18} className="mt-0.5 shrink-0 text-[#8b6914]" />
            <p>
              <strong className="text-[#f7f3e8]">Account privacy.</strong> Your
              preferences are saved to your authenticated account and are not
              visible to other participants.
            </p>
          </div>
        </Card>

        {pendingRevoke && (
          <div
            className="fixed inset-0 z-50 grid place-items-center bg-[#101d35]/75 p-4"
            role="presentation"
          >
            <Card
              role="dialog"
              aria-modal="true"
              aria-labelledby="revoke-dialog-title"
              aria-describedby="revoke-dialog-copy"
              className="w-full max-w-md border border-[#c9a34e] bg-[#f7f3e8] p-6 text-[#16243d] shadow-2xl sm:p-8"
            >
              <div className="flex items-start gap-3">
                <ShieldCheck
                  size={22}
                  className="mt-0.5 shrink-0 text-[#7d5e1e]"
                />
                <div>
                  <p className="eyebrow text-[#7d5e1e]">
                    Security confirmation
                  </p>
                  <h2
                    id="revoke-dialog-title"
                    className="display mt-2 text-2xl text-[#16243d]"
                  >
                    Revoke {pendingRevoke.label}?
                  </h2>
                </div>
              </div>
              <p
                id="revoke-dialog-copy"
                className="mt-5 text-sm leading-7 text-[#16243d]"
              >
                This will immediately end access for the selected session. The
                device will need to sign in again, and this action cannot be
                undone.
              </p>
              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  onClick={() => setPendingRevoke(null)}
                  disabled={
                    revokeSession.isPending ||
                    revokeOtherSessions.isPending ||
                    revokeCurrentSession.isPending
                  }
                  variant="outline"
                  className="text-[10px] font-black uppercase tracking-[.12em]"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  onClick={confirmPendingRevoke}
                  disabled={
                    revokeSession.isPending ||
                    revokeOtherSessions.isPending ||
                    revokeCurrentSession.isPending
                  }
                  className="bg-red-800 text-[10px] font-black uppercase tracking-[.12em] text-[#f7f3e8] hover:bg-red-800/90"
                >
                  {revokeSession.isPending ||
                  revokeOtherSessions.isPending ||
                  revokeCurrentSession.isPending ? (
                    <RefreshCw size={13} className="animate-spin" />
                  ) : null}
                  {revokeSession.isPending ||
                  revokeOtherSessions.isPending ||
                  revokeCurrentSession.isPending
                    ? "Revoking…"
                    : "Yes, revoke access"}
                </Button>
              </div>
            </Card>
          </div>
        )}
      </main>
    </DashboardLayout>
  );
}

function EnrollmentField({
  label,
  type = "text",
  value,
  onChange,
  required,
  maxLength,
}: {
  label: string;
  type?: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  maxLength?: number;
}) {
  return (
    <div>
      <label className="block text-[10px] font-black uppercase tracking-[.14em] text-[#16243d]">
        {label}
      </label>
      <Input
        type={type}
        value={value}
        onChange={event => onChange(event.target.value)}
        required={required}
        maxLength={maxLength}
        className="mt-1"
      />
    </div>
  );
}

function UsersIcon({
  size = 24,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function Preference({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <Card
      className="flex cursor-pointer items-start gap-4 border border-[#16243d]/10 bg-[#f7f3e8]/50 p-4 hover:bg-[#f7f3e8]/80 transition-colors"
      onClick={event => {
        if (!(event.target instanceof HTMLInputElement)) {
          onChange(!checked);
        }
      }}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={event => onChange(event.target.checked)}
        className="mt-1 h-4 w-4 accent-[#7d5e1e]"
      />
      <span className="flex-1">
        <span className="block text-sm font-bold text-[#16243d]">{label}</span>
        <span className="mt-1 block text-[10px] leading-5 text-[#16243d]">
          {description}
        </span>
      </span>
    </Card>
  );
}
function LoadingState() {
  return (
    <div className="grid min-h-screen place-items-center bg-[#f7f3e8] text-[#16243d]">
      <RefreshCw className="animate-spin text-[#7d5e1e]" />
    </div>
  );
}
function AccessState() {
  return (
    <div className="grid min-h-screen place-items-center bg-[#f7f3e8] px-6 text-[#16243d]">
      <div className="max-w-md border-t-2 border-[#c9a34e] bg-white/50 p-8 text-center">
        <LockKeyhole className="mx-auto text-[#7d5e1e]" />
      </div>
    </div>
  );
}


