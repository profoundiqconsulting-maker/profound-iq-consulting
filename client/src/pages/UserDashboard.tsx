import { useAuth } from "@/_core/hooks/useAuth";
import { PUBLISHED_SITE_ORIGIN } from "@shared/siteOrigin";
import { useEffect, useMemo, useState } from "react";
import { trpc } from "@/lib/trpc";
import { BrandLogo } from "@/components/BrandLogo";
import DashboardLayout from "@/components/DashboardLayout";
import { DashboardPagination } from "@/components/DashboardPagination";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  ACADEMY_PATHWAYS,
  getAcademyPathway,
} from "@/lib/academyPathways";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  DashboardHero,
  Section,
  StatCard,
  FilterBar,
  AnalyticsBarChart,
  AnalyticsLineChart,
} from "@/components/dashboard";
import { formatReportEmailSentAt } from "@shared/emailStatus";
import {
  roleLensOptions,
  ASSESSMENT_PRICE_KES,
  type RoleLens,
} from "@shared/assessment";
import type { CareerPathReport } from "@shared/careerPath";
import { getPsychometricCourseRecommendations } from "@shared/psychometricRecommendations";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  BarChart3,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock3,
  CreditCard,
  Download,
  FileText,
  ImageDown,
  LockKeyhole,
  Loader2,
  Mail,
  MailCheck,
  MailWarning,
  Medal,
  Printer,
  RefreshCw,
  ShieldCheck,
  Trophy,
  Users,
  GraduationCap,
  Compass,
  BriefcaseBusiness,
} from "lucide-react";
import { Link } from "wouter";
import { toast } from "sonner";
import {
  LineChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  buildTrackComparisonSvg,
  svgToDownloadUrl,
} from "@shared/reportComparisonVisual";
import {
  reportComparisonPreview,
  reportComparisonPreviewHistory,
} from "@shared/reportComparisonFixture";
import { svgToPngBlob, triggerDownload } from "@/lib/visualDownload";
import { isQaFixtureEnabled, QA_FIXTURE_STORAGE_KEY } from "@shared/qaFixture";
import { courseCatalog, COURSE_PASS_MARK } from "@shared/courseCatalog";
import { paginateDashboardItems } from "@/components/dashboardNavigation";
import { summarizeQuizAnalytics } from "@shared/quizAnalytics";
import { buildCourseCompletionShareSvg } from "@shared/courseCompletionVisual";
import { CoachingVisualPreview } from "@/components/CoachingVisualPreview";
import { summarizeCourseEnrollment } from "@shared/coursePaymentRollup";
import { buildCourseModuleBadges } from "@shared/courseBadges";
import { ModuleCompletionBadge } from "@/components/ModuleCompletionBadge";

import type {
  PaymentHistoryFilters,
  PaymentHistoryPage,
} from "@shared/paymentHistory";

type CourseDeliveryRecord = {
  enrollment: {
    id: number;
    name: string;
    email: string;
    courseSlug: string;
    updatedAt?: Date | string | null;
  };
  lessons?: Array<{ lessonId: string }>;
  quizAttempts?: Array<{
    id?: number;
    moduleId: string;
    score: number;
    passed: boolean;
    createdAt?: Date | string | null;
  }>;
  certificates: Array<{
    id?: number;
    certificateNumber: string;
    courseTitle: string;
    fileUrl?: string | null;
    emailStatus?: string | null;
    emailedAt?: Date | string | null;
  }>;
  stages: Array<{
    id: number;
    stage: number;
    amountKes: number;
    paymentStatus: string;
    paidAt?: Date | string | null;
    paystackReference?: string | null;
  }>;
};

export default function UserDashboard() {
  const { user, loading: authLoading, logout } = useAuth();

  const learnerPortals = (user?.portals ?? []) as { portal: string }[];
  const pathwayId =
    learnerPortals.find(p => p.portal === "junior")?.portal ??
    learnerPortals.find(p => p.portal === "senior")?.portal ??
    learnerPortals.find(p => p.portal === "professional")?.portal;
  const pathway = pathwayId
    ? getAcademyPathway(
        pathwayId as "junior" | "senior" | "professional"
      )
    : null;

  const pdfLayoutCopy = {
    summary: "Summary",
    detailed: "Detailed",
    zoomOut: "Zoom out",
    zoomIn: "Zoom in",
    resetZoom: "Reset zoom",
  };
  const [activeTab, setActiveTab] = useState<"overview" | "payments">(() =>
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("tab") === "payments"
      ? "payments"
      : "overview"
  );
  const history = trpc.dashboard.mine.useQuery(undefined, {
    enabled: Boolean(user),
    retry: false,
    refetchInterval: 30000,
  });
  const recommendations = trpc.dashboard.recommendations.useQuery(undefined, {
    enabled: Boolean(user),
    retry: false,
    refetchInterval: 30000,
  });
  const profile = trpc.profile.get.useQuery(undefined, {
    enabled: Boolean(user),
    retry: false,
    refetchInterval: 60000,
  });
  const [activityFilter, setActivityFilter] = useState<
    "all" | "completed" | "unlocked"
  >("all");
  const [reportHistoryCourse, setReportHistoryCourse] = useState("all");
  const [reportHistoryFrom, setReportHistoryFrom] = useState("");
  const [reportHistoryTo, setReportHistoryTo] = useState("");
  const [reportHistoryPage, setReportHistoryPage] = useState(1);
  const [activityPage, setActivityPage] = useState(1);
  const [coursePage, setCoursePage] = useState(1);
  const [psychometricPage, setPsychometricPage] = useState(1);
  const [bookmarkPage, setBookmarkPage] = useState(1);
  const [savedCoursePage, setSavedCoursePage] = useState(1);
  const [notesPage, setNotesPage] = useState(1);
  const DASHBOARD_PAGE_SIZE = 6;
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [certificatePrintOpen, setCertificatePrintOpen] = useState(false);
  const [certificatePrintPageSize, setCertificatePrintPageSize] = useState<
    "A4" | "LETTER"
  >("A4");
  const [savedPathwaysPreview, setSavedPathwaysPreview] = useState<{
    filename: string;
    contentType: string;
    data: string;
    count: number;
    layout: "summary" | "detailed";
  } | null>(null);
  const [savedPathwaysLayout, setSavedPathwaysLayout] = useState<
    "summary" | "detailed"
  >("detailed");
  const [savedPathwaysPageSize, setSavedPathwaysPageSize] = useState<
    "A4" | "LETTER"
  >("A4");
  const [savedPathwaysWatermark, setSavedPathwaysWatermark] = useState(true);
  const [savedPathwaysCoverPage, setSavedPathwaysCoverPage] = useState(false);
  const [savedPathwaysCoverTemplate, setSavedPathwaysCoverTemplate] = useState<
    "classic" | "editorial" | "signal"
  >("classic");
  const [savedPathwaysZoom, setSavedPathwaysZoom] = useState(1);
  const updateExportPreferences =
    trpc.profile.updateExportPreferences.useMutation({
      onSuccess: () => void profile.refetch(),
    });
  const uploadExportLogo = trpc.profile.uploadExportLogo.useMutation({
    onSuccess: () => {
      void profile.refetch();
      toast.success("Custom logo saved");
    },
    onError: error =>
      toast.error("Could not save custom logo", { description: error.message }),
  });
  useEffect(() => {
    const preferences = profile.data?.exportPreferences as
      | {
          pageSize?: string;
          watermark?: boolean;
          coverPage?: boolean;
          coverTemplate?: string;
        }
      | null
      | undefined;
    if (preferences) {
      if (preferences.pageSize === "A4" || preferences.pageSize === "LETTER")
        setSavedPathwaysPageSize(preferences.pageSize);
      if (typeof preferences.watermark === "boolean")
        setSavedPathwaysWatermark(preferences.watermark);
      if (typeof preferences.coverPage === "boolean")
        setSavedPathwaysCoverPage(preferences.coverPage);
      if (
        preferences.coverTemplate === "classic" ||
        preferences.coverTemplate === "editorial" ||
        preferences.coverTemplate === "signal"
      )
        setSavedPathwaysCoverTemplate(preferences.coverTemplate);
    }
  }, [profile.data?.exportPreferences]);
  const careerPathHistory = trpc.careerPath.history.useQuery(undefined, {
    enabled: Boolean(user),
    retry: false,
    refetchInterval: 30000,
  });
  const psychometricHistory = trpc.psychometric.history.useQuery(undefined, {
    enabled: Boolean(user),
    retry: false,
    refetchInterval: 30000,
  });
  const resendPsychometricReport =
    trpc.psychometric.resendReportEmail.useMutation({
      onSuccess: () => {
        toast.success("Report email resent", {
          description: "A fresh PDF copy is on its way to your inbox.",
        });
        void psychometricHistory.refetch();
      },
      onError: error =>
        toast.error("Could not resend report email", {
          description: error.message,
        }),
    });
  const courseHistory = trpc.course.state.useQuery(undefined, {
    enabled: Boolean(user),
    retry: false,
    refetchInterval: 30000,
    refetchOnWindowFocus: true,
  });
  const preUniState = trpc.preUniMentorship.state.useQuery(undefined, {
    enabled: Boolean(user),
    retry: false,
    refetchInterval: 30000,
    refetchOnWindowFocus: true,
  });
  const preUniSavedCertificates =
    trpc.preUniMentorship.getUserCertificates.useQuery(undefined, {
      enabled: Boolean(user),
      retry: false,
      refetchOnWindowFocus: true,
    });
  const savedCourses = trpc.course.savedCoursesPage.useQuery(
    { page: savedCoursePage, pageSize: 6 },
    { enabled: Boolean(user), retry: false, refetchOnWindowFocus: true }
  );
  const recommendationHistory = trpc.course.recommendationHistory.useQuery(
    { limit: 12 },
    { enabled: Boolean(user), retry: false, refetchOnWindowFocus: true }
  );
  const unsaveCourse = trpc.course.toggleSavedCourse.useMutation({
    onSuccess: () => {
      toast.success("Course removed from saved pathways");
      void savedCourses.refetch();
    },
    onError: error =>
      toast.error("Could not remove saved course", {
        description: error.message,
      }),
  });
  const printSavedPathways = () => {
    if (!savedPathwaysPreview) return;
    const printWindow = window.open(
      `data:${savedPathwaysPreview.contentType};base64,${savedPathwaysPreview.data}`,
      "_blank",
      "noopener,noreferrer"
    );
    if (!printWindow) {
      toast.error("Allow pop-ups to print your PDF preview.");
      return;
    }
    window.setTimeout(() => printWindow.print(), 900);
  };
  const exportSavedPathways = trpc.course.exportSavedPathwaysPdf.useMutation({
    onSuccess: result => {
      setSavedPathwaysPreview({ ...result, layout: savedPathwaysLayout });
      setSavedPathwaysZoom(1);
      toast.success("Saved pathways preview ready", {
        description: `${result.count} pathway${result.count === 1 ? "" : "s"} ready to review.`,
      });
    },
    onError: error =>
      toast.error("Could not prepare saved pathways", {
        description: error.message,
      }),
  });
  const [paymentFilters, setPaymentFilters] = useState<PaymentHistoryFilters>({
    courseSlug: "all",
    stage: "all",
    status: "all",
    from: "",
    to: "",
    sort: "date-desc",
  });
  const [paymentPage, setPaymentPage] = useState(1);
  const paymentHistoryInput = useMemo(
    () => ({
      page: paymentPage,
      pageSize: 10,
      courseSlug:
        paymentFilters.courseSlug === "all"
          ? undefined
          : paymentFilters.courseSlug,
      stage:
        paymentFilters.stage === "all"
          ? undefined
          : Number(paymentFilters.stage),
      status:
        paymentFilters.status === "all"
          ? undefined
          : (paymentFilters.status as
              "paid" | "pending" | "failed" | "cancelled"),
      from: paymentFilters.from || undefined,
      to: paymentFilters.to || undefined,
      sort: paymentFilters.sort,
    }),
    [paymentFilters, paymentPage]
  );
  const paymentHistory = trpc.course.paymentHistory.useQuery(
    paymentHistoryInput,
    { enabled: Boolean(user), retry: false, refetchOnWindowFocus: true }
  );
  const updatePaymentFilter = <K extends keyof PaymentHistoryFilters>(
    key: K,
    value: PaymentHistoryFilters[K]
  ) => {
    setPaymentPage(1);
    setPaymentFilters(current => ({ ...current, [key]: value }));
  };
  const clearPaymentFilters = () => {
    setPaymentPage(1);
    setPaymentFilters({
      courseSlug: "all",
      stage: "all",
      status: "all",
      from: "",
      to: "",
      sort: "date-desc",
    });
  };
  const achievements = trpc.course.achievements.useQuery(undefined, {
    enabled: Boolean(user),
    retry: false,
    refetchOnWindowFocus: true,
  });
  const leaderboard = trpc.course.leaderboard.useQuery(undefined, {
    enabled: Boolean(user),
    retry: false,
    refetchOnWindowFocus: true,
  });
  const downloadBadge = trpc.course.downloadBadge.useMutation({
    onError: error =>
      toast.error("Badge download failed", { description: error.message }),
  });
  const saveLeaderboardPreference =
    trpc.course.saveLeaderboardPreference.useMutation({
      onSuccess: () => {
        toast.success("Leaderboard preference saved");
        void profile.refetch();
        void leaderboard.refetch();
      },
      onError: error =>
        toast.error("Could not update leaderboard preference", {
          description: error.message,
        }),
    });
  const [leaderboardName, setLeaderboardName] = useState("");
  const courseDeliveryHistory = trpc.dashboard.courseDeliveryHistory.useQuery(
    undefined,
    { enabled: Boolean(user), retry: false, refetchInterval: 30000 }
  );
  const recordCourseDelivery = trpc.dashboard.recordCourseDelivery.useMutation({
    onSuccess: () => void courseDeliveryHistory.refetch(),
    onError: error =>
      toast.error("Delivery status could not be saved", {
        description: error.message,
      }),
  });
  const requestOrganizationReview =
    trpc.course.requestOrganizationReview.useMutation({
      onSuccess: () => {
        toast.success("Organization review request sent", {
          description: "The request is now pending review.",
        });
        if (deliveryEnrollmentId)
          recordCourseDelivery.mutate({
            enrollmentId: deliveryEnrollmentId,
            step: "organization",
            status: "sent",
            organizationName: organizationName.trim(),
            recipientEmail: organizationEmail.trim(),
          });
        setDeliveryStep("share");
        setOrganizationName("");
        setOrganizationEmail("");
      },
      onError: error =>
        toast.error("Could not request organization review", {
          description: error.message,
        }),
    });
  const [compareWithId, setCompareWithId] = useState<number | null>(null);
  const [exportLens, setExportLens] = useState<RoleLens>("leadership");
  const [shareLink, setShareLink] = useState<string | null>(null);
  const [shareConsent, setShareConsent] = useState(false);
  const [shareExpiry, setShareExpiry] = useState<1 | 7 | 30>(7);
  const [shareLens, setShareLens] = useState<"leadership" | "teamDevelopment">(
    "leadership"
  );
  const [sharePurpose, setSharePurpose] = useState<"coaching" | "manager" | "">(
    ""
  );
  const [visibleDimensions, setVisibleDimensions] = useState<
    Record<string, boolean>
  >({});
  const [qaFixtureEnabled] = useState(
    () =>
      import.meta.env.DEV &&
      isQaFixtureEnabled(window.localStorage.getItem(QA_FIXTURE_STORAGE_KEY))
  );
  const [pngDownloading, setPngDownloading] = useState(false);
  const [deliveryEnrollmentId, setDeliveryEnrollmentId] = useState<
    number | null
  >(null);
  const [deliveryConsent, setDeliveryConsent] = useState(false);
  const [organizationName, setOrganizationName] = useState("");
  const [organizationEmail, setOrganizationEmail] = useState("");
  const [deliveryStep, setDeliveryStep] = useState<
    "idle" | "email" | "organization" | "share"
  >("idle");
  const courseRecords = (courseHistory.data ??
    []) as unknown as CourseDeliveryRecord[];
  const recommendationAnswers = profile.data?.recommendationAnswers as
    { careerGoal?: string; skillLevel?: string } | null | undefined;
  const followUpSuggestions = useMemo(() => {
    const categoryByGoal: Record<string, string> = {
      ai: "AI & Digital",
      business: "Business & Analytics",
      education: "Education & Research",
      communication: "Communication & Career",
      leadership: "Leadership & Workplace",
      personal: "Personal Development",
    };
    const target = recommendationAnswers?.careerGoal
      ? categoryByGoal[recommendationAnswers.careerGoal]
      : undefined;
    return courseCatalog
      .filter(course => !target || course.category === target)
      .slice(0, 3);
  }, [recommendationAnswers]);
  const quizAnalytics = useMemo(
    () =>
      summarizeQuizAnalytics(
        courseRecords.flatMap(record =>
          (record.quizAttempts ?? []).map(attempt => ({
            ...attempt,
            courseSlug: record.enrollment.courseSlug,
          }))
        ),
        COURSE_PASS_MARK
      ),
    [courseRecords]
  );
  const quizImprovementAreas = quizAnalytics.improvementAreas.map(item => ({
    ...item,
    courseTitle:
      courseCatalog.find(course => course.slug === item.courseSlug)?.title ??
      item.courseSlug,
  }));
  const incompleteCourseRecords = courseRecords.filter(record =>
    record.stages?.some(stage => stage.paymentStatus !== "paid")
  );
  const completedCourseRecords = courseRecords.filter(
    record =>
      !!record.certificates?.length &&
      (record.stages?.length ?? 0) > 0 &&
      record.stages?.every(stage => stage.paymentStatus === "paid")
  );
  const activeDelivery =
    completedCourseRecords.find(
      record => record.enrollment.id === deliveryEnrollmentId
    ) ?? completedCourseRecords[0];
  const activeCertificate = activeDelivery?.certificates?.[0];
  const previewMode =
    import.meta.env.DEV &&
    (qaFixtureEnabled ||
      new URLSearchParams(window.location.search).get("preview") ===
        "versions");
  type DashboardVersion = {
    id: number;
    version?: string | null;
    overallScore?: number | null;
    overallBand?: string | null;
    createdAt: Date | string;
    paymentStatus: string;
    reportEmailStatus?: string | null;
    reportEmailSentAt?: Date | string | null;
    paystackReference?: string | null;
    dimensionScores?: Array<{ key: string; label: string; score: number }>;
  };
  const previewVersions =
    reportComparisonPreviewHistory as unknown as DashboardVersion[];
  const displayHistory = (
    previewMode ? previewVersions : (history.data ?? [])
  ) as DashboardVersion[];
  const reportHistoryCourseOptions = ["Profound IQ Self Assessment"];
  const filteredReportHistory = displayHistory.filter(item => {
    const createdAt = new Date(item.createdAt);
    if (Number.isNaN(createdAt.getTime())) {
      console.error("Skipping dashboard report with an invalid creation date", {
        reportId: item.id,
      });
      return false;
    }
    const date = createdAt.toISOString().slice(0, 10);
    return (
      (reportHistoryCourse === "all" ||
        reportHistoryCourse === "Profound IQ Self Assessment") &&
      (!reportHistoryFrom || date >= reportHistoryFrom) &&
      (!reportHistoryTo || date <= reportHistoryTo)
    );
  });
  const reportHistoryPageSize = 5;
  const reportHistoryPageCount = Math.max(
    1,
    Math.ceil(filteredReportHistory.length / reportHistoryPageSize)
  );
  const pagedReportHistory = filteredReportHistory.slice(
    (reportHistoryPage - 1) * reportHistoryPageSize,
    reportHistoryPage * reportHistoryPageSize
  );
  const allRecentActivity = displayHistory.filter(
    item =>
      activityFilter === "all" ||
      (activityFilter === "unlocked"
        ? item.paymentStatus === "paid"
        : item.paymentStatus !== "paid")
  );
  const recentActivityPagination = paginateDashboardItems(
    allRecentActivity,
    activityPage,
    DASHBOARD_PAGE_SIZE
  );
  const recentActivityPageCount = recentActivityPagination.pageCount;
  const recentActivity = recentActivityPagination.items;
  const coursePagination = paginateDashboardItems(
    incompleteCourseRecords,
    coursePage,
    DASHBOARD_PAGE_SIZE
  );
  const pagedIncompleteCourseRecords = coursePagination.items;
  const psychometricRecords = psychometricHistory.data ?? [];
  const psychometricPagination = paginateDashboardItems(
    psychometricRecords,
    psychometricPage,
    DASHBOARD_PAGE_SIZE
  );
  const pagedPsychometricRecords = psychometricPagination.items;
  useEffect(() => {
    setActivityPage(1);
  }, [activityFilter]);
  useEffect(() => {
    setReportHistoryPage(1);
  }, [reportHistoryCourse, reportHistoryFrom, reportHistoryTo]);
  useEffect(() => {
    setCoursePage(1);
  }, [incompleteCourseRecords.length]);
  useEffect(() => {
    setPsychometricPage(1);
  }, [psychometricRecords.length]);
  const profileFields = [
    profile.data?.name,
    profile.data?.timezone,
    profile.data?.avatarUrl,
    profile.data?.notificationPreferences ? "preferences" : null,
  ];
  const profileCompletion = Math.round(
    (profileFields.filter(Boolean).length / profileFields.length) * 100
  );
  const [bookmarkVersion, setBookmarkVersion] = useState(0);
  const [bookmarkSearch, setBookmarkSearch] = useState("");
  const [bookmarkCourse, setBookmarkCourse] = useState("all");
  const dashboardBookmarks = useMemo(
    () =>
      courseCatalog.flatMap(course => {
        try {
          const saved = JSON.parse(
            window.localStorage.getItem(
              `piq-course-bookmarks-${course.slug}`
            ) || "[]"
          );
          return (Array.isArray(saved) ? saved : []).flatMap((key: string) => {
            const [lessonId, kind, index] = key.split(":");
            const lesson = course.modules
              .flatMap(module => module.lessons)
              .find(item => item.id === lessonId);
            return lesson ? [{ key, course, lesson, kind, index }] : [];
          });
        } catch {
          return [];
        }
      }),
    [bookmarkVersion]
  );
  const filteredBookmarks = dashboardBookmarks
    .filter(
      bookmark =>
        bookmarkCourse === "all" || bookmark.course.slug === bookmarkCourse
    )
    .filter(bookmark =>
      `${bookmark.course.title} ${bookmark.lesson.title} ${bookmark.kind}`
        .toLowerCase()
        .includes(bookmarkSearch.toLowerCase().trim())
    );
  const dashboardNotes = useMemo(
    () =>
      courseCatalog.flatMap(course => {
        try {
          const notes = JSON.parse(
            window.localStorage.getItem(`piq-course-notes-${course.slug}`) ||
              "{}"
          );
          const summaries = new Map<string, string>();
          course.modules
            .flatMap(module => module.lessons)
            .forEach(lesson => {
              const summary = window.localStorage.getItem(
                `piq-course-summary-${course.slug}-${lesson.id}`
              );
              if (summary) summaries.set(lesson.id, summary);
            });
          return Object.entries(notes)
            .filter(
              ([, value]) =>
                typeof value === "string" &&
                value.replace(/<[^>]+>/g, "").trim()
            )
            .map(([lessonId, value]) => {
              const lesson = course.modules
                .flatMap(module => module.lessons)
                .find(item => item.id === lessonId);
              return lesson
                ? {
                    course,
                    lesson,
                    note: value as string,
                    summary: summaries.get(lessonId) ?? "",
                  }
                : null;
            })
            .filter((item): item is NonNullable<typeof item> => Boolean(item));
        } catch {
          return [];
        }
      }),
    [bookmarkVersion]
  );
  const bookmarkPagination = paginateDashboardItems(
    filteredBookmarks,
    bookmarkPage,
    DASHBOARD_PAGE_SIZE
  );
  const pagedBookmarks = bookmarkPagination.items;
  const notesPagination = paginateDashboardItems(
    dashboardNotes,
    notesPage,
    DASHBOARD_PAGE_SIZE
  );
  const pagedNotes = notesPagination.items;
  const coursePageCount = coursePagination.pageCount;
  const psychometricPageCount = psychometricPagination.pageCount;
  const bookmarkPageCount = bookmarkPagination.pageCount;
  const notesPageCount = notesPagination.pageCount;
  useEffect(() => {
    setBookmarkPage(1);
  }, [bookmarkSearch, bookmarkCourse]);
  useEffect(() => {
    setNotesPage(1);
  }, [dashboardNotes.length]);
  const exportAllNotes = () => {
    const content = dashboardNotes
      .map(
        item =>
          `# ${item.course.title} — ${item.lesson.title}\n\n${item.note.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ")}\n\n${item.summary ? `Summary:\n${item.summary}\n` : ""}`
      )
      .join("\n---\n\n");
    const url = URL.createObjectURL(
      new Blob([content || "No notes recorded."], {
        type: "text/markdown;charset=utf-8",
      })
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "profound-iq-my-notes.md";
    anchor.click();
    URL.revokeObjectURL(url);
    toast.success("My Notes exported");
  };
  const removeDashboardBookmark = (courseSlug: string, key: string) => {
    const storageKey = `piq-course-bookmarks-${courseSlug}`;
    try {
      const saved = JSON.parse(window.localStorage.getItem(storageKey) || "[]");
      window.localStorage.setItem(
        storageKey,
        JSON.stringify(
          (Array.isArray(saved) ? saved : []).filter(item => item !== key)
        )
      );
      setBookmarkVersion(version => version + 1);
      toast.success("Bookmark removed");
    } catch {
      toast.error("Could not remove bookmark");
    }
  };
  const [auditAttemptId, setAuditAttemptId] = useState<number | "">("");
  const [auditEventType, setAuditEventType] = useState<
    "" | "consented" | "created" | "revoked"
  >("");
  const paidVersions = previewMode
    ? [...previewVersions].reverse()
    : displayHistory.filter(item => item.paymentStatus === "paid");
  const currentVersion = paidVersions[0];
  const trendData = [...paidVersions].reverse().map(item => ({
    version: item.version ?? `v${item.id}`,
    score: item.overallScore ?? 0,
    date: new Date(item.createdAt).toLocaleDateString(),
    ...Object.fromEntries(
      (item.dimensionScores ?? []).map(dimension => [
        dimension.key,
        dimension.score,
      ])
    ),
  }));
  const trendDimensions = paidVersions[0]?.dimensionScores ?? [];
  const trendColors = [
    "#a27e2e",
    "#2f6f78",
    "#8b4f63",
    "#55705a",
    "#6d5b8d",
    "#b26836",
    "#3b6b9a",
    "#8b7650",
    "#6d7d83",
    "#9a4f4f",
  ];
  const compareInput = useMemo(
    () =>
      currentVersion && compareWithId
        ? {
            currentAttemptId: currentVersion.id,
            previousAttemptId: compareWithId,
          }
        : undefined,
    [currentVersion, compareWithId]
  );
  const comparison = trpc.dashboard.compareReports.useQuery(compareInput!, {
    enabled: Boolean(compareInput) && !previewMode,
    retry: false,
    refetchInterval: 30000,
  });
  const comparisonData = previewMode
    ? reportComparisonPreview
    : comparison.data;
  const latestCareerPathReport = careerPathHistory.data?.[0]?.report as
    CareerPathReport | undefined;
  const shares = trpc.dashboard.reportShares.useQuery(undefined, {
    enabled: Boolean(user),
    retry: false,
    refetchInterval: 30000,
  });
  const auditInput = useMemo(
    () => ({
      attemptId: auditAttemptId || undefined,
      eventType: auditEventType || undefined,
    }),
    [auditAttemptId, auditEventType]
  );
  const shareAudit = trpc.dashboard.reportShareAudit.useQuery(auditInput, {
    enabled: Boolean(user),
    retry: false,
    refetchInterval: 30000,
  });
  const exportShareAudit = trpc.dashboard.exportShareAudit.useQuery(
    auditInput,
    { enabled: false, retry: false }
  );
  const utils = trpc.useUtils();
  const downloadShareAudit = async () => {
    const result = await exportShareAudit.refetch();
    if (!result.data) return;
    const blob = new Blob([result.data.csv], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = result.data.filename;
    anchor.click();
    URL.revokeObjectURL(url);
    toast.success("Share audit downloaded");
  };
  const resendReportEmail = trpc.dashboard.resendReportEmail.useMutation({
    onSuccess: () => {
      toast.success("Report email resent", {
        description: "A fresh PDF copy is on its way to your inbox.",
      });
      void utils.dashboard.mine.invalidate();
    },
    onError: error =>
      toast.error("Could not resend report email", {
        description: error.message,
      }),
  });
  const careerPathDownload = trpc.careerPath.downloadReport.useMutation({
    onError: error =>
      toast.error("CareerPath download failed", { description: error.message }),
  });
  const careerPathCertificateDownload = trpc.careerPath.downloadCertificate.useMutation({
    onError: error =>
      toast.error("CareerPath certificate download failed", { description: error.message }),
  });
  const buildLatestTrackVisual = () =>
    buildTrackComparisonSvg({
      rows: (latestCareerPathReport?.tracks ?? []).map(item => ({
        label: item.label,
        score: item.score,
      })),
      generatedAt: new Date().toLocaleDateString(),
    });
  const downloadTrackVisual = () => {
    const anchor = document.createElement("a");
    anchor.href = svgToDownloadUrl(buildLatestTrackVisual());
    anchor.download = "profound-iq-careerpath-tracks.svg";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    toast.success("SVG coaching visual downloaded");
  };
  const downloadTrackPng = async () => {
    setPngDownloading(true);
    try {
      triggerDownload(
        await svgToPngBlob(buildLatestTrackVisual()),
        "profound-iq-careerpath-tracks.png"
      );
      toast.success("PNG coaching visual downloaded", {
        description: "A broadly compatible coaching image is ready to share.",
      });
    } catch (error) {
      toast.error("PNG export unavailable", {
        description:
          error instanceof Error
            ? error.message
            : "Please try the SVG download instead.",
      });
    } finally {
      setPngDownloading(false);
    }
  };
  const downloadCareerPathReport = async (reference: string) => {
    try {
      const result = await careerPathDownload.mutateAsync({ reference });
      const bytes = Uint8Array.from(atob(result.data), character =>
        character.charCodeAt(0)
      );
      const url = URL.createObjectURL(
        new Blob([bytes], { type: result.contentType })
      );
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = result.filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      toast.success("CareerPath report downloaded");
    } catch {
      /* Mutation callback provides the user-facing error. */
    }
  };
  const downloadCareerPathCertificate = async (reference: string) => {
    try {
      const result = await careerPathCertificateDownload.mutateAsync({ reference });
      const bytes = Uint8Array.from(atob(result.data), character =>
        character.charCodeAt(0)
      );
      const url = URL.createObjectURL(
        new Blob([bytes], { type: result.contentType })
      );
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = result.filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      toast.success("CareerPath certificate downloaded");
    } catch {
      /* Mutation callback provides the user-facing error. */
    }
  };
  const downloadReport = trpc.dashboard.downloadReport.useMutation({
    onError: error =>
      toast.error("Report download failed", { description: error.message }),
  });
  const downloadScoreSummary = trpc.dashboard.downloadScoreSummary.useMutation({
    onError: error =>
      toast.error("Score summary download failed", {
        description: error.message,
      }),
  });
  const downloadScoreSummaryPdf = async () => {
    try {
      const result = await downloadScoreSummary.mutateAsync();
      const bytes = Uint8Array.from(atob(result.data), character =>
        character.charCodeAt(0)
      );
      const url = URL.createObjectURL(
        new Blob([bytes], { type: result.contentType })
      );
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = result.filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      toast.success("Score summary downloaded", {
        description: "Your assessment score history is ready to review.",
      });
    } catch {
      /* Mutation callback provides the user-facing error. */
    }
  };
  useEffect(() => {
    if (
      !user ||
      new URLSearchParams(window.location.search).get("download") !==
        "score-summary" ||
      downloadScoreSummary.isPending
    )
      return;
    void downloadScoreSummaryPdf();
  }, [user]);
  const revokeShareLink = trpc.dashboard.revokeShareLink.useMutation({
    onSuccess: () => {
      toast.success("Share link revoked");
      void shares.refetch();
    },
    onError: error =>
      toast.error("Could not revoke share link", {
        description: error.message,
      }),
  });
  const createShareLink = trpc.dashboard.createShareLink.useMutation({
    onSuccess: result => {
      const url = `${PUBLISHED_SITE_ORIGIN}/shared-report?token=${encodeURIComponent(result.token)}`;
      setShareLink(url);
      setShareConsent(false);
      void navigator.clipboard?.writeText(url);
      toast.success("Private share link created", {
        description: "The seven-day link was copied to your clipboard.",
      });
    },
    onError: error =>
      toast.error("Could not create share link", {
        description: error.message,
      }),
  });

  const shareResultByEmail = async (attemptId: number) => {
    try {
      const result = await createShareLink.mutateAsync({
        attemptId,
        expiresInDays: 7,
        consent: true,
        lens: "leadership",
        recipientPurpose: "coaching",
      });
      const url = `${PUBLISHED_SITE_ORIGIN}/shared-report?token=${encodeURIComponent(result.token)}`;
      window.location.href = `mailto:?subject=${encodeURIComponent("My Profound IQ assessment results")}&body=${encodeURIComponent(`I’m sharing my completed Profound IQ assessment results with you. This private link expires in 7 days: ${url}`)}`;
      toast.success("Email draft prepared", {
        description: "Your secure results link was added to a new email draft.",
      });
    } catch {
      /* Mutation callback provides the user-facing error. */
    }
  };

  const sendCourseCompletionImage = async (
    format: "native" | "svg" | "png"
  ) => {
    if (!activeDelivery || !activeCertificate) return;
    const svg = buildCourseCompletionShareSvg({
      learnerName: activeDelivery.enrollment.name,
      courseTitle: activeCertificate.courseTitle,
      certificateNumber: activeCertificate.certificateNumber,
    });
    try {
      const blob: Blob =
        format === "png"
          ? await svgToPngBlob(svg)
          : new Blob([svg], { type: "image/svg+xml" });
      const extension = format === "png" ? "png" : "svg";
      const mime = format === "png" ? "image/png" : "image/svg+xml";
      const file = new File(
        [blob],
        `profound-iq-${activeCertificate.certificateNumber}.${extension}`,
        { type: mime }
      );
      if (
        format === "native" &&
        navigator.share &&
        (!navigator.canShare || navigator.canShare({ files: [file] }))
      ) {
        await navigator.share({
          title: `${activeCertificate.courseTitle} completion`,
          text: `${activeDelivery.enrollment.name} completed ${activeCertificate.courseTitle} with Profound IQ Consulting.`,
          files: [file],
        });
        toast.success("Completion image ready to share");
        recordCourseDelivery.mutate({
          enrollmentId: activeDelivery.enrollment.id,
          certificateId: activeCertificate.id,
          step: "social",
          status: "shared",
          metadata: { format: extension },
        });
      } else {
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = file.name;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        URL.revokeObjectURL(url);
        toast.success(
          `${extension.toUpperCase()} completion image downloaded`,
          { description: "Upload the image to your preferred social platform." }
        );
        recordCourseDelivery.mutate({
          enrollmentId: activeDelivery.enrollment.id,
          certificateId: activeCertificate.id,
          step: "social",
          status: "downloaded",
          metadata: { format: extension },
        });
      }
      setDeliveryStep("share");
    } catch (error) {
      if ((error as DOMException)?.name !== "AbortError")
        toast.error("Could not prepare completion image", {
          description: "Please try again or download the certificate.",
        });
    }
  };
  const submitOrganizationRequest = () => {
    if (
      !activeDelivery ||
      !deliveryConsent ||
      !organizationName.trim() ||
      !organizationEmail.trim()
    ) {
      toast.error("Confirm consent and organization details first");
      return;
    }
    void requestOrganizationReview.mutate({
      enrollmentId: activeDelivery.enrollment.id,
      organizationName: organizationName.trim(),
      organizationEmail: organizationEmail.trim(),
    });
  };
  const printActiveCertificate = () => {
    if (!activeCertificate?.fileUrl) {
      toast.error("Certificate preview is not available yet");
      return;
    }
    const popup = window.open("", "_blank", "noopener,noreferrer");
    if (!popup) {
      toast.error("Allow pop-ups to print your certificate");
      return;
    }
    popup.document.write(
      `<html><head><title>${activeCertificate.courseTitle} certificate</title><style>@page{size:${certificatePrintPageSize === "LETTER" ? "Letter" : "A4"} landscape;margin:0}html,body{margin:0;background:#fff}img{display:block;width:100vw;height:100vh;object-fit:contain;print-color-adjust:exact;-webkit-print-color-adjust:exact}</style></head><body><img alt="${activeCertificate.courseTitle} certificate" src="${activeCertificate.fileUrl}" /></body></html>`
    );
    popup.document.close();
    popup.focus();
    window.setTimeout(() => popup.print(), 400);
  };

  const handleResend = async (attemptId: number) => {
    try {
      await resendReportEmail.mutateAsync({ attemptId });
    } catch {
      /* The mutation callback provides the user-facing error toast. */
    }
  };

  const handleDownload = async (attemptId: number) => {
    try {
      const result = await downloadReport.mutateAsync({
        attemptId,
        lens: exportLens,
      });
      const bytes = Uint8Array.from(atob(result.data), character =>
        character.charCodeAt(0)
      );
      const url = URL.createObjectURL(
        new Blob([bytes], { type: result.contentType })
      );
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = result.filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      toast.success("Report downloaded", {
        description: "Your PDF is ready to review or share.",
      });
    } catch {
      // The mutation callback provides the user-facing error toast.
    }
  };

  if (authLoading) return <LoadingState />;
  if (!user) return <AccessState />;

  return (
    <DashboardLayout role="user" title="Overview">
      <main className="min-w-0 flex-1">
        <DashboardHero
          showWelcome={false}
          eyebrow={pathway ? `Profound IQ Academy · ${pathway.name}` : "Learner workspace"}
          title={pathway ? `Your ${pathway.name} dashboard` : "Your learning overview"}
          description={pathway
            ? pathway.description
            : "See your course progress, assessment history, and next steps."}
          badge={
            user?.role === "quality_control_admin"
              ? { label: "QC Mode", variant: "secondary" }
              : undefined
          }
          actions={
            <>
              <Button asChild size="sm" variant="brand">
                <Link
                  href={
                    courseRecords.length
                      ? "/dashboard/enrolled-courses"
                      : "/courses"
                  }
                >
                  <BookOpen size={15} aria-hidden="true" />
                  {courseRecords.length ? "My courses" : "Explore courses"}
                </Link>
              </Button>
              <Button asChild size="sm" variant="outline">
                <Link href="/assessment">
                  <ClipboardCheck size={15} aria-hidden="true" />
                  New assessment
                </Link>
              </Button>
            </>
          }
        />
        {pathway && (
          <section
            className="mb-8 rounded-3xl border border-[#16243d]/15 bg-white p-6 sm:p-8 shadow-sm"
            aria-label="Academy pathway welcome"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 sm:items-start sm:flex-col lg:flex-row lg:items-center">
              <div className="flex flex-col gap-2 sm:flex-col lg:flex-row lg:items-center gap-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#16243d]/20 bg-[#fffaf0] px-3 py-1 text-[11px] font-black uppercase tracking-[.10em] text-[#16243d]">
                  {pathway.audience}
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ead9ae]/40 text-[var(--brand)]">
                    {pathway.icon === "GraduationCap" ? (
                      <GraduationCap size={18} aria-hidden="true" />
                    ) : pathway.icon === "Compass" ? (
                      <Compass size={18} aria-hidden="true" />
                    ) : (
                      <BriefcaseBusiness size={18} aria-hidden="true" />
                    )}
                  </div>
                  <div>
                    <h2 className="font-serif text-3xl font-bold tracking-tight text-[#16243d] leading-7">
                      {pathway.name}
                    </h2>
                    <p className="mt-1 text-sm font-black uppercase tracking-[.10em] text-[var(--brand)]">
                      {pathway.tagline}
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 sm:flex-1 justify-end">
                <Link
                  href={pathway.portalHref}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--brand)] bg-[#16243d] px-5 py-3 text-[11px] font-black uppercase tracking-[.10em] text-[#f7f3e8] transition-all hover:bg-[#243c60] hover:shadow-lg hover:shadow-[var(--brand)]/20"
                >
                  {pathway.portalLabel} <ArrowRight size={12} aria-hidden="true" />
                </Link>
                <Link
                  href="/courses"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border-2 px-5 py-3 text-[11px] font-black uppercase tracking-[.10em] transition-all border-[#16243d] text-[#16243d] hover:bg-[#16243d]/5 hover:text-[#8b5e14]"
                >
                  Browse courses <ArrowRight size={12} aria-hidden="true" />
                </Link>
              </div>
            </div>
            <p className="mt-5 sm:mt-0 max-w-md lg:max-w-none text-sm leading-7 text-[#4a566a]">
              {pathway.description}
            </p>
          </section>
        )}
        <div
          role="tablist"
          aria-label="Dashboard sections"
          className="mb-6 flex flex-wrap gap-2"
        >
          <Button
            type="button"
            role="tab"
            id="dashboard-overview-tab"
            aria-controls="dashboard-overview-panel"
            aria-selected={activeTab === "overview"}
            onClick={() => {
              setActiveTab("overview");
              window.history.replaceState({}, "", "/dashboard/overview");
            }}
            variant={activeTab === "overview" ? "brand" : "outline"}
            size="sm"
          >
            Overview
          </Button>
          <Button
            type="button"
            role="tab"
            id="dashboard-payments-tab"
            aria-controls="dashboard-payments-panel"
            aria-selected={activeTab === "payments"}
            onClick={() => {
              setActiveTab("payments");
              window.history.replaceState(
                {},
                "",
                "/dashboard/overview?tab=payments"
              );
            }}
            variant={activeTab === "payments" ? "brand" : "outline"}
            size="sm"
          >
            Payment history
          </Button>
        </div>
        <div
          hidden={activeTab !== "overview"}
          className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <StatCard
            label="Course enrollments"
            value={
              courseHistory.isError
                ? "Unavailable"
                : courseHistory.isLoading
                  ? "—"
                  : courseRecords.length
            }
            icon={<BookOpen size={18} />}
            href="/dashboard/enrolled-courses"
          />
          <StatCard
            label="Assessment attempts"
            value={
              history.isError
                ? "Unavailable"
                : history.isLoading && !previewMode
                  ? "—"
                  : displayHistory.length
            }
            icon={<BarChart3 size={18} />}
            href="/dashboard/assessment"
          />
          <StatCard
            label="CareerPath reports"
            value={
              careerPathHistory.isError
                ? "Unavailable"
                : careerPathHistory.isLoading
                  ? "—"
                  : (careerPathHistory.data?.length ?? 0)
            }
            icon={<Users size={18} />}
            href="/dashboard/careerpath"
          />
          <StatCard
            label="Certificates"
            value={
              courseHistory.isError
                ? "Unavailable"
                : courseHistory.isLoading || preUniState.isLoading
                  ? "—"
                  : (() => {
                      const numbers = new Set<string>();
                      for (const record of courseRecords) {
                        for (const certificate of record.certificates ?? []) {
                          numbers.add(certificate.certificateNumber);
                        }
                      }
                      if (preUniState.data?.certificate) {
                        numbers.add(
                          preUniState.data.certificate.certificateNumber
                        );
                      }
                      for (const saved of preUniSavedCertificates.data ?? []) {
                        if (saved.certificate) {
                          numbers.add(saved.certificate.certificateNumber);
                        }
                      }
                      return numbers.size;
                    })()
            }
            icon={<Award size={18} />}
            href="/dashboard/certificates"
          />
        </div>

        <Section
          eyebrow="SAVED PATHWAYS"
          title="Keep your next move close."
          description="Courses saved from syllabus previews appear here for quick return. Your course-finder preferences help shape future recommendations."
          className="bg-[#fffaf0]"
          hidden={activeTab !== "overview"}
        >
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 border border-[#16243d]/15 p-1"
              aria-label="PDF layout"
            >
              <Button
                type="button"
                onClick={() => setSavedPathwaysLayout("summary")}
                variant={savedPathwaysLayout === "summary" ? "brand" : "ghost"}
                size="sm"
                className="px-2 py-1 text-xs"
              >
                {pdfLayoutCopy.summary}
              </Button>
              <Button
                type="button"
                onClick={() => setSavedPathwaysLayout("detailed")}
                variant={savedPathwaysLayout === "detailed" ? "brand" : "ghost"}
                size="sm"
                className="px-2 py-1 text-xs"
              >
                {pdfLayoutCopy.detailed}
              </Button>
            </div>
            <label className="flex items-center gap-2 px-2 text-[9px] font-black uppercase tracking-[.08em] text-[#16243d]">
              Page size{" "}
              <select
                value={savedPathwaysPageSize}
                onChange={event => {
                  const value =
                    event.target.value === "LETTER" ? "LETTER" : "A4";
                  setSavedPathwaysPageSize(value);
                  updateExportPreferences.mutate({
                    pageSize: value,
                    watermark: savedPathwaysWatermark,
                    coverPage: savedPathwaysCoverPage,
                    coverTemplate: savedPathwaysCoverTemplate,
                  });
                }}
                className="border border-[#16243d]/20 bg-transparent px-1 py-1 text-[9px] font-black"
              >
                <option value="A4">A4</option>
                <option value="LETTER">Letter</option>
              </select>
            </label>
            <label className="flex items-center gap-2 px-2 text-[9px] font-black uppercase tracking-[.08em] text-[#16243d]">
              Cover style{" "}
              <select
                value={savedPathwaysCoverTemplate}
                onChange={event => {
                  const value =
                    event.target.value === "editorial" ||
                    event.target.value === "signal"
                      ? event.target.value
                      : "classic";
                  setSavedPathwaysCoverTemplate(value);
                  updateExportPreferences.mutate({
                    pageSize: savedPathwaysPageSize,
                    watermark: savedPathwaysWatermark,
                    coverPage: savedPathwaysCoverPage,
                    coverTemplate: value,
                  });
                }}
                className="border border-[#16243d]/20 bg-transparent px-1 py-1 text-[9px] font-black"
              >
                <option value="classic">Classic</option>
                <option value="editorial">Editorial</option>
                <option value="signal">Signal</option>
              </select>
            </label>
            <label className="flex items-center gap-2 px-2 text-[9px] font-black uppercase tracking-[.08em] text-[#16243d]">
              Logo{" "}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={event => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  if (file.size > 2 * 1024 * 1024) {
                    toast.error("Logo must be 2MB or smaller");
                    return;
                  }
                  const reader = new FileReader();
                  reader.onload = () => {
                    if (typeof reader.result === "string")
                      uploadExportLogo.mutate({ dataUrl: reader.result });
                  };
                  reader.readAsDataURL(file);
                }}
                className="w-32 text-[9px]"
              />
            </label>
            <label className="flex items-center gap-2 px-2 text-[9px] font-black uppercase tracking-[.08em] text-[#16243d]">
              <input
                type="checkbox"
                checked={savedPathwaysWatermark}
                onChange={event => {
                  const val = event.target.checked;
                  setSavedPathwaysWatermark(val);
                  updateExportPreferences.mutate({
                    pageSize: savedPathwaysPageSize,
                    watermark: val,
                    coverPage: savedPathwaysCoverPage,
                    coverTemplate: savedPathwaysCoverTemplate,
                  });
                }}
                className="accent-[#a27e2e]"
              />{" "}
              Watermark
            </label>
            <label className="flex items-center gap-2 px-2 text-[9px] font-black uppercase tracking-[.08em] text-[#16243d]">
              <input
                type="checkbox"
                checked={savedPathwaysCoverPage}
                onChange={event => {
                  const val = event.target.checked;
                  setSavedPathwaysCoverPage(val);
                  updateExportPreferences.mutate({
                    pageSize: savedPathwaysPageSize,
                    watermark: savedPathwaysWatermark,
                    coverPage: val,
                    coverTemplate: savedPathwaysCoverTemplate,
                  });
                }}
                className="accent-[#a27e2e]"
              />{" "}
              Cover page
            </label>
            <Button
              type="button"
              onClick={() =>
                exportSavedPathways.mutate({
                  layout: savedPathwaysLayout,
                  pageSize: savedPathwaysPageSize,
                  watermark: savedPathwaysWatermark,
                  coverPage: savedPathwaysCoverPage,
                  coverTemplate: savedPathwaysCoverTemplate,
                  customLogoUrl: profile.data?.exportLogoUrl ?? undefined,
                })
              }
              disabled={exportSavedPathways.isPending}
              variant="outline"
              size="sm"
              className="text-[#8b5e14] transition hover:border-[#c9a34e] disabled:cursor-wait disabled:opacity-50"
            >
              {exportSavedPathways.isPending ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <Download size={14} />
              )}{" "}
              {exportSavedPathways.isPending ? "Preparing PDF…" : "Export PDF"}
            </Button>
            <Link
              href="/courses"
              className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[.13em] text-[#8b5e14] transition-colors"
            >
              Explore catalog <ArrowUpRight size={14} />
            </Link>
          </div>
          {savedCourses.isLoading ? (
            <div
              className="mt-5 grid gap-3 md:grid-cols-2"
              aria-label="Loading saved pathways"
            >
              <div className="h-28 animate-pulse bg-[#16243d]/8" />
              <div className="h-28 animate-pulse bg-[#16243d]/8" />
            </div>
          ) : savedCourses.data?.rows.length ? (
            <>
              <div className="mt-5 grid gap-3 md:grid-cols-2">
                {savedCourses.data.rows.map(saved => {
                  const course = courseCatalog.find(
                    item => item.slug === saved.courseSlug
                  );
                  return (
                    <article
                      key={saved.id}
                      className="group border border-[#16243d]/10 bg-white/70 p-4 transition hover:border-[#c9a34e]"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <Link
                          href={`/courses/${saved.courseSlug}`}
                          className="min-w-0 flex-1"
                        >
                          <p className="text-[11px] font-black uppercase tracking-[.12em] text-[#8b5e14]">
                            {course?.category ?? "Saved course"}
                          </p>
                          <h3 className="display mt-2 text-2xl leading-tight">
                            {course?.title ?? saved.courseSlug}
                          </h3>
                          <p className="mt-2 text-xs leading-5 text-[#16243d]">
                            {course?.strapline ??
                              "Return to your saved learning pathway."}
                          </p>
                          <span className="mt-4 inline-flex items-center gap-1 text-[11px] font-black uppercase tracking-[.12em] text-[#8b5e14]">
                            Resume preview{" "}
                            <ArrowUpRight
                              size={13}
                              className="transition group-hover:translate-x-0.5"
                            />
                          </span>
                        </Link>
                        <Button
                          type="button"
                          onClick={() =>
                            unsaveCourse.mutate({
                              courseSlug: saved.courseSlug,
                              saved: false,
                            })
                          }
                          disabled={unsaveCourse.isPending}
                          variant="outline"
                          size="sm"
                          className="text-[#16243d] hover:border-red-700 hover:text-red-700 disabled:opacity-50"
                          aria-label={`Remove ${course?.title ?? saved.courseSlug} from saved pathways`}
                        >
                          Remove
                        </Button>
                      </div>
                    </article>
                  );
                })}
              </div>
              {savedCourses.data.pageCount > 1 && (
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#16243d]/10 pt-4">
                  <p className="text-xs text-[#16243d]">
                    Showing page {savedCourses.data.page} of{" "}
                    {savedCourses.data.pageCount} · {savedCourses.data.total}{" "}
                    saved pathway{savedCourses.data.total === 1 ? "" : "s"}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      onClick={() =>
                        setSavedCoursePage(page => Math.max(1, page - 1))
                      }
                      disabled={savedCoursePage === 1}
                      variant="outline"
                      size="sm"
                      className="disabled:opacity-40"
                    >
                      Previous
                    </Button>
                    <Button
                      type="button"
                      onClick={() =>
                        setSavedCoursePage(page =>
                          Math.min(
                            savedCourses.data?.pageCount ?? page,
                            page + 1
                          )
                        )
                      }
                      disabled={savedCoursePage >= savedCourses.data.pageCount}
                      variant="outline"
                      size="sm"
                      className="disabled:opacity-40"
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="mt-5 border-l-2 border-[#c9a34e] bg-white/70 p-4 text-sm text-[#16243d]">
              No saved courses yet. Open a syllabus preview in the{" "}
              <Link
                href="/courses"
                className="font-bold text-[#8b5e14] underline"
              >
                course catalog
              </Link>{" "}
              and save a pathway for later.
            </div>
          )}
          {recommendationAnswers?.careerGoal && (
            <>
              <p className="mt-5 border-t border-[#16243d]/10 pt-4 text-xs leading-5 text-[#16243d]">
                Course finder profile:{" "}
                <span className="font-semibold text-[#16243d]">
                  {recommendationAnswers.careerGoal}
                </span>{" "}
                at{" "}
                <span className="font-semibold text-[#16243d]">
                  {recommendationAnswers.skillLevel ?? ""}
                </span>{" "}
                level.
              </p>
              <div className="mt-5 border-t border-[#16243d]/10 pt-4">
                <p className="text-[11px] font-black uppercase tracking-[.12em] text-[#8b5e14]">
                  Suggested follow-up
                </p>
                <div className="mt-3 grid gap-2 md:grid-cols-3">
                  {followUpSuggestions.map(course => (
                    <Link
                      key={course.slug}
                      href={`/courses/${course.slug}`}
                      className="border border-[#16243d]/10 bg-white/60 p-3 transition hover:border-[#c9a34e]"
                    >
                      <p className="text-xs font-bold leading-4">
                        {course.title}
                      </p>
                      <p className="mt-2 text-[11px] leading-4 text-[#16243d]">
                        {course.skillLevel} pathway
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            </>
          )}
          {recommendationHistory.isLoading && (
            <div
              className="mt-5 border-t border-[#16243d]/10 pt-5"
              aria-label="Loading recommendation history"
            >
              <div className="h-4 w-44 animate-pulse bg-[#16243d]/10" />
              <div className="mt-3 h-16 animate-pulse bg-[#16243d]/8" />
            </div>
          )}
          {recommendationHistory.data?.length ? (
            <section
              className="reveal mt-6 border-t border-[#16243d]/10 pt-5"
              aria-labelledby="recommendation-history-title"
            >
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-[11px] font-black uppercase tracking-[.12em] text-[#8b5e14]">
                    Course finder history
                  </p>
                  <h3
                    id="recommendation-history-title"
                    className="display mt-2 text-2xl"
                  >
                    Your evolving direction.
                  </h3>
                  <p className="mt-2 text-xs leading-5 text-[#16243d]">
                    Review previous goal and skill snapshots, then retake the
                    finder whenever your priorities change.
                  </p>
                </div>
                <Link
                  href="/courses?recommend=1"
                  className="inline-flex items-center gap-2 border border-[#16243d]/25 px-3 py-2 text-[11px] font-black uppercase tracking-[.1em] text-[#8b5e14]"
                >
                  Retake finder <ArrowUpRight size={13} />
                </Link>
              </div>
              <div className="mt-4 grid gap-2 md:grid-cols-2">
                {recommendationHistory.data.slice(0, 4).map(item => (
                  <div
                    key={item.id}
                    className="border border-[#16243d]/10 bg-white/60 p-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs font-bold capitalize">
                        {item.careerGoal}
                      </p>
                      <time
                        className="text-[11px] text-[#16243d]"
                        dateTime={new Date(item.createdAt).toISOString()}
                      >
                        {new Date(item.createdAt).toLocaleDateString()}
                      </time>
                    </div>
                    <p className="mt-1 text-[11px] uppercase tracking-[.1em] text-[#16243d]">
                      {item.skillLevel} skill level
                    </p>
                  </div>
                ))}
              </div>
            </section>
          ) : recommendationAnswers?.careerGoal ? (
            <div className="mt-5 border-t border-[#16243d]/10 pt-5">
              <Link
                href="/courses?recommend=1"
                className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[.1em] text-[#8b5e14]"
              >
                Retake course finder <ArrowUpRight size={13} />
              </Link>
            </div>
          ) : null}
        </Section>
        <div
          role="tabpanel"
          id="dashboard-payments-panel"
          aria-labelledby="dashboard-payments-tab"
          tabIndex={0}
          hidden={activeTab !== "payments"}
        >
          <PaymentHistoryTab
            page={paymentHistory.data as PaymentHistoryPage | undefined}
            isLoading={paymentHistory.isLoading}
            isError={paymentHistory.isError}
            hasEnrollments={courseRecords.length > 0}
            pageNumber={paymentPage}
            filters={paymentFilters}
            onFilterChange={updatePaymentFilter}
            onClearFilters={clearPaymentFilters}
            onPageChange={setPaymentPage}
          />
        </div>
        <div
          role="tabpanel"
          id="dashboard-overview-panel"
          aria-labelledby="dashboard-overview-tab"
          tabIndex={0}
          hidden={activeTab !== "overview"}
        >
        {history.isLoading && (
          <div className="mt-10 flex items-center gap-3 border-l-2 border-[#c9a34e] bg-white/50 px-5 py-4 text-sm">
            <RefreshCw size={16} className="animate-spin text-[#b8860b]" />{" "}
            Loading your assessment history…
          </div>
        )}
        {history.isError && (
          <div className="mt-10 flex items-start gap-3 border-l-2 border-red-700 bg-red-50 px-5 py-4 text-sm text-red-900">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-bold">Unable to load your history.</p>
              <p className="mt-1">Please try again shortly.</p>
            </div>
          </div>
        )}
        {(history.data || previewMode) && (
          <>
            <section className="mt-10 grid gap-4 sm:grid-cols-3">
              <StatCard
                icon={<FileText size={18} />}
                label="Assessment attempts"
                value={displayHistory.length}
                className="border-[#16243d]/10 bg-white shadow-sm transition hover:border-[#c9a34e] hover:shadow-md"
              />
              <StatCard
                icon={<CheckCircle2 size={18} />}
                label="Reports unlocked"
                value={
                  displayHistory.filter(item => item.paymentStatus === "paid")
                    .length
                }
                className="border-[#16243d]/10 bg-white shadow-sm transition hover:border-[#c9a34e] hover:shadow-md"
              />
              <StatCard
                icon={<Clock3 size={18} />}
                label="Pending payment"
                value={
                  displayHistory.filter(item => item.paymentStatus !== "paid")
                    .length
                }
                className="border-[#16243d]/10 bg-white shadow-sm transition hover:border-[#c9a34e] hover:shadow-md"
              />
            </section>
            <section className="mt-10 border border-[#c9a34e]/55 bg-[#fffaf0] p-5 sm:p-6">
              <div className="flex flex-col justify-between gap-4 border-b border-[#16243d]/10 pb-5 sm:flex-row sm:items-end">
                <div>
                  <p className="eyebrow text-accent">Course investment</p>
                  <h2 className="display mt-2 text-2xl">
                    Track your access stage.
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-[#16243d]">
                    Each professional course has a transparent four-stage
                    payment plan, shown against your selected course below.
                    Resume an incomplete enrollment whenever you are ready.
                  </p>
                </div>
                <Link
                  href="/courses"
                  className="inline-flex shrink-0 items-center gap-2 border border-[#16243d]/25 px-3 py-2 text-[11px] font-black uppercase tracking-[.1em] hover:border-[#c9a34e]"
                >
                  Browse courses <ArrowLeft size={13} className="rotate-180" />
                </Link>
              </div>
              {courseHistory.isLoading ? (
                <div className="mt-5 flex items-center gap-2 text-sm text-foreground">
                  <RefreshCw
                    size={15}
                    className="animate-spin text-accent-on-dark"
                  />{" "}
                  Loading course enrollments…
                </div>
              ) : incompleteCourseRecords.length ? (
                <>
                  <div className="mt-5 grid gap-4 lg:grid-cols-2">
                    {pagedIncompleteCourseRecords.map(record => {
                      const course = courseCatalog.find(
                        item => item.slug === record.enrollment.courseSlug
                      );
                      const rollup = summarizeCourseEnrollment({
                        stages: record.stages ?? [],
                        lessonsCompleted: record.lessons?.length,
                        moduleCount: course?.modules.length,
                        stageAmountsKes: course?.stageAmountsKes,
                        totalAmountKes: course?.priceKes,
                      });
                      const badges = course
                        ? buildCourseModuleBadges({
                            modules: course.modules,
                            completedLessonIds: (record.lessons ?? []).map(
                              lesson => lesson.lessonId
                            ),
                            passedQuizModuleIds: (record.quizAttempts ?? [])
                              .filter(attempt => attempt.passed)
                              .map(attempt => attempt.moduleId),
                          })
                        : [];
                      const earnedBadges = badges.filter(
                        badge => badge.status === "earned"
                      );
                      return (
                        <article
                          key={record.enrollment.id}
                          className="border border-[#16243d]/12 bg-white/70 p-5"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <p className="text-[11px] font-black uppercase tracking-[.12em] text-[#8b5e14]">
                                Incomplete enrollment
                              </p>
                              <h3 className="display mt-2 text-2xl">
                                {course?.title ?? record.enrollment.courseSlug}
                              </h3>
                            </div>
                            <span className="whitespace-nowrap text-xs font-bold text-[#8b5e14]">
                              {rollup.paidStages}/{rollup.totalStages} paid
                            </span>
                          </div>
                          <div className="mt-5 h-2 overflow-hidden bg-[#16243d]/10">
                            <div
                              role="progressbar"
                              aria-valuemin={0}
                              aria-valuemax={100}
                              aria-valuenow={Math.round(rollup.paymentPercent)}
                              className="h-full bg-[#b8860b] transition-all"
                              style={{ width: `${rollup.paymentPercent}%` }}
                            />
                          </div>
                          <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-[#16243d]">
                            <span>
                              KES {rollup.paidAmountKes.toLocaleString()} paid
                            </span>
                            <span>
                              KES {rollup.remainingAmountKes.toLocaleString()}{" "}
                              remaining
                            </span>
                          </div>
                          <div className="mt-5 grid gap-2 sm:grid-cols-4">
                            {[1, 2, 3, 4].map(stage => (
                              <div
                                key={stage}
                                className={`border p-3 text-[11px] font-black uppercase tracking-[.08em] ${stage <= rollup.paidStages ? "border-[#c9a34e] bg-[#ead9ae]/50 text-[#8b5e14]" : stage === rollup.nextStage ? "border-[#16243d]/35 bg-white text-[#16243d]" : "border-[#16243d]/10 text-[#475569]"}`}
                              >
                                <span className="block">Stage {stage}</span>
                                <span className="mt-1 block font-medium normal-case tracking-normal">
                                  {stage <= rollup.paidStages
                                    ? "Verified"
                                    : stage === rollup.nextStage
                                      ? "Next"
                                      : "Locked"}
                                </span>
                              </div>
                            ))}
                          </div>
                          <div className="mt-5 border-t border-[#16243d]/10 pt-4">
                            <div className="flex items-center justify-between gap-3">
                              <p className="text-[11px] font-black uppercase tracking-[.12em] text-[#8b5e14]">
                                Module badges
                              </p>
                              <span className="text-xs font-bold text-[#8b5e14]">
                                {earnedBadges.length}/{badges.length} earned
                              </span>
                            </div>
                            {earnedBadges.length ? (
                              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                                {earnedBadges.slice(-2).map(badge => (
                                  <ModuleCompletionBadge
                                    key={badge.moduleId}
                                    badge={badge}
                                    compact
                                  />
                                ))}
                              </div>
                            ) : (
                              <p className="mt-2 text-xs leading-5 text-[#16243d]">
                                Complete all seven lessons and pass a module
                                quiz to earn your first badge.
                              </p>
                            )}
                          </div>
                          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#16243d]/10 pt-4">
                            <p className="text-xs text-[#16243d]">
                              {rollup.completedModules} of{" "}
                              {course?.modules.length ?? 10} modules ·{" "}
                              {rollup.learningPercent}% learning progress
                            </p>
                            <Link
                              href={`/courses/${record.enrollment.courseSlug}`}
                              className="inline-flex items-center gap-2 bg-[#16243d] px-4 py-3 text-[11px] font-black uppercase tracking-[.1em] text-[#f7f3e8]"
                            >
                              Resume payment{" "}
                              <ArrowLeft size={13} className="rotate-180" />
                            </Link>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                  <DashboardPagination
                    page={coursePage}
                    pageCount={coursePageCount}
                    totalItems={incompleteCourseRecords.length}
                    pageSize={DASHBOARD_PAGE_SIZE}
                    onPageChange={setCoursePage}
                    itemLabel="enrollments"
                  />
                </>
              ) : (
                <div className="mt-5 flex flex-col justify-between gap-4 border border-dashed border-[#16243d]/20 bg-white/55 p-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-sm font-bold">
                      No incomplete course enrollments.
                    </p>
                    <p className="mt-1 text-xs leading-5 text-[#16243d]">
                      Your staged payment progress will appear here after you
                      begin a course enrollment.
                    </p>
                  </div>
                  <Link
                    href="/courses"
                    className="inline-flex shrink-0 items-center gap-2 border border-[#16243d]/25 px-4 py-3 text-[11px] font-black uppercase tracking-[.1em] hover:border-[#c9a34e]"
                  >
                    Explore courses{" "}
                    <ArrowLeft size={13} className="rotate-180" />
                  </Link>
                </div>
              )}
            </section>
            <section className="mt-10 border border-[#16243d]/15 bg-white/55 p-5 sm:p-6">
              <div className="flex flex-col justify-between gap-4 border-b border-[#16243d]/10 pb-5 sm:flex-row sm:items-end">
                <div>
                  <p className="eyebrow text-accent">Psychometric suite</p>
                  <h2 className="display mt-2 text-2xl">
                    Your professional profiles.
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-[#16243d]">
                    Paid profiles remain available here for review. Pending
                    attempts can be resumed from their secure checkout journey.
                  </p>
                </div>
                <Link
                  href="/psychometrics"
                  className="inline-flex shrink-0 items-center gap-2 border border-[#16243d]/25 px-3 py-2 text-[11px] font-black uppercase tracking-[.1em] hover:border-[#c9a34e]"
                >
                  Explore suite <ArrowLeft size={13} className="rotate-180" />
                </Link>
              </div>
              {psychometricHistory.isLoading ? (
                <div className="mt-5 flex items-center gap-2 text-sm text-foreground">
                  <RefreshCw
                    size={15}
                    className="animate-spin text-accent-on-dark"
                  />{" "}
                  Loading psychometric profiles…
                </div>
              ) : psychometricHistory.isError ? (
                <div className="mt-5 border border-dashed border-[#16243d]/20 bg-white/60 p-5 text-sm text-[#16243d]">
                  Psychometric history is temporarily unavailable. Please try
                  again later.
                </div>
              ) : psychometricHistory.data?.length ? (
                <>
                  <div className="mt-5 grid gap-3 lg:grid-cols-2">
                    {pagedPsychometricRecords.map((item: any) => (
                      <article
                        key={item.id}
                        className="border border-[#16243d]/10 bg-white/75 p-4"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-[11px] font-black uppercase tracking-[.12em] text-[#8b5e14]">
                              {item.testTitle ?? item.testSlug}
                            </p>
                            <h3 className="display mt-1 text-xl">
                              {item.paymentStatus === "paid" && item.report
                                ? `Score ${item.report.overallScore}/100`
                                : "Payment pending"}
                            </h3>
                          </div>
                          <span
                            className={`text-[11px] font-black uppercase tracking-[.1em] ${item.paymentStatus === "paid" ? "text-emerald-800" : "text-[#8b4f63]"}`}
                          >
                            {item.paymentStatus === "paid"
                              ? "Unlocked"
                              : item.paymentStatus}
                          </span>
                        </div>
                        <p className="mt-2 text-xs leading-5 text-[#16243d]">
                          {item.paymentStatus === "paid" && item.report
                            ? item.report.overallBand
                            : "Complete the KES 199 checkout to unlock your report."}
                        </p>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {item.paymentStatus === "paid" && item.report ? (
                            <>
                              <Link
                                href={`/psychometrics/${item.testSlug}`}
                                className="inline-flex items-center gap-2 bg-[#16243d] px-3 py-2 text-[11px] font-black uppercase tracking-[.1em] text-[#f7f3e8]"
                              >
                                View profile{" "}
                                <ArrowLeft size={13} className="rotate-180" />
                              </Link>
                              <Button
                                type="button"
                                onClick={() =>
                                  resendPsychometricReport.mutate({
                                    attemptId: item.id,
                                  })
                                }
                                disabled={resendPsychometricReport.isPending}
                                variant="outline"
                                size="sm"
                                className="disabled:opacity-50"
                              >
                                <Mail size={13} />{" "}
                                {resendPsychometricReport.isPending
                                  ? "Resending…"
                                  : "Resend report"}
                              </Button>
                            </>
                          ) : (
                            <Link
                              href={`/psychometrics/${item.testSlug}`}
                              className="inline-flex items-center gap-2 border border-[#16243d]/25 px-3 py-2 text-[11px] font-black uppercase tracking-[.1em]"
                            >
                              Resume checkout{" "}
                              <ArrowLeft size={13} className="rotate-180" />
                            </Link>
                          )}
                        </div>
                        {item.paymentStatus === "paid" && item.report && (
                          <div className="mt-5 border-t border-[#16243d]/10 pt-4">
                            <p className="text-[11px] font-black uppercase tracking-[.12em] text-[#8b5e14]">
                              Recommended next steps
                            </p>
                            <div className="mt-3 grid gap-2">
                              {getPsychometricCourseRecommendations(
                                item.report
                                  ? {
                                      testSlug: item.testSlug,
                                      domains: item.report.domains,
                                    }
                                  : { testSlug: item.testSlug },
                                completedCourseRecords.map(
                                  record => record.enrollment.courseSlug
                                ),
                                (profile.data?.learningGoals ??
                                  []) as import("@shared/psychometricRecommendations").LearningGoal[]
                              )
                                .slice(0, 2)
                                .map(course => (
                                  <Link
                                    key={course.slug}
                                    href={`/courses/${course.slug}`}
                                    className="border border-[#16243d]/10 bg-[#f7f3e8] p-3 hover:border-[#c9a34e]"
                                  >
                                    <span className="block text-sm font-bold">
                                      {course.title}
                                    </span>
                                    <span className="mt-1 block text-xs leading-5 text-[#16243d]">
                                      {course.reason}
                                    </span>
                                    {course.scoreSignal && (
                                      <span className="mt-2 block text-[11px] font-semibold uppercase tracking-[.05em] text-[#8b5e14]">
                                        {course.scoreSignal}
                                      </span>
                                    )}
                                  </Link>
                                ))}
                            </div>
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                  <DashboardPagination
                    page={psychometricPage}
                    pageCount={psychometricPageCount}
                    totalItems={psychometricRecords.length}
                    pageSize={DASHBOARD_PAGE_SIZE}
                    onPageChange={setPsychometricPage}
                    itemLabel="profiles"
                  />
                </>
              ) : (
                <div className="mt-5 flex flex-col justify-between gap-4 border border-dashed border-[#16243d]/20 bg-white/60 p-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-sm font-bold">
                      No psychometric profiles yet.
                    </p>
                    <p className="mt-1 text-xs leading-5 text-[#16243d]">
                      Choose a profile to receive a structured, non-diagnostic
                      development report.
                    </p>
                  </div>
                  <Link
                    href="/psychometrics"
                    className="inline-flex shrink-0 items-center gap-2 border border-[#16243d]/25 px-4 py-3 text-[11px] font-black uppercase tracking-[.1em] hover:border-[#c9a34e]"
                  >
                    Browse profiles{" "}
                    <ArrowLeft size={13} className="rotate-180" />
                  </Link>
                </div>
              )}
            </section>
            <section className="mt-10 border border-[#c9a34e]/45 bg-[#fffaf0] p-5 sm:p-6">
              <div className="flex flex-col justify-between gap-4 border-b border-[#16243d]/10 pb-5 sm:flex-row sm:items-end">
                <div>
                  <p className="eyebrow text-accent">Quiz analytics</p>
                  <h2 className="display mt-2 text-2xl">
                    Learn from your attempts.
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-[#16243d]">
                    Track truthful performance trends from your submitted
                    quizzes and identify the modules that deserve another
                    focused review.
                  </p>
                </div>
                <span className="text-xs font-bold text-[#8b5e14]">
                  {quizAnalytics.attempts.length} attempt
                  {quizAnalytics.attempts.length === 1 ? "" : "s"}
                </span>
              </div>
              {quizAnalytics.attempts.length ? (
                <>
                  <div className="mt-5 grid gap-3 sm:grid-cols-3">
                    <div className="border border-[#16243d]/10 bg-white/70 p-4">
                      <p className="text-[11px] font-black uppercase tracking-[.1em] text-[#8b5e14]">
                        Average score
                      </p>
                      <p className="display mt-2 text-3xl">
                        {quizAnalytics.averageScore}%
                      </p>
                    </div>
                    <div className="border border-[#16243d]/10 bg-white/70 p-4">
                      <p className="text-[11px] font-black uppercase tracking-[.1em] text-[#8b5e14]">
                        Pass rate
                      </p>
                      <p className="display mt-2 text-3xl">
                        {quizAnalytics.passRate}%
                      </p>
                    </div>
                    <div className="border border-[#16243d]/10 bg-white/70 p-4">
                      <p className="text-[11px] font-black uppercase tracking-[.1em] text-[#8b5e14]">
                        Passed attempts
                      </p>
                      <p className="display mt-2 text-3xl">
                        {quizAnalytics.passedCount}
                      </p>
                    </div>
                  </div>
                  <div className="mt-5 grid gap-5 lg:grid-cols-[1.1fr_.9fr]">
                    <div className="border border-[#16243d]/10 bg-white/70 p-4">
                      <p className="text-[11px] font-black uppercase tracking-[.1em] text-[#8b5e14]">
                        Recent score trend
                      </p>
                      <div className="mt-3 h-44">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={quizAnalytics.trend}>
                            <XAxis dataKey="label" hide />
                            <YAxis
                              domain={[0, 100]}
                              tick={{ fontSize: 10 }}
                              width={28}
                            />
                            <Tooltip
                              formatter={value => [`${value}%`, "Score"]}
                              contentStyle={{
                                background: "var(--popover)",
                                border: "1px solid var(--popover-foreground)",
                                color: "var(--popover-foreground)",
                              }}
                            />
                            <Line
                              type="monotone"
                              dataKey="score"
                              stroke="#a27e2e"
                              strokeWidth={3}
                              dot={{ r: 3 }}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                    <div className="border border-[#16243d]/10 bg-white/70 p-4">
                      <p className="text-[11px] font-black uppercase tracking-[.1em] text-[#8b5e14]">
                        Areas to improve
                      </p>
                      {quizImprovementAreas.length ? (
                        <div className="mt-3 space-y-3">
                          {quizImprovementAreas.map(area => (
                            <div key={`${area.courseSlug}-${area.moduleId}`}>
                              <div className="flex items-center justify-between gap-3 text-xs">
                                <span className="min-w-0 truncate">
                                  {area.courseTitle} ·{" "}
                                  {area.moduleId.replace("module-", "Module ")}
                                </span>
                                <strong className="text-[#8b4f63]">
                                  {area.score}%
                                </strong>
                              </div>
                              <div className="mt-1 h-1.5 bg-[#16243d]/10">
                                <div
                                  role="progressbar"
                                  aria-valuemin={0}
                                  aria-valuemax={100}
                                  aria-valuenow={Math.round(area.score)}
                                  className="h-full bg-[#8b4f63]"
                                  style={{ width: `${area.score}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="mt-3 text-xs leading-5 text-[#16243d]">
                          No improvement areas yet. Keep practising and review
                          the explanations after each attempt.
                        </p>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <div className="mt-5 border border-dashed border-[#16243d]/20 bg-white/60 p-5 text-sm text-[#16243d]">
                  Complete a module quiz to start building your personal
                  performance history. Scores shown here come only from your
                  submitted attempts.
                </div>
              )}
            </section>
            <section className="mt-10 border border-[#16243d]/15 bg-white/45 p-5 sm:p-6">
              <div className="flex flex-col justify-between gap-4 border-b border-[#16243d]/10 pb-5 sm:flex-row sm:items-end">
                <div>
                  <p className="eyebrow text-accent">
                    Student course dashboard
                  </p>
                  <h2 className="display mt-2 text-2xl">
                    Your learning ledger.
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-[#16243d]">
                    See learning progress, quiz performance, and the next
                    installment milestone for every course you have started.
                  </p>
                </div>
                <Link
                  href="/courses"
                  className="inline-flex shrink-0 items-center gap-2 border border-[#16243d]/25 px-3 py-2 text-[11px] font-black uppercase tracking-[.1em] hover:border-[#c9a34e]"
                >
                  Explore courses <ArrowLeft size={13} className="rotate-180" />
                </Link>
              </div>
              {courseHistory.isLoading ? (
                <div className="mt-5 flex items-center gap-2 text-sm text-foreground">
                  <RefreshCw
                    size={15}
                    className="animate-spin text-accent-on-dark"
                  />{" "}
                  Loading your learning ledger…
                </div>
              ) : courseRecords.length ? (
                <div className="mt-5 grid gap-4 lg:grid-cols-2">
                  {courseRecords.map(record => {
                    const course = courseCatalog.find(
                      item => item.slug === record.enrollment.courseSlug
                    );
                    const rollup = summarizeCourseEnrollment({
                      stages: record.stages ?? [],
                      lessonsCompleted: record.lessons?.length,
                      moduleCount: course?.modules.length,
                      stageAmountsKes: course?.stageAmountsKes,
                      totalAmountKes: course?.priceKes,
                    });
                    const passedQuizzes = (record.quizAttempts ?? []).filter(
                      attempt => attempt.passed
                    );
                    const latestScores = (course?.modules ?? [])
                      .map(module => ({
                        module,
                        attempt: (record.quizAttempts ?? []).find(
                          attempt => attempt.moduleId === module.id
                        ),
                      }))
                      .filter(item => item.attempt)
                      .slice(0, 4);
                    const nextStage = record.stages?.find(
                      stage => stage.paymentStatus !== "paid"
                    );
                    const milestone = nextStage
                      ? [
                          "Before Module 2",
                          "Before Module 5",
                          "Before Module 8",
                          "Certificate request",
                        ][nextStage.stage - 1]
                      : "All stages verified";
                    return (
                      <article
                        key={record.enrollment.id}
                        className="border border-[#16243d]/12 bg-[#f7f3e8] p-5"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="text-[11px] font-black uppercase tracking-[.12em] text-[#8b5e14]">
                              {course?.index ?? "Course"} · {rollup.paidStages}/
                              {rollup.totalStages} installments paid
                            </p>
                            <h3 className="display mt-2 text-2xl">
                              {course?.title ?? record.enrollment.courseSlug}
                            </h3>
                          </div>
                          <span className="text-sm font-bold text-[#8b5e14]">
                            {rollup.learningPercent}%
                          </span>
                        </div>
                        <div className="mt-4 h-2 overflow-hidden bg-[#16243d]/10">
                          <div
                            role="progressbar"
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={Math.round(rollup.learningPercent)}
                            className="h-full bg-[#b8860b] transition-all"
                            style={{ width: `${rollup.learningPercent}%` }}
                          />
                        </div>
                        <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-[#16243d]">
                          <span>
                            {rollup.completedModules} of{" "}
                            {course?.modules.length ?? 10} modules ·{" "}
                            {record.lessons?.length ?? 0} lessons
                          </span>
                          <span>
                            {passedQuizzes.length} passed quiz
                            {passedQuizzes.length === 1 ? "" : "zes"}
                          </span>
                        </div>
                        <div className="mt-5 grid gap-3 sm:grid-cols-2">
                          <div className="border border-[#16243d]/10 bg-white/60 p-3">
                            <p className="text-[11px] font-black uppercase tracking-[.1em] text-[#8b5e14]">
                              Quiz performance
                            </p>
                            {latestScores.length ? (
                              <div className="mt-2 space-y-2">
                                {latestScores.map(({ module, attempt }) => (
                                  <div
                                    key={module.id}
                                    className="flex items-center justify-between gap-2 text-xs"
                                  >
                                    <span className="truncate text-[#16243d]">
                                      {module.title.replace(/^\\d+\\. /, "")}
                                    </span>
                                    <span
                                      className={
                                        attempt?.passed
                                          ? "font-bold text-emerald-700"
                                          : "font-bold text-[#8b5e14]"
                                      }
                                    >
                                      {attempt?.score}%
                                    </span>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="mt-2 text-xs leading-5 text-[#16243d]">
                                No module quiz attempts yet.
                              </p>
                            )}
                          </div>
                          <div className="border border-[#16243d]/10 bg-white/60 p-3">
                            <p className="text-[11px] font-black uppercase tracking-[.1em] text-[#8b5e14]">
                              Upcoming installment
                            </p>
                            {nextStage ? (
                              <>
                                <p className="mt-2 text-lg font-bold text-[#16243d]">
                                  KES {nextStage.amountKes.toLocaleString()}
                                </p>
                                <p className="mt-1 text-xs leading-5 text-[#16243d]">
                                  Stage {nextStage.stage} · {milestone}
                                </p>
                              </>
                            ) : (
                              <p className="mt-2 text-xs font-semibold leading-5 text-emerald-700">
                                No payment due. Certificate stage is verified.
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#16243d]/10 pt-4">
                          <span className="text-xs text-[#16243d]">
                            Paid KES {rollup.paidAmountKes.toLocaleString()} ·
                            Remaining KES{" "}
                            {rollup.remainingAmountKes.toLocaleString()}
                          </span>
                          <div className="flex flex-wrap gap-2">
                            <Link
                              href={`/courses/${record.enrollment.courseSlug}`}
                              className="inline-flex items-center gap-2 bg-[#16243d] px-3 py-2 text-[11px] font-black uppercase tracking-[.1em] text-[#f7f3e8]"
                            >
                              Open course{" "}
                              <ArrowLeft size={13} className="rotate-180" />
                            </Link>
                            {record.certificates?.[0]?.fileUrl && (
                              <Button
                                type="button"
                                onClick={() => {
                                  setDeliveryEnrollmentId(record.enrollment.id);
                                  setCertificatePrintOpen(true);
                                }}
                                variant="outline"
                                size="sm"
                                className="text-[#8b5e14] hover:border-[#c9a34e]"
                                aria-label={`Preview ${record.certificates[0].courseTitle} certificate for printing`}
                              >
                                <Printer size={13} /> Print preview
                              </Button>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-5 border border-dashed border-[#16243d]/20 p-5 text-sm leading-6 text-foreground">
                  Start a course to see your progress, quiz scores, and staged
                  payment schedule here.
                </div>
              )}
            </section>
            <section className="mt-10 border border-[#16243d]/15 bg-white/45 p-5 sm:p-6">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <p className="eyebrow text-accent">Profile completion</p>
                  <h2 className="display mt-2 text-2xl">
                    Make your workspace yours.
                  </h2>
                  <p className="mt-2 text-sm text-[#16243d]">
                    Complete your profile to keep account settings and
                    notifications ready.
                  </p>
                </div>
                <div className="min-w-48">
                  <div className="flex justify-between text-[11px] font-black uppercase tracking-[.12em] text-[#16243d]">
                    <span>{profileCompletion}% complete</span>
                    <Button
                      type="button"
                      onClick={() => setProfileModalOpen(true)}
                      variant="link"
                      size="sm"
                    >
                      Complete profile
                    </Button>
                  </div>
                  <div className="mt-2 h-2 bg-[#16243d]/10">
                    <div
                      role="progressbar"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(profileCompletion)}
                      className="h-full bg-[#b8860b] transition-all"
                      style={{ width: `${profileCompletion}%` }}
                    />
                  </div>
                </div>
              </div>
              <div className="mt-10 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <p className="eyebrow text-accent">Recent activity</p>
                  <h2 className="display mt-2 text-2xl">
                    Your latest movement.
                  </h2>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-[#16243d]">
                    Completed work and unlocked reports
                  </span>
                  <select
                    value={activityFilter}
                    onChange={event =>
                      setActivityFilter(
                        event.target.value as typeof activityFilter
                      )
                    }
                    aria-label="Filter recent activity"
                    className="border border-[#16243d]/20 bg-[#f7f3e8] px-2 py-2 text-xs"
                  >
                    <option value="all">All activity</option>
                    <option value="completed">Assessments</option>
                    <option value="unlocked">Unlocked reports</option>
                  </select>
                </div>
              </div>
              {recentActivity.length === 0 ? (
                <p className="mt-5 text-sm text-[#16243d]">
                  Your latest completed assessments and unlocked reports will
                  appear here.
                </p>
              ) : (
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {recentActivity.map(item => (
                    <Link
                      key={item.id}
                      href={
                        item.paymentStatus === "paid"
                          ? `/assessment?attemptId=${item.id}`
                          : "/assessment"
                      }
                      className="group border border-[#16243d]/10 bg-[#f7f3e8] p-4 transition hover:border-[#c9a34e]"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-[11px] font-black uppercase tracking-[.12em] text-[#16243d]">
                            {item.paymentStatus === "paid"
                              ? "Report unlocked"
                              : "Assessment started"}
                          </p>
                          <p className="mt-2 text-sm font-bold">
                            {item.version ?? `Assessment #${item.id}`}
                          </p>
                        </div>
                        <span
                          className={`h-2 w-2 rounded-full ${item.paymentStatus === "paid" ? "bg-emerald-600" : "bg-[#c9a34e]"}`}
                        />
                      </div>
                      <p className="mt-3 text-xs text-[#16243d]">
                        {new Date(item.createdAt).toLocaleDateString()} ·{" "}
                        {item.paymentStatus === "paid"
                          ? `${item.overallScore ?? 0}/100 available`
                          : "Payment pending"}
                      </p>
                      {item.paymentStatus === "paid" && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          <Button
                            type="button"
                            onClick={event => {
                              event.preventDefault();
                              event.stopPropagation();
                              void handleDownload(item.id);
                            }}
                            disabled={downloadReport.isPending}
                            variant="outline"
                            size="sm"
                            className="text-[#8b5e14] hover:border-[#c9a34e] disabled:cursor-wait disabled:opacity-60"
                          >
                            {downloadReport.isPending ? (
                              <Loader2 size={13} className="animate-spin" />
                            ) : (
                              <Download size={13} />
                            )}{" "}
                            {downloadReport.isPending
                              ? "Preparing…"
                              : "Export PDF"}
                          </Button>
                          <Button
                            type="button"
                            onClick={event => {
                              event.preventDefault();
                              event.stopPropagation();
                              void shareResultByEmail(item.id);
                            }}
                            disabled={createShareLink.isPending}
                            variant="outline"
                            size="sm"
                            className="text-[#8b5e14] hover:border-[#c9a34e] disabled:cursor-wait disabled:opacity-60"
                          >
                            <Mail size={13} />{" "}
                            {createShareLink.isPending
                              ? "Preparing…"
                              : "Share by email"}
                          </Button>
                        </div>
                      )}
                    </Link>
                  ))}
                </div>
              )}
              <DashboardPagination
                page={activityPage}
                pageCount={recentActivityPageCount}
                totalItems={allRecentActivity.length}
                pageSize={DASHBOARD_PAGE_SIZE}
                onPageChange={setActivityPage}
                itemLabel="activity items"
              />
            </section>
            <section className="mt-10 border border-[#16243d]/15 bg-white/45 p-5 sm:p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="eyebrow text-accent">
                    CareerPath recommendations
                  </p>
                  <h2 className="display mt-2 text-2xl">
                    A pathway shaped by your Self Assessment.
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-[#16243d]">
                    These suggestions use your latest unlocked Self Assessment
                    signals to prioritize a practical next step. They are
                    guidance, not a fixed label.
                  </p>
                </div>
                {recommendations.data?.basedOn && (
                  <span className="text-xs text-[#16243d]">
                    Based on {recommendations.data.basedOn.overallScore ?? 0}
                    /100 ·{" "}
                    {new Date(
                      recommendations.data.basedOn.completedAt
                    ).toLocaleDateString()}
                  </span>
                )}
              </div>
              {recommendations.isLoading ? (
                <div className="mt-5 flex items-center gap-2 text-sm text-foreground">
                  <RefreshCw
                    size={15}
                    className="animate-spin text-accent-on-dark"
                  />{" "}
                  Reading your assessment signals…
                </div>
              ) : recommendations.isError ? (
                <div
                  role="alert"
                  className="mt-5 flex flex-wrap items-center justify-between gap-3 border border-red-800/20 bg-red-50 p-4 text-sm text-red-900"
                >
                  <span>
                    Recommendations are temporarily unavailable. Please try
                    again.
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => void recommendations.refetch()}
                  >
                    Retry
                  </Button>
                </div>
              ) : recommendations.data?.recommendations?.length ? (
                <div className="mt-6 grid gap-4 lg:grid-cols-3">
                  {recommendations.data.recommendations.map((item, index) => (
                    <article
                      key={item.course.slug}
                      className="border border-[#16243d]/12 bg-[#f7f3e8] p-5 transition hover:border-[#c9a34e]"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="text-[11px] font-black uppercase tracking-[.14em] text-[#8b5e14]">
                          Priority {index + 1}
                        </span>
                        <span className="text-xs font-bold text-[#8b5e14]">
                          {item.fitScore}% fit signal
                        </span>
                      </div>
                      <h3 className="display mt-3 text-2xl">
                        {item.course.title}
                      </h3>
                      <p className="mt-2 text-sm font-semibold text-muted-foreground">
                        {item.course.strapline}
                      </p>
                      <p className="mt-3 text-xs leading-6 text-[#16243d]">
                        {item.rationale}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {item.matchedSignals.map(signal => (
                          <span
                            key={signal.key}
                            className="border border-[#c9a34e]/60 bg-[#fffaf0] px-2 py-1 text-[11px] font-black uppercase tracking-[.08em] text-[#8b5e14]"
                          >
                            {signal.label} · {signal.score}
                          </span>
                        ))}
                      </div>
                      <Link
                        href={`/courses/${item.course.slug}`}
                        className="mt-5 inline-flex border border-[#16243d]/25 px-3 py-2 text-[11px] font-black uppercase tracking-[.1em] hover:border-[#c9a34e]"
                      >
                        Explore course ?
                      </Link>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="mt-5 border-l-2 border-[#c9a34e] bg-[#fffaf0] p-4 text-sm leading-6 text-[#16243d]">
                  <p className="font-semibold text-[#16243d]">
                    Complete and unlock your self-assessment to receive course
                    recommendations.
                  </p>
                  <p className="mt-1">
                    Your recommendations will connect your strongest signals
                    with a relevant learning pathway while keeping your report
                    private.
                  </p>
                  <Link
                    href="/assessment"
                    className="mt-3 inline-flex text-[11px] font-black uppercase tracking-[.1em] text-[#8b5e14] underline-offset-4 hover:underline"
                  >
                    Start self-assessment ?
                  </Link>
                </div>
              )}
            </section>
            <section className="mt-10 border border-[#c9a34e] bg-[#16243d] p-5 text-[#f7f3e8] sm:p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="eyebrow text-accent">
                    Completion delivery queue
                  </p>
                  <h2 className="display mt-2 text-2xl">
                    Move your milestone outward.
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-[#c1cad7]">
                    Completed courses refresh automatically here. Choose each
                    outbound step deliberately: email confirmation, organization
                    review request, then a shareable achievement image.
                  </p>
                </div>
                <RefreshCw
                  size={18}
                  className={
                    courseHistory.isFetching
                      ? "animate-spin text-[#b8860b]"
                      : "text-[#b8860b]"
                  }
                  aria-label="Course completion status refreshes automatically"
                />
              </div>
              {completedCourseRecords.length === 0 ? (
                <p className="mt-6 border border-white/15 p-4 text-sm leading-6 text-[#c1cad7]">
                  Finish a course and receive its certificate to unlock this
                  delivery queue.
                </p>
              ) : (
                <>
                  <div className="mt-6 flex flex-wrap gap-2">
                    {completedCourseRecords.map(record => (
                      <button
                        key={record.enrollment.id}
                        type="button"
                        onClick={() => {
                          setDeliveryEnrollmentId(record.enrollment.id);
                          setDeliveryStep("idle");
                          setDeliveryConsent(false);
                        }}
                        className={`border px-3 py-2 text-left text-[11px] font-black uppercase tracking-[.1em] ${activeDelivery?.enrollment.id === record.enrollment.id ? "border-[#c9a34e] bg-[#c9a34e] text-[#16243d]" : "border-white/20 text-[#c1cad7] hover:border-[#c9a34e]"}`}
                      >
                        {record.certificates?.[0]?.courseTitle ??
                          record.enrollment.courseSlug}
                      </button>
                    ))}
                  </div>
                  {activeDelivery && activeCertificate && (
                    <div className="mt-6 border border-white/15 bg-white/5 p-4 sm:p-5">
                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                        <div>
                          <p className="text-[11px] font-black uppercase tracking-[.14em] text-[#8b5e14]">
                            {activeCertificate.courseTitle}
                          </p>
                          <p className="mt-2 text-sm font-bold">
                            Certificate {activeCertificate.certificateNumber}
                          </p>
                          <p className="mt-1 text-xs text-[#c1cad7]">
                            Prepared for {activeDelivery.enrollment.name} ·{" "}
                            {activeDelivery.enrollment.email}
                          </p>
                        </div>
                        <span className="border border-emerald-400/50 px-2 py-1 text-[11px] font-black uppercase tracking-[.1em] text-emerald-200">
                          Completed
                        </span>
                      </div>
                      <div className="mt-5 grid gap-2 sm:grid-cols-3">
                        <button
                          type="button"
                          onClick={() => setDeliveryStep("email")}
                          className={`border px-3 py-3 text-left text-[11px] font-black uppercase tracking-[.1em] ${deliveryStep === "email" ? "border-[#c9a34e] bg-[#c9a34e] text-[#16243d]" : "border-white/20 text-[#c1cad7] hover:border-[#c9a34e]"}`}
                        >
                          <span className="block">01 · Email</span>
                          <span className="mt-1 block normal-case tracking-normal opacity-75">
                            {activeCertificate.emailStatus === "sent" ||
                            activeCertificate.emailedAt
                              ? "Delivered"
                              : "Pending delivery"}
                          </span>
                        </button>
                        <button
                          type="button"
                          disabled={deliveryStep === "idle"}
                          onClick={() => setDeliveryStep("organization")}
                          className={`border px-3 py-3 text-left text-[11px] font-black uppercase tracking-[.1em] disabled:cursor-not-allowed disabled:opacity-40 ${deliveryStep === "organization" ? "border-[#c9a34e] bg-[#c9a34e] text-[#16243d]" : "border-white/20 text-[#c1cad7] hover:border-[#c9a34e]"}`}
                        >
                          <span className="block">02 · Organization</span>
                          <span className="mt-1 block normal-case tracking-normal opacity-75">
                            Request review
                          </span>
                        </button>
                        <button
                          type="button"
                          disabled={deliveryStep === "idle"}
                          onClick={() => setDeliveryStep("share")}
                          className={`border px-3 py-3 text-left text-[11px] font-black uppercase tracking-[.1em] disabled:cursor-not-allowed disabled:opacity-40 ${deliveryStep === "share" ? "border-[#c9a34e] bg-[#c9a34e] text-[#16243d]" : "border-white/20 text-[#c1cad7] hover:border-[#c9a34e]"}`}
                        >
                          <span className="block">03 · Social image</span>
                          <span className="mt-1 block normal-case tracking-normal opacity-75">
                            Download or share
                          </span>
                        </button>
                      </div>
                      {deliveryStep === "email" && (
                        <div className="mt-5 border-l-2 border-[#c9a34e] bg-white/5 p-4 text-sm leading-6 text-[#c1cad7]">
                          <p className="font-semibold text-[#f7f3e8]">
                            Certificate email status:{" "}
                            {activeCertificate.emailStatus === "sent" ||
                            activeCertificate.emailedAt
                              ? "Delivered"
                              : "Processing"}
                            .
                          </p>
                          <p className="mt-1">
                            The certificate was generated for{" "}
                            {activeDelivery.enrollment.email}. Continue only
                            when you are ready to request organization review.
                          </p>
                          <button
                            type="button"
                            onClick={() => setDeliveryStep("organization")}
                            className="mt-3 border border-[#c9a34e] px-3 py-2 text-[11px] font-black uppercase tracking-[.1em] text-[#b8860b]"
                          >
                            Continue to organization
                          </button>
                        </div>
                      )}
                      {deliveryStep === "organization" && (
                        <div className="mt-5 grid gap-3 border-l-2 border-[#c9a34e] bg-white/5 p-4 sm:grid-cols-2">
                          <label className="text-[11px] font-black uppercase tracking-[.12em] text-[#c1cad7]">
                            Organization name
                            <input
                              value={organizationName}
                              onChange={event =>
                                setOrganizationName(event.target.value)
                              }
                              className="mt-2 w-full border border-white/20 bg-transparent px-3 py-3 text-sm font-normal normal-case tracking-normal text-[#f7f3e8]"
                              placeholder="Organization or school"
                            />
                          </label>
                          <label className="text-[11px] font-black uppercase tracking-[.12em] text-[#c1cad7]">
                            Organization email
                            <input
                              type="email"
                              value={organizationEmail}
                              onChange={event =>
                                setOrganizationEmail(event.target.value)
                              }
                              className="mt-2 w-full border border-white/20 bg-transparent px-3 py-3 text-sm font-normal normal-case tracking-normal text-[#f7f3e8]"
                              placeholder="reviewer@organization.org"
                            />
                          </label>
                          <label className="flex items-start gap-2 text-xs leading-5 text-[#c1cad7] sm:col-span-2">
                            <input
                              type="checkbox"
                              checked={deliveryConsent}
                              onChange={event =>
                                setDeliveryConsent(event.target.checked)
                              }
                              className="mt-1 accent-[#c9a34e]"
                            />
                            I consent to Profound IQ sending this organization a
                            review request for this certificate. No report
                            access is granted until the request is reviewed.
                          </label>
                          <div className="sm:col-span-2">
                            <button
                              type="button"
                              onClick={submitOrganizationRequest}
                              disabled={requestOrganizationReview.isPending}
                              className="border border-[#c9a34e] px-4 py-3 text-[11px] font-black uppercase tracking-[.1em] text-[#b8860b] disabled:opacity-50"
                            >
                              {requestOrganizationReview.isPending
                                ? "Sending request…"
                                : "Send review request"}
                            </button>
                          </div>
                        </div>
                      )}
                      {deliveryStep === "share" && (
                        <div className="mt-5 flex flex-col justify-between gap-4 border-l-2 border-[#c9a34e] bg-white/5 p-4 sm:flex-row sm:items-center">
                          <div>
                            <p className="font-semibold text-[#f7f3e8]">
                              Your branded achievement image is ready.
                            </p>
                            <p className="mt-1 text-xs leading-5 text-[#c1cad7]">
                              Use native sharing on supported mobile browsers or
                              download the SVG and upload it anywhere.
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              void sendCourseCompletionImage("native")
                            }
                            className="border border-[#c9a34e] px-4 py-3 text-[11px] font-black uppercase tracking-[.1em] text-[#b8860b]"
                          >
                            Share image
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void sendCourseCompletionImage("png")
                            }
                            className="border border-white/25 px-4 py-3 text-[11px] font-black uppercase tracking-[.1em] text-[#c1cad7] hover:border-[#c9a34e]"
                          >
                            Download PNG
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void sendCourseCompletionImage("svg")
                            }
                            className="border border-white/25 px-4 py-3 text-[11px] font-black uppercase tracking-[.1em] text-[#c1cad7] hover:border-[#c9a34e]"
                          >
                            Download SVG
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </section>
            <section className="mt-10 border border-[#16243d]/15 bg-white/45 p-5 sm:p-6">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <p className="eyebrow text-accent">Delivery history</p>
                  <h2 className="display mt-2 text-2xl">Your outward trail.</h2>
                  <p className="mt-2 text-sm leading-6 text-[#16243d]">
                    Track learner email, organization-review, and social-image
                    actions across devices.
                  </p>
                </div>
                <span className="text-xs text-[#16243d]">
                  {courseDeliveryHistory.data?.length ?? 0} recorded action
                  {(courseDeliveryHistory.data?.length ?? 0) === 1 ? "" : "s"}
                </span>
              </div>
              {courseDeliveryHistory.isLoading ? (
                <p className="mt-5 text-sm text-[#16243d]">
                  Loading delivery history…
                </p>
              ) : courseDeliveryHistory.data?.length ? (
                <div className="mt-5 space-y-2">
                  {courseDeliveryHistory.data.map(event => (
                    <div
                      key={event.id}
                      className="flex flex-col justify-between gap-2 border border-[#16243d]/10 bg-[#f7f3e8] p-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="text-[11px] font-black uppercase tracking-[.12em] text-[#8b5e14]">
                          {event.step} · {event.status}
                        </p>
                        <p className="mt-1 text-xs text-[#16243d]">
                          {event.organizationName ||
                            event.recipientEmail ||
                            "Personal delivery"}
                        </p>
                      </div>
                      <time className="text-xs text-[#16243d]">
                        {new Date(event.createdAt).toLocaleString()}
                      </time>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-5 border border-dashed border-[#16243d]/15 p-4 text-sm text-[#16243d]">
                  Your delivery actions will appear here after you send,
                  request, download, or share a completed course result.
                </p>
              )}
            </section>
            <section className="mt-12">
              <p className="eyebrow text-accent">Report versions</p>
              <h2 className="display mt-3 text-3xl">
                See your movement over time.
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-[#16243d]">
                Each paid assessment is preserved as a dated report version.
                Compare your latest result with an earlier version to discuss
                meaningful changes, not just scores.
              </p>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-end">
                <label className="text-[11px] font-black uppercase tracking-[.12em] text-[#16243d]">
                  PDF lens
                  <select
                    value={exportLens}
                    onChange={event =>
                      setExportLens(event.target.value as RoleLens)
                    }
                    className="mt-2 block w-full border border-[#16243d]/20 bg-[#f7f3e8] px-3 py-3 text-sm font-normal normal-case tracking-normal"
                  >
                    <option value="leadership">Leadership</option>
                    <option value="careerTransition">Career transition</option>
                    <option value="teamDevelopment">Team development</option>
                  </select>
                </label>
                <label className="text-[11px] font-black uppercase tracking-[.12em] text-[#16243d]">
                  Share expires
                  <select
                    value={shareExpiry}
                    onChange={event =>
                      setShareExpiry(Number(event.target.value) as 1 | 7 | 30)
                    }
                    className="mt-2 block w-full border border-[#16243d]/20 bg-[#f7f3e8] px-3 py-3 text-sm font-normal normal-case tracking-normal"
                  >
                    <option value={1}>24 hours</option>
                    <option value={7}>7 days</option>
                    <option value={30}>30 days</option>
                  </select>
                </label>
                <label className="text-[11px] font-black uppercase tracking-[.12em] text-[#16243d]">
                  Shared lens
                  <select
                    value={shareLens}
                    onChange={event =>
                      setShareLens(
                        event.target.value as "leadership" | "teamDevelopment"
                      )
                    }
                    className="mt-2 block w-full border border-[#16243d]/20 bg-[#f7f3e8] px-3 py-3 text-sm font-normal normal-case tracking-normal"
                  >
                    <option value="leadership">Leadership</option>
                    <option value="teamDevelopment">Team development</option>
                  </select>
                </label>
                <label className="text-[11px] font-black uppercase tracking-[.12em] text-[#16243d]">
                  Recipient purpose
                  <select
                    value={sharePurpose}
                    onChange={event =>
                      setSharePurpose(
                        event.target.value as "coaching" | "manager" | ""
                      )
                    }
                    className="mt-2 block w-full border border-[#16243d]/20 bg-[#f7f3e8] px-3 py-3 text-sm font-normal normal-case tracking-normal"
                  >
                    <option value="">Choose optional purpose</option>
                    <option value="coaching">Coaching conversation</option>
                    <option value="manager">Manager conversation</option>
                  </select>
                </label>
                <label className="flex max-w-sm items-start gap-2 text-xs leading-5 text-[#16243d] sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={shareConsent}
                    onChange={event => setShareConsent(event.target.checked)}
                    className="mt-1 accent-[#a27e2e]"
                  />
                  I consent to sharing this paid report with a coach or manager
                  through a temporary, read-only link.
                </label>
                {shareLink && (
                  <p className="max-w-xl break-all text-xs leading-5 text-emerald-800">
                    Link ready: {shareLink}
                  </p>
                )}
                {shareAudit.data && (
                  <div className="mt-4 w-full border-t border-[#16243d]/15 pt-4 sm:col-span-2">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                      <div>
                        <p className="text-[11px] font-black uppercase tracking-[.12em] text-[#16243d]">
                          Share-link audit history
                        </p>
                        <p className="mt-1 text-xs text-[#16243d]">
                          Consent, creation, and revocation events stay visible
                          only to you.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={downloadShareAudit}
                        disabled={exportShareAudit.isFetching}
                        className="border border-[#16243d]/20 px-3 py-2 text-[11px] font-black uppercase tracking-[.1em]"
                      >
                        {exportShareAudit.isFetching
                          ? "Preparing…"
                          : "Download CSV"}
                      </button>
                    </div>
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      <select
                        value={auditAttemptId}
                        onChange={event =>
                          setAuditAttemptId(
                            event.target.value ? Number(event.target.value) : ""
                          )
                        }
                        className="border border-[#16243d]/20 bg-[#f7f3e8] px-3 py-2 text-xs"
                      >
                        <option value="">All report versions</option>
                        {paidVersions.map(item => (
                          <option key={item.id} value={item.id}>
                            {item.version ?? `Version ${item.id}`}
                          </option>
                        ))}
                      </select>
                      <select
                        value={auditEventType}
                        onChange={event =>
                          setAuditEventType(
                            event.target.value as
                              "" | "consented" | "created" | "revoked"
                          )
                        }
                        className="border border-[#16243d]/20 bg-[#f7f3e8] px-3 py-2 text-xs"
                      >
                        <option value="">All event types</option>
                        <option value="consented">Consent recorded</option>
                        <option value="created">Link created</option>
                        <option value="revoked">Access revoked</option>
                      </select>
                    </div>
                    <div className="mt-3 space-y-2">
                      {shareAudit.data.map(event => (
                        <div
                          key={event.id}
                          className="flex flex-col gap-1 border border-[#16243d]/10 px-3 py-2 text-xs sm:flex-row sm:items-center sm:justify-between"
                        >
                          <span className="font-semibold capitalize">
                            {event.eventType}
                          </span>
                          <span className="text-[#16243d]">
                            {event.recipientPurpose
                              ? `${event.recipientPurpose} · `
                              : ""}
                            {new Date(event.createdAt).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                    {shareAudit.data.length === 0 && (
                      <p className="mt-3 text-xs text-[#16243d]">
                        No share events match these filters.
                      </p>
                    )}
                  </div>
                )}
                {shares.data && shares.data.length > 0 && (
                  <div className="mt-4 w-full border-t border-[#16243d]/15 pt-4 sm:col-span-2">
                    <p className="text-[11px] font-black uppercase tracking-[.12em] text-[#16243d]">
                      Active private links
                    </p>
                    <div className="mt-3 space-y-2">
                      {shares.data.map(share => (
                        <div
                          key={share.id}
                          className="flex flex-col gap-2 border border-[#16243d]/10 px-3 py-3 text-xs sm:flex-row sm:items-center sm:justify-between"
                        >
                          <span>
                            {share.revokedAt
                              ? "Revoked"
                              : `Expires ${new Date(share.expiresAt).toLocaleDateString()}`}
                          </span>
                          {!share.revokedAt && (
                            <button
                              type="button"
                              onClick={() =>
                                revokeShareLink.mutate({ shareId: share.id })
                              }
                              disabled={revokeShareLink.isPending}
                              className="self-start text-[11px] font-black uppercase tracking-[.12em] text-red-800 sm:self-auto"
                            >
                              Revoke access
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              {paidVersions.length > 1 && (
                <div className="mt-6 border border-[#16243d]/15 bg-white/45 p-5 sm:p-6">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <label className="text-[11px] font-black uppercase tracking-[.12em] text-[#16243d]">
                      Compare latest with
                      <select
                        value={compareWithId ?? ""}
                        onChange={event =>
                          setCompareWithId(
                            event.target.value
                              ? Number(event.target.value)
                              : null
                          )
                        }
                        className="mt-2 block w-full border border-[#16243d]/20 bg-[#f7f3e8] px-3 py-3 text-sm font-normal normal-case tracking-normal outline-none focus:border-[#a27e2e]"
                      >
                        <option value="">Choose an earlier version</option>
                        {paidVersions.slice(1).map(item => (
                          <option key={item.id} value={item.id}>
                            {item.version} ·{" "}
                            {new Date(item.createdAt).toLocaleDateString()}
                          </option>
                        ))}
                      </select>
                    </label>
                    {comparisonData && (
                      <p
                        className={`text-sm font-bold ${comparisonData.comparison.scoreDelta >= 0 ? "text-emerald-800" : "text-red-800"}`}
                      >
                        {comparisonData.comparison.scoreDelta >= 0 ? "+" : ""}
                        {comparisonData.comparison.scoreDelta} points overall
                      </p>
                    )}
                  </div>
                  {comparisonData && (
                    <div className="mt-6 h-56 w-full">
                      <p className="mb-3 text-[11px] font-black uppercase tracking-[.12em] text-[#16243d]">
                        Overall score trend
                      </p>
                      <div className="mb-4 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setVisibleDimensions(
                              Object.fromEntries(
                                trendDimensions.map(dimension => [
                                  dimension.key,
                                  true,
                                ])
                              )
                            )
                          }
                          className="border border-[#16243d]/25 px-2 py-1 text-[9px] font-black uppercase tracking-[.08em] text-[#16243d]"
                        >
                          Show all
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setVisibleDimensions(
                              Object.fromEntries(
                                trendDimensions.map(dimension => [
                                  dimension.key,
                                  false,
                                ])
                              )
                            )
                          }
                          className="border border-[#16243d]/15 px-2 py-1 text-[9px] font-black uppercase tracking-[.08em] text-[#16243d]"
                        >
                          Hide all
                        </button>
                        {trendDimensions.map(dimension => (
                          <button
                            key={dimension.key}
                            type="button"
                            onClick={() =>
                              setVisibleDimensions(current => ({
                                ...current,
                                [dimension.key]: !(
                                  current[dimension.key] ?? true
                                ),
                              }))
                            }
                            className={`border px-2 py-1 text-[9px] font-black uppercase tracking-[.08em] ${visibleDimensions[dimension.key] === false ? "border-[#16243d]/15 text-[#9aa2ad] line-through" : "border-[#a27e2e]/50 text-[#8b5e14]"}`}
                          >
                            {dimension.label}
                          </button>
                        ))}
                      </div>
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart
                          data={trendData}
                          margin={{ top: 4, right: 8, bottom: 4, left: -20 }}
                        >
                          <XAxis dataKey="version" tick={{ fontSize: 10 }} />
                          <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                          <Tooltip
                            formatter={value => [`${value} / 100`, "Score"]}
                            labelFormatter={label =>
                              `${label} · ${trendData.find(item => item.version === label)?.date ?? ""}`
                            }
                            contentStyle={{
                              background: "var(--popover)",
                              border: "1px solid var(--popover-foreground)",
                              color: "var(--popover-foreground)",
                            }}
                          />
                          <Line
                            type="monotone"
                            dataKey="score"
                            name="Overall"
                            stroke="#16243d"
                            strokeWidth={3}
                            dot={{ r: 4, fill: "#16243d" }}
                            activeDot={{ r: 6 }}
                          />
                          {trendDimensions
                            .filter(
                              dimension =>
                                visibleDimensions[dimension.key] !== false
                            )
                            .map((dimension, index) => (
                              <Line
                                key={dimension.key}
                                type="monotone"
                                dataKey={dimension.key}
                                name={dimension.label}
                                stroke={trendColors[index % trendColors.length]}
                                strokeWidth={1.6}
                                dot={false}
                                activeDot={{ r: 4 }}
                              />
                            ))}
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                  {comparisonData && (
                    <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {comparisonData.comparison.dimensions.map(dimension => (
                        <div
                          key={dimension.key}
                          className="border-t border-[#16243d]/15 pt-3"
                        >
                          <p className="text-xs font-bold">{dimension.label}</p>
                          <p className="mt-2 text-xs text-[#16243d]">
                            {dimension.previousScore} ? {dimension.currentScore}{" "}
                            <span
                              className={`font-black ${dimension.delta >= 0 ? "text-emerald-800" : "text-red-800"}`}
                            >
                              ({dimension.delta >= 0 ? "+" : ""}
                              {dimension.delta})
                            </span>
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}{" "}
              {paidVersions.length <= 1 && (
                <div className="mt-6 border border-dashed border-[#16243d]/25 p-6 text-sm leading-6 text-[#16243d]">
                  Complete another paid assessment to create a second report
                  version for comparison.
                </div>
              )}
            </section>
            <Section
              eyebrow="Self Assessment results history"
              title="Keep the signal moving."
              className="mt-12"
            >
              {currentVersion && currentVersion.paymentStatus === "paid" && (
                <div className="mt-6 grid gap-4 border border-[#c9a34e]/45 bg-[#fffaf0] p-5 sm:grid-cols-3">
                  <div>
                    <p className="text-[11px] font-black uppercase tracking-[.12em] text-[#8b5e14]">
                      Latest score
                    </p>
                    <p className="display mt-2 text-4xl text-[#16243d]">
                      {currentVersion.overallScore ?? 0}
                      <span className="text-base text-[#16243d]"> / 100</span>
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-black uppercase tracking-[.12em] text-[#8b5e14]">
                      Readout
                    </p>
                    <p className="mt-2 text-sm font-semibold text-[#16243d]">
                      {currentVersion.overallBand ?? "Development signal"}
                    </p>
                    <p className="mt-1 text-xs text-[#16243d]">
                      Recorded{" "}
                      {new Date(currentVersion.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-end sm:justify-end">
                    <Link
                      href={`/assessment?reference=${currentVersion.paystackReference ?? ""}`}
                      className="inline-flex items-center gap-2 bg-[#16243d] px-4 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[#f7f3e8]"
                    >
                      Open latest results{" "}
                      <ArrowLeft className="rotate-180" size={14} />
                    </Link>
                  </div>
                </div>
              )}
              <section
                className="mt-8 border border-[#c9a34e]/45 bg-[#fffaf0] p-4"
                aria-labelledby="report-history-title"
              >
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="eyebrow text-accent">Results</p>
                    <h2
                      id="report-history-title"
                      className="display mt-1 text-2xl"
                    >
                      Report history
                    </h2>
                    <p className="mt-1 text-xs text-[#16243d]">
                      Filter paid and pending assessment records by course and
                      completion date.
                    </p>
                  </div>
                  <span className="text-xs text-[#16243d]">
                    {filteredReportHistory.length} record
                    {filteredReportHistory.length === 1 ? "" : "s"}
                  </span>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <label className="text-[11px] font-black uppercase tracking-[.1em] text-[#16243d]">
                    Course
                    <select
                      value={reportHistoryCourse}
                      onChange={event =>
                        setReportHistoryCourse(event.target.value)
                      }
                      className="mt-2 block w-full border border-[#16243d]/20 bg-[#f7f3e8] px-3 py-2 text-xs font-normal normal-case tracking-normal text-[#16243d]"
                    >
                      <option value="all">All courses</option>
                      {reportHistoryCourseOptions.map(course => (
                        <option key={course} value={course}>
                          {course}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="text-[11px] font-black uppercase tracking-[.1em] text-[#16243d]">
                    Completed from
                    <input
                      type="date"
                      value={reportHistoryFrom}
                      onChange={event =>
                        setReportHistoryFrom(event.target.value)
                      }
                      className="mt-2 block w-full border border-[#16243d]/20 bg-[#f7f3e8] px-3 py-2 text-xs tracking-normal text-[#16243d]"
                    />
                  </label>
                  <label className="text-[11px] font-black uppercase tracking-[.1em] text-[#16243d]">
                    Completed to
                    <input
                      type="date"
                      value={reportHistoryTo}
                      onChange={event => setReportHistoryTo(event.target.value)}
                      className="mt-2 block w-full border border-[#16243d]/20 bg-[#f7f3e8] px-3 py-2 text-xs tracking-normal text-[#16243d]"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setReportHistoryCourse("all");
                      setReportHistoryFrom("");
                      setReportHistoryTo("");
                    }}
                    className="self-end border border-[#16243d]/25 px-3 py-2 text-[11px] font-black uppercase tracking-[.1em]"
                  >
                    Clear filters
                  </button>
                </div>
              </section>
              <div
                className="mt-4 flex items-center justify-between gap-3 text-xs text-[#16243d]"
                aria-label="Report history pagination"
              >
                <span>
                  Page {Math.min(reportHistoryPage, reportHistoryPageCount)} of{" "}
                  {reportHistoryPageCount}
                </span>
                <span className="inline-flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setReportHistoryPage(page => Math.max(1, page - 1))
                    }
                    disabled={reportHistoryPage <= 1}
                    className="border border-[#16243d]/25 px-2 py-1 text-[11px] font-black uppercase tracking-[.08em] disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setReportHistoryPage(page =>
                        Math.min(reportHistoryPageCount, page + 1)
                      )
                    }
                    disabled={reportHistoryPage >= reportHistoryPageCount}
                    className="border border-[#16243d]/25 px-2 py-1 text-[11px] font-black uppercase tracking-[.08em] disabled:opacity-40"
                  >
                    Next
                  </button>
                </span>
              </div>
              {displayHistory.length === 0 ? (
                <div className="mt-6 border border-dashed border-[#16243d]/25 p-8 text-sm leading-6 text-foreground">
                  No assessment is linked to {user.email}. Start the KES{" "}
                  {ASSESSMENT_PRICE_KES.toLocaleString()} self-assessment to
                  create your first development signal.
                </div>
              ) : (
                <div className="mt-6 space-y-4">
                  {pagedReportHistory.map(item => (
                    <article
                      key={item.id}
                      className="border border-[#16243d]/15 bg-white/45 p-5 sm:p-6"
                    >
                      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                        <div>
                          <p className="text-xs font-black uppercase tracking-[.14em] text-[#16243d]">
                            {item.version ?? `Version ${item.id}`} · Assessment
                            #{item.id} ·{" "}
                            {new Date(item.createdAt).toLocaleDateString()}
                          </p>
                          {item.paymentStatus === "paid" ? (
                            <div className="mt-3 flex items-baseline gap-3">
                              <span className="display text-4xl text-[#b8860b]">
                                {item.overallScore}
                              </span>
                              <span className="text-sm text-[#16243d]">
                                {item.overallBand}
                              </span>
                            </div>
                          ) : (
                            <p className="mt-3 text-sm font-semibold text-[#16243d]">
                              Report locked until payment is verified.
                            </p>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                          {item.paymentStatus === "paid" ? (
                            <span className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[.1em] text-emerald-800">
                              <span className="h-2 w-2 rounded-full bg-emerald-600" />{" "}
                              Paid
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[.1em] text-[#8b5e14]">
                              <span className="h-2 w-2 rounded-full bg-[#c9a34e]" />{" "}
                              Pending
                            </span>
                          )}
                          {item.paymentStatus === "paid" && (
                            <>
                              <ReportEmailStatus
                                status={item.reportEmailStatus}
                                sentAt={item.reportEmailSentAt}
                              />
                              {item.reportEmailStatus !== "sent" &&
                                item.reportEmailStatus !== "sending" && (
                                  <button
                                    type="button"
                                    onClick={() => handleResend(item.id)}
                                    disabled={resendReportEmail.isPending}
                                    className="inline-flex items-center gap-2 border border-[#a27e2e]/40 px-3 py-2 text-[11px] font-black uppercase tracking-[.12em] text-[#8b5e14] disabled:cursor-wait disabled:opacity-60"
                                    aria-label={`Resend PDF report email for assessment ${item.id}`}
                                  >
                                    {resendReportEmail.isPending ? (
                                      <MailWarning
                                        size={13}
                                        className="animate-[spin_1.4s_linear_infinite] motion-reduce:animate-none"
                                        aria-hidden="true"
                                      />
                                    ) : (
                                      <MailWarning
                                        size={13}
                                        aria-hidden="true"
                                      />
                                    )}{" "}
                                    {resendReportEmail.isPending
                                      ? "Resending…"
                                      : "Resend email"}
                                  </button>
                                )}
                            </>
                          )}
                          {item.paymentStatus === "paid" && (
                            <button
                              type="button"
                              onClick={() =>
                                createShareLink.mutate({
                                  attemptId: item.id,
                                  expiresInDays: shareExpiry,
                                  consent: true,
                                  lens: shareLens,
                                  recipientPurpose: sharePurpose || undefined,
                                })
                              }
                              disabled={
                                createShareLink.isPending || !shareConsent
                              }
                              className="inline-flex items-center gap-2 border border-[#a27e2e]/40 px-4 py-3 text-[11px] font-black uppercase tracking-[.14em] text-[#8b5e14]"
                            >
                              {createShareLink.isPending
                                ? "Creating…"
                                : "Share privately"}
                            </button>
                          )}
                          {item.paymentStatus === "paid" &&
                            item.paystackReference && (
                              <>
                                <Link
                                  href={`/assessment?reference=${item.paystackReference}`}
                                  className="inline-flex items-center gap-2 bg-[#16243d] px-4 py-3 text-[11px] font-black uppercase tracking-[.14em] text-[#f7f3e8]"
                                >
                                  View report{" "}
                                  <ArrowLeft className="rotate-180" size={14} />
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => handleDownload(item.id)}
                                  disabled={downloadReport.isPending}
                                  className="inline-flex items-center gap-2 border border-[#16243d]/25 px-4 py-3 text-[11px] font-black uppercase tracking-[.14em] disabled:cursor-wait disabled:opacity-60"
                                  aria-label={`Download PDF report for assessment ${item.id}`}
                                >
                                  {downloadReport.isPending ? (
                                    <Loader2
                                      size={14}
                                      className="animate-spin"
                                    />
                                  ) : (
                                    <Download size={14} />
                                  )}{" "}
                                  {downloadReport.isPending
                                    ? "Preparing…"
                                    : "Download PDF"}
                                </button>
                              </>
                            )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </Section>
            <div className="mt-10 flex items-start gap-3 border-l-2 border-[#c9a34e] bg-[#16243d] p-5 text-sm leading-6 text-[#c1cad7]">
              <ShieldCheck size={18} className="mt-0.5 shrink-0 text-accent" />
              <p>
                <strong className="text-[#f7f3e8]">Your privacy.</strong> This
                dashboard is scoped to your authenticated account email. It does
                not display raw answers to other users or expose your data
                publicly.
              </p>
            </div>
          </>
        )}
        <section className="mt-12 border-t border-[#16243d]/20 pt-10">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow text-accent">Professional courses</p>
              <h2 className="display mt-3 text-3xl">
                Your learning and certificates.
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[#16243d]">
                Resume enrolled courses, review verified payment stages, and
                re-download certificates whenever you need a professional copy.
              </p>
            </div>
            <Link
              href="/#courses"
              className="inline-flex items-center gap-2 border border-[#16243d]/25 px-4 py-3 text-[11px] font-black uppercase tracking-[.12em]"
            >
              Explore courses <ArrowLeft className="rotate-180" size={14} />
            </Link>
          </div>
          {courseHistory.isLoading && (
            <div className="mt-6 flex items-center gap-2 text-sm text-[#16243d]">
              <RefreshCw className="animate-spin text-[#b8860b]" size={16} />{" "}
              Loading course history…
            </div>
          )}
          {courseHistory.data &&
            (courseHistory.data.length ? (
              <div className="mt-6 grid gap-4 lg:grid-cols-2">
                {courseHistory.data.map(item => {
                  const paidStages = item.stages.filter(
                    stage => stage.paymentStatus === "paid"
                  ).length;
                  const latestCertificate = item.certificates[0];
                  return (
                    <article
                      key={item.enrollment.id}
                      className="border border-[#16243d]/15 bg-white/45 p-5"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-[11px] font-black uppercase tracking-[.14em] text-[#8b5e14]">
                            Course enrollment
                          </p>
                          <h3 className="display mt-2 text-2xl">
                            {item.enrollment.courseSlug.replace(/-/g, " ")}
                          </h3>
                        </div>
                        <span className="text-[11px] font-black uppercase tracking-[.12em] text-[#8b5e14]">
                          {paidStages}/4 stages paid
                        </span>
                      </div>
                      <div className="mt-5 h-2 bg-[#16243d]/10">
                        <div
                          role="progressbar"
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={Math.round(
                            (item.lessons.length / 70) * 70 +
                              (new Set(
                                item.quizAttempts
                                  .filter(attempt => attempt.passed)
                                  .map(attempt => attempt.moduleId)
                              ).size /
                                10) *
                                30
                          )}
                          className="h-2 bg-[#b8860b]"
                          style={{
                            width: `${Math.round((item.lessons.length / 70) * 70 + (new Set(item.quizAttempts.filter(attempt => attempt.passed).map(attempt => attempt.moduleId)).size / 10) * 30)}%`,
                          }}
                        />
                      </div>
                      <p className="mt-3 text-xs text-[#16243d]">
                        {item.lessons.length} of 70 lessons completed ·{" "}
                        {
                          new Set(
                            item.quizAttempts
                              .filter(attempt => attempt.passed)
                              .map(attempt => attempt.moduleId)
                          ).size
                        }{" "}
                        of 10 module quizzes passed
                      </p>
                      <div className="mt-5 flex flex-wrap items-center gap-3">
                        {latestCertificate?.fileUrl ? (
                          <a
                            href={latestCertificate.fileUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 bg-[#16243d] px-3 py-2 text-[11px] font-black uppercase tracking-[.1em] text-[#f7f3e8]"
                          >
                            <Download size={13} /> Download certificate
                          </a>
                        ) : (
                          <span className="inline-flex items-center gap-2 text-xs text-[#16243d]">
                            <Clock3 size={13} /> Certificate unlocks after
                            completion
                          </span>
                        )}
                        <Link
                          href={`/courses/${item.enrollment.courseSlug}`}
                          className="inline-flex items-center gap-2 border-b border-[#16243d]/25 pb-1 text-[11px] font-black uppercase tracking-[.1em] text-[#8b5e14]"
                        >
                          Open course{" "}
                          <ArrowLeft className="rotate-180" size={13} />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="mt-6 border border-dashed border-[#16243d]/20 bg-white/35 p-6 text-sm text-[#16243d]">
                No course enrollments yet. Choose a professional course to begin
                your learning path.
              </div>
            ))}
        </section>
        <section className="mt-12 border-t border-[#16243d]/20 pt-10">
          <p className="eyebrow text-accent">CareerPath / talent fit</p>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="display text-3xl">Your pathway history.</h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-[#16243d]">
                Paid CareerPath reports are preserved here so you can revisit
                your Track signals and download a branded copy when
                needed.
              </p>
            </div>
            <Link
              href="/careerpath"
              className="inline-flex items-center gap-2 border border-[#16243d]/25 px-4 py-3 text-[11px] font-black uppercase tracking-[.12em]"
            >
              Start another CareerPath{" "}
              <ArrowLeft className="rotate-180" size={14} />
            </Link>
          </div>
          {careerPathHistory.isLoading && (
            <div className="mt-6 flex items-center gap-2 text-sm text-[#16243d]">
              <RefreshCw className="animate-spin text-[#b8860b]" size={16} />{" "}
              Loading CareerPath history…
            </div>
          )}
          {careerPathHistory.isError && (
            <p className="mt-6 border-l-2 border-red-700 bg-red-50 px-4 py-3 text-sm text-red-900">
              Unable to load CareerPath history right now.
            </p>
          )}
          {careerPathHistory.data &&
            (careerPathHistory.data.length ? (
              <div className="mt-6 grid gap-4 lg:grid-cols-2">
                {careerPathHistory.data.map(item => (
                  <article
                    key={item.id}
                    className="border border-[#16243d]/15 bg-white/45 p-5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-[11px] font-black uppercase tracking-[.14em] text-[#8b5e14]">
                          CareerPath report #{item.id}
                        </p>
                        <p className="mt-2 text-sm font-bold">
                          {new Date(item.createdAt).toLocaleDateString(
                            "en-KE",
                            { year: "numeric", month: "long", day: "numeric" }
                          )}
                        </p>
                      </div>
                      <span
                        className={`text-[11px] font-black uppercase tracking-[.12em] ${item.paymentStatus === "paid" ? "text-emerald-800" : "text-[#8b5e14]"}`}
                      >
                        {item.paymentStatus === "paid"
                          ? "Paid"
                          : "Payment pending"}
                      </span>
                    </div>
                    {item.paymentStatus === "paid" && Boolean(item.report) && (
                      <>
                        <div className="mt-5 border-t border-[#16243d]/10 pt-4">
                          <p className="text-[11px] font-black uppercase tracking-[.12em] text-[#16243d]">
                            Primary pathway
                          </p>
                          <p className="mt-1 text-xl font-semibold text-[#b8860b]">
                            {(
                              item.report as {
                                primary?: { label: string; score: number };
                              }
                            ).primary?.label ?? "CareerPath signal"}{" "}
                            <span className="text-sm font-normal text-[#16243d]">
                              /{" "}
                              {(
                                item.report as {
                                  primary?: { label: string; score: number };
                                }
                              ).primary?.score ?? 0}{" "}
                              / 100
                            </span>
                          </p>
                        </div>
                        <div className="mt-4 flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              item.paystackReference &&
                              downloadCareerPathReport(item.paystackReference)
                            }
                            disabled={
                              !item.paystackReference ||
                              careerPathDownload.isPending
                            }
                            className="inline-flex items-center gap-2 bg-[#16243d] px-3 py-2 text-[11px] font-black uppercase tracking-[.1em] text-[#f7f3e8]"
                          >
                            {careerPathDownload.isPending ? (
                              <Loader2 className="animate-spin" size={13} />
                            ) : (
                              <Download size={13} />
                            )}{" "}
                            Download PDF
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              item.paystackReference &&
                              downloadCareerPathCertificate(item.paystackReference)
                            }
                            disabled={
                              !item.paystackReference ||
                              careerPathCertificateDownload.isPending
                            }
                            className="inline-flex items-center gap-2 border border-[#16243d]/25 px-3 py-2 text-[11px] font-black uppercase tracking-[.1em] text-[#16243d] hover:bg-[#f7f3e8]"
                          >
                            {careerPathCertificateDownload.isPending ? (
                              <Loader2 className="animate-spin" size={13} />
                            ) : (
                              <Award size={13} />
                            )}{" "}
                            Download Certificate
                          </button>
                          <CoachingVisualPreview
                            svg={buildLatestTrackVisual()}
                            pngLoading={pngDownloading}
                            onDownloadSvg={downloadTrackVisual}
                            onDownloadPng={downloadTrackPng}
                          />
                          <span className="inline-flex items-center gap-2 text-xs text-[#16243d]">
                            <Mail size={13} />{" "}
                            {item.reportEmailStatus === "sent"
                              ? `Report emailed${item.reportEmailSentAt ? ` · ${new Date(item.reportEmailSentAt).toLocaleDateString()}` : ""}`
                              : "Email preparing"}
                          </span>
                        </div>
                      </>
                    )}
                  </article>
                ))}
              </div>
            ) : (
              <div className="mt-6 border border-dashed border-[#16243d]/20 bg-white/35 p-6 text-sm text-[#16243d]">
                No CareerPath reports yet. Complete the assessment to create
                your first learner pathway profile.
              </div>
            ))}
        </section>
        <Section
          eyebrow="Saved for later"
          title="My Bookmarks"
          actions={
            <div className="flex flex-wrap gap-2">
              {/* search and filter inputs */}
            </div>
          }
          className="border-t border-[#16243d]/15 bg-white/55 p-5 sm:p-8"
        >
          {filteredBookmarks.length ? (
            <>
              <div className="mt-5 grid gap-3">
                {pagedBookmarks.map(bookmark => (
                  <article
                    key={`${bookmark.course.slug}-${bookmark.key}`}
                    className="flex flex-wrap items-center gap-4 border border-[#16243d]/10 bg-[#f7f3e8] p-4"
                  >
                    <div className="grid h-10 w-10 shrink-0 place-items-center bg-[#16243d] text-[#c9a34e]">
                      {bookmark.kind === "simulation" ? "S" : "§"}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-black uppercase tracking-[.12em] text-[#8b5e14]">
                        {bookmark.course.title} ·{" "}
                        {bookmark.kind === "simulation"
                          ? "Decision simulation"
                          : `Lesson section ${Number(bookmark.index) + 1}`}
                      </p>
                      <p className="mt-1 truncate text-sm font-bold text-[#16243d]">
                        {bookmark.lesson.title}
                      </p>
                    </div>
                    <Link
                      href={`/courses/${bookmark.course.slug}`}
                      className="text-[11px] font-black uppercase tracking-[.1em] text-[#8b5e14] hover:text-[#8b5e14]"
                    >
                      Open lesson ?
                    </Link>
                    <button
                      type="button"
                      onClick={() =>
                        removeDashboardBookmark(
                          bookmark.course.slug,
                          bookmark.key
                        )
                      }
                      className="text-[11px] font-black uppercase tracking-[.1em] text-[#16243d] hover:text-red-700"
                    >
                      Remove
                    </button>
                  </article>
                ))}
              </div>
              <DashboardPagination
                page={bookmarkPage}
                pageCount={bookmarkPageCount}
                totalItems={filteredBookmarks.length}
                pageSize={DASHBOARD_PAGE_SIZE}
                onPageChange={setBookmarkPage}
                itemLabel="bookmarks"
              />
            </>
          ) : (
            <p className="mt-5 border border-dashed border-[#16243d]/15 p-5 text-sm leading-6 text-[#16243d]">
              Save a lesson section or simulation in the interactive player and
              it will appear here for quick access.
            </p>
          )}
        </Section>
        <Section
          eyebrow="Study archive"
          title="My Notes"
          description="Review lesson takeaways and generated summaries in one place."
          actions={
            <button
              type="button"
              onClick={exportAllNotes}
              disabled={!dashboardNotes.length}
              className="border border-[#16243d]/25 px-3 py-2 text-[11px] font-black uppercase tracking-[.1em] disabled:opacity-50"
            >
              Export Markdown
            </button>
          }
          className="border-t border-[#16243d]/15 bg-white/55 p-5 sm:p-8"
        >
          {dashboardNotes.length ? (
            <>
              <div className="mt-5 space-y-4">
                {pagedNotes.map(item => (
                  <article
                    key={`${item.course.slug}-${item.lesson.id}`}
                    className="border border-[#16243d]/10 bg-[#f7f3e8] p-4"
                  >
                    <p className="text-[11px] font-black uppercase tracking-[.12em] text-[#8b5e14]">
                      {item.course.title}
                    </p>
                    <Link
                      href={`/courses/${item.course.slug}`}
                      className="mt-1 block text-sm font-bold text-[#16243d] underline-offset-4 hover:text-[#8b5e14] hover:underline"
                    >
                      {item.lesson.title} ?
                    </Link>
                    <p className="mt-3 whitespace-pre-wrap text-xs leading-6 text-muted-foreground">
                      {item.note
                        .replace(/<[^>]+>/g, "")
                        .replace(/&nbsp;/g, " ")}
                    </p>
                    {item.summary && (
                      <p className="mt-3 whitespace-pre-wrap border-l-2 border-[#c9a34e] bg-[#fffaf0] p-3 text-xs leading-5 text-[#8b5e14]">
                        {item.summary}
                      </p>
                    )}
                  </article>
                ))}
              </div>
              <DashboardPagination
                page={notesPage}
                pageCount={notesPageCount}
                totalItems={dashboardNotes.length}
                pageSize={DASHBOARD_PAGE_SIZE}
                onPageChange={setNotesPage}
                itemLabel="notes"
              />
            </>
          ) : (
            <p className="mt-5 border border-dashed border-[#16243d]/15 p-5 text-sm leading-6 text-[#16243d]">
              Notes you save in a lesson player will be collected here.
            </p>
          )}
        </Section>
          </div>
      </main>
      {achievements.data && (
        <section
          hidden={activeTab !== "overview"}
          className="mt-10 border border-[#16243d]/15 bg-white/55 p-5 sm:p-8"
        >
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#16243d]/15 pb-5">
            <div>
              <p className="eyebrow text-accent">
                Personal achievement gallery
              </p>
              <h2 className="display mt-2 text-3xl">Earned, remembered.</h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[#16243d]">
                Keep a visual record of the modules you have completed. Every
                badge is earned through seven finished lessons and a passed
                module quiz.
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-bold text-[#8b5e14]">
              <Medal className="h-5 w-5" aria-hidden="true" />{" "}
              {achievements.data.earnedBadges} earned
            </div>
          </div>
          {achievements.data.badges.length ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {achievements.data.badges.map(badge => (
                <article
                  key={badge.id}
                  className="border border-[#c9a34e]/60 bg-[#fffaf0] p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="grid h-11 w-11 place-items-center rounded-full bg-[#16243d] text-[#c9a34e]">
                      <Award className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="text-[11px] font-black uppercase tracking-[.1em] text-accent">
                      {badge.certificateLabel}
                    </span>
                  </div>
                  <p className="mt-4 text-[11px] font-black uppercase tracking-[.12em] text-accent">
                    {badge.courseTitle}
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-[#16243d]">
                    {badge.moduleTitle}
                  </h3>
                  <p className="mt-2 text-xs leading-5 text-[#16243d]">
                    Earned {new Date(badge.earnedAt).toLocaleDateString()} ·
                    Quiz {badge.quizScore}%
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={downloadBadge.isPending}
                      onClick={async () => {
                        const result = await downloadBadge.mutateAsync({
                          badgeId: badge.id,
                          variant: "badge",
                        });
                        try {
                          triggerDownload(
                            await svgToPngBlob(result.svg),
                            result.filename.replace(/\.svg$/, ".png")
                          );
                          toast.success("Badge PNG downloaded");
                        } catch {
                          const url = URL.createObjectURL(
                            new Blob([result.svg], { type: result.contentType })
                          );
                          const anchor = document.createElement("a");
                          anchor.href = url;
                          anchor.download = result.filename;
                          anchor.click();
                          URL.revokeObjectURL(url);
                          toast.success("Badge SVG downloaded");
                        }
                      }}
                      className="inline-flex items-center gap-2 border border-[#16243d]/20 px-3 py-2 text-[11px] font-black uppercase tracking-[.08em] disabled:opacity-50"
                    >
                      <ImageDown className="h-3.5 w-3.5" aria-hidden="true" />{" "}
                      Badge PNG
                    </button>
                    <button
                      type="button"
                      disabled={downloadBadge.isPending}
                      onClick={async () => {
                        const result = await downloadBadge.mutateAsync({
                          badgeId: badge.id,
                          variant: "certificate",
                        });
                        const url = URL.createObjectURL(
                          new Blob([result.svg], { type: result.contentType })
                        );
                        const anchor = document.createElement("a");
                        anchor.href = url;
                        anchor.download = result.filename;
                        anchor.click();
                        URL.revokeObjectURL(url);
                        toast.success("Mini-certificate downloaded");
                      }}
                      className="inline-flex items-center gap-2 bg-[#c9a34e] px-3 py-2 text-[11px] font-black uppercase tracking-[.08em] text-[#16243d] disabled:opacity-50"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />{" "}
                      Mini-certificate
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-6 border border-dashed border-[#16243d]/15 p-5 text-sm leading-6 text-[#16243d]">
              Your first module badge will appear here after you complete its
              seven lessons and pass its quiz.
            </div>
          )}
          <div className="mt-8 border-t border-[#16243d]/15 pt-6">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-[#b8860b]" aria-hidden="true" />
              <h3 className="text-lg font-bold text-[#16243d]">
                Badge history
              </h3>
            </div>
            {achievements.data.badges.length ? (
              <div className="mt-4 space-y-2">
                {achievements.data.badges.map(badge => (
                  <div
                    key={badge.id}
                    className="flex flex-wrap items-center justify-between gap-2 border-b border-[#16243d]/10 py-3 text-xs"
                  >
                    <span className="font-semibold text-[#16243d]">
                      {badge.moduleTitle} · {badge.courseTitle}
                    </span>
                    <span className="text-[#16243d]">
                      {new Date(badge.earnedAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-[#16243d]">
                No earned badge history yet.
              </p>
            )}
          </div>
        </section>
      )}
      <section
        hidden={activeTab !== "overview"}
        className="mt-10 border border-[#16243d]/15 bg-[#16243d] p-5 text-[#f7f3e8] sm:p-8"
      >
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div>
            <p className="eyebrow text-[#d7b762]">Opt-in cohort motivation</p>
            <h2 className="display mt-2 text-3xl">
              Learn alongside your cohort.
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#d8dfeb]">
              Choose whether to appear on the badge progress board. Only your
              chosen display name and badge totals are shown; opting out removes
              you from the board.
            </p>
          </div>
          <Users className="h-7 w-7 text-[#b8860b]" aria-hidden="true" />
        </div>
        <div className="mt-6 flex flex-col gap-4 border border-white/15 bg-white/5 p-4 sm:flex-row sm:items-end sm:justify-between">
          <label className="flex flex-1 items-center gap-3 text-sm">
            <input
              type="checkbox"
              checked={Boolean(profile.data?.leaderboardOptIn)}
              onChange={event =>
                saveLeaderboardPreference.mutate({
                  optIn: event.target.checked,
                  displayName:
                    leaderboardName ||
                    profile.data?.leaderboardDisplayName ||
                    profile.data?.name ||
                    user?.name ||
                    "Learner",
                })
              }
              className="h-4 w-4 accent-[#c9a34e]"
            />{" "}
            <span>Show my badge progress on the cohort leaderboard</span>
          </label>
          <label className="w-full text-xs text-[#d8dfeb] sm:max-w-xs">
            Display name
            <input
              value={
                leaderboardName || profile.data?.leaderboardDisplayName || ""
              }
              onChange={event => setLeaderboardName(event.target.value)}
              maxLength={80}
              placeholder={profile.data?.name || "Learner"}
              className="mt-2 w-full border border-white/20 bg-transparent px-3 py-2 text-sm text-white outline-none placeholder:text-[#aeb8c8] transition-colors focus:border-[#c9a34e] focus:ring-2 focus:ring-[#c9a34e]/30"
            />
          </label>
        </div>
        {profile.data?.leaderboardOptIn && (
          <div className="mt-6 overflow-x-auto">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-xs font-black uppercase tracking-[.12em] text-[#d7b762]">
                Cohort board
              </p>
              <span className="text-xs text-[#d8dfeb]">
                {leaderboard.data?.rows.length ?? 0} participants
              </span>
            </div>
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="border-b border-white/15 text-[11px] uppercase tracking-[.12em] text-[#aeb8c8]">
                <tr>
                  <th className="py-3">Rank</th>
                  <th className="py-3">Learner</th>
                  <th className="py-3">Badges</th>
                  <th className="py-3">Courses completed</th>
                </tr>
              </thead>
              <tbody>
                {(leaderboard.data?.rows ?? []).map(row => (
                  <tr key={row.rank} className="border-b border-white/10">
                    <td className="py-3 font-bold text-[#b8860b]">
                      #{row.rank}
                    </td>
                    <td className="py-3">{row.displayName}</td>
                    <td className="py-3">
                      {row.earnedBadges} / {row.totalBadges || "—"}
                    </td>
                    <td className="py-3">{row.completedCourses}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {savedPathwaysPreview && (
        <div
          className="fixed inset-0 z-[70] grid place-items-center bg-[#101d35]/80 p-4"
          role="presentation"
          onMouseDown={event => {
            if (event.target === event.currentTarget)
              setSavedPathwaysPreview(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="saved-pathways-preview-title"
            className="flex max-h-[92vh] w-full max-w-4xl flex-col border border-[#c9a34e] bg-[#f7f3e8] p-4 text-[#16243d] shadow-2xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow text-accent">Saved pathways</p>
                <h2
                  id="saved-pathways-preview-title"
                  className="display mt-2 text-3xl"
                >
                  Review your PDF.
                </h2>
                <p className="mt-2 text-sm text-[#16243d]">
                  Check the offline reference before downloading{" "}
                  {savedPathwaysPreview.count} pathway
                  {savedPathwaysPreview.count === 1 ? "" : "s"}.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={printSavedPathways}
                  className="border border-[#16243d]/20 px-3 py-2 text-[11px] font-black uppercase tracking-[.12em]"
                >
                  Print
                </button>
                <button
                  type="button"
                  onClick={() => setSavedPathwaysPreview(null)}
                  className="border border-[#16243d]/20 px-3 py-2 text-[11px] font-black uppercase tracking-[.12em]"
                >
                  Close
                </button>
              </div>
            </div>
            <div className="mt-5 flex items-center justify-between gap-3 border border-[#16243d]/10 bg-white/70 px-3 py-2">
              <span className="text-[11px] font-black uppercase tracking-[.1em] text-[#16243d]">
                {Math.round(savedPathwaysZoom * 100)}%
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setSavedPathwaysZoom(zoom =>
                      Math.max(0.75, Number((zoom - 0.25).toFixed(2)))
                    )
                  }
                  disabled={savedPathwaysZoom <= 0.75}
                  className="border border-[#16243d]/20 px-3 py-2 text-xs font-bold disabled:opacity-40"
                  aria-label={pdfLayoutCopy.zoomOut}
                >
                  -
                </button>
                <button
                  type="button"
                  onClick={() => setSavedPathwaysZoom(1)}
                  className="border border-[#16243d]/20 px-3 py-2 text-[11px] font-black uppercase tracking-[.08em]"
                >
                  {pdfLayoutCopy.resetZoom}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSavedPathwaysZoom(zoom =>
                      Math.min(2, Number((zoom + 0.25).toFixed(2)))
                    )
                  }
                  disabled={savedPathwaysZoom >= 2}
                  className="border border-[#16243d]/20 px-3 py-2 text-xs font-bold disabled:opacity-40"
                  aria-label={pdfLayoutCopy.zoomIn}
                >
                  +
                </button>
              </div>
            </div>
            {savedPathwaysCoverPage && (
              <div
                className={`mb-3 min-h-40 border border-[#c9a34e] p-6 text-center ${savedPathwaysCoverTemplate === "editorial" ? "bg-[#f7f3e8] text-[#16243d]" : savedPathwaysCoverTemplate === "signal" ? "bg-[#0d172b] text-[#f7f3e8]" : "bg-[#16243d] text-[#f7f3e8]"}`}
                aria-label="Live cover page preview"
              >
                <div className="mx-auto max-w-md">
                  <img
                    src={
                      profile.data?.exportLogoUrl ??
                      "/local-storage/ProfoundIQLogo-header.jpg"
                    }
                    alt=""
                    className="mx-auto mb-3 h-12 max-w-28 object-contain"
                    width={160}
                    height={74}
                  />
                  <p
                    className={`text-[9px] font-black uppercase tracking-[.18em] ${savedPathwaysCoverTemplate === "editorial" ? "text-[#8b5e14]" : "text-[#b8860b]"}`}
                  >
                    PROFOUND IQ / CONSULTING
                  </p>
                  <p className="mt-3 font-serif text-2xl">
                    Saved learning pathways
                  </p>
                  <p className="mt-2 text-xs opacity-75">
                    Prepared for {user.name || "Learner"}
                  </p>
                  <p className="mt-1 text-[11px] opacity-70">
                    {savedPathwaysCoverTemplate} template ·{" "}
                    {savedPathwaysPageSize}
                  </p>
                </div>
              </div>
            )}
            <div className="mt-2 min-h-[55vh] overflow-auto border border-[#16243d]/15 bg-[#d7dbe2] p-2">
              <iframe
                title="Saved learning pathways PDF preview"
                src={`data:${savedPathwaysPreview.contentType};base64,${savedPathwaysPreview.data}`}
                className="h-[55vh] w-full origin-top bg-white"
                style={{
                  transform: `scale(${savedPathwaysZoom})`,
                  width: `${100 / savedPathwaysZoom}%`,
                }}
              />
            </div>
            <div className="mt-4 flex flex-wrap justify-end gap-3">
              <Link
                href={`/dashboard/print-pathways?pageSize=${savedPathwaysPageSize}&watermark=${savedPathwaysWatermark ? "1" : "0"}&coverPage=${savedPathwaysCoverPage ? "1" : "0"}`}
                onClick={() => setSavedPathwaysPreview(null)}
                className="inline-flex items-center gap-2 border border-[#16243d]/20 px-4 py-3 text-[11px] font-black uppercase tracking-[.12em]"
              >
                Open print layout
              </Link>
              <button
                type="button"
                onClick={() => {
                  const link = document.createElement("a");
                  link.href = `data:${savedPathwaysPreview.contentType};base64,${savedPathwaysPreview.data}`;
                  link.download = savedPathwaysPreview.filename;
                  link.click();
                  toast.success("Saved pathways downloaded");
                }}
                className="inline-flex items-center gap-2 bg-[#c9a34e] px-4 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[#16243d]"
              >
                <Download size={14} /> Download PDF
              </button>
            </div>
          </div>
        </div>
      )}
      {certificatePrintOpen && activeCertificate?.fileUrl && (
        <div
          className="fixed inset-0 z-[70] grid place-items-center bg-[#071225]/85 p-4"
          role="presentation"
          onMouseDown={event => {
            if (event.target === event.currentTarget)
              setCertificatePrintOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="dashboard-certificate-print-title"
            className="w-full max-w-5xl border border-[#c9a34e]/70 bg-[#16243d] p-4 text-[#f7f3e8] shadow-2xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow text-accent">Certificate print preview</p>
                <h2
                  id="dashboard-certificate-print-title"
                  className="display mt-2 text-2xl sm:text-3xl"
                >
                  Review before printing.
                </h2>
                <p className="mt-2 text-sm leading-6 text-[#c1cad7]">
                  {activeCertificate.courseTitle} · certificate{" "}
                  {activeCertificate.certificateNumber}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCertificatePrintOpen(false)}
                className="border border-white/20 px-3 py-2 text-[11px] font-black uppercase tracking-[.12em] text-[#f7f3e8]"
              >
                Close
              </button>
            </div>
            <div className="mt-5 max-h-[60vh] overflow-auto bg-[#d7dbe2] p-3">
              <img
                src={activeCertificate.fileUrl}
                alt={`${activeCertificate.courseTitle} certificate preview`}
                className="mx-auto block w-full min-w-[720px] max-w-[1000px] bg-white shadow-lg"
              />
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <label className="text-[11px] font-black uppercase tracking-[.12em] text-[#b8860b]">
                Paper size
                <select
                  value={certificatePrintPageSize}
                  onChange={event =>
                    setCertificatePrintPageSize(
                      event.target.value === "LETTER" ? "LETTER" : "A4"
                    )
                  }
                  className="ml-3 border border-white/20 bg-[#16243d] px-3 py-2 text-xs font-bold tracking-normal text-[#f7f3e8]"
                >
                  <option value="A4">A4 landscape</option>
                  <option value="LETTER">Letter landscape</option>
                </select>
              </label>
              <button
                type="button"
                onClick={printActiveCertificate}
                className="inline-flex items-center gap-2 bg-[#c9a34e] px-4 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[#16243d]"
              >
                <Printer size={15} /> Print certificate
              </button>
            </div>
          </div>
        </div>
      )}
      {profileModalOpen && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-[#101d35]/75 p-4"
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-complete-title"
            className="w-full max-w-md border border-[#c9a34e] bg-[#f7f3e8] p-6 text-[#16243d] shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow text-accent">Workspace setup</p>
                <h2
                  id="profile-complete-title"
                  className="display mt-2 text-3xl"
                >
                  Complete your profile.
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setProfileModalOpen(false)}
                className="text-xs font-black uppercase tracking-[.12em] text-[#16243d]"
              >
                Close
              </button>
            </div>
            <p className="mt-5 text-sm leading-7 text-muted-foreground">
              Add the details below to make your workspace more personal and
              keep notifications relevant.
            </p>
            <div className="mt-6 space-y-3">
              {!profile.data?.name && (
                <Link
                  href="/dashboard/settings"
                  onClick={() => setProfileModalOpen(false)}
                  className="block border border-[#16243d]/15 bg-white/60 p-4 text-sm font-bold hover:border-[#c9a34e]"
                >
                  Add your full name <span className="float-right">?</span>
                </Link>
              )}
              {!profile.data?.timezone && (
                <Link
                  href="/dashboard/settings"
                  onClick={() => setProfileModalOpen(false)}
                  className="block border border-[#16243d]/15 bg-white/60 p-4 text-sm font-bold hover:border-[#c9a34e]"
                >
                  Choose your timezone <span className="float-right">?</span>
                </Link>
              )}
              {!profile.data?.avatarUrl && (
                <Link
                  href="/dashboard/settings"
                  onClick={() => setProfileModalOpen(false)}
                  className="block border border-[#16243d]/15 bg-white/60 p-4 text-sm font-bold hover:border-[#c9a34e]"
                >
                  Add a profile avatar <span className="float-right">?</span>
                </Link>
              )}
              {!profile.data?.notificationPreferences && (
                <Link
                  href="/dashboard/settings"
                  onClick={() => setProfileModalOpen(false)}
                  className="block border border-[#16243d]/15 bg-white/60 p-4 text-sm font-bold hover:border-[#c9a34e]"
                >
                  Set notification preferences{" "}
                  <span className="float-right">?</span>
                </Link>
              )}
              {profileCompletion === 100 && (
                <p className="text-sm font-semibold text-emerald-800">
                  Your profile is complete.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

type PaymentHistoryTabProps = {
  page?: PaymentHistoryPage;
  isLoading: boolean;
  isError: boolean;
  hasEnrollments: boolean;
  pageNumber: number;
  filters: PaymentHistoryFilters;
  onFilterChange: <K extends keyof PaymentHistoryFilters>(
    key: K,
    value: PaymentHistoryFilters[K]
  ) => void;
  onClearFilters: () => void;
  onPageChange: (page: number) => void;
};

function PaymentHistoryTab({
  page,
  isLoading,
  isError,
  hasEnrollments,
  pageNumber,
  filters,
  onFilterChange,
  onClearFilters,
  onPageChange,
}: PaymentHistoryTabProps) {
  const courseOptions = useMemo(
    () => courseCatalog.map(course => course.slug).sort(),
    []
  );
  const rows = page?.rows ?? [];
  const pageCount = page?.pageCount ?? 1;
  const courseLabel = (slug: string) => {
    const course = courseCatalog.find(item => item.slug === slug);
    return course ? course.title : slug;
  };
  const statusLabel = (status: string) =>
    status === "paid"
      ? "Paid"
      : status === "pending"
        ? "Payment pending"
        : status.charAt(0).toUpperCase() + status.slice(1);
  const dateLabel = (date?: Date | string | null) =>
    date
      ? new Date(date).toLocaleDateString("en", {
          year: "numeric",
          month: "short",
          day: "numeric",
        })
      : "Not available";

  return (
    <section
      role="tabpanel"
      aria-label={"Payment history"}
      className="mb-10 border border-[#c9a34e]/60 bg-[#fffaf0] p-5 sm:p-7"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-[#16243d]/10 pb-5 lg:flex-row lg:items-start">
        <div>
          <p className="eyebrow text-accent">{"Billing"}</p>
          <h2 className="display mt-2 text-3xl">
            {"Course payment history"}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#16243d]">
            {
              "Review the payment records associated with your course enrollments."
            }
          </p>
        </div>
        <Link
          href="/dashboard/settings#payment-history"
          className="inline-flex h-fit items-center gap-2 border border-[#16243d]/25 px-3 py-2 text-[11px] font-black uppercase tracking-[.1em] hover:border-[#c9a34e]"
        >
          <CreditCard size={14} className="text-[#b8860b]" />{" "}
          {"Enrollment overview"}
        </Link>
      </div>
      {!hasEnrollments && !isLoading && !isError ? (
        <p className="mt-6 border border-dashed border-[#16243d]/20 bg-white/60 p-5 text-sm text-[#16243d]">
          {"No course enrollments yet."}
        </p>
      ) : (
        <>
          <div className="mt-6 grid gap-3 border border-[#16243d]/10 bg-white/55 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <label className="text-[11px] font-black uppercase tracking-[.1em] text-[#16243d]">
              {"Filter by course"}
              <select
                value={filters.courseSlug}
                onChange={event =>
                  onFilterChange("courseSlug", event.target.value)
                }
                className="mt-2 block w-full border border-[#16243d]/20 bg-[#f7f3e8] px-3 py-2.5 text-xs font-normal normal-case tracking-normal text-[#16243d]"
              >
                <option value="all">{"All courses"}</option>
                {courseOptions.map(slug => (
                  <option key={slug} value={slug}>
                    {courseLabel(slug)}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-[11px] font-black uppercase tracking-[.1em] text-[#16243d]">
              {"Filter by stage"}
              <select
                value={filters.stage}
                onChange={event => onFilterChange("stage", event.target.value)}
                className="mt-2 block w-full border border-[#16243d]/20 bg-[#f7f3e8] px-3 py-2.5 text-xs font-normal normal-case tracking-normal text-[#16243d]"
              >
                <option value="all">{"All stages"}</option>
                {[1, 2, 3, 4].map(stage => (
                  <option key={stage} value={String(stage)}>
                    {"Stage"} {stage}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-[11px] font-black uppercase tracking-[.1em] text-[#16243d]">
              {"Filter by status"}
              <select
                value={filters.status}
                onChange={event => onFilterChange("status", event.target.value)}
                className="mt-2 block w-full border border-[#16243d]/20 bg-[#f7f3e8] px-3 py-2.5 text-xs font-normal normal-case tracking-normal text-[#16243d]"
              >
                <option value="all">{"All statuses"}</option>
                <option value="paid">{"Paid"}</option>
                <option value="pending">{"Payment pending"}</option>
              </select>
            </label>
            <label className="text-[11px] font-black uppercase tracking-[.1em] text-[#16243d]">
              {"From date"}
              <input
                type="date"
                value={filters.from}
                onChange={event => onFilterChange("from", event.target.value)}
                className="mt-2 block w-full border border-[#16243d]/20 bg-[#f7f3e8] px-3 py-2.5 text-xs font-normal normal-case tracking-normal text-[#16243d]"
              />
            </label>
            <label className="text-[11px] font-black uppercase tracking-[.1em] text-[#16243d]">
              {"To date"}
              <input
                type="date"
                value={filters.to}
                onChange={event => onFilterChange("to", event.target.value)}
                className="mt-2 block w-full border border-[#16243d]/20 bg-[#f7f3e8] px-3 py-2.5 text-xs font-normal normal-case tracking-normal text-[#16243d]"
              />
            </label>
            <label className="text-[11px] font-black uppercase tracking-[.1em] text-[#16243d]">
              {"Sort transactions"}
              <select
                value={filters.sort}
                onChange={event =>
                  onFilterChange(
                    "sort",
                    event.target.value as PaymentHistoryFilters["sort"]
                  )
                }
                className="mt-2 block w-full border border-[#16243d]/20 bg-[#f7f3e8] px-3 py-2.5 text-xs font-normal normal-case tracking-normal text-[#16243d]"
              >
                <option value="date-desc">{"Newest first"}</option>
                <option value="date-asc">{"Oldest first"}</option>
                <option value="amount-desc">{"Amount: high to low"}</option>
                <option value="amount-asc">{"Amount: low to high"}</option>
                <option value="course-asc">{"Course: A–Z"}</option>
                <option value="stage-asc">{"Stage order"}</option>
                <option value="status">{"Status"}</option>
              </select>
            </label>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#16243d]">
              {"Showing {count} of {total} transactions"
                .replace("{count}", String(rows.length))
                .replace("{total}", String(page?.total ?? 0))}
            </p>
            <button
              type="button"
              onClick={onClearFilters}
              className="border border-[#16243d]/25 px-3 py-2 text-[11px] font-black uppercase tracking-[.1em] hover:border-[#c9a34e]"
            >
              {"Clear filters"}
            </button>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="border-t-2 border-[#c9a34e] bg-white/65 p-4">
              <p className="text-[11px] font-black uppercase tracking-[.1em] text-[#16243d]">
                {"Matching transactions"}
              </p>
              <p className="display mt-2 text-3xl">{page?.total ?? 0}</p>
            </div>
            <div className="border-t-2 border-emerald-700/60 bg-white/65 p-4">
              <p className="text-[11px] font-black uppercase tracking-[.1em] text-[#16243d]">
                {"Paid total"}
              </p>
              <p className="display mt-2 text-3xl">
                KES {(page?.paidTotal ?? 0).toLocaleString()}
              </p>
            </div>
            <div className="border-t-2 border-[#a27e2e]/50 bg-white/65 p-4">
              <p className="text-[11px] font-black uppercase tracking-[.1em] text-[#16243d]">
                {"Pending total"}
              </p>
              <p className="display mt-2 text-3xl">
                KES {(page?.pendingTotal ?? 0).toLocaleString()}
              </p>
            </div>
          </div>
          {isLoading ? (
            <div className="mt-5 flex items-center gap-2 border border-dashed border-[#16243d]/20 bg-white/60 p-8 text-sm text-[#16243d]">
              <RefreshCw size={16} className="animate-spin text-[#b8860b]" />{" "}
              {"Loading payment history…"}
            </div>
          ) : isError ? (
            <div
              role="alert"
              className="mt-5 border border-dashed border-red-700/30 bg-red-50 p-8 text-sm text-red-900"
            >
              {"Payment history is temporarily unavailable. Please try again."}
            </div>
          ) : !rows.length ? (
            <div className="mt-5 border border-dashed border-[#16243d]/20 bg-white/60 p-8 text-center text-sm text-[#16243d]">
              {"No payments match these filters."}
            </div>
          ) : (
            <div className="mt-5 overflow-x-auto border border-[#16243d]/10 bg-white/70">
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-[#16243d]/10 bg-[#f7f3e8] text-[11px] font-black uppercase tracking-[.1em] text-[#16243d]">
                  <tr>
                    <th className="px-4 py-3">{"Course"}</th>
                    <th className="px-4 py-3">{"Stage"}</th>
                    <th className="px-4 py-3">{"Amount"}</th>
                    <th className="px-4 py-3">{"Status"}</th>
                    <th className="px-4 py-3">{"Transaction date"}</th>
                    <th className="px-4 py-3">{"Reference"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#16243d]/10">
                  {rows.map(row => (
                    <tr key={row.id} className="align-top hover:bg-[#fffaf0]">
                      <td className="px-4 py-4 font-semibold">
                        {courseLabel(row.courseSlug)}
                      </td>
                      <td className="px-4 py-4 text-[#16243d]">
                        {"Stage"} {row.stage}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4">
                        KES {row.amountKes.toLocaleString()}
                      </td>
                      <td
                        className={`px-4 py-4 font-bold ${row.paymentStatus === "paid" ? "text-emerald-800" : "text-[#8b5e14]"}`}
                      >
                        {statusLabel(row.paymentStatus)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-[#16243d]">
                        {dateLabel(row.transactionDate)}
                      </td>
                      <td
                        className="max-w-[12rem] truncate px-4 py-4 text-xs text-[#16243d]"
                        title={row.paystackReference ?? undefined}
                      >
                        {row.paystackReference ?? "Not available"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <DashboardPagination
            page={pageNumber}
            pageCount={pageCount}
            totalItems={page?.total ?? 0}
            pageSize={page?.pageSize ?? (rows.length || 1)}
            onPageChange={onPageChange}
            itemLabel={"Payment history"}
          />
        </>
      )}
    </section>
  );
}
function ReportEmailStatus({
  status,
  sentAt,
}: {
  status?: string | null;
  sentAt?: Date | string | null;
}) {
  const formattedSentAt = formatReportEmailSentAt(sentAt);
  if (status === "sent")
    return (
      <span
        className="inline-flex flex-wrap items-center gap-2 text-xs font-black uppercase tracking-[.1em] text-emerald-800"
        title={
          formattedSentAt
            ? `Report email sent ${formattedSentAt}`
            : "Report email sent"
        }
      >
        <MailCheck size={14} aria-hidden="true" /> Email sent
        {formattedSentAt && (
          <span className="inline-flex items-center gap-1 font-medium normal-case tracking-normal text-[#16243d]">
            <Mail size={12} aria-hidden="true" /> Last emailed {formattedSentAt}
          </span>
        )}
        <span className="sr-only">
          {formattedSentAt ? `, last emailed ${formattedSentAt}` : ""}
        </span>
      </span>
    );
  if (status === "sending")
    return (
      <span
        className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[.1em] text-[#8b5e14]"
        title="Report email is being prepared"
      >
        <Clock3 size={14} aria-hidden="true" /> Email in progress
      </span>
    );
  return (
    <span
      className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[.1em] text-[#8b5e14]"
      title="Report email is pending and will be retried"
    >
      <MailWarning size={14} aria-hidden="true" /> Email pending
    </span>
  );
}
function LoadingState() {
  return (
    <div className="grid min-h-screen place-items-center bg-[#f7f3e8] text-[#16243d]">
      <RefreshCw className="animate-spin text-[#b8860b]" />
    </div>
  );
}
function AccessState() {
  return (
    <div className="grid min-h-screen place-items-center bg-[#f7f3e8] px-6 text-[#16243d]">
      <div className="max-w-md border-t-2 border-[#c9a34e] bg-white/50 p-8 text-center">
        <LockKeyhole className="mx-auto text-[#b8860b]" />
        <h1 className="display mt-5 text-4xl">Sign in to continue</h1>
        <p className="mt-4 text-sm leading-6 text-[#16243d]">
          Your personal assessment history is private to your authenticated
          account.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/auth?mode=login&returnTo=%2Fdashboard"
            className="bg-[#16243d] px-5 py-4 text-[11px] font-black uppercase tracking-[.15em] text-[#f7f3e8]"
          >
            Sign in ?
          </Link>
          <Link
            href="/"
            className="border border-[#16243d]/25 px-5 py-4 text-[11px] font-black uppercase tracking-[.15em]"
          >
            Return to site
          </Link>
        </div>
      </div>
    </div>
  );
}

/* User dashboard contract: "Student course dashboard" "Quiz performance" "Upcoming installment" "learningPercent" "amountKes" "Before Module 1" "savedCourses" "Suggested follow-up" "savedCoursePage" "Remove" "Course finder history" "Retake finder" "Saved learning pathways PDF preview" "Download PDF" "savedPathwaysPreview" "savedPathwaysLayout" "setSavedPathwaysLayout(\"summary\")" "setSavedPathwaysLayout(\"detailed\")" "pdfLayoutCopy" "savedPathwaysZoom" "zoomIn" "printSavedPathways" "printWindow.print" "savedPathwaysWatermark" "savedPathwaysPageSize" "savedPathwaysCoverPage" "updateExportPreferences" */

