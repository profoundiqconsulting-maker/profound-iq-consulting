import {
  boolean,
  index,
  int,
  json,
  mysqlTable,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";
import type { CourseEnrollmentApplication } from "../shared/courseEnrollmentApplication";

export const users = mysqlTable(
  "users",
  {
    id: int("id").autoincrement().primaryKey(),
    openId: varchar("openId", { length: 64 }).notNull().unique(),
    name: text("name"),
    email: varchar("email", { length: 320 }),
    phone: varchar("phone", { length: 32 }),
    username: varchar("username", { length: 40 }),
    passwordHash: varchar("passwordHash", { length: 255 }),
    passwordResetTokenHash: varchar("passwordResetTokenHash", { length: 128 }),
    passwordResetExpiresAt: timestamp("passwordResetExpiresAt"),
    emailVerifiedAt: timestamp("emailVerifiedAt"),
    loginMethod: varchar("loginMethod", { length: 64 }),
    role: varchar("role", { length: 32 }).default("user").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
    lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
    notificationPreferences: json("notificationPreferences"),
    avatarUrl: varchar("avatarUrl", { length: 512 }),
    timezone: varchar("timezone", { length: 64 }),
    learningGoals: json("learningGoals"),
    recommendationAnswers: json("recommendationAnswers"),
    cohort: varchar("cohort", { length: 80 }),
    leaderboardOptIn: boolean("leaderboardOptIn").default(false).notNull(),
    leaderboardDisplayName: varchar("leaderboardDisplayName", { length: 80 }),
    exportPreferences: json("exportPreferences"),
    exportLogoUrl: varchar("exportLogoUrl", { length: 512 }),
    securityQuestion1: varchar("securityQuestion1", { length: 255 }),
    securityAnswer1Hash: varchar("securityAnswer1Hash", { length: 255 }),
    securityQuestion2: varchar("securityQuestion2", { length: 255 }),
    securityAnswer2Hash: varchar("securityAnswer2Hash", { length: 255 }),
  },
  table => ({
    emailUnique: uniqueIndex("users_email_unique").on(table.email),
    phoneUnique: uniqueIndex("users_phone_unique").on(table.phone),
    usernameUnique: uniqueIndex("users_username_unique").on(table.username),
  })
);

export const courseLessonResponseNotifications = mysqlTable(
  "course_lesson_response_notifications",
  {
    id: int("id").autoincrement().primaryKey(),
    userOpenId: varchar("user_open_id", { length: 64 }).notNull(),
    enrollmentId: int("enrollment_id").notNull(),
    responseId: int("response_id").notNull(),
    reviewId: int("review_id").notNull(),
    courseSlug: varchar("course_slug", { length: 160 }).notNull(),
    lessonId: varchar("lesson_id", { length: 180 }).notNull(),
    taskId: varchar("task_id", { length: 120 }).notNull(),
    title: varchar("title", { length: 180 }).notNull(),
    body: text("body").notNull(),
    readAt: timestamp("read_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  table => ({
    userUnreadIdx: index("course_feedback_notifications_user_unread_idx").on(
      table.userOpenId,
      table.readAt
    ),
    reviewIdx: index("course_feedback_notifications_review_idx").on(
      table.reviewId
    ),
  })
);

export const staffInvitations = mysqlTable("staff_invitations", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 320 }).notNull(),
  name: varchar("name", { length: 160 }).notNull(),
  role: varchar("role", { length: 32 }).default("staff").notNull(),
  tokenHash: varchar("token_hash", { length: 128 }).notNull().unique(),
  invitedByOpenId: varchar("invited_by_open_id", { length: 64 }).notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  acceptedAt: timestamp("accepted_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const courseEnrollments = mysqlTable("course_enrollments", {
  id: int("id").autoincrement().primaryKey(),
  courseTitle: varchar("courseTitle", { length: 180 }).notNull(),
  name: varchar("name", { length: 160 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  status: varchar("status", { length: 32 }).default("new").notNull(),
  consentedAt: timestamp("consentedAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const catalogItems = mysqlTable("catalog_items", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  itemType: varchar("itemType", { length: 32 }).default("course").notNull(),
  title: varchar("title", { length: 180 }).notNull(),
  strapline: varchar("strapline", { length: 240 }).notNull(),
  description: text("description").notNull(),
  audience: varchar("audience", { length: 300 }).notNull(),
  duration: varchar("duration", { length: 120 }).notNull(),
  outcomes: json("outcomes").notNull(),
  coverImageUrl: varchar("coverImageUrl", { length: 600 }),
  priceKes: int("priceKes").default(4999).notNull(),
  published: boolean("published").default(false).notNull(),
  createdByOpenId: varchar("createdByOpenId", { length: 64 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

/* ---------------------------------------------------------------------------
 * Course content: DB-driven modules, lessons, sections, exercises, quizzes
 * and simulations. Coexists with legacy TypeScript course catalog until
 * Phase 3 migration is complete.
 * ------------------------------------------------------------------------- */

export const courseModules = mysqlTable("course_modules", {
  id: int("id").autoincrement().primaryKey(),
  courseSlug: varchar("course_slug", { length: 120 }).notNull(),
  title: varchar("title", { length: 180 }).notNull(),
  promise: text("promise"),
  position: int("position").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  courseModuleIdx: index("course_modules_course_idx").on(table.courseSlug),
  courseModulePositionIdx: index("course_modules_position_idx").on(
    table.courseSlug,
    table.position
  ),
}));

export const courseLessons = mysqlTable("course_lessons", {
  id: int("id").autoincrement().primaryKey(),
  moduleId: int("module_id").notNull(),
  title: varchar("title", { length: 180 }).notNull(),
  summary: text("summary"),
  outcome: text("outcome"),
  durationMinutes: int("duration_minutes").notNull().default(30),
  objectives: json("objectives").$type<string[]>().default([]),
  position: int("position").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  lessonModuleIdx: index("course_lessons_module_idx").on(table.moduleId),
  lessonModulePositionIdx: index("course_lessons_position_idx").on(
    table.moduleId,
    table.position
  ),
}));

export const lessonSections = mysqlTable("lesson_sections", {
  id: int("id").autoincrement().primaryKey(),
  lessonId: int("lesson_id").notNull(),
  heading: varchar("heading", { length: 180 }).notNull(),
  body: text("body").notNull(),
  callout: text("callout"),
  position: int("position").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  sectionLessonIdx: index("lesson_sections_lesson_idx").on(table.lessonId),
  sectionLessonPositionIdx: index("lesson_sections_position_idx").on(
    table.lessonId,
    table.position
  ),
}));

export const lessonExercises = mysqlTable("lesson_exercises", {
  id: int("id").autoincrement().primaryKey(),
  lessonId: int("lesson_id").notNull(),
  kind: varchar("kind", { length: 32 }).notNull(),
  prompt: text("prompt").notNull(),
  items: json("items").$type<string[]>().default([]),
  options: json("options").$type<string[]>().default([]),
  answer: text("answer"),
  position: int("position").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  exerciseLessonIdx: index("lesson_exercises_lesson_idx").on(table.lessonId),
}));

export const lessonQuizzes = mysqlTable("lesson_quizzes", {
  id: int("id").autoincrement().primaryKey(),
  lessonId: int("lesson_id").notNull(),
  prompt: text("prompt").notNull(),
  options: json("options").$type<string[]>().notNull(),
  correctOption: int("correct_option").notNull(),
  explanation: text("explanation"),
  format: varchar("format", { length: 16 }).default("mcq").notNull(),
  position: int("position").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, table => ({
  quizLessonIdx: index("lesson_quizzes_lesson_idx").on(table.lessonId),
}));

export const lessonSimulations = mysqlTable("lesson_simulations", {
  id: int("id").autoincrement().primaryKey(),
  lessonId: int("lesson_id").notNull(),
  prompt: text("prompt").notNull(),
  options: json("options").$type<string[]>().notNull(),
  feedback: json("feedback").$type<string[]>().notNull(),
  position: int("position").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, table => ({
  simulationLessonIdx: index("lesson_simulations_lesson_idx").on(table.lessonId),
}));

export const courseContentVersions = mysqlTable("course_content_versions", {
  id: int("id").autoincrement().primaryKey(),
  courseSlug: varchar("course_slug", { length: 120 }).notNull(),
  version: varchar("version", { length: 32 }).notNull(),
  publishedByOpenId: varchar("published_by_open_id", { length: 64 }).notNull(),
  publishedByName: varchar("published_by_name", { length: 160 }),
  publishedAt: timestamp("published_at").defaultNow().notNull(),
  contentSnapshot: json("content_snapshot"),
  isActive: boolean("is_active").default(false).notNull(),
}, table => ({
  contentVersionCourseIdx: index("course_content_versions_course_idx").on(
    table.courseSlug
  ),
  contentVersionActiveIdx: index("course_content_versions_active_idx").on(
    table.courseSlug,
    table.isActive
  ),
}));

export const contactInquiries = mysqlTable("contact_inquiries", {
  id: int("id").autoincrement().primaryKey(),
  ticketNumber: varchar("ticketNumber", { length: 32 }).unique(),
  name: varchar("name", { length: 160 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  category: varchar("category", { length: 80 }).notNull(),
  message: text("message").notNull(),
  internalNotes: text("internal_notes"),
  assignedToOpenId: varchar("assigned_to_open_id", { length: 64 }),
  assignedToName: varchar("assigned_to_name", { length: 160 }),
  dueDate: timestamp("due_date"),
  priority: varchar("priority", { length: 16 }).default("normal").notNull(),
  status: varchar("status", { length: 32 }).default("new").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const newsletterSubscribers = mysqlTable(
  "newsletter_subscribers",
  {
    id: int("id").autoincrement().primaryKey(),
    email: varchar("email", { length: 320 }).notNull(),
    source: varchar("source", { length: 80 }).default("insights").notNull(),
    status: varchar("status", { length: 24 }).default("pending").notNull(),
    consentedAt: timestamp("consentedAt").notNull(),
    confirmedAt: timestamp("confirmedAt"),
    confirmationTokenHash: varchar("confirmationTokenHash", { length: 64 }),
    confirmationExpiresAt: timestamp("confirmationExpiresAt"),
    confirmationSentAt: timestamp("confirmationSentAt"),
    unsubscribeTokenHash: varchar("unsubscribeTokenHash", { length: 64 }),
    unsubscribedAt: timestamp("unsubscribedAt"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    emailUnique: uniqueIndex("newsletter_subscribers_email_unique").on(
      table.email
    ),
  })
);

export const insightArticles = mysqlTable(
  "insight_articles",
  {
    id: int("id").autoincrement().primaryKey(),
    slug: varchar("slug", { length: 160 }).notNull(),
    category: varchar("category", { length: 120 }).notNull(),
    title: varchar("title", { length: 240 }).notNull(),
    excerpt: text("excerpt").notNull(),
    readTime: varchar("readTime", { length: 40 }).notNull(),
    accent: varchar("accent", { length: 180 }).notNull(),
    sectionsJson: text("sectionsJson").notNull(),
    status: varchar("status", { length: 24 }).default("draft").notNull(),
    socialImageUrl: varchar("socialImageUrl", { length: 512 }),
    publishedAt: timestamp("publishedAt"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    slugUnique: uniqueIndex("insight_articles_slug_unique").on(table.slug),
  })
);

export const contactInquiryAuditLogs = mysqlTable(
  "contact_inquiry_audit_logs",
  {
    id: int("id").autoincrement().primaryKey(),
    inquiryId: int("inquiry_id").notNull(),
    actorOpenId: varchar("actor_open_id", { length: 64 }).notNull(),
    actorName: varchar("actor_name", { length: 160 }),
    actorEmail: varchar("actor_email", { length: 320 }),
    action: varchar("action", { length: 32 }).notNull(),
    previousValue: text("previous_value"),
    nextValue: text("next_value"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  }
);

export const courseLearnerEnrollments = mysqlTable(
  "course_learner_enrollments",
  {
    id: int("id").autoincrement().primaryKey(),
    userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
    courseSlug: varchar("courseSlug", { length: 120 }).notNull(),
    name: varchar("name", { length: 160 }).notNull(),
    email: varchar("email", { length: 320 }).notNull(),
    status: varchar("status", { length: 32 }).default("active").notNull(),
    // Curriculum shape frozen at enrolment time, so later course changes
    // (appended lessons/modules) never block existing learners from
    // completing or receiving their certificate.
    courseVersion: varchar("courseVersion", { length: 32 }),
    totalLessonsAtEnrolment: int("totalLessonsAtEnrolment"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    learnerCourseUnique: uniqueIndex("course_learner_course_unique").on(
      table.userOpenId,
      table.courseSlug
    ),
  })
);
export const courseEnrollmentApplications = mysqlTable(
  "course_enrollment_applications",
  {
    id: int("id").autoincrement().primaryKey(),
    enrollmentId: int("enrollment_id").notNull(),
    userOpenId: varchar("user_open_id", { length: 64 }).notNull(),
    courseSlug: varchar("course_slug", { length: 120 }).notNull(),
    application: json("application")
      .$type<CourseEnrollmentApplication>()
      .notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    enrollmentUnique: uniqueIndex(
      "course_enrollment_applications_enrollment_unique"
    ).on(table.enrollmentId),
    ownerCourseIdx: index("course_enrollment_applications_owner_course_idx").on(
      table.userOpenId,
      table.courseSlug
    ),
  })
);
export const courseAccessGrants = mysqlTable(
  "course_access_grants",
  {
    id: int("id").autoincrement().primaryKey(),
    userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
    courseSlug: varchar("courseSlug", { length: 120 }).notNull(),
    grantedByOpenId: varchar("grantedByOpenId", { length: 64 }).notNull(),
    grantedByName: varchar("grantedByName", { length: 160 }),
    grantedAt: timestamp("grantedAt").defaultNow().notNull(),
    revokedAt: timestamp("revokedAt"),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    learnerCourseUnique: uniqueIndex(
      "course_access_grant_user_course_unique"
    ).on(table.userOpenId, table.courseSlug),
    learnerIdx: index("course_access_grant_user_idx").on(table.userOpenId),
    courseIdx: index("course_access_grant_course_idx").on(table.courseSlug),
  })
);

export const courseAccessGrantAudits = mysqlTable(
  "course_access_grant_audits",
  {
    id: int("id").autoincrement().primaryKey(),
    userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
    courseSlug: varchar("courseSlug", { length: 120 }).notNull(),
    action: varchar("action", { length: 16 }).notNull(),
    actorOpenId: varchar("actorOpenId", { length: 64 }).notNull(),
    actorName: varchar("actorName", { length: 160 }),
    actorEmail: varchar("actorEmail", { length: 320 }),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  table => ({
    userIdx: index("course_access_grant_audit_user_idx").on(table.userOpenId),
    createdIdx: index("course_access_grant_audit_created_idx").on(
      table.createdAt
    ),
  })
);

export const assessmentRoadmapItems = mysqlTable(
  "assessment_roadmap_items",
  {
    id: int("id").autoincrement().primaryKey(),
    userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
    courseSlug: varchar("courseSlug", { length: 120 }).notNull(),
    source: varchar("source", { length: 32 }).default("assessment").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    roadmapUserCourseUnique: uniqueIndex(
      "assessment_roadmap_user_course_unique"
    ).on(table.userOpenId, table.courseSlug),
    roadmapUserIdx: index("assessment_roadmap_user_idx").on(table.userOpenId),
  })
);

export const unipathMilestones = mysqlTable(
  "unipath_milestones",
  {
    id: int("id").autoincrement().primaryKey(),
    userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
    milestone: int("milestone").notNull(),
    status: varchar("status", { length: 32 }).default("locked").notNull(),
    paidAt: timestamp("paidAt"),
    completedAt: timestamp("completedAt"),
    paymentReference: varchar("paymentReference", { length: 120 }),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    unipathMilestoneUnique: uniqueIndex("unipath_milestone_unique").on(
      table.userOpenId,
      table.milestone
    ),
    unipathUserIdx: index("unipath_milestone_user_idx").on(table.userOpenId),
  })
);

export const unipathMilestonePayments = mysqlTable(
  "unipath_milestone_payments",
  {
    id: int("id").autoincrement().primaryKey(),
    userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
    milestone: int("milestone").notNull(),
    amountKes: int("amountKes").notNull(),
    paystackReference: varchar("paystackReference", { length: 120 }).unique(),
    paymentStatus: varchar("paymentStatus", { length: 32 })
      .default("pending")
      .notNull(),
    initializedAt: timestamp("initializedAt"),
    paidAt: timestamp("paidAt"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  table => ({
    unipathPaymentUnique: uniqueIndex("unipath_payment_unique").on(
      table.userOpenId,
      table.milestone
    ),
  })
);

export const professionalMilestones = mysqlTable(
  "professional_milestones",
  {
    id: int("id").autoincrement().primaryKey(),
    userOpenId: varchar("user_open_id", { length: 64 }).notNull(),
    milestone: int("milestone").notNull(),
    status: varchar("status", { length: 32 }).default("locked").notNull(),
    isCustom: boolean("is_custom").default(false).notNull(),
    customTitle: varchar("custom_title", { length: 200 }),
    customDescription: text("custom_description"),
    customRoute: varchar("custom_route", { length: 300 }),
    customCategory: varchar("custom_category", { length: 32 }),
    sourceType: varchar("source_type", { length: 32 }),
    sourceSlug: varchar("source_slug", { length: 200 }),
    completedAt: timestamp("completed_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    professionalMilestoneUnique: uniqueIndex(
      "professional_milestone_unique"
    ).on(table.userOpenId, table.milestone),
    professionalUserIdx: index("professional_milestone_user_idx").on(
      table.userOpenId
    ),
  })
);

/* Pre-University Mentorship Course Tables */
export const preUniMentorshipEnrollments = mysqlTable(
  "pre_uni_mentorship_enrollments",
  {
    id: int("id").autoincrement().primaryKey(),
    userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
    name: varchar("name", { length: 160 }).notNull(),
    email: varchar("email", { length: 320 }).notNull(),
    status: varchar("status", { length: 32 }).default("active").notNull(),
    currentModule: int("currentModule").default(0).notNull(),
    currentLesson: varchar("currentLesson", { length: 180 }),
    completedModules: json("completedModules").$type<number[]>().default([]),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    enrollmentUserUnique: uniqueIndex("pre_uni_enrollment_user_unique").on(
      table.userOpenId
    ),
    userIdx: index("pre_uni_enrollment_user_idx").on(table.userOpenId),
  })
);

export const preUniMentorshipLessonProgress = mysqlTable(
  "pre_uni_mentorship_lesson_progress",
  {
    id: int("id").autoincrement().primaryKey(),
    enrollmentId: int("enrollmentId").notNull(),
    moduleIndex: int("moduleIndex").notNull(),
    lessonIndex: int("lessonIndex").notNull(),
    lessonId: varchar("lessonId", { length: 180 }).notNull(),
    completedAt: timestamp("completedAt").defaultNow().notNull(),
    reflectionSubmitted: boolean("reflectionSubmitted").default(false).notNull(),
  },
  table => ({
    enrollmentLessonUnique: uniqueIndex(
      "pre_uni_mentorship_lesson_unique"
    ).on(table.enrollmentId, table.lessonId),
    enrollmentIdx: index("pre_uni_mentorship_progress_enrollment_idx").on(
      table.enrollmentId
    ),
  })
);

export const preUniMentorshipQuizAttempts = mysqlTable(
  "pre_uni_mentorship_quiz_attempts",
  {
    id: int("id").autoincrement().primaryKey(),
    enrollmentId: int("enrollmentId").notNull(),
    moduleIndex: int("moduleIndex").notNull(),
    score: int("score").notNull(),
    passed: boolean("passed").default(false).notNull(),
    answers: json("answers").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  }
);

export const preUniMentorshipPaymentStages = mysqlTable(
  "pre_uni_mentorship_payment_stages",
  {
    id: int("id").autoincrement().primaryKey(),
    enrollmentId: int("enrollmentId").notNull(),
    stage: int("stage").notNull(),
    amountKes: int("amountKes").notNull(),
    paymentStatus: varchar("paymentStatus", { length: 32 })
      .default("pending")
      .notNull(),
    paystackReference: varchar("paystackReference", { length: 120 }).unique(),
    unlockedModule: int("unlockedModule").notNull(),
    initializedAt: timestamp("initializedAt"),
    paidAt: timestamp("paidAt"),
    lastCheckedAt: timestamp("lastCheckedAt"),
    lastError: text("lastError"),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    enrollmentStageUnique: uniqueIndex(
      "pre_uni_mentorship_enrollment_stage_unique"
    ).on(table.enrollmentId, table.stage),
  })
);

export const preUniMentorshipCertificates = mysqlTable(
  "pre_uni_mentorship_certificates",
  {
    id: int("id").autoincrement().primaryKey(),
    enrollmentId: int("enrollmentId").notNull(),
    certificateNumber: varchar("certificateNumber", { length: 80 })
      .notNull()
      .unique(),
    recipientName: varchar("recipientName", { length: 160 }).notNull(),
    courseTitle: varchar("courseTitle", { length: 180 }).notNull(),
    status: varchar("status", { length: 32 }).default("issued").notNull(),
    fileKey: varchar("fileKey", { length: 512 }),
    fileUrl: varchar("fileUrl", { length: 512 }),
    artifactHash: varchar("artifactHash", { length: 64 }),
    emailStatus: varchar("emailStatus", { length: 32 })
      .default("pending")
      .notNull(),
    emailedAt: timestamp("emailedAt"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  }
);

export const preUniMentorshipUserCertificates = mysqlTable(
  "pre_uni_mentorship_user_certificates",
  {
    id: int("id").autoincrement().primaryKey(),
    userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
    certificateId: int("certificateId").notNull(),
    savedAt: timestamp("savedAt").defaultNow().notNull(),
  },
  table => ({
    userCertificateUnique: uniqueIndex(
      "pre_uni_mentorship_user_certificate_unique"
    ).on(table.userOpenId, table.certificateId),
    userIdx: index("pre_uni_mentorship_user_certificates_user_idx").on(
      table.userOpenId
    ),
  })
);

export const courseLessonProgress = mysqlTable(
  "course_lesson_progress",
  {
    id: int("id").autoincrement().primaryKey(),
    enrollmentId: int("enrollmentId").notNull(),
    lessonId: varchar("lessonId", { length: 180 }).notNull(),
    completedAt: timestamp("completedAt").defaultNow().notNull(),
  },
  table => ({
    enrollmentLessonUnique: uniqueIndex("course_enrollment_lesson_unique").on(
      table.enrollmentId,
      table.lessonId
    ),
  })
);
export const courseLessonResponses = mysqlTable(
  "course_lesson_responses",
  {
    id: int("id").autoincrement().primaryKey(),
    enrollmentId: int("enrollmentId").notNull(),
    lessonId: varchar("lessonId", { length: 180 }).notNull(),
    taskId: varchar("taskId", { length: 120 }).notNull(),
    responseHtml: text("responseHtml").notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    enrollmentLessonTaskUnique: uniqueIndex(
      "course_enrollment_lesson_task_unique"
    ).on(table.enrollmentId, table.lessonId, table.taskId),
  })
);
export const courseSavedCourses = mysqlTable(
  "course_saved_courses",
  {
    id: int("id").autoincrement().primaryKey(),
    userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
    courseSlug: varchar("courseSlug", { length: 120 }).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  table => ({
    learnerCourseUnique: uniqueIndex("course_saved_course_unique").on(
      table.userOpenId,
      table.courseSlug
    ),
    learnerIdx: index("course_saved_course_learner_idx").on(table.userOpenId),
  })
);

export const courseRecommendationHistory = mysqlTable(
  "course_recommendation_history",
  {
    id: int("id").autoincrement().primaryKey(),
    userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
    careerGoal: varchar("careerGoal", { length: 80 }).notNull(),
    skillLevel: varchar("skillLevel", { length: 24 }).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  table => ({
    learnerIdx: index("course_recommendation_history_learner_idx").on(
      table.userOpenId
    ),
    createdIdx: index("course_recommendation_history_created_idx").on(
      table.userOpenId,
      table.createdAt
    ),
  })
);

export const courseLessonIllustrationBookmarks = mysqlTable(
  "course_lesson_illustration_bookmarks",
  {
    id: int("id").autoincrement().primaryKey(),
    userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
    courseSlug: varchar("courseSlug", { length: 120 }).notNull(),
    lessonId: varchar("lessonId", { length: 180 }).notNull(),
    illustrationMode: varchar("illustrationMode", { length: 24 }).notNull(),
    label: varchar("label", { length: 180 }).notNull(),
    title: varchar("title", { length: 240 }).notNull(),
    content: text("content").notNull(),
    folder: varchar("folder", { length: 80 }).default("Unsorted").notNull(),
    sortOrder: int("sortOrder").default(0).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    learnerIllustrationUnique: uniqueIndex(
      "course_illustration_bookmark_unique"
    ).on(
      table.userOpenId,
      table.courseSlug,
      table.lessonId,
      table.illustrationMode
    ),
    learnerCourseIdx: index(
      "course_illustration_bookmark_learner_course_idx"
    ).on(table.userOpenId, table.courseSlug),
  })
);
export const courseLessonResponseReviews = mysqlTable(
  "course_lesson_response_reviews",
  {
    id: int("id").autoincrement().primaryKey(),
    responseId: int("responseId").notNull(),
    enrollmentId: int("enrollmentId").notNull(),
    lessonId: varchar("lessonId", { length: 180 }).notNull(),
    taskId: varchar("taskId", { length: 120 }).notNull(),
    reviewerOpenId: varchar("reviewerOpenId", { length: 64 }).notNull(),
    reviewerName: varchar("reviewerName", { length: 160 }),
    feedback: text("feedback").notNull(),
    status: varchar("status", { length: 24 }).default("reviewed").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    responseReviewerUnique: uniqueIndex("course_response_reviewer_unique").on(
      table.responseId,
      table.reviewerOpenId
    ),
  })
);
export const courseQuizAttempts = mysqlTable("course_quiz_attempts", {
  id: int("id").autoincrement().primaryKey(),
  enrollmentId: int("enrollmentId").notNull(),
  moduleId: varchar("moduleId", { length: 120 }).notNull(),
  score: int("score").notNull(),
  passed: boolean("passed").default(false).notNull(),
  answers: json("answers").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export const coursePaymentStages = mysqlTable(
  "course_payment_stages",
  {
    id: int("id").autoincrement().primaryKey(),
    enrollmentId: int("enrollmentId").notNull(),
    stage: int("stage").notNull(),
    amountKes: int("amountKes").notNull(),
    paymentStatus: varchar("paymentStatus", { length: 32 })
      .default("pending")
      .notNull(),
    paystackReference: varchar("paystackReference", { length: 120 }).unique(),
    initializedAt: timestamp("initializedAt"),
    paidAt: timestamp("paidAt"),
    lastCheckedAt: timestamp("lastCheckedAt"),
    lastError: text("lastError"),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    enrollmentStageUnique: uniqueIndex("course_enrollment_stage_unique").on(
      table.enrollmentId,
      table.stage
    ),
  })
);
export const coursePaymentEvents = mysqlTable("course_payment_events", {
  id: int("id").autoincrement().primaryKey(),
  eventId: varchar("eventId", { length: 160 }).notNull().unique(),
  enrollmentId: int("enrollmentId"),
  paymentStageId: int("paymentStageId"),
  reference: varchar("reference", { length: 120 }),
  eventType: varchar("eventType", { length: 64 }).notNull(),
  transactionStatus: varchar("transactionStatus", { length: 32 }),
  amountKes: int("amountKes"),
  currency: varchar("currency", { length: 8 }),
  payload: json("payload"),
  receivedAt: timestamp("receivedAt").defaultNow().notNull(),
  processedAt: timestamp("processedAt"),
  errorMessage: text("errorMessage"),
});
export const paymentReconciliationLog = mysqlTable(
  "payment_reconciliation_log",
  {
    id: int("id").autoincrement().primaryKey(),
    stageId: int("stageId"),
    userOpenId: varchar("userOpenId", { length: 64 }),
    action: varchar("action", { length: 32 }).notNull(),
    outcome: varchar("outcome", { length: 32 }).notNull(),
    note: text("note"),
    ip: varchar("ip", { length: 64 }),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  table => ({
    byStage: index("payment_reconciliation_log_stage_idx").on(table.stageId),
    byUser: index("payment_reconciliation_log_user_idx").on(table.userOpenId),
  })
);
export const courseActivePositions = mysqlTable("course_active_positions", {
  id: int("id").autoincrement().primaryKey(),
  enrollmentId: int("enrollmentId").notNull().unique(),
  moduleIndex: int("moduleIndex").default(0).notNull(),
  lessonId: varchar("lessonId", { length: 180 }),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export const courseCertificates = mysqlTable("course_certificates", {
  id: int("id").autoincrement().primaryKey(),
  enrollmentId: int("enrollmentId").notNull(),
  certificateNumber: varchar("certificateNumber", { length: 80 })
    .notNull()
    .unique(),
  recipientName: varchar("recipientName", { length: 160 }).notNull(),
  courseTitle: varchar("courseTitle", { length: 180 }).notNull(),
  status: varchar("status", { length: 32 }).default("issued").notNull(),
  fileKey: varchar("fileKey", { length: 512 }),
  fileUrl: varchar("fileUrl", { length: 512 }),
  artifactHash: varchar("artifactHash", { length: 64 }),
  emailStatus: varchar("emailStatus", { length: 32 })
    .default("pending")
    .notNull(),
  emailedAt: timestamp("emailedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export const courseDeliveryEvents = mysqlTable("course_delivery_events", {
  id: int("id").autoincrement().primaryKey(),
  userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
  enrollmentId: int("enrollmentId").notNull(),
  certificateId: int("certificateId"),
  step: varchar("step", { length: 32 }).notNull(),
  status: varchar("status", { length: 32 }).notNull(),
  recipientEmail: varchar("recipientEmail", { length: 320 }),
  organizationName: varchar("organizationName", { length: 180 }),
  metadata: json("metadata"),
  errorMessage: text("errorMessage"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export const analyticsEvents = mysqlTable("analytics_events", {
  id: int("id").autoincrement().primaryKey(),
  eventName: varchar("eventName", { length: 80 }).notNull(),
  attemptId: int("attemptId"),
  userOpenId: varchar("userOpenId", { length: 64 }),
  metadata: json("metadata"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const emailTemplates = mysqlTable("email_templates", {
  id: int("id").autoincrement().primaryKey(),
  templateKey: varchar("templateKey", { length: 80 }).notNull().unique(),
  label: varchar("label", { length: 160 }).notNull(),
  subject: varchar("subject", { length: 240 }).notNull(),
  body: text("body").notNull(),
  updatedByOpenId: varchar("updatedByOpenId", { length: 64 }),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const scheduledExports = mysqlTable("scheduled_exports", {
  id: int("id").autoincrement().primaryKey(),
  exportKey: varchar("exportKey", { length: 80 }).notNull().unique(),
  scheduleTaskUid: varchar("scheduleTaskUid", { length: 65 }),
  lastRunAt: timestamp("lastRunAt"),
  lastFileKey: varchar("lastFileKey", { length: 512 }),
  lastFileUrl: varchar("lastFileUrl", { length: 512 }),
  retentionDays: int("retentionDays").default(30).notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  pausedAt: timestamp("pausedAt"),
  pausedByOpenId: varchar("pausedByOpenId", { length: 64 }),
  pausedByName: varchar("pausedByName", { length: 160 }),
});

export const psychometricDeliveryAcknowledgementLogs = mysqlTable(
  "psychometric_delivery_acknowledgement_logs",
  {
    id: int("id").autoincrement().primaryKey(),
    attemptId: int("attemptId").notNull(),
    actorOpenId: varchar("actorOpenId", { length: 64 }).notNull(),
    actorName: varchar("actorName", { length: 160 }),
    note: text("note").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  }
);

export const psychometricRecommendationFeedback = mysqlTable(
  "psychometric_recommendation_feedback",
  {
    id: int("id").autoincrement().primaryKey(),
    userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
    testSlug: varchar("testSlug", { length: 120 }).notNull(),
    courseSlug: varchar("courseSlug", { length: 120 }).notNull(),
    rating: int("rating").notNull(),
    goal: varchar("goal", { length: 64 }),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  table => ({
    recommendationFeedbackUnique: uniqueIndex(
      "psychometric_recommendation_feedback_unique"
    ).on(table.userOpenId, table.testSlug, table.courseSlug),
  })
);

export const scheduledExportRuns = mysqlTable("scheduled_export_runs", {
  id: int("id").autoincrement().primaryKey(),
  exportKey: varchar("exportKey", { length: 80 }).notNull(),
  fileKey: varchar("fileKey", { length: 512 }).notNull(),
  fileUrl: varchar("fileUrl", { length: 512 }).notNull(),
  rowCount: int("rowCount").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const loginEvents = mysqlTable("login_events", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }),
  identifierType: varchar("identifierType", { length: 16 }).notNull(),
  success: boolean("success").notNull(),
  failureCode: varchar("failureCode", { length: 32 }),
  networkHash: varchar("networkHash", { length: 64 }).notNull(),
  networkAddress: varchar("networkAddress", { length: 64 }),
  userAgent: varchar("userAgent", { length: 512 }),
  deviceType: varchar("deviceType", { length: 32 }),
  estimatedLocation: varchar("estimatedLocation", { length: 120 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const userSessions = mysqlTable(
  "user_sessions",
  {
    id: int("id").autoincrement().primaryKey(),
    openId: varchar("openId", { length: 64 }).notNull(),
    tokenHash: varchar("tokenHash", { length: 64 }).notNull(),
    networkHash: varchar("networkHash", { length: 64 }),
    userAgent: varchar("userAgent", { length: 512 }),
    deviceType: varchar("deviceType", { length: 32 }),
    estimatedLocation: varchar("estimatedLocation", { length: 120 }),
    trustedDevice: boolean("trustedDevice").default(false).notNull(),
    trustExpiresAt: timestamp("trustExpiresAt"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    lastSeenAt: timestamp("lastSeenAt").defaultNow().notNull(),
    expiresAt: timestamp("expiresAt"),
    revokedAt: timestamp("revokedAt"),
  },
  table => ({
    tokenHashUnique: uniqueIndex("user_sessions_token_hash_unique").on(
      table.tokenHash
    ),
  })
);

export const portals = mysqlTable("portals", {
  slug: varchar("slug", { length: 32 }).primaryKey(),
  label: varchar("label", { length: 80 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const userPortals = mysqlTable(
  "user_portals",
  {
    id: int("id").autoincrement().primaryKey(),
    userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
    portalSlug: varchar("portalSlug", { length: 32 }).notNull(),
    role: varchar("role", { length: 32 }).default("learner").notNull(),
    invitedAt: timestamp("invitedAt"),
    acceptedAt: timestamp("acceptedAt"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    userPortalUnique: uniqueIndex("user_portals_user_portal_unique").on(
      table.userOpenId,
      table.portalSlug
    ),
    userIdx: index("user_portals_user_idx").on(table.userOpenId),
    portalIdx: index("user_portals_portal_idx").on(table.portalSlug),
  })
);

export const adminSecuritySettings = mysqlTable(
  "admin_security_settings",
  {
    id: int("id").autoincrement().primaryKey(),
    adminOpenId: varchar("adminOpenId", { length: 64 }).notNull(),
    alertThreshold: int("alertThreshold").default(5).notNull(),
    reviewWindowDays: int("reviewWindowDays").default(7).notNull(),
    loginEventRetentionDays: int("loginEventRetentionDays")
      .default(90)
      .notNull(),
    lockoutWindowSeconds: int("lockoutWindowSeconds").default(60).notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    adminUnique: uniqueIndex("admin_security_settings_admin_unique").on(
      table.adminOpenId
    ),
  })
);

export const authLoginAttempts = mysqlTable(
  "auth_login_attempts",
  {
    id: int("id").autoincrement().primaryKey(),
    identifierHash: varchar("identifierHash", { length: 64 }).notNull(),
    networkHash: varchar("networkHash", { length: 64 }).notNull(),
    failedCount: int("failedCount").default(0).notNull(),
    windowStartedAt: timestamp("windowStartedAt").notNull(),
    lastFailedAt: timestamp("lastFailedAt").notNull(),
    alertSentAt: timestamp("alertSentAt"),
  },
  table => ({
    identifierNetworkUnique: uniqueIndex(
      "auth_login_attempts_identifier_network_unique"
    ).on(table.identifierHash, table.networkHash),
  })
);

export const loginUnlockAudits = mysqlTable("login_unlock_audits", {
  id: int("id").autoincrement().primaryKey(),
  targetOpenId: varchar("targetOpenId", { length: 64 }).notNull(),
  targetEmail: varchar("targetEmail", { length: 320 }),
  actorOpenId: varchar("actorOpenId", { length: 64 }).notNull(),
  actorName: varchar("actorName", { length: 160 }),
  clearedAttemptCount: int("clearedAttemptCount").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export const verificationRevocationAudits = mysqlTable(
  "verification_revocation_audits",
  {
    id: int("id").autoincrement().primaryKey(),
    targetOpenId: varchar("targetOpenId", { length: 64 }).notNull(),
    targetEmail: varchar("targetEmail", { length: 320 }),
    actorOpenId: varchar("actorOpenId", { length: 64 }).notNull(),
    actorName: varchar("actorName", { length: 160 }),
    actorEmail: varchar("actorEmail", { length: 320 }),
    reason: text("reason").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  }
);

export const deliveryLogExportJobs = mysqlTable("delivery_log_export_jobs", {
  id: int("id").autoincrement().primaryKey(),
  requestedByOpenId: varchar("requestedByOpenId", { length: 64 }).notNull(),
  status: varchar("status", { length: 20 }).default("queued").notNull(),
  filters: json("filters"),
  fileKey: varchar("fileKey", { length: 512 }),
  fileUrl: varchar("fileUrl", { length: 512 }),
  rowCount: int("rowCount"),
  errorMessage: varchar("errorMessage", { length: 500 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  startedAt: timestamp("startedAt"),
  completedAt: timestamp("completedAt"),
});

export const emailPreviewDeliveries = mysqlTable("email_preview_deliveries", {
  id: int("id").autoincrement().primaryKey(),
  templateKey: varchar("templateKey", { length: 80 }).notNull(),
  recipientEmail: varchar("recipientEmail", { length: 320 }).notNull(),
  subject: varchar("subject", { length: 240 }).notNull(),
  body: text("body"),
  status: varchar("status", { length: 20 }).notNull(),
  errorMessage: varchar("errorMessage", { length: 500 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const adminAnalyticsSettings = mysqlTable("admin_analytics_settings", {
  id: int("id").autoincrement().primaryKey(),
  adminOpenId: varchar("adminOpenId", { length: 64 }).notNull().unique(),
  paidBenchmark: int("paidBenchmark").default(35).notNull(),
  downloadBenchmark: int("downloadBenchmark").default(60).notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const adminCertificateSettings = mysqlTable(
  "admin_certificate_settings",
  {
    id: int("id").autoincrement().primaryKey(),
    adminOpenId: varchar("adminOpenId", { length: 64 }).notNull().unique(),
    trainerName: varchar("trainerName", { length: 160 })
      .default("Stephen Mwihaki")
      .notNull(),
    trainerTitle: varchar("trainerTitle", { length: 160 })
      .default("Managing Director")
      .notNull(),
    signatureDataUri: text("signatureDataUri").notNull(),
    fieldLayout: json("fieldLayout"),
    customElements: json("customElements"),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  }
);

export const certificateUsageEvents = mysqlTable("certificate_usage_events", {
  id: int("id").autoincrement().primaryKey(),
  certificateNumber: varchar("certificateNumber", { length: 80 }).notNull(),
  enrollmentId: int("enrollmentId").notNull(),
  userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
  eventType: varchar("eventType", { length: 24 }).notNull(),
  platform: varchar("platform", { length: 32 }),
  artifactHash: varchar("artifactHash", { length: 64 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const siteSeoSettings = mysqlTable("site_seo_settings", {
  settingKey: varchar("settingKey", { length: 80 }).primaryKey(),
  settingValue: text("settingValue").notNull(),
  updatedByOpenId: varchar("updatedByOpenId", { length: 64 }).notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const adminSystemSettings = mysqlTable("admin_system_settings", {
  settingKey: varchar("settingKey", { length: 80 }).primaryKey(),
  settingValue: text("settingValue").notNull(),
  masked: varchar("masked", { length: 20 }).default("plain").notNull(),
  updatedByOpenId: varchar("updatedByOpenId", { length: 64 }).notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const reportShares = mysqlTable("report_shares", {
  id: int("id").autoincrement().primaryKey(),
  attemptId: int("attemptId").notNull(),
  ownerOpenId: varchar("ownerOpenId", { length: 64 }).notNull(),
  lens: varchar("lens", { length: 32 }).default("leadership").notNull(),
  recipientPurpose: varchar("recipientPurpose", { length: 40 }),
  tokenHash: varchar("tokenHash", { length: 128 }).notNull().unique(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  revokedAt: timestamp("revokedAt"),
});

export const reportShareAuditEvents = mysqlTable("report_share_audit_events", {
  id: int("id").autoincrement().primaryKey(),
  shareId: int("shareId").notNull(),
  attemptId: int("attemptId").notNull(),
  ownerOpenId: varchar("ownerOpenId", { length: 64 }).notNull(),
  eventType: varchar("eventType", { length: 24 }).notNull(),
  recipientPurpose: varchar("recipientPurpose", { length: 40 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const assessmentAttempts = mysqlTable("assessment_attempts", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 160 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  answers: json("answers").notNull(),
  paystackReference: varchar("paystackReference", { length: 120 }).unique(),
  paymentStatus: varchar("paymentStatus", { length: 32 })
    .default("pending")
    .notNull(),
  report: json("report"),
  reportEmailStatus: varchar("reportEmailStatus", { length: 16 })
    .default("pending")
    .notNull(),
  reportEmailClaimedAt: timestamp("reportEmailClaimedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  paidAt: timestamp("paidAt"),
  reportEmailSentAt: timestamp("reportEmailSentAt"),
  consentedAt: timestamp("consentedAt").notNull(),
});

export const assessmentReflectionResponses = mysqlTable(
  "assessment_reflection_responses",
  {
    id: int("id").autoincrement().primaryKey(),
    attemptId: int("attemptId").notNull(),
    ownerOpenId: varchar("ownerOpenId", { length: 64 }).notNull(),
    dimensionKey: varchar("dimensionKey", { length: 48 }).notNull(),
    promptIndex: int("promptIndex").notNull(),
    promptText: text("promptText").notNull(),
    note: text("note"),
    status: varchar("status", { length: 16 }).default("planned").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    attemptPromptUnique: uniqueIndex(
      "assessment_reflection_attempt_prompt_unique"
    ).on(table.attemptId, table.dimensionKey, table.promptIndex),
    ownerAttemptIndex: index("assessment_reflection_owner_attempt_idx").on(
      table.ownerOpenId,
      table.attemptId
    ),
  })
);
export const assessmentDrafts = mysqlTable("assessment_drafts", {
  id: int("id").autoincrement().primaryKey(),
  tokenHash: varchar("tokenHash", { length: 128 }).notNull().unique(),
  name: varchar("name", { length: 160 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  answers: json("answers").notNull(),
  currentModule: int("currentModule").default(0).notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  resumedAt: timestamp("resumedAt"),
});

export const careerPathActiveModules = mysqlTable(
  "career_path_active_modules",
  {
    id: int("id").autoincrement().primaryKey(),
    userOpenId: varchar("userOpenId", { length: 64 }).notNull().unique(),
    moduleIndex: int("moduleIndex").default(0).notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  }
);

export const careerPathAttempts = mysqlTable("career_path_attempts", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 160 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  answers: json("answers").notNull(),
  paystackReference: varchar("paystackReference", { length: 120 }).unique(),
  paymentStatus: varchar("paymentStatus", { length: 32 })
    .default("pending")
    .notNull(),
  report: json("report"),
  reportEmailStatus: varchar("reportEmailStatus", { length: 32 })
    .default("pending")
    .notNull(),
  reportEmailSentAt: timestamp("reportEmailSentAt"),
  reportEmailClaimedAt: timestamp("reportEmailClaimedAt"),
  personalNotes: text("personalNotes"),
  receiptTitle: varchar("receiptTitle", { length: 160 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  paidAt: timestamp("paidAt"),
  consentedAt: timestamp("consentedAt").notNull(),
});

export const psychometricAttempts = mysqlTable("psychometric_attempts", {
  id: int("id").autoincrement().primaryKey(),
  testSlug: varchar("testSlug", { length: 120 }).notNull(),
  name: varchar("name", { length: 160 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  answers: json("answers").notNull(),
  paystackReference: varchar("paystackReference", { length: 120 }).unique(),
  paymentStatus: varchar("paymentStatus", { length: 32 })
    .default("pending")
    .notNull(),
  report: json("report"),
  reportEmailStatus: varchar("reportEmailStatus", { length: 16 })
    .default("pending")
    .notNull(),
  reportEmailSentAt: timestamp("reportEmailSentAt"),
  deliveryAcknowledgedAt: timestamp("deliveryAcknowledgedAt"),
  deliveryAcknowledgedByOpenId: varchar("deliveryAcknowledgedByOpenId", {
    length: 64,
  }),
  deliveryAcknowledgedByName: varchar("deliveryAcknowledgedByName", {
    length: 160,
  }),
  deliveryAcknowledgementNote: varchar("deliveryAcknowledgementNote", {
    length: 500,
  }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  paidAt: timestamp("paidAt"),
  consentedAt: timestamp("consentedAt").notNull(),
});

export const organizationInvitations = mysqlTable("organization_invitations", {
  id: int("id").autoincrement().primaryKey(),
  tokenHash: varchar("tokenHash", { length: 128 }).notNull().unique(),
  organizationName: varchar("organizationName", { length: 180 }).notNull(),
  organizationEmail: varchar("organizationEmail", { length: 320 }).notNull(),
  requesterOpenId: varchar("requesterOpenId", { length: 64 }).notNull(),
  reportType: varchar("reportType", { length: 40 }).notNull(),
  reportId: int("reportId").notNull(),
  status: varchar("status", { length: 24 }).default("pending").notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  reminderSentAt: timestamp("reminderSentAt"),
  reviewedAt: timestamp("reviewedAt"),
  reviewedByOpenId: varchar("reviewedByOpenId", { length: 64 }),
  reviewNote: text("reviewNote"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export const resetLinkRevocationAudits = mysqlTable(
  "reset_link_revocation_audits",
  {
    id: int("id").autoincrement().primaryKey(),
    targetOpenId: varchar("target_open_id", { length: 64 }).notNull(),
    targetEmail: varchar("target_email", { length: 320 }).notNull(),
    actorOpenId: varchar("actor_open_id", { length: 64 }).notNull(),
    actorName: varchar("actor_name", { length: 160 }),
    revokedAt: timestamp("revoked_at").defaultNow().notNull(),
  }
);
export const unlockAuditExportDownloads = mysqlTable(
  "unlock_audit_export_downloads",
  {
    id: int("id").autoincrement().primaryKey(),
    adminOpenId: varchar("adminOpenId", { length: 64 }).notNull(),
    adminName: varchar("adminName", { length: 160 }),
    filename: varchar("filename", { length: 220 }).notNull(),
    filterSummary: varchar("filterSummary", { length: 500 }),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  }
);
export const organizationApprovalEvents = mysqlTable(
  "organization_approval_events",
  {
    id: int("id").autoincrement().primaryKey(),
    invitationId: int("invitationId").notNull(),
    organizationName: varchar("organizationName", { length: 180 }).notNull(),
    organizationEmail: varchar("organizationEmail", { length: 320 }).notNull(),
    requesterOpenId: varchar("requesterOpenId", { length: 64 }).notNull(),
    actorOpenId: varchar("actorOpenId", { length: 64 }).notNull(),
    eventType: varchar("eventType", { length: 24 }).notNull(),
    note: text("note"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  }
);

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type AssessmentAttempt = typeof assessmentAttempts.$inferSelect;
export type AssessmentDraft = typeof assessmentDrafts.$inferSelect;
export type CareerPathAttempt = typeof careerPathAttempts.$inferSelect;
export type ReportShare = typeof reportShares.$inferSelect;
export type ReportShareAuditEvent = typeof reportShareAuditEvents.$inferSelect;
export type InsertAssessmentAttempt = typeof assessmentAttempts.$inferInsert;
export type CourseEnrollment = typeof courseEnrollments.$inferSelect;
export type ContactInquiry = typeof contactInquiries.$inferSelect;
export type CourseLearnerEnrollment =
  typeof courseLearnerEnrollments.$inferSelect;
export type CourseLessonProgress = typeof courseLessonProgress.$inferSelect;
export type CourseQuizAttempt = typeof courseQuizAttempts.$inferSelect;
export type CoursePaymentStage = typeof coursePaymentStages.$inferSelect;
export type CoursePaymentEvent = typeof coursePaymentEvents.$inferSelect;
export type PaymentReconciliationLog =
  typeof paymentReconciliationLog.$inferSelect;
export type CourseActivePosition = typeof courseActivePositions.$inferSelect;
export type CourseCertificate = typeof courseCertificates.$inferSelect;
export type CourseModule = typeof courseModules.$inferSelect;
export type InsertCourseModule = typeof courseModules.$inferInsert;
export type CourseLesson = typeof courseLessons.$inferSelect;
export type InsertCourseLesson = typeof courseLessons.$inferInsert;
export type LessonSection = typeof lessonSections.$inferSelect;
export type InsertLessonSection = typeof lessonSections.$inferInsert;
export type LessonExercise = typeof lessonExercises.$inferSelect;
export type InsertLessonExercise = typeof lessonExercises.$inferInsert;
export type LessonQuiz = typeof lessonQuizzes.$inferSelect;
export type InsertLessonQuiz = typeof lessonQuizzes.$inferInsert;
export type LessonSimulation = typeof lessonSimulations.$inferSelect;
export type InsertLessonSimulation = typeof lessonSimulations.$inferInsert;
export type CourseContentVersion =
  typeof courseContentVersions.$inferSelect;
export type InsertCourseContentVersion =
  typeof courseContentVersions.$inferInsert;
export type PreUniMentorshipEnrollment = typeof preUniMentorshipEnrollments.$inferSelect;
export type PreUniMentorshipLessonProgress = typeof preUniMentorshipLessonProgress.$inferSelect;
export type PreUniMentorshipQuizAttempt = typeof preUniMentorshipQuizAttempts.$inferSelect;
export type PreUniMentorshipPaymentStage = typeof preUniMentorshipPaymentStages.$inferSelect;
export type PreUniMentorshipCertificate = typeof preUniMentorshipCertificates.$inferSelect;
export type PreUniMentorshipUserCertificate = typeof preUniMentorshipUserCertificates.$inferSelect;
export type EmailTemplate = typeof emailTemplates.$inferSelect;
export type AnalyticsEvent = typeof analyticsEvents.$inferSelect;
export type ScheduledExport = typeof scheduledExports.$inferSelect;
export type ScheduledExportRun = typeof scheduledExportRuns.$inferSelect;
export type EmailPreviewDelivery = typeof emailPreviewDeliveries.$inferSelect;
export type LoginEvent = typeof loginEvents.$inferSelect;
export type UserSession = typeof userSessions.$inferSelect;
export type AdminSecuritySettings = typeof adminSecuritySettings.$inferSelect;
export type AuthLoginAttempt = typeof authLoginAttempts.$inferSelect;
export type VerificationRevocationAudit =
  typeof verificationRevocationAudits.$inferSelect;
export type DeliveryLogExportJob = typeof deliveryLogExportJobs.$inferSelect;
export type AdminAnalyticsSettings = typeof adminAnalyticsSettings.$inferSelect;
export type UnlockAuditExportDownload =
  typeof unlockAuditExportDownloads.$inferSelect;
export type AdminSystemSettings = typeof adminSystemSettings.$inferSelect;

/* ---------------------------------------------------------------------------
 * Header navigation: pinned favorites and recent activity
 * ------------------------------------------------------------------------- */

export const userNavFavorites = mysqlTable(
  "user_nav_favorites",
  {
    id: int("id").autoincrement().primaryKey(),
    userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
    navHref: varchar("navHref", { length: 255 }).notNull(),
    navLabel: varchar("navLabel", { length: 120 }).notNull(),
    sortOrder: int("sortOrder").default(0).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  table => ({
    userHrefUnique: uniqueIndex("user_nav_favorites_user_href_unique").on(
      table.userOpenId,
      table.navHref
    ),
    userIdx: index("user_nav_favorites_user_idx").on(table.userOpenId),
  })
);

export const userActivityEvents = mysqlTable(
  "user_activity_events",
  {
    id: int("id").autoincrement().primaryKey(),
    userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
    activityType: varchar("activityType", { length: 32 }).notNull(),
    title: varchar("title", { length: 200 }).notNull(),
    description: text("description"),
    href: varchar("href", { length: 255 }),
    metadata: json("metadata"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  table => ({
    userIdx: index("user_activity_events_user_idx").on(
      table.userOpenId,
      table.createdAt
    ),
  })
);

export type UserNavFavorite = typeof userNavFavorites.$inferSelect;
export type InsertUserNavFavorite = typeof userNavFavorites.$inferInsert;
export type UserActivityEvent = typeof userActivityEvents.$inferSelect;
export type InsertUserActivityEvent = typeof userActivityEvents.$inferInsert;

export const conversations = mysqlTable("conversations", {
  id: int("id").autoincrement().primaryKey(),
  participantOpenIds: json("participantOpenIds").notNull(),
  subject: varchar("subject", { length: 200 }),
  contextType: varchar("contextType", { length: 32 }).notNull(),
  contextId: varchar("contextId", { length: 120 }),
  status: varchar("status", { length: 20 }).default("active").notNull(),
  createdByOpenId: varchar("createdByOpenId", { length: 64 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastMessageAt: timestamp("lastMessageAt"),
});

export const messages = mysqlTable("messages", {
  id: int("id").autoincrement().primaryKey(),
  conversationId: int("conversationId").notNull(),
  senderOpenId: varchar("senderOpenId", { length: 64 }).notNull(),
  senderName: varchar("senderName", { length: 160 }).notNull(),
  senderRole: varchar("senderRole", { length: 20 }).notNull(),
  body: text("body").notNull(),
  htmlBody: text("htmlBody"),
  attachmentUrls: json("attachmentUrls").$type<string[]>().default([]),
  readBy: json("readBy").$type<Record<string, string>>().default({}),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const messageNotifications = mysqlTable("messageNotifications", {
  id: int("id").autoincrement().primaryKey(),
  userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
  messageId: int("messageId").notNull(),
  conversationId: int("conversationId").notNull(),
  type: varchar("type", { length: 20 }).notNull(),
  sentEmail: boolean("sentEmail").default(false).notNull(),
  emailSentAt: timestamp("emailSentAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Conversation = typeof conversations.$inferSelect;
export type InsertConversation = typeof conversations.$inferInsert;
export type Message = typeof messages.$inferSelect;
export type InsertMessage = typeof messages.$inferInsert;
export type MessageNotification = typeof messageNotifications.$inferSelect;
export type InsertMessageNotification =
  typeof messageNotifications.$inferInsert;

export const resources = mysqlTable("resources", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 240 }).notNull(),
  description: text("description").notNull(),
  category: varchar("category", { length: 120 }).notNull(),
  fileUrl: varchar("fileUrl", { length: 512 }),
  fileType: varchar("fileType", { length: 64 }),
  fileSize: int("fileSize"),
  coverImageUrl: varchar("coverImageUrl", { length: 512 }),
  price: int("price").default(0).notNull(),
  currency: varchar("currency", { length: 3 }).default("KES").notNull(),
  status: varchar("status", { length: 24 }).default("published").notNull(),
  sortOrder: int("sortOrder").default(0).notNull(),
  createdByOpenId: varchar("createdByOpenId", { length: 64 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const resourcePurchases = mysqlTable("resource_purchases", {
  id: int("id").autoincrement().primaryKey(),
  resourceId: int("resourceId").notNull(),
  userOpenId: varchar("userOpenId", { length: 64 }).notNull(),
  userEmail: varchar("userEmail", { length: 320 }).notNull(),
  amountKes: int("amountKes").notNull(),
  currency: varchar("currency", { length: 3 }).default("KES").notNull(),
  paystackReference: varchar("paystackReference", { length: 120 }).unique(),
  paymentStatus: varchar("paymentStatus", { length: 24 })
    .default("pending")
    .notNull(),
  purchasedAt: timestamp("purchasedAt").defaultNow().notNull(),
});

export const surveys = mysqlTable("surveys", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 240 }).notNull(),
  description: text("description").notNull(),
  type: varchar("type", { length: 24 }).notNull(),
  status: varchar("status", { length: 24 }).default("draft").notNull(),
  options: json("options").notNull(),
  responses: json("responses")
    .$type<Record<string, number>>()
    .default({})
    .notNull(),
  totalResponses: int("totalResponses").default(0).notNull(),
  startsAt: timestamp("startsAt"),
  endsAt: timestamp("endsAt"),
  questions: json("questions").default(null),
  createdByOpenId: varchar("createdByOpenId", { length: 64 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const communicationCampaigns = mysqlTable("communication_campaigns", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 240 }).notNull(),
  body: text("body").notNull(),
  recipientType: varchar("recipientType", { length: 24 }).notNull(),
  filters: json("filters")
    .$type<Record<string, unknown>>()
    .default({})
    .notNull(),
  sentByOpenId: varchar("sentByOpenId", { length: 64 }).notNull(),
  sentAt: timestamp("sentAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const communicationTickets = mysqlTable("communication_tickets", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 240 }).notNull(),
  description: text("description").notNull(),
  assignedToOpenId: varchar("assignedToOpenId", { length: 64 }),
  assignedToName: varchar("assignedToName", { length: 160 }),
  status: varchar("status", { length: 24 }).default("open").notNull(),
  priority: varchar("priority", { length: 16 }).default("medium").notNull(),
  relatedConversationId: int("relatedConversationId"),
  createdByOpenId: varchar("createdByOpenId", { length: 64 }).notNull(),
  dueDate: timestamp("dueDate"),
  followUp: text("followUp"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const surveyResponses = mysqlTable("survey_responses", {
  id: int("id").autoincrement().primaryKey(),
  surveyId: int("surveyId").notNull(),
  respondentOpenId: varchar("respondentOpenId", { length: 64 }),
  respondentEmail: varchar("respondentEmail", { length: 320 }),
  answers: json("answers").notNull(),
  submittedAt: timestamp("submittedAt").defaultNow().notNull(),
});

export const surveyAnalysis = mysqlTable("survey_analysis", {
  id: int("id").autoincrement().primaryKey(),
  surveyId: int("surveyId").notNull().unique(),
  analysisJson: json("analysisJson").notNull(),
  insightsJson: json("insightsJson").notNull(),
  advisoryJson: json("advisoryJson").notNull(),
  generatedAt: timestamp("generatedAt").defaultNow().notNull(),
  generatedByOpenId: varchar("generatedByOpenId", { length: 64 }).notNull(),
});

export type Resource = typeof resources.$inferSelect;
export type InsertResource = typeof resources.$inferInsert;
export type Survey = typeof surveys.$inferSelect;
export type InsertSurvey = typeof surveys.$inferInsert;
export type CommunicationCampaign = typeof communicationCampaigns.$inferSelect;
export type InsertCommunicationCampaign =
  typeof communicationCampaigns.$inferInsert;
export type CommunicationTicket = typeof communicationTickets.$inferSelect;
export type InsertCommunicationTicket =
  typeof communicationTickets.$inferInsert;
export type SurveyResponse = typeof surveyResponses.$inferSelect;
export type InsertSurveyResponse = typeof surveyResponses.$inferInsert;
export type SurveyAnalysis = typeof surveyAnalysis.$inferSelect;
export type InsertSurveyAnalysis = typeof surveyAnalysis.$inferInsert;
export type ResourcePurchase = typeof resourcePurchases.$inferSelect;
export type InsertResourcePurchase = typeof resourcePurchases.$inferInsert;
export type InsightArticle = typeof insightArticles.$inferSelect;
export type InsertInsightArticle = typeof insightArticles.$inferInsert;

/* ------------------------------------------------------------------
 * AI Tutor (additive — ChromaDB RAG + OpenAI chat)
 * ------------------------------------------------------------------ */
export const aiChatSessions = mysqlTable(
  "ai_chat_sessions",
  {
    id: int("id").autoincrement().primaryKey(),
    userOpenId: varchar("user_open_id", { length: 64 }).notNull(),
    lessonContext: json("lesson_context").notNull(),
    title: varchar("title", { length: 200 })
      .notNull()
      .default("New conversation"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    userIdx: index("ai_chat_sessions_user_idx").on(table.userOpenId),
  })
);

export const aiChatMessages = mysqlTable(
  "ai_chat_messages",
  {
    id: int("id").autoincrement().primaryKey(),
    sessionId: int("session_id").notNull(),
    role: varchar("role", { length: 16 }).notNull(),
    content: text("content").notNull(),
    model: varchar("model", { length: 80 }),
    promptTokens: int("prompt_tokens"),
    completionTokens: int("completion_tokens"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  table => ({
    sessionIdx: index("ai_chat_messages_session_idx").on(table.sessionId),
  })
);

export const aiKnowledgeSources = mysqlTable(
  "ai_knowledge_sources",
  {
    id: int("id").autoincrement().primaryKey(),
    sourceType: varchar("source_type", { length: 24 }).notNull(),
    sourceId: varchar("source_id", { length: 120 }).notNull(),
    chromaId: varchar("chroma_id", { length: 120 }).notNull(),
    title: varchar("title", { length: 240 }),
    metadata: json("metadata"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  table => ({
    uniqueKey: uniqueIndex("ai_knowledge_sources_unique").on(
      table.sourceType,
      table.sourceId
    ),
  })
);

export type AiChatSession = typeof aiChatSessions.$inferSelect;
export type InsertAiChatSession = typeof aiChatSessions.$inferInsert;
export type AiChatMessage = typeof aiChatMessages.$inferSelect;
export type InsertAiChatMessage = typeof aiChatMessages.$inferInsert;
export type AiKnowledgeSource = typeof aiKnowledgeSources.$inferSelect;
export type InsertAiKnowledgeSource = typeof aiKnowledgeSources.$inferInsert;

export type ProfessionalMilestone = typeof professionalMilestones.$inferSelect;
export type InsertProfessionalMilestone = typeof professionalMilestones.$inferInsert;

export const kjseaLearnerRecords = mysqlTable(
  "kjsea_learner_records",
  {
    id: int("id").autoincrement().primaryKey(),
    userOpenId: varchar("user_open_id", { length: 64 }).notNull(),
    // [{ subjectId, level }] — level is EE1..BE2 or null when not recorded
    subjects: json("subjects").notNull(),
    // [{ pathwayId, trackId, career }] in learner preference order
    pathways: json("pathways").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull().onUpdateNow(),
  },
  table => ({
    userUnique: uniqueIndex("kjsea_learner_records_user_unique").on(
      table.userOpenId
    ),
  })
);

export type Portal = typeof portals.$inferSelect;
export type KjseaLearnerRecord = typeof kjseaLearnerRecords.$inferSelect;
export type InsertKjseaLearnerRecord = typeof kjseaLearnerRecords.$inferInsert;
export type InsertPortal = typeof portals.$inferInsert;
export type UserPortal = typeof userPortals.$inferSelect;
export type InsertUserPortal = typeof userPortals.$inferInsert;

/* ------------------------------------------------------------------
 * AI Tutor — additive tables (existing LMS tables are NOT modified)
 * ------------------------------------------------------------------ */

/* AI Feedback & Usage (mirrors SQLAlchemy/Alembic 001 migration) */
export const aiChatFeedback = mysqlTable(
  "ai_chat_feedback",
  {
    id: int("id").autoincrement().primaryKey(),
    messageId: int("message_id").notNull(),
    userOpenId: varchar("user_open_id", { length: 64 }).notNull(),
    rating: int("rating").notNull(), // 1 = helpful, -1 = unhelpful
    comment: text("comment"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  table => ({
    messageIdx: index("ai_chat_feedback_message_idx").on(table.messageId),
    userIdx: index("ai_chat_feedback_user_idx").on(table.userOpenId),
  })
);

export const aiKnowledgeIngestionLog = mysqlTable(
  "ai_knowledge_ingestion_log",
  {
    id: int("id").autoincrement().primaryKey(),
    sourceType: varchar("source_type", { length: 24 }).notNull(),
    sourceId: varchar("source_id", { length: 120 }).notNull(),
    chromaCollection: varchar("chroma_collection", { length: 120 }).notNull(),
    chunksIndexed: int("chunks_indexed").default(0).notNull(),
    status: varchar("status", { length: 24 }).default("pending").notNull(),
    errorMessage: text("error_message"),
    startedAt: timestamp("started_at").defaultNow().notNull(),
    completedAt: timestamp("completed_at"),
  },
  table => ({
    statusIdx: index("ai_ingestion_log_status_idx").on(table.status),
    uniqueSource: uniqueIndex("ai_ingestion_log_unique_source").on(
      table.sourceType,
      table.sourceId
    ),
  })
);

export const aiModelUsage = mysqlTable("ai_model_usage", {
  id: int("id").autoincrement().primaryKey(),
  userOpenId: varchar("user_open_id", { length: 64 }).notNull(),
  sessionId: int("session_id"),
  model: varchar("model", { length: 80 }).notNull(),
  promptTokens: int("prompt_tokens").default(0).notNull(),
  completionTokens: int("completion_tokens").default(0).notNull(),
  totalTokens: int("total_tokens").default(0).notNull(),
  estimatedCostUsd: int("estimated_cost_usd"), // stored as micros (USD * 1e6)
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, table => ({
  userIdx: index("ai_model_usage_user_idx").on(table.userOpenId),
  createdIdx: index("ai_model_usage_created_idx").on(table.createdAt),
}));

/* Curriculum Management — separate from existing course_modules/course_lessons */
export const aiCurriculumModules = mysqlTable("ai_curriculum_modules", {
  id: int("id").autoincrement().primaryKey(),
  institutionId: int("institution_id"),
  courseSlug: varchar("course_slug", { length: 120 }).notNull(),
  title: varchar("title", { length: 180 }).notNull(),
  description: text("description"),
  position: int("position").default(0).notNull(),
  isAiGenerated: boolean("is_ai_generated").default(false).notNull(),
  generatedByOpenId: varchar("generated_by_open_id", { length: 64 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  courseIdx: index("ai_curriculum_modules_course_idx").on(table.courseSlug),
}));

export const aiCurriculumLessons = mysqlTable("ai_curriculum_lessons", {
  id: int("id").autoincrement().primaryKey(),
  moduleId: int("module_id").notNull(),
  title: varchar("title", { length: 180 }).notNull(),
  contentType: varchar("content_type", { length: 32 }).notNull(),
  body: text("body"),
  aiGenerated: boolean("ai_generated").default(false).notNull(),
  sourceDocumentId: int("source_document_id"),
  position: int("position").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  moduleIdx: index("ai_curriculum_lessons_module_idx").on(table.moduleId),
}));

/* AI-Generated Content */
export const aiGeneratedContent = mysqlTable("ai_generated_content", {
  id: int("id").autoincrement().primaryKey(),
  contentType: varchar("content_type", { length: 32 }).notNull(),
  sourceContext: json("source_context").notNull(),
  generatedContent: json("generated_content").notNull(),
  modelUsed: varchar("model_used", { length: 80 }),
  promptTokens: int("prompt_tokens"),
  completionTokens: int("completion_tokens"),
  createdByOpenId: varchar("created_by_open_id", { length: 64 }),
  reviewedByOpenId: varchar("reviewed_by_open_id", { length: 64 }),
  status: varchar("status", { length: 24 }).default("draft").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  statusIdx: index("ai_generated_content_status_idx").on(table.status),
  typeIdx: index("ai_generated_content_type_idx").on(table.contentType),
}));

/* Document Knowledge Bases */
export const aiDocumentCollections = mysqlTable("ai_document_collections", {
  id: int("id").autoincrement().primaryKey(),
  institutionId: int("institution_id"),
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description"),
  chromaCollection: varchar("chroma_collection", { length: 120 }).notNull().unique(),
  documentCount: int("document_count").default(0).notNull(),
  createdByOpenId: varchar("created_by_open_id", { length: 64 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export const aiDocumentChunks = mysqlTable("ai_document_chunks", {
  id: int("id").autoincrement().primaryKey(),
  collectionId: int("collection_id").notNull(),
  documentId: varchar("document_id", { length: 120 }).notNull(),
  chunkIndex: int("chunk_index").notNull(),
  content: text("content").notNull(),
  chromaId: varchar("chroma_id", { length: 120 }).notNull(),
  metadata: json("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, table => ({
  collectionIdx: index("ai_document_chunks_collection_idx").on(table.collectionId),
  chromaUnique: uniqueIndex("ai_document_chunks_chroma_unique").on(table.chromaId),
}));

/* Assessment Evidence (AI Assessment Engine — separate from existing assessment_attempts) */
export const aiAssessmentEvidence = mysqlTable("ai_assessment_evidence", {
  id: int("id").autoincrement().primaryKey(),
  userOpenId: varchar("user_open_id", { length: 64 }).notNull(),
  assessmentType: varchar("assessment_type", { length: 32 }).notNull(),
  competencyId: varchar("competency_id", { length: 120 }),
  lessonId: varchar("lesson_id", { length: 180 }),
  evidenceData: json("evidence_data").notNull(),
  score: int("score"),
  maxScore: int("max_score"),
  aiFeedback: text("ai_feedback"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, table => ({
  userIdx: index("ai_assessment_evidence_user_idx").on(table.userOpenId),
  competencyIdx: index("ai_assessment_evidence_competency_idx").on(table.competencyId),
}));

/* Learner Mastery Records */
export const aiLearnerMastery = mysqlTable("ai_learner_mastery", {
  id: int("id").autoincrement().primaryKey(),
  userOpenId: varchar("user_open_id", { length: 64 }).notNull(),
  competencyId: varchar("competency_id", { length: 120 }).notNull(),
  courseSlug: varchar("course_slug", { length: 120 }),
  masteryLevel: varchar("mastery_level", { length: 32 }).default("novice").notNull(),
  score: int("score").default(0).notNull(),
  attemptsCount: int("attempts_count").default(0).notNull(),
  lastAssessedAt: timestamp("last_assessed_at"),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  userCompetencyUnique: uniqueIndex("ai_learner_mastery_user_competency_unique").on(
    table.userOpenId,
    table.competencyId
  ),
  userIdx: index("ai_learner_mastery_user_idx").on(table.userOpenId),
}));

/* Teacher-Generated Resources */
export const aiTeacherResources = mysqlTable("ai_teacher_resources", {
  id: int("id").autoincrement().primaryKey(),
  teacherOpenId: varchar("teacher_open_id", { length: 64 }).notNull(),
  institutionId: int("institution_id"),
  title: varchar("title", { length: 200 }).notNull(),
  resourceType: varchar("resource_type", { length: 32 }).notNull(),
  content: json("content").notNull(),
  fileUrl: varchar("file_url", { length: 512 }),
  isShared: boolean("is_shared").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  teacherIdx: index("ai_teacher_resources_teacher_idx").on(table.teacherOpenId),
  institutionIdx: index("ai_teacher_resources_institution_idx").on(table.institutionId),
}));

/* Guidance Recommendations (AI Pathway — separate from CareerPath/UniPath/Psychometrics) */
export const aiGuidanceRecommendations = mysqlTable("ai_guidance_recommendations", {
  id: int("id").autoincrement().primaryKey(),
  userOpenId: varchar("user_open_id", { length: 64 }).notNull(),
  guidanceType: varchar("guidance_type", { length: 32 }).notNull(),
  sourceData: json("source_data").notNull(),
  recommendations: json("recommendations").notNull(),
  modelUsed: varchar("model_used", { length: 80 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  expiresAt: timestamp("expires_at"),
}, table => ({
  userIdx: index("ai_guidance_recommendations_user_idx").on(table.userOpenId),
  typeIdx: index("ai_guidance_recommendations_type_idx").on(table.guidanceType),
}));

/* Institutional Data */
export const aiInstitutionalSettings = mysqlTable("ai_institutional_settings", {
  id: int("id").autoincrement().primaryKey(),
  institutionName: varchar("institution_name", { length: 200 }).notNull(),
  domain: varchar("domain", { length: 200 }),
  brandingConfig: json("branding_config"),
  aiFeaturesEnabled: json("ai_features_enabled").default({}).notNull(),
  subscriptionTier: varchar("subscription_tier", { length: 32 }).default("basic").notNull(),
  createdByOpenId: varchar("created_by_open_id", { length: 64 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  domainUnique: uniqueIndex("ai_institutional_settings_domain_unique").on(table.domain),
}));

/* Gamification */
export const aiGamificationRecords = mysqlTable("ai_gamification_records", {
  id: int("id").autoincrement().primaryKey(),
  userOpenId: varchar("user_open_id", { length: 64 }).notNull().unique(),
  points: int("points").default(0).notNull(),
  badges: json("badges").default([]).notNull(),
  streakDays: int("streak_days").default(0).notNull(),
  lastActivityAt: timestamp("last_activity_at"),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

/* Study Planner */
export const aiStudyPlans = mysqlTable("ai_study_plans", {
  id: int("id").autoincrement().primaryKey(),
  userOpenId: varchar("user_open_id", { length: 64 }).notNull(),
  courseSlug: varchar("course_slug", { length: 120 }),
  planData: json("plan_data").notNull(),
  aiGenerated: boolean("ai_generated").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  userCourseUnique: uniqueIndex("ai_study_plans_user_course_unique").on(
    table.userOpenId,
    table.courseSlug
  ),
}));

export const aiStudySessions = mysqlTable("ai_study_sessions", {
  id: int("id").autoincrement().primaryKey(),
  userOpenId: varchar("user_open_id", { length: 64 }).notNull(),
  planId: int("plan_id"),
  lessonId: varchar("lesson_id", { length: 180 }),
  startedAt: timestamp("started_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
  durationMinutes: int("duration_minutes"),
  focusScore: int("focus_score"),
  notes: text("notes"),
});

/* Audit Trail */
export const aiAuditLog = mysqlTable("ai_audit_log", {
  id: int("id").autoincrement().primaryKey(),
  actorOpenId: varchar("actor_open_id", { length: 64 }),
  action: varchar("action", { length: 64 }).notNull(),
  targetType: varchar("target_type", { length: 32 }).notNull(),
  targetId: varchar("target_id", { length: 120 }),
  metadata: json("metadata"),
  ipAddress: varchar("ip_address", { length: 64 }),
  userAgent: varchar("user_agent", { length: 512 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, table => ({
  actorIdx: index("ai_audit_log_actor_idx").on(table.actorOpenId),
  actionIdx: index("ai_audit_log_action_idx").on(table.action),
  createdIdx: index("ai_audit_log_created_idx").on(table.createdAt),
}));

/* Rate Limiting */
export const aiRateLimitState = mysqlTable("ai_rate_limit_state", {
  id: int("id").autoincrement().primaryKey(),
  identifier: varchar("identifier", { length: 120 }).notNull().unique(),
  endpoint: varchar("endpoint", { length: 120 }).notNull(),
  requestCount: int("request_count").default(0).notNull(),
  windowStartedAt: timestamp("window_started_at").defaultNow().notNull(),
  blockedUntil: timestamp("blocked_until"),
});

/* Type exports for AI Tutor tables */
export type AiChatFeedback = typeof aiChatFeedback.$inferSelect;
export type InsertAiChatFeedback = typeof aiChatFeedback.$inferInsert;
export type AiKnowledgeIngestionLog =
  typeof aiKnowledgeIngestionLog.$inferSelect;
export type InsertAiKnowledgeIngestionLog =
  typeof aiKnowledgeIngestionLog.$inferInsert;
export type AiModelUsage = typeof aiModelUsage.$inferSelect;
export type InsertAiModelUsage = typeof aiModelUsage.$inferInsert;
export type AiCurriculumModule = typeof aiCurriculumModules.$inferSelect;
export type InsertAiCurriculumModule =
  typeof aiCurriculumModules.$inferInsert;
export type AiCurriculumLesson = typeof aiCurriculumLessons.$inferSelect;
export type InsertAiCurriculumLesson =
  typeof aiCurriculumLessons.$inferInsert;
export type AiGeneratedContent = typeof aiGeneratedContent.$inferSelect;
export type InsertAiGeneratedContent =
  typeof aiGeneratedContent.$inferInsert;
export type AiDocumentCollection =
  typeof aiDocumentCollections.$inferSelect;
export type InsertAiDocumentCollection =
  typeof aiDocumentCollections.$inferInsert;
export type AiDocumentChunk = typeof aiDocumentChunks.$inferSelect;
export type InsertAiDocumentChunk = typeof aiDocumentChunks.$inferInsert;
export type AiAssessmentEvidence =
  typeof aiAssessmentEvidence.$inferSelect;
export type InsertAiAssessmentEvidence =
  typeof aiAssessmentEvidence.$inferInsert;
export type AiLearnerMastery = typeof aiLearnerMastery.$inferSelect;
export type InsertAiLearnerMastery =
  typeof aiLearnerMastery.$inferInsert;
export type AiTeacherResource = typeof aiTeacherResources.$inferSelect;
export type InsertAiTeacherResource =
  typeof aiTeacherResources.$inferInsert;
export type AiGuidanceRecommendation =
  typeof aiGuidanceRecommendations.$inferSelect;
export type InsertAiGuidanceRecommendation =
  typeof aiGuidanceRecommendations.$inferInsert;
export type AiInstitutionalSetting =
  typeof aiInstitutionalSettings.$inferSelect;
export type InsertAiInstitutionalSetting =
  typeof aiInstitutionalSettings.$inferInsert;
export type AiGamificationRecord =
  typeof aiGamificationRecords.$inferSelect;
export type InsertAiGamificationRecord =
  typeof aiGamificationRecords.$inferInsert;
export type AiStudyPlan = typeof aiStudyPlans.$inferSelect;
export type InsertAiStudyPlan = typeof aiStudyPlans.$inferInsert;
export type AiStudySession = typeof aiStudySessions.$inferSelect;
export type InsertAiStudySession = typeof aiStudySessions.$inferInsert;
export type AiAuditLog = typeof aiAuditLog.$inferSelect;
export type InsertAiAuditLog = typeof aiAuditLog.$inferInsert;
export type AiRateLimitState = typeof aiRateLimitState.$inferSelect;
export type InsertAiRateLimitState =
  typeof aiRateLimitState.$inferInsert;

/* ------------------------------------------------------------------
 * Curriculum Framework Engine — CBE / CBET / University
 * Additive tables only; existing LMS tables are NOT modified.
 * ------------------------------------------------------------------ */

/* ===== Curriculum Framework Governance (common to all frameworks) ===== */

export const aiCurriculumCountries = mysqlTable("ai_curriculum_countries", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 4 }).notNull().unique(), // 'KE', 'UG', 'TZ', etc.
  name: varchar("name", { length: 120 }).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export const aiCurriculumFrameworks = mysqlTable("ai_curriculum_frameworks", {
  id: int("id").autoincrement().primaryKey(),
  countryId: int("country_id").notNull(),
  frameworkType: varchar("framework_type", { length: 32 }).notNull(), // 'CBE', 'CBET', 'UNIVERSITY'
  name: varchar("name", { length: 200 }).notNull(),
  description: text("description"),
  isActive: boolean("is_active").default(true).notNull(),
  createdByOpenId: varchar("created_by_open_id", { length: 64 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  countryIdx: index("ai_curriculum_frameworks_country_idx").on(table.countryId),
  typeIdx: index("ai_curriculum_frameworks_type_idx").on(table.frameworkType),
}));

export const aiCurriculumFrameworkVersions = mysqlTable(
  "ai_curriculum_framework_versions",
  {
    id: int("id").autoincrement().primaryKey(),
    frameworkId: int("framework_id").notNull(),
    version: varchar("version", { length: 32 }).notNull(),
    effectiveDate: timestamp("effective_date").notNull(),
    expiryDate: timestamp("expiry_date"),
    approvalStatus: varchar("approval_status", { length: 32 }).notNull(), // 'draft', 'pending', 'approved', 'archived'
    approvedByOpenId: varchar("approved_by_open_id", { length: 64 }),
    approvedAt: timestamp("approved_at"),
    sourceId: int("source_id"), // references ai_curriculum_sources
    changelog: text("changelog"),
    createdByOpenId: varchar("created_by_open_id", { length: 64 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    frameworkIdx: index("ai_curriculum_framework_versions_framework_idx").on(
      table.frameworkId
    ),
    versionUnique: uniqueIndex(
      "ai_curriculum_framework_versions_framework_version_unique"
    ).on(table.frameworkId, table.version),
  })
);

export const aiCurriculumSources = mysqlTable("ai_curriculum_sources", {
  id: int("id").autoincrement().primaryKey(),
  countryId: int("country_id").notNull(),
  sourceType: varchar("source_type", { length: 32 }).notNull(), // 'KICD', 'TVETA', 'CDACC', 'INSTITUTIONAL', 'OTHER'
  name: varchar("name", { length: 200 }).notNull(),
  officialDocumentUrl: varchar("official_document_url", { length: 512 }),
  isOfficial: boolean("is_official").default(false).notNull(),
  createdByOpenId: varchar("created_by_open_id", { length: 64 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, table => ({
  countryIdx: index("ai_curriculum_sources_country_idx").on(table.countryId),
  typeIdx: index("ai_curriculum_sources_type_idx").on(table.sourceType),
}));

export const aiCurriculumApprovalLog = mysqlTable("ai_curriculum_approval_log", {
  id: int("id").autoincrement().primaryKey(),
  targetType: varchar("target_type", { length: 32 }).notNull(), // 'framework', 'version', 'cbe_element', 'cbet_element', 'university_element'
  targetId: int("target_id").notNull(),
  action: varchar("action", { length: 32 }).notNull(), // 'add', 'edit', 'approve', 'publish', 'archive'
  actorOpenId: varchar("actor_open_id", { length: 64 }).notNull(),
  actorName: varchar("actor_name", { length: 160 }),
  previousValue: json("previous_value"),
  nextValue: json("next_value"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, table => ({
  targetIdx: index("ai_curriculum_approval_log_target_idx").on(
    table.targetType,
    table.targetId
  ),
  actorIdx: index("ai_curriculum_approval_log_actor_idx").on(table.actorOpenId),
}));

/* Content Source Classification (distinguishes content provenance) */
export const aiContentSourceClassification = mysqlTable(
  "ai_content_source_classification",
  {
    id: int("id").autoincrement().primaryKey(),
    contentType: varchar("content_type", { length: 32 }).notNull(), // 'lesson', 'quiz', 'exercise', 'simulation', 'resource', 'rubric'
    contentId: int("content_id").notNull(),
    sourceClassification: varchar("source_classification", { length: 32 }).notNull(), // 'official', 'institutional', 'teacher', 'ai_generated', 'learner'
    frameworkId: int("framework_id"),
    frameworkVersionId: int("framework_version_id"),
    verifiedByOpenId: varchar("verified_by_open_id", { length: 64 }),
    verifiedAt: timestamp("verified_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  table => ({
    contentUnique: uniqueIndex(
      "ai_content_source_classification_content_unique"
    ).on(table.contentType, table.contentId),
    frameworkIdx: index("ai_content_source_classification_framework_idx").on(
      table.frameworkId
    ),
  })
);

/* ===== CBE Framework — Kenyan School Education ===== */

export const aiCbeEducationLevels = mysqlTable("ai_cbe_education_levels", {
  id: int("id").autoincrement().primaryKey(),
  frameworkVersionId: int("framework_version_id").notNull(),
  levelCode: varchar("level_code", { length: 32 }).notNull(), // 'PP1', 'PP2', 'G1'..'G12'
  levelName: varchar("level_name", { length: 120 }).notNull(),
  levelCategory: varchar("level_category", { length: 32 }).notNull(), // 'PRE_PRIMARY', 'LOWER_PRIMARY', 'UPPER_PRIMARY', 'JUNIOR_SCHOOL', 'SENIOR_SCHOOL'
  ageRange: varchar("age_range", { length: 32 }),
  instructionalApproach: text("instructional_approach"), // developmentally appropriate methods
  position: int("position").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  versionIdx: index("ai_cbe_education_levels_version_idx").on(
    table.frameworkVersionId
  ),
  levelUnique: uniqueIndex(
    "ai_cbe_education_levels_level_unique"
  ).on(table.frameworkVersionId, table.levelCode),
}));

export const aiCbeSeniorSchoolPathways = mysqlTable(
  "ai_cbe_senior_school_pathways",
  {
    id: int("id").autoincrement().primaryKey(),
    frameworkVersionId: int("framework_version_id").notNull(),
    pathwayCode: varchar("pathway_code", { length: 32 }).notNull(), // 'STEM', 'SOCIAL_SCIENCES', 'ARTS_SPORTS'
    pathwayName: varchar("pathway_name", { length: 120 }).notNull(),
    description: text("description"),
    position: int("position").default(0).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    versionIdx: index("ai_cbe_senior_school_pathways_version_idx").on(
      table.frameworkVersionId
    ),
    pathwayUnique: uniqueIndex(
      "ai_cbe_senior_school_pathways_pathway_unique"
    ).on(table.frameworkVersionId, table.pathwayCode),
  })
);

export const aiCbeLearningAreas = mysqlTable("ai_cbe_learning_areas", {
  id: int("id").autoincrement().primaryKey(),
  frameworkVersionId: int("framework_version_id").notNull(),
  educationLevelId: int("education_level_id").notNull(),
  seniorSchoolPathwayId: int("senior_school_pathway_id"), // nullable for non-senior levels
  areaCode: varchar("area_code", { length: 32 }).notNull(),
  areaName: varchar("area_name", { length: 160 }).notNull(),
  description: text("description"),
  isCompulsory: boolean("is_compulsory").default(true).notNull(),
  lessonsPerWeek: int("lessons_per_week").default(0).notNull(),
  position: int("position").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  versionIdx: index("ai_cbe_learning_areas_version_idx").on(
    table.frameworkVersionId
  ),
  levelIdx: index("ai_cbe_learning_areas_level_idx").on(table.educationLevelId),
  pathwayIdx: index("ai_cbe_learning_areas_pathway_idx").on(
    table.seniorSchoolPathwayId
  ),
  areaUnique: uniqueIndex(
    "ai_cbe_learning_areas_area_unique"
  ).on(table.frameworkVersionId, table.educationLevelId, table.areaCode),
}));

export const aiCbeStrands = mysqlTable("ai_cbe_strands", {
  id: int("id").autoincrement().primaryKey(),
  learningAreaId: int("learning_area_id").notNull(),
  strandCode: varchar("strand_code", { length: 32 }).notNull(),
  strandName: varchar("strand_name", { length: 160 }).notNull(),
  description: text("description"),
  position: int("position").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  areaIdx: index("ai_cbe_strands_area_idx").on(table.learningAreaId),
  strandUnique: uniqueIndex(
    "ai_cbe_strands_strand_unique"
  ).on(table.learningAreaId, table.strandCode),
}));

export const aiCbeSubStrands = mysqlTable("ai_cbe_sub_strands", {
  id: int("id").autoincrement().primaryKey(),
  strandId: int("strand_id").notNull(),
  subStrandCode: varchar("sub_strand_code", { length: 32 }).notNull(),
  subStrandName: varchar("sub_strand_name", { length: 160 }).notNull(),
  description: text("description"),
  position: int("position").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  strandIdx: index("ai_cbe_sub_strands_strand_idx").on(table.strandId),
  subStrandUnique: uniqueIndex(
    "ai_cbe_sub_strands_sub_strand_unique"
  ).on(table.strandId, table.subStrandCode),
}));

export const aiCbeLearningOutcomes = mysqlTable("ai_cbe_learning_outcomes", {
  id: int("id").autoincrement().primaryKey(),
  subStrandId: int("sub_strand_id").notNull(),
  outcomeCode: varchar("outcome_code", { length: 64 }).notNull(),
  outcomeText: text("outcome_text").notNull(),
  outcomeType: varchar("outcome_type", { length: 32 }).notNull(), // 'knowledge', 'skill', 'value', 'attitude'
  position: int("position").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  subStrandIdx: index("ai_cbe_learning_outcomes_sub_strand_idx").on(
    table.subStrandId
  ),
  outcomeUnique: uniqueIndex(
    "ai_cbe_learning_outcomes_outcome_unique"
  ).on(table.subStrandId, table.outcomeCode),
}));

export const aiCbeCompetencies = mysqlTable("ai_cbe_competencies", {
  id: int("id").autoincrement().primaryKey(),
  learningOutcomeId: int("learning_outcome_id").notNull(),
  competencyCode: varchar("competency_code", { length: 64 }).notNull(),
  competencyName: varchar("competency_name", { length: 200 }).notNull(),
  competencyLevel: varchar("competency_level", { length: 32 }).notNull(), // 'basic', 'intermediate', 'advanced'
  description: text("description"),
  position: int("position").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  outcomeIdx: index("ai_cbe_competencies_outcome_idx").on(
    table.learningOutcomeId
  ),
  competencyUnique: uniqueIndex(
    "ai_cbe_competencies_competency_unique"
  ).on(table.learningOutcomeId, table.competencyCode),
}));

export const aiCbeValues = mysqlTable("ai_cbe_values", {
  id: int("id").autoincrement().primaryKey(),
  frameworkVersionId: int("framework_version_id").notNull(),
  valueCode: varchar("value_code", { length: 32 }).notNull(),
  valueName: varchar("value_name", { length: 120 }).notNull(),
  description: text("description"),
  position: int("position").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  versionIdx: index("ai_cbe_values_version_idx").on(table.frameworkVersionId),
  valueUnique: uniqueIndex(
    "ai_cbe_values_value_unique"
  ).on(table.frameworkVersionId, table.valueCode),
}));

export const aiCbePcis = mysqlTable("ai_cbe_pcis", {
  id: int("id").autoincrement().primaryKey(),
  frameworkVersionId: int("framework_version_id").notNull(),
  pciCode: varchar("pci_code", { length: 32 }).notNull(),
  pciName: varchar("pci_name", { length: 160 }).notNull(),
  description: text("description"),
  position: int("position").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  versionIdx: index("ai_cbe_pcis_version_idx").on(table.frameworkVersionId),
  pciUnique: uniqueIndex(
    "ai_cbe_pcis_pci_unique"
  ).on(table.frameworkVersionId, table.pciCode),
}));

export const aiCbeLearningExperiences = mysqlTable("ai_cbe_learning_experiences", {
  id: int("id").autoincrement().primaryKey(),
  learningOutcomeId: int("learning_outcome_id").notNull(),
  experienceCode: varchar("experience_code", { length: 64 }).notNull(),
  experienceDescription: text("experience_description").notNull(),
  instructionalMethod: varchar("instructional_method", { length: 64 }), // developmentally appropriate
  suggestedResources: text("suggested_resources"),
  position: int("position").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  outcomeIdx: index("ai_cbe_learning_experiences_outcome_idx").on(
    table.learningOutcomeId
  ),
  experienceUnique: uniqueIndex(
    "ai_cbe_learning_experiences_experience_unique"
  ).on(table.learningOutcomeId, table.experienceCode),
}));

export const aiCbeAssessmentApproaches = mysqlTable("ai_cbe_assessment_approaches", {
  id: int("id").autoincrement().primaryKey(),
  learningOutcomeId: int("learning_outcome_id").notNull(),
  approachCode: varchar("approach_code", { length: 64 }).notNull(),
  approachName: varchar("approach_name", { length: 160 }).notNull(),
  approachDescription: text("approach_description"),
  assessmentType: varchar("assessment_type", { length: 32 }).notNull(), // 'formative', 'summative'
  position: int("position").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  outcomeIdx: index("ai_cbe_assessment_approaches_outcome_idx").on(
    table.learningOutcomeId
  ),
  approachUnique: uniqueIndex(
    "ai_cbe_assessment_approaches_approach_unique"
  ).on(table.learningOutcomeId, table.approachCode),
}));

export const aiCbeRubrics = mysqlTable("ai_cbe_rubrics", {
  id: int("id").autoincrement().primaryKey(),
  assessmentApproachId: int("assessment_approach_id").notNull(),
  rubricCode: varchar("rubric_code", { length: 64 }).notNull(),
  rubricName: varchar("rubric_name", { length: 200 }).notNull(),
  criteria: json("criteria").notNull(), // rubric criteria array
  performanceLevels: json("performance_levels").notNull(), // performance level descriptors
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  approachIdx: index("ai_cbe_rubrics_approach_idx").on(table.assessmentApproachId),
  rubricUnique: uniqueIndex(
    "ai_cbe_rubrics_rubric_unique"
  ).on(table.assessmentApproachId, table.rubricCode),
}));

/* ===== CBET Framework — TVET Competency-Based Education ===== */

export const aiCbetQualifications = mysqlTable("ai_cbet_qualifications", {
  id: int("id").autoincrement().primaryKey(),
  frameworkVersionId: int("framework_version_id").notNull(),
  qualificationCode: varchar("qualification_code", { length: 64 }).notNull(),
  qualificationName: varchar("qualification_name", { length: 200 }).notNull(),
  qualificationLevel: varchar("qualification_level", { length: 32 }).notNull(), // 'Level 1'..'Level 6'
  description: text("description"),
  totalCompetencyUnits: int("total_competency_units").default(0).notNull(),
  entryRequirements: text("entry_requirements"),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  versionIdx: index("ai_cbet_qualifications_version_idx").on(
    table.frameworkVersionId
  ),
  qualificationUnique: uniqueIndex(
    "ai_cbet_qualifications_qualification_unique"
  ).on(table.frameworkVersionId, table.qualificationCode),
}));

export const aiCbetProgrammes = mysqlTable("ai_cbet_programmes", {
  id: int("id").autoincrement().primaryKey(),
  qualificationId: int("qualification_id").notNull(),
  programmeCode: varchar("programme_code", { length: 64 }).notNull(),
  programmeName: varchar("programme_name", { length: 200 }).notNull(),
  description: text("description"),
  durationMonths: int("duration_months"),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  qualificationIdx: index("ai_cbet_programmes_qualification_idx").on(
    table.qualificationId
  ),
  programmeUnique: uniqueIndex(
    "ai_cbet_programmes_programme_unique"
  ).on(table.qualificationId, table.programmeCode),
}));

export const aiCbetCompetencyUnits = mysqlTable("ai_cbet_competency_units", {
  id: int("id").autoincrement().primaryKey(),
  programmeId: int("programme_id").notNull(),
  unitCode: varchar("unit_code", { length: 64 }).notNull(),
  unitName: varchar("unit_name", { length: 200 }).notNull(),
  unitDescription: text("unit_description"),
  nominalDurationHours: int("nominal_duration_hours"),
  position: int("position").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  programmeIdx: index("ai_cbet_competency_units_programme_idx").on(
    table.programmeId
  ),
  unitUnique: uniqueIndex(
    "ai_cbet_competency_units_unit_unique"
  ).on(table.programmeId, table.unitCode),
}));

export const aiCbetCompetencyUnitOutcomes = mysqlTable(
  "ai_cbet_competency_unit_outcomes",
  {
    id: int("id").autoincrement().primaryKey(),
    competencyUnitId: int("competency_unit_id").notNull(),
    outcomeCode: varchar("outcome_code", { length: 64 }).notNull(),
    outcomeText: text("outcome_text").notNull(),
    position: int("position").default(0).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    unitIdx: index("ai_cbet_competency_unit_outcomes_unit_idx").on(
      table.competencyUnitId
    ),
    outcomeUnique: uniqueIndex(
      "ai_cbet_competency_unit_outcomes_outcome_unique"
    ).on(table.competencyUnitId, table.outcomeCode),
  })
);

export const aiCbetPerformanceCriteria = mysqlTable("ai_cbet_performance_criteria", {
  id: int("id").autoincrement().primaryKey(),
  unitOutcomeId: int("unit_outcome_id").notNull(),
  criterionCode: varchar("criterion_code", { length: 64 }).notNull(),
  criterionText: text("criterion_text").notNull(),
  condition: text("condition"), // conditions under which performance is assessed
  standard: text("standard"), // standard of performance required
  position: int("position").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  outcomeIdx: index("ai_cbet_performance_criteria_outcome_idx").on(
    table.unitOutcomeId
  ),
  criterionUnique: uniqueIndex(
    "ai_cbet_performance_criteria_criterion_unique"
  ).on(table.unitOutcomeId, table.criterionCode),
}));

export const aiCbetKnowledgeRequirements = mysqlTable("ai_cbet_knowledge_requirements", {
  id: int("id").autoincrement().primaryKey(),
  unitOutcomeId: int("unit_outcome_id").notNull(),
  knowledgeCode: varchar("knowledge_code", { length: 64 }).notNull(),
  knowledgeText: text("knowledge_text").notNull(),
  position: int("position").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  outcomeIdx: index("ai_cbet_knowledge_requirements_outcome_idx").on(
    table.unitOutcomeId
  ),
  knowledgeUnique: uniqueIndex(
    "ai_cbet_knowledge_requirements_knowledge_unique"
  ).on(table.unitOutcomeId, table.knowledgeCode),
}));

export const aiCbetPracticalSkills = mysqlTable("ai_cbet_practical_skills", {
  id: int("id").autoincrement().primaryKey(),
  unitOutcomeId: int("unit_outcome_id").notNull(),
  skillCode: varchar("skill_code", { length: 64 }).notNull(),
  skillName: varchar("skill_name", { length: 200 }).notNull(),
  skillDescription: text("skill_description"),
  position: int("position").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  outcomeIdx: index("ai_cbet_practical_skills_outcome_idx").on(
    table.unitOutcomeId
  ),
  skillUnique: uniqueIndex(
    "ai_cbet_practical_skills_skill_unique"
  ).on(table.unitOutcomeId, table.skillCode),
}));

export const aiCbetTrainingActivities = mysqlTable("ai_cbet_training_activities", {
  id: int("id").autoincrement().primaryKey(),
  competencyUnitId: int("competency_unit_id").notNull(),
  activityCode: varchar("activity_code", { length: 64 }).notNull(),
  activityName: varchar("activity_name", { length: 200 }).notNull(),
  activityDescription: text("activity_description"),
  durationHours: int("duration_hours"),
  isWorkplaceLearning: boolean("is_workplace_learning").default(false).notNull(),
  position: int("position").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  unitIdx: index("ai_cbet_training_activities_unit_idx").on(
    table.competencyUnitId
  ),
  activityUnique: uniqueIndex(
    "ai_cbet_training_activities_activity_unique"
  ).on(table.competencyUnitId, table.activityCode),
}));

export const aiCbetAssessmentEvidence = mysqlTable("ai_cbet_assessment_evidence", {
  id: int("id").autoincrement().primaryKey(),
  competencyUnitId: int("competency_unit_id").notNull(),
  evidenceCode: varchar("evidence_code", { length: 64 }).notNull(),
  evidenceName: varchar("evidence_name", { length: 200 }).notNull(),
  evidenceDescription: text("evidence_description"),
  evidenceType: varchar("evidence_type", { length: 32 }).notNull(), // 'observation', 'product', 'questioning', 'third_party'
  position: int("position").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  unitIdx: index("ai_cbet_assessment_evidence_unit_idx").on(
    table.competencyUnitId
  ),
  evidenceUnique: uniqueIndex(
    "ai_cbet_assessment_evidence_evidence_unique"
  ).on(table.competencyUnitId, table.evidenceCode),
}));

export const aiCbetWorkplaceLearning = mysqlTable("ai_cbet_workplace_learning", {
  id: int("id").autoincrement().primaryKey(),
  competencyUnitId: int("competency_unit_id").notNull(),
  workplaceComponent: varchar("workplace_component", { length: 200 }).notNull(),
  description: text("description"),
  durationHours: int("duration_hours"),
  supervisorRequirements: text("supervisor_requirements"),
  position: int("position").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  unitIdx: index("ai_cbet_workplace_learning_unit_idx").on(
    table.competencyUnitId
  ),
}));

/* ===== University / Higher Education Framework ===== */

export const aiUniversityInstitutions = mysqlTable("ai_university_institutions", {
  id: int("id").autoincrement().primaryKey(),
  countryId: int("country_id").notNull(),
  institutionCode: varchar("institution_code", { length: 32 }).notNull(),
  institutionName: varchar("institution_name", { length: 200 }).notNull(),
  institutionType: varchar("institution_type", { length: 32 }).notNull(), // 'PUBLIC', 'PRIVATE'
  accreditationBody: varchar("accreditation_body", { length: 120 }),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  countryIdx: index("ai_university_institutions_country_idx").on(table.countryId),
  institutionUnique: uniqueIndex(
    "ai_university_institutions_institution_unique"
  ).on(table.countryId, table.institutionCode),
}));

export const aiUniversityFaculties = mysqlTable("ai_university_faculties", {
  id: int("id").autoincrement().primaryKey(),
  institutionId: int("institution_id").notNull(),
  facultyCode: varchar("faculty_code", { length: 32 }).notNull(),
  facultyName: varchar("faculty_name", { length: 200 }).notNull(),
  description: text("description"),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  institutionIdx: index("ai_university_faculties_institution_idx").on(
    table.institutionId
  ),
  facultyUnique: uniqueIndex(
    "ai_university_faculties_faculty_unique"
  ).on(table.institutionId, table.facultyCode),
}));

export const aiUniversityQualificationLevels = mysqlTable(
  "ai_university_qualification_levels",
  {
    id: int("id").autoincrement().primaryKey(),
    frameworkVersionId: int("framework_version_id").notNull(),
    levelCode: varchar("level_code", { length: 32 }).notNull(), // 'CERT', 'DIPLOMA', 'BACHELOR', 'MASTERS', 'PHD'
    levelName: varchar("level_name", { length: 120 }).notNull(),
    minimumCredits: int("minimum_credits").default(0).notNull(),
    description: text("description"),
    position: int("position").default(0).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    versionIdx: index(
      "ai_university_qualification_levels_version_idx"
    ).on(table.frameworkVersionId),
    levelUnique: uniqueIndex(
      "ai_university_qualification_levels_level_unique"
    ).on(table.frameworkVersionId, table.levelCode),
  })
);

export const aiUniversityProgrammes = mysqlTable("ai_university_programmes", {
  id: int("id").autoincrement().primaryKey(),
  institutionId: int("institution_id").notNull(),
  facultyId: int("faculty_id").notNull(),
  qualificationLevelId: int("qualification_level_id").notNull(),
  programmeCode: varchar("programme_code", { length: 64 }).notNull(),
  programmeName: varchar("programme_name", { length: 200 }).notNull(),
  qualificationAwarded: varchar("qualification_awarded", { length: 200 }),
  totalCredits: int("total_credits").default(0).notNull(),
  durationYears: int("duration_years").default(0).notNull(),
  description: text("description"),
  entryRequirements: text("entry_requirements"),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  institutionIdx: index("ai_university_programmes_institution_idx").on(
    table.institutionId
  ),
  facultyIdx: index("ai_university_programmes_faculty_idx").on(table.facultyId),
  levelIdx: index("ai_university_programmes_level_idx").on(
    table.qualificationLevelId
  ),
  programmeUnique: uniqueIndex(
    "ai_university_programmes_programme_unique"
  ).on(table.institutionId, table.programmeCode),
}));

export const aiUniversityCourseUnits = mysqlTable("ai_university_course_units", {
  id: int("id").autoincrement().primaryKey(),
  programmeId: int("programme_id").notNull(),
  courseCode: varchar("course_code", { length: 32 }).notNull(),
  courseName: varchar("course_name", { length: 200 }).notNull(),
  courseTitle: varchar("course_title", { length: 200 }),
  creditValue: int("credit_value").default(0).notNull(),
  workloadHours: int("workload_hours").default(0).notNull(),
  yearLevel: int("year_level").default(1).notNull(),
  semester: int("semester").default(1).notNull(),
  isCore: boolean("is_core").default(true).notNull(),
  description: text("description"),
  position: int("position").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  programmeIdx: index("ai_university_course_units_programme_idx").on(
    table.programmeId
  ),
  courseUnique: uniqueIndex(
    "ai_university_course_units_course_unique"
  ).on(table.programmeId, table.courseCode),
}));

export const aiUniversityCourseOutcomes = mysqlTable("ai_university_course_outcomes", {
  id: int("id").autoincrement().primaryKey(),
  courseUnitId: int("course_unit_id").notNull(),
  outcomeCode: varchar("outcome_code", { length: 64 }).notNull(),
  outcomeText: text("outcome_text").notNull(),
  bloomLevel: varchar("bloom_level", { length: 32 }), // 'remember', 'understand', 'apply', 'analyze', 'evaluate', 'create'
  position: int("position").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  courseIdx: index("ai_university_course_outcomes_course_idx").on(
    table.courseUnitId
  ),
  outcomeUnique: uniqueIndex(
    "ai_university_course_outcomes_outcome_unique"
  ).on(table.courseUnitId, table.outcomeCode),
}));

export const aiUniversityTopics = mysqlTable("ai_university_topics", {
  id: int("id").autoincrement().primaryKey(),
  courseUnitId: int("course_unit_id").notNull(),
  topicCode: varchar("topic_code", { length: 64 }).notNull(),
  topicName: varchar("topic_name", { length: 200 }).notNull(),
  topicDescription: text("topic_description"),
  estimatedHours: int("estimated_hours").default(0).notNull(),
  position: int("position").default(0).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  courseIdx: index("ai_university_topics_course_idx").on(table.courseUnitId),
  topicUnique: uniqueIndex(
    "ai_university_topics_topic_unique"
  ).on(table.courseUnitId, table.topicCode),
}));

export const aiUniversityTeachingActivities = mysqlTable(
  "ai_university_teaching_activities",
  {
    id: int("id").autoincrement().primaryKey(),
    topicId: int("topic_id").notNull(),
    activityCode: varchar("activity_code", { length: 64 }).notNull(),
    activityName: varchar("activity_name", { length: 200 }).notNull(),
    activityType: varchar("activity_type", { length: 32 }), // 'lecture', 'seminar', 'lab', 'tutorial', 'fieldwork'
    description: text("description"),
    durationHours: int("duration_hours").default(0).notNull(),
    position: int("position").default(0).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    topicIdx: index("ai_university_teaching_activities_topic_idx").on(
      table.topicId
    ),
    activityUnique: uniqueIndex(
      "ai_university_teaching_activities_activity_unique"
    ).on(table.topicId, table.activityCode),
  })
);

export const aiUniversityAssessmentMethods = mysqlTable(
  "ai_university_assessment_methods",
  {
    id: int("id").autoincrement().primaryKey(),
    courseUnitId: int("course_unit_id").notNull(),
    methodCode: varchar("method_code", { length: 64 }).notNull(),
    methodName: varchar("method_name", { length: 160 }).notNull(),
    methodDescription: text("method_description"),
    assessmentType: varchar("assessment_type", { length: 32 }), // 'formative', 'summative'
    weightPercentage: int("weight_percentage").default(0).notNull(),
    position: int("position").default(0).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    courseIdx: index("ai_university_assessment_methods_course_idx").on(
      table.courseUnitId
    ),
    methodUnique: uniqueIndex(
      "ai_university_assessment_methods_method_unique"
    ).on(table.courseUnitId, table.methodCode),
  })
);

export const aiUniversityProgrammeOutcomes = mysqlTable(
  "ai_university_programme_outcomes",
  {
    id: int("id").autoincrement().primaryKey(),
    programmeId: int("programme_id").notNull(),
    outcomeCode: varchar("outcome_code", { length: 64 }).notNull(),
    outcomeText: text("outcome_text").notNull(),
    position: int("position").default(0).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    programmeIdx: index(
      "ai_university_programme_outcomes_programme_idx"
    ).on(table.programmeId),
    outcomeUnique: uniqueIndex(
      "ai_university_programme_outcomes_outcome_unique"
    ).on(table.programmeId, table.outcomeCode),
  })
);

export const aiUniversityGraduationRequirements = mysqlTable(
  "ai_university_graduation_requirements",
  {
    id: int("id").autoincrement().primaryKey(),
    programmeId: int("programme_id").notNull(),
    requirementCode: varchar("requirement_code", { length: 64 }).notNull(),
    requirementName: varchar("requirement_name", { length: 200 }).notNull(),
    requirementDescription: text("requirement_description"),
    isMandatory: boolean("is_mandatory").default(true).notNull(),
    position: int("position").default(0).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    programmeIdx: index(
      "ai_university_graduation_requirements_programme_idx"
    ).on(table.programmeId),
    requirementUnique: uniqueIndex(
      "ai_university_graduation_requirements_requirement_unique"
    ).on(table.programmeId, table.requirementCode),
  })
);

/* ===== Type Exports for Curriculum Framework Tables ===== */

export type AiCurriculumCountry =
  typeof aiCurriculumCountries.$inferSelect;
export type InsertAiCurriculumCountry =
  typeof aiCurriculumCountries.$inferInsert;
export type AiCurriculumFramework =
  typeof aiCurriculumFrameworks.$inferSelect;
export type InsertAiCurriculumFramework =
  typeof aiCurriculumFrameworks.$inferInsert;
export type AiCurriculumFrameworkVersion =
  typeof aiCurriculumFrameworkVersions.$inferSelect;
export type InsertAiCurriculumFrameworkVersion =
  typeof aiCurriculumFrameworkVersions.$inferInsert;
export type AiCurriculumSource =
  typeof aiCurriculumSources.$inferSelect;
export type InsertAiCurriculumSource =
  typeof aiCurriculumSources.$inferInsert;
export type AiCurriculumApprovalLog =
  typeof aiCurriculumApprovalLog.$inferSelect;
export type InsertAiCurriculumApprovalLog =
  typeof aiCurriculumApprovalLog.$inferInsert;
export type AiContentSourceClassification =
  typeof aiContentSourceClassification.$inferSelect;
export type InsertAiContentSourceClassification =
  typeof aiContentSourceClassification.$inferInsert;

/* CBE types */
export type AiCbeEducationLevel =
  typeof aiCbeEducationLevels.$inferSelect;
export type InsertAiCbeEducationLevel =
  typeof aiCbeEducationLevels.$inferInsert;
export type AiCbeSeniorSchoolPathway =
  typeof aiCbeSeniorSchoolPathways.$inferSelect;
export type InsertAiCbeSeniorSchoolPathway =
  typeof aiCbeSeniorSchoolPathways.$inferInsert;
export type AiCbeLearningArea =
  typeof aiCbeLearningAreas.$inferSelect;
export type InsertAiCbeLearningArea =
  typeof aiCbeLearningAreas.$inferInsert;
export type AiCbeStrand = typeof aiCbeStrands.$inferSelect;
export type InsertAiCbeStrand = typeof aiCbeStrands.$inferInsert;
export type AiCbeSubStrand = typeof aiCbeSubStrands.$inferSelect;
export type InsertAiCbeSubStrand =
  typeof aiCbeSubStrands.$inferInsert;
export type AiCbeLearningOutcome =
  typeof aiCbeLearningOutcomes.$inferSelect;
export type InsertAiCbeLearningOutcome =
  typeof aiCbeLearningOutcomes.$inferInsert;
export type AiCbeCompetency = typeof aiCbeCompetencies.$inferSelect;
export type InsertAiCbeCompetency =
  typeof aiCbeCompetencies.$inferInsert;
export type AiCbeValue = typeof aiCbeValues.$inferSelect;
export type InsertAiCbeValue = typeof aiCbeValues.$inferInsert;
export type AiCbePci = typeof aiCbePcis.$inferSelect;
export type InsertAiCbePci = typeof aiCbePcis.$inferInsert;
export type AiCbeLearningExperience =
  typeof aiCbeLearningExperiences.$inferSelect;
export type InsertAiCbeLearningExperience =
  typeof aiCbeLearningExperiences.$inferInsert;
export type AiCbeAssessmentApproach =
  typeof aiCbeAssessmentApproaches.$inferSelect;
export type InsertAiCbeAssessmentApproach =
  typeof aiCbeAssessmentApproaches.$inferInsert;
export type AiCbeRubric = typeof aiCbeRubrics.$inferSelect;
export type InsertAiCbeRubric = typeof aiCbeRubrics.$inferInsert;

/* CBET types */
export type AiCbetQualification =
  typeof aiCbetQualifications.$inferSelect;
export type InsertAiCbetQualification =
  typeof aiCbetQualifications.$inferInsert;
export type AiCbetProgramme = typeof aiCbetProgrammes.$inferSelect;
export type InsertAiCbetProgramme =
  typeof aiCbetProgrammes.$inferInsert;
export type AiCbetCompetencyUnit =
  typeof aiCbetCompetencyUnits.$inferSelect;
export type InsertAiCbetCompetencyUnit =
  typeof aiCbetCompetencyUnits.$inferInsert;
export type AiCbetCompetencyUnitOutcome =
  typeof aiCbetCompetencyUnitOutcomes.$inferSelect;
export type InsertAiCbetCompetencyUnitOutcome =
  typeof aiCbetCompetencyUnitOutcomes.$inferInsert;
export type AiCbetPerformanceCriterion =
  typeof aiCbetPerformanceCriteria.$inferSelect;
export type InsertAiCbetPerformanceCriterion =
  typeof aiCbetPerformanceCriteria.$inferInsert;
export type AiCbetKnowledgeRequirement =
  typeof aiCbetKnowledgeRequirements.$inferSelect;
export type InsertAiCbetKnowledgeRequirement =
  typeof aiCbetKnowledgeRequirements.$inferInsert;
export type AiCbetPracticalSkill =
  typeof aiCbetPracticalSkills.$inferSelect;
export type InsertAiCbetPracticalSkill =
  typeof aiCbetPracticalSkills.$inferInsert;
export type AiCbetTrainingActivity =
  typeof aiCbetTrainingActivities.$inferSelect;
export type InsertAiCbetTrainingActivity =
  typeof aiCbetTrainingActivities.$inferInsert;
export type AiCbetAssessmentEvidence =
  typeof aiCbetAssessmentEvidence.$inferSelect;
export type InsertAiCbetAssessmentEvidence =
  typeof aiCbetAssessmentEvidence.$inferInsert;
export type AiCbetWorkplaceLearning =
  typeof aiCbetWorkplaceLearning.$inferSelect;
export type InsertAiCbetWorkplaceLearning =
  typeof aiCbetWorkplaceLearning.$inferInsert;

/* University types */
export type AiUniversityInstitution =
  typeof aiUniversityInstitutions.$inferSelect;
export type InsertAiUniversityInstitution =
  typeof aiUniversityInstitutions.$inferInsert;
export type AiUniversityFaculty =
  typeof aiUniversityFaculties.$inferSelect;
export type InsertAiUniversityFaculty =
  typeof aiUniversityFaculties.$inferInsert;
export type AiUniversityQualificationLevel =
  typeof aiUniversityQualificationLevels.$inferSelect;
export type InsertAiUniversityQualificationLevel =
  typeof aiUniversityQualificationLevels.$inferInsert;
export type AiUniversityProgramme =
  typeof aiUniversityProgrammes.$inferSelect;
export type InsertAiUniversityProgramme =
  typeof aiUniversityProgrammes.$inferInsert;
export type AiUniversityCourseUnit =
  typeof aiUniversityCourseUnits.$inferSelect;
export type InsertAiUniversityCourseUnit =
  typeof aiUniversityCourseUnits.$inferInsert;
export type AiUniversityCourseOutcome =
  typeof aiUniversityCourseOutcomes.$inferSelect;
export type InsertAiUniversityCourseOutcome =
  typeof aiUniversityCourseOutcomes.$inferInsert;
export type AiUniversityTopic =
  typeof aiUniversityTopics.$inferSelect;
export type InsertAiUniversityTopic =
  typeof aiUniversityTopics.$inferInsert;
export type AiUniversityTeachingActivity =
  typeof aiUniversityTeachingActivities.$inferSelect;
export type InsertAiUniversityTeachingActivity =
  typeof aiUniversityTeachingActivities.$inferInsert;
export type AiUniversityAssessmentMethod =
  typeof aiUniversityAssessmentMethods.$inferSelect;
export type InsertAiUniversityAssessmentMethod =
  typeof aiUniversityAssessmentMethods.$inferInsert;
export type AiUniversityProgrammeOutcome =
  typeof aiUniversityProgrammeOutcomes.$inferSelect;
export type InsertAiUniversityProgrammeOutcome =
  typeof aiUniversityProgrammeOutcomes.$inferInsert;
export type AiUniversityGraduationRequirement =
  typeof aiUniversityGraduationRequirements.$inferSelect;
export type InsertAiUniversityGraduationRequirement =
  typeof aiUniversityGraduationRequirements.$inferInsert;

/* ===== AI Provider Abstraction ===== */

export const aiProviders = mysqlTable("ai_providers", {
  id: int("id").autoincrement().primaryKey(),
  providerName: varchar("provider_name", { length: 64 }).notNull().unique(), // 'openai', 'azure', 'anthropic', 'local'
  providerType: varchar("provider_type", { length: 32 }).notNull(), // 'llm', 'embedding', 'both'
  baseUrl: varchar("base_url", { length: 512 }),
  apiKeyRef: varchar("api_key_ref", { length: 128 }).notNull(), // env var name, not the key itself
  organization: varchar("organization", { length: 128 }),
  isActive: boolean("is_active").default(true).notNull(),
  isDefault: boolean("is_default").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  defaultIdx: index("ai_providers_default_idx").on(table.isDefault),
  typeIdx: index("ai_providers_type_idx").on(table.providerType),
}));

export const aiModels = mysqlTable("ai_models", {
  id: int("id").autoincrement().primaryKey(),
  providerId: int("provider_id").notNull(),
  modelName: varchar("model_name", { length: 128 }).notNull(),
  modelType: varchar("model_type", { length: 32 }).notNull(), // 'chat', 'embedding', 'completion'
  maxTokens: int("max_tokens").default(4096).notNull(),
  costPerPromptToken: int("cost_per_prompt_token").default(0).notNull(), // micros (USD * 1e6)
  costPerCompletionToken: int("cost_per_completion_token").default(0).notNull(), // micros
  capabilities: json("capabilities").default([]).notNull(), // ['structured_output', 'vision', 'functions']
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  providerIdx: index("ai_models_provider_idx").on(table.providerId),
  typeIdx: index("ai_models_type_idx").on(table.modelType),
  modelUnique: uniqueIndex("ai_models_provider_model_unique").on(
    table.providerId,
    table.modelName
  ),
}));

/* ===== Prompt Templates & Versioning ===== */

export const aiPromptTemplates = mysqlTable("ai_prompt_templates", {
  id: int("id").autoincrement().primaryKey(),
  templateKey: varchar("template_key", { length: 128 }).notNull().unique(), // 'tutor_system', 'lesson_generator', etc.
  templateName: varchar("template_name", { length: 200 }).notNull(),
  description: text("description"),
  category: varchar("category", { length: 64 }).notNull(), // 'system', 'user', 'evaluation'
  frameworkType: varchar("framework_type", { length: 32 }), // 'CBE', 'CBET', 'UNIVERSITY', null = global
  isActive: boolean("is_active").default(true).notNull(),
  createdByOpenId: varchar("created_by_open_id", { length: 64 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  categoryIdx: index("ai_prompt_templates_category_idx").on(table.category),
  frameworkIdx: index("ai_prompt_templates_framework_idx").on(table.frameworkType),
}));

export const aiPromptTemplateVersions = mysqlTable("ai_prompt_template_versions", {
  id: int("id").autoincrement().primaryKey(),
  templateId: int("template_id").notNull(),
  version: varchar("version", { length: 32 }).notNull(), // '1.0.0', '1.1.0', etc.
  templateText: text("template_text").notNull(),
  variables: json("variables").default([]).notNull(), // ['{topic}', '{course_slug}', etc.
  isDefault: boolean("is_default").default(false).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdByOpenId: varchar("created_by_open_id", { length: 64 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, table => ({
  templateIdx: index("ai_prompt_template_versions_template_idx").on(table.templateId),
  versionUnique: uniqueIndex(
    "ai_prompt_template_versions_template_version_unique"
  ).on(table.templateId, table.version),
}));

/* ===== Document Processing ===== */

export const aiDocumentUploads = mysqlTable("ai_document_uploads", {
  id: int("id").autoincrement().primaryKey(),
  userOpenId: varchar("user_open_id", { length: 64 }).notNull(),
  institutionId: int("institution_id"),
  collectionId: int("collection_id"), // references ai_document_collections
  filename: varchar("filename", { length: 255 }).notNull(),
  originalFilename: varchar("original_filename", { length: 255 }).notNull(),
  fileType: varchar("file_type", { length: 32 }).notNull(), // 'pdf', 'docx', 'txt', 'pptx'
  fileSize: int("file_size").notNull(), // bytes
  fileUrl: varchar("file_url", { length: 512 }).notNull(),
  storageKey: varchar("storage_key", { length: 255 }).notNull(),
  mimeType: varchar("mime_type", { length: 128 }).notNull(),
  processingStatus: varchar("processing_status", { length: 32 }).default("uploaded").notNull(), // 'uploaded', 'validating', 'scanning', 'extracting', 'chunking', 'embedding', 'indexing', 'ready', 'failed', 'rejected'
  totalChunks: int("total_chunks").default(0).notNull(),
  indexedChunks: int("indexed_chunks").default(0).notNull(),
  errorMessage: text("error_message"),
  malwareScanResult: varchar("malware_scan_result", { length: 32 }), // 'clean', 'infected', 'skipped'
  scannedAt: timestamp("scanned_at"),
  extractedAt: timestamp("extracted_at"),
  indexedAt: timestamp("indexed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, table => ({
  userIdx: index("ai_document_uploads_user_idx").on(table.userOpenId),
  collectionIdx: index("ai_document_uploads_collection_idx").on(table.collectionId),
  statusIdx: index("ai_document_uploads_status_idx").on(table.processingStatus),
  typeIdx: index("ai_document_uploads_type_idx").on(table.fileType),
}));

/* ===== Access Control & Permissions ===== */

export const aiAccessControls = mysqlTable("ai_access_controls", {
  id: int("id").autoincrement().primaryKey(),
  resourceType: varchar("resource_type", { length: 64 }).notNull(), // 'document', 'collection', 'chunk', 'course_lesson'
  resourceId: varchar("resource_id", { length: 128 }).notNull(),
  accessLevel: varchar("access_level", { length: 32 }).notNull(), // 'owner', 'institution', 'course', 'public', 'private'
  userOpenId: varchar("user_open_id", { length: 64 }),
  institutionId: int("institution_id"),
  courseSlug: varchar("course_slug", { length: 120 }),
  grantedByOpenId: varchar("granted_by_open_id", { length: 64 }).notNull(),
  grantedAt: timestamp("granted_at").defaultNow().notNull(),
  expiresAt: timestamp("expires_at"),
}, table => ({
  resourceIdx: index("ai_access_controls_resource_idx").on(
    table.resourceType,
    table.resourceId
  ),
  userIdx: index("ai_access_controls_user_idx").on(table.userOpenId),
  institutionIdx: index("ai_access_controls_institution_idx").on(
    table.institutionId
  ),
  courseIdx: index("ai_access_controls_course_idx").on(table.courseSlug),
}));

/* ===== AI Governance & Audit ===== */

export const aiGovernanceLogs = mysqlTable("ai_governance_logs", {
  id: int("id").autoincrement().primaryKey(),
  userOpenId: varchar("user_open_id", { length: 64 }).notNull(),
  sessionId: int("session_id"), // references ai_chat_sessions
  action: varchar("action", { length: 64 }).notNull(), // 'generate', 'retrieve', 'embed', 'validate', 'review'
  targetType: varchar("target_type", { length: 64 }).notNull(), // 'lesson', 'document', 'assessment', 'response'
  targetId: varchar("target_id", { length: 128 }),
  promptTemplateId: int("prompt_template_id"),
  promptTemplateVersion: varchar("prompt_template_version", { length: 32 }),
  modelUsed: varchar("model_used", { length: 128 }),
  promptTokens: int("prompt_tokens").default(0).notNull(),
  completionTokens: int("completion_tokens").default(0).notNull(),
  totalTokens: int("total_tokens").default(0).notNull(),
  estimatedCostUsd: int("estimated_cost_usd"), // micros
  sourceAttribution: json("source_attribution").default([]).notNull(), // retrieved sources
  hallucinationRisk: varchar("hallucination_risk", { length: 16 }), // 'low', 'medium', 'high'
  validationStatus: varchar("validation_status", { length: 32 }), // 'pending', 'passed', 'failed', 'review_required'
  reviewerOpenId: varchar("reviewer_open_id", { length: 64 }),
  reviewedAt: timestamp("reviewed_at"),
  reviewNotes: text("review_notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, table => ({
  userIdx: index("ai_governance_logs_user_idx").on(table.userOpenId),
  sessionIdx: index("ai_governance_logs_session_idx").on(table.sessionId),
  actionIdx: index("ai_governance_logs_action_idx").on(table.action),
  targetIdx: index("ai_governance_logs_target_idx").on(
    table.targetType,
    table.targetId
  ),
  validationIdx: index("ai_governance_logs_validation_idx").on(
    table.validationStatus
  ),
}));

export const aiResponseValidations = mysqlTable("ai_response_validations", {
  id: int("id").autoincrement().primaryKey(),
  governanceLogId: int("governance_log_id").notNull(),
  validatorType: varchar("validator_type", { length: 32 }).notNull(), // 'grounding', 'factuality', 'bias', 'safety', 'curriculum_alignment'
  validationResult: varchar("validation_result", { length: 32 }).notNull(), // 'passed', 'failed', 'warning'
  confidenceScore: int("confidence_score"), // 0-100
  details: json("details"), // validator-specific details
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, table => ({
  logIdx: index("ai_response_validations_log_idx").on(table.governanceLogId),
  validatorIdx: index("ai_response_validations_validator_idx").on(
    table.validatorType
  ),
}));

/* ===== Type Exports for AI Infrastructure Tables ===== */

export type AiProvider = typeof aiProviders.$inferSelect;
export type InsertAiProvider = typeof aiProviders.$inferInsert;
export type AiModel = typeof aiModels.$inferSelect;
export type InsertAiModel = typeof aiModels.$inferInsert;
export type AiPromptTemplate = typeof aiPromptTemplates.$inferSelect;
export type InsertAiPromptTemplate = typeof aiPromptTemplates.$inferInsert;
export type AiPromptTemplateVersion =
  typeof aiPromptTemplateVersions.$inferSelect;
export type InsertAiPromptTemplateVersion =
  typeof aiPromptTemplateVersions.$inferInsert;
export type AiDocumentUpload = typeof aiDocumentUploads.$inferSelect;
export type InsertAiDocumentUpload = typeof aiDocumentUploads.$inferInsert;
export type AiAccessControl = typeof aiAccessControls.$inferSelect;
export type InsertAiAccessControl = typeof aiAccessControls.$inferInsert;
export type AiGovernanceLog = typeof aiGovernanceLogs.$inferSelect;
export type InsertAiGovernanceLog = typeof aiGovernanceLogs.$inferInsert;
export type AiResponseValidation =
  typeof aiResponseValidations.$inferSelect;
export type InsertAiResponseValidation =
  typeof aiResponseValidations.$inferInsert;

/* ===== AI Assessment Engine — Question Banks & Questions ===== */

export const aiAssessmentQuestionBanks = mysqlTable(
  "ai_assessment_question_banks",
  {
    id: int("id").autoincrement().primaryKey(),
    frameworkType: varchar("framework_type", { length: 32 }).notNull(), // 'CBE', 'CBET', 'UNIVERSITY'
    frameworkVersionId: int("framework_version_id"),
    competencyId: varchar("competency_id", { length: 64 }).notNull(),
    competencyCode: varchar("competency_code", { length: 64 }).notNull(),
    bankName: varchar("bank_name", { length: 200 }).notNull(),
    description: text("description"),
    questionCount: int("question_count").default(0).notNull(),
    difficultyDistribution: json("difficulty_distribution").default({}).notNull(), // {easy: n, medium: n, hard: n}
    isActive: boolean("is_active").default(true).notNull(),
    createdByOpenId: varchar("created_by_open_id", { length: 64 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    competencyIdx: index("ai_assessment_question_banks_competency_idx").on(
      table.competencyId
    ),
    frameworkIdx: index("ai_assessment_question_banks_framework_idx").on(
      table.frameworkType,
      table.frameworkVersionId
    ),
  })
);

export const aiAssessmentQuestions = mysqlTable(
  "ai_assessment_questions",
  {
    id: int("id").autoincrement().primaryKey(),
    bankId: int("bank_id").notNull(),
    questionCode: varchar("question_code", { length: 64 }).notNull(),
    questionType: varchar("question_type", { length: 32 }).notNull(), // 'multiple_choice', 'multiple_select', 'true_false', 'matching', 'fill_in_blanks', 'short_answer', 'structured', 'essay', 'numerical', 'case_study', 'scenario', 'practical', 'authentic'
    questionText: text("question_text").notNull(),
    options: json("options").default([]).notNull(), // For MCQ, multiple_select, matching
    correctAnswer: json("correct_answer").notNull(), // The correct answer(s)
    explanation: text("explanation"), // Explanation for the correct answer
    difficulty: varchar("difficulty", { length: 16 }).notNull(), // 'easy', 'medium', 'hard'
    bloomLevel: varchar("bloom_level", { length: 32 }), // 'remember', 'understand', 'apply', 'analyze', 'evaluate', 'create'
    points: int("points").default(1).notNull(),
    timeLimitSeconds: int("time_limit_seconds"), // Optional time limit per question
    learningOutcomeId: varchar("learning_outcome_id", { length: 64 }), // References CBE learning outcome or CBET unit outcome
    competencyId: varchar("competency_id", { length: 64 }), // References competency
    tags: json("tags").default([]).notNull(), // Tags for categorization
    isActive: boolean("is_active").default(true).notNull(),
    createdByOpenId: varchar("created_by_open_id", { length: 64 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    bankIdx: index("ai_assessment_questions_bank_idx").on(table.bankId),
    questionCodeUnique: uniqueIndex(
      "ai_assessment_questions_question_code_unique"
    ).on(table.bankId, table.questionCode),
    typeIdx: index("ai_assessment_questions_type_idx").on(table.questionType),
    difficultyIdx: index("ai_assessment_questions_difficulty_idx").on(
      table.difficulty
    ),
    competencyIdx: index("ai_assessment_questions_competency_idx").on(
      table.competencyId
    ),
  })
);

/* ===== AI Assessment Templates ===== */

export const aiAssessmentTemplates = mysqlTable(
  "ai_assessment_templates",
  {
    id: int("id").autoincrement().primaryKey(),
    frameworkType: varchar("framework_type", { length: 32 }).notNull(), // 'CBE', 'CBET', 'UNIVERSITY'
    frameworkVersionId: int("framework_version_id"),
    templateName: varchar("template_name", { length: 200 }).notNull(),
    templateDescription: text("template_description"),
    assessmentType: varchar("assessment_type", { length: 32 }).notNull(), // 'formative', 'summative', 'diagnostic', 'practice'
    questionTypes: json("question_types").default([]).notNull(), // Allowed question types
    questionCount: int("question_count").default(0).notNull(),
    totalPoints: int("total_points").default(0).notNull(),
    timeLimitMinutes: int("time_limit_minutes"), // Optional time limit
    passingScore: int("passing_score").default(0).notNull(),
    difficultyMix: json("difficulty_mix").default({}).notNull(), // {easy: n, medium: n, hard: n}
    isRandomized: boolean("is_randomized").default(false).notNull(), // Question order randomization
    isAdaptive: boolean("is_adaptive").default(false).notNull(), // Adaptive difficulty
    allowRetakes: boolean("allow_retakes").default(true).notNull(),
    maxAttempts: int("max_attempts").default(3).notNull(),
    instructions: text("instructions"), // Assessment instructions for learners
    isActive: boolean("is_active").default(true).notNull(),
    createdByOpenId: varchar("created_by_open_id", { length: 64 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    frameworkIdx: index("ai_assessment_templates_framework_idx").on(
      table.frameworkType,
      table.frameworkVersionId
    ),
    typeIdx: index("ai_assessment_templates_type_idx").on(table.assessmentType),
  })
);

/* ===== AI Assessment Instances ===== */

export const aiAssessmentInstances = mysqlTable(
  "ai_assessment_instances",
  {
    id: int("id").autoincrement().primaryKey(),
    templateId: int("template_id").notNull(),
    userOpenId: varchar("user_open_id", { length: 64 }).notNull(),
    courseSlug: varchar("course_slug", { length: 120 }),
    competencyId: varchar("competency_id", { length: 64 }),
    instanceName: varchar("instance_name", { length: 200 }).notNull(),
    status: varchar("status", { length: 32 }).default("draft").notNull(), // 'draft', 'active', 'submitted', 'graded', 'archived'
    totalPoints: int("total_points").default(0).notNull(),
    earnedPoints: int("earned_points").default(0).notNull(),
    percentageScore: int("percentage_score").default(0).notNull(),
    passed: boolean("passed").default(false).notNull(),
    timeLimitMinutes: int("time_limit_minutes"),
    startedAt: timestamp("started_at"),
    submittedAt: timestamp("submitted_at"),
    gradedAt: timestamp("graded_at"),
    attemptsUsed: int("attempts_used").default(0).notNull(),
    maxAttempts: int("max_attempts").default(3).notNull(),
    aiGenerated: boolean("is_ai_generated").default(true).notNull(),
    aiFeedback: text("ai_feedback"), // Overall AI feedback
    aiRecommendations: json("ai_recommendations").default([]).notNull(), // AI-generated recommendations
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    templateIdx: index("ai_assessment_instances_template_idx").on(
      table.templateId
    ),
    userIdx: index("ai_assessment_instances_user_idx").on(table.userOpenId),
    statusIdx: index("ai_assessment_instances_status_idx").on(table.status),
    competencyIdx: index("ai_assessment_instances_competency_idx").on(
      table.competencyId
    ),
  })
);

/* ===== AI Assessment Attempts (per question) ===== */

export const aiAssessmentAttempts = mysqlTable(
  "ai_assessment_attempts",
  {
    id: int("id").autoincrement().primaryKey(),
    instanceId: int("instance_id").notNull(),
    questionId: int("question_id").notNull(),
    questionCode: varchar("question_code", { length: 64 }).notNull(),
    questionType: varchar("question_type", { length: 32 }).notNull(),
    learnerAnswer: json("learner_answer").notNull(), // The learner's answer
    correctAnswer: json("correct_answer").notNull(), // The correct answer
    isCorrect: boolean("is_correct").default(false).notNull(),
    pointsEarned: int("points_earned").default(0).notNull(),
    pointsPossible: int("points_possible").default(1).notNull(),
    timeSpentSeconds: int("time_spent_seconds"),
    aiFeedback: text("ai_feedback"), // AI-generated feedback for this answer
    aiConfidence: int("ai_confidence"), // AI confidence in grading (0-100)
    attemptNumber: int("attempt_number").default(1).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    instanceIdx: index("ai_assessment_attempts_instance_idx").on(
      table.instanceId
    ),
    questionIdx: index("ai_assessment_attempts_question_idx").on(
      table.questionId
    ),
    instanceQuestionUnique: uniqueIndex(
      "ai_assessment_attempts_instance_question_unique"
    ).on(table.instanceId, table.questionId, table.attemptNumber),
  })
);

/* ===== AI Assessment Rubrics ===== */

export const aiAssessmentRubrics = mysqlTable(
  "ai_assessment_rubrics",
  {
    id: int("id").autoincrement().primaryKey(),
    frameworkType: varchar("framework_type", { length: 32 }).notNull(), // 'CBE', 'CBET', 'UNIVERSITY'
    frameworkVersionId: int("framework_version_id"),
    competencyId: varchar("competency_id", { length: 64 }).notNull(),
    rubricName: varchar("rubric_name", { length: 200 }).notNull(),
    rubricDescription: text("rubric_description"),
    totalPoints: int("total_points").default(0).notNull(),
    passingScore: int("passing_score").default(0).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdByOpenId: varchar("created_by_open_id", { length: 64 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    competencyIdx: index("ai_assessment_rubrics_competency_idx").on(
      table.competencyId
    ),
    frameworkIdx: index("ai_assessment_rubrics_framework_idx").on(
      table.frameworkType,
      table.frameworkVersionId
    ),
  })
);

/* ===== AI Assessment Rubric Criteria ===== */

export const aiAssessmentRubricCriteria = mysqlTable(
  "ai_assessment_rubric_criteria",
  {
    id: int("id").autoincrement().primaryKey(),
    rubricId: int("rubric_id").notNull(),
    criterionCode: varchar("criterion_code", { length: 64 }).notNull(),
    criterionName: varchar("criterion_name", { length: 200 }).notNull(),
    criterionDescription: text("criterion_description"),
    weight: int("weight").default(1).notNull(), // Weight in the overall rubric
    maxPoints: int("max_points").default(0).notNull(),
    position: int("position").default(0).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    rubricIdx: index("ai_assessment_rubric_criteria_rubric_idx").on(
      table.rubricId
    ),
    criterionCodeUnique: uniqueIndex(
      "ai_assessment_rubric_criteria_code_unique"
    ).on(table.rubricId, table.criterionCode),
  })
);

/* ===== AI Assessment Rubric Performance Levels ===== */

export const aiAssessmentRubricPerformanceLevels = mysqlTable(
  "ai_assessment_rubric_performance_levels",
  {
    id: int("id").autoincrement().primaryKey(),
    criterionId: int("criterion_id").notNull(),
    levelCode: varchar("level_code", { length: 32 }).notNull(), // 'novice', 'developing', 'proficient', 'advanced'
    levelName: varchar("level_name", { length: 100 }).notNull(),
    levelDescription: text("level_description").notNull(),
    minPoints: int("min_points").default(0).notNull(),
    maxPoints: int("max_points").default(0).notNull(),
    feedbackTemplate: text("feedback_template"), // Template for feedback at this level
    position: int("position").default(0).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    criterionIdx: index(
      "ai_assessment_rubric_performance_levels_criterion_idx"
    ).on(table.criterionId),
    levelCodeUnique: uniqueIndex(
      "ai_assessment_rubric_performance_levels_code_unique"
    ).on(table.criterionId, table.levelCode),
  })
);

/* ===== AI Adaptive Learning Paths ===== */

export const aiAdaptiveLearningPaths = mysqlTable(
  "ai_adaptive_learning_paths",
  {
    id: int("id").autoincrement().primaryKey(),
    userOpenId: varchar("user_open_id", { length: 64 }).notNull(),
    courseSlug: varchar("course_slug", { length: 120 }),
    competencyId: varchar("competency_id", { length: 64 }).notNull(),
    competencyCode: varchar("competency_code", { length: 64 }).notNull(),
    currentMasteryLevel: varchar("current_mastery_level", { length: 32 }).default("not_yet_understood").notNull(), // 'not_yet_understood', 'emerging', 'developing', 'proficient', 'advanced'
    currentScore: int("current_score").default(0).notNull(), // 0-100
    targetMasteryLevel: varchar("target_mastery_level", { length: 32 }).default("proficient").notNull(),
    confidenceScore: int("confidence_score").default(0).notNull(), // 0-100, AI confidence in mastery assessment
    attemptsCount: int("attempts_count").default(0).notNull(),
    lastAssessedAt: timestamp("last_assessed_at"),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    userCompetencyUnique: uniqueIndex(
      "ai_adaptive_learning_paths_user_competency_unique"
    ).on(table.userOpenId, table.competencyId),
    userIdx: index("ai_adaptive_learning_paths_user_idx").on(table.userOpenId),
    competencyIdx: index("ai_adaptive_learning_paths_competency_idx").on(
      table.competencyId
    ),
  })
);

/* ===== AI Remediation Recommendations ===== */

export const aiRemediationRecommendations = mysqlTable(
  "ai_remediation_recommendations",
  {
    id: int("id").autoincrement().primaryKey(),
    userOpenId: varchar("user_open_id", { length: 64 }).notNull(),
    competencyId: varchar("competency_id", { length: 64 }).notNull(),
    recommendationType: varchar("recommendation_type", { length: 32 }).notNull(), // 'explanation', 'lesson', 'practice', 'revision', 'guided_exercise', 'teacher_support'
    title: varchar("title", { length: 200 }).notNull(),
    description: text("description").notNull(),
    contentUrl: varchar("content_url", { length: 512 }), // URL to lesson/practice content
    contentType: varchar("content_type", { length: 32 }), // 'lesson', 'quiz', 'video', 'document', 'exercise'
    priority: int("priority").default(1).notNull(), // 1=highest, 5=lowest
    estimatedMinutes: int("estimated_minutes"), // Estimated time to complete
    isCompleted: boolean("is_completed").default(false).notNull(),
    completedAt: timestamp("completed_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    userCompetencyIdx: index(
      "ai_remediation_recommendations_user_competency_idx"
    ).on(table.userOpenId, table.competencyId),
    userIdx: index("ai_remediation_recommendations_user_idx").on(
      table.userOpenId
    ),
    typeIdx: index("ai_remediation_recommendations_type_idx").on(
      table.recommendationType
    ),
  })
);

/* ===== Type Exports for AI Assessment Engine Tables ===== */

export type AiAssessmentQuestionBank =
  typeof aiAssessmentQuestionBanks.$inferSelect;
export type InsertAiAssessmentQuestionBank =
  typeof aiAssessmentQuestionBanks.$inferInsert;
export type AiAssessmentQuestion =
  typeof aiAssessmentQuestions.$inferSelect;
export type InsertAiAssessmentQuestion =
  typeof aiAssessmentQuestions.$inferInsert;
export type AiAssessmentTemplate =
  typeof aiAssessmentTemplates.$inferSelect;
export type InsertAiAssessmentTemplate =
  typeof aiAssessmentTemplates.$inferInsert;
export type AiAssessmentInstance =
  typeof aiAssessmentInstances.$inferSelect;
export type InsertAiAssessmentInstance =
  typeof aiAssessmentInstances.$inferInsert;
export type AiAssessmentAttempt =
  typeof aiAssessmentAttempts.$inferSelect;
export type InsertAiAssessmentAttempt =
  typeof aiAssessmentAttempts.$inferInsert;
export type AiAssessmentRubric =
  typeof aiAssessmentRubrics.$inferSelect;
export type InsertAiAssessmentRubric =
  typeof aiAssessmentRubrics.$inferInsert;
export type AiAssessmentRubricCriterion =
  typeof aiAssessmentRubricCriteria.$inferSelect;
export type InsertAiAssessmentRubricCriterion =
  typeof aiAssessmentRubricCriteria.$inferInsert;
export type AiAssessmentRubricPerformanceLevel =
  typeof aiAssessmentRubricPerformanceLevels.$inferSelect;
export type InsertAiAssessmentRubricPerformanceLevel =
  typeof aiAssessmentRubricPerformanceLevels.$inferInsert;
export type AiAdaptiveLearningPath =
  typeof aiAdaptiveLearningPaths.$inferSelect;
export type InsertAiAdaptiveLearningPath =
  typeof aiAdaptiveLearningPaths.$inferInsert;
export type AiRemediationRecommendation =
  typeof aiRemediationRecommendations.$inferSelect;
export type InsertAiRemediationRecommendation =
  typeof aiRemediationRecommendations.$inferInsert;

/* ===== AI Teaching Intelligence Studio — Scheme of Work ===== */

export const aiTeachingSchemesOfWork = mysqlTable(
  "ai_teaching_schemes_of_work",
  {
    id: int("id").autoincrement().primaryKey(),
    institutionId: int("institution_id"),
    frameworkType: varchar("framework_type", { length: 32 }).notNull(), // 'CBE', 'CBET', 'UNIVERSITY'
    frameworkVersionId: int("framework_version_id"),
    countryId: int("country_id"),
    educationLevelId: int("education_level_id"),
    learningAreaId: int("learning_area_id"),
    seniorSchoolPathwayId: int("senior_school_pathway_id"),
    strandId: int("strand_id"),
    subStrandId: int("sub_strand_id"),
    competencyId: varchar("competency_id", { length: 64 }),
    schemeName: varchar("scheme_name", { length: 200 }).notNull(),
    academicYear: varchar("academic_year", { length: 16 }).notNull(),
    termOrSemester: varchar("term_or_semester", { length: 32 }).notNull(), // 'term_1', 'term_2', 'term_3', 'semester_1', 'semester_2', 'year'
    teachingWeeks: int("teaching_weeks").default(0).notNull(),
    lessonsPerWeek: int("lessons_per_week").default(0).notNull(),
    startDate: timestamp("start_date"),
    endDate: timestamp("end_date"),
    status: varchar("status", { length: 32 }).default("draft").notNull(), // 'draft', 'submitted', 'approved', 'published', 'archived'
    totalHours: int("total_hours").default(0).notNull(),
    isApproved: boolean("is_approved").default(false).notNull(),
    approvedByOpenId: varchar("approved_by_open_id", { length: 64 }),
    approvedAt: timestamp("approved_at"),
    createdByOpenId: varchar("created_by_open_id", { length: 64 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    frameworkIdx: index("ai_teaching_sow_framework_idx").on(
      table.frameworkType,
      table.frameworkVersionId
    ),
    competencyIdx: index("ai_teaching_sow_competency_idx").on(
      table.competencyId
    ),
    statusIdx: index("ai_teaching_sow_status_idx").on(table.status),
    userIdx: index("ai_teaching_sow_user_idx").on(table.createdByOpenId),
  })
);

export const aiTeachingSchemeWeeks = mysqlTable(
  "ai_teaching_scheme_weeks",
  {
    id: int("id").autoincrement().primaryKey(),
    schemeId: int("scheme_id").notNull(),
    weekNumber: int("week_number").notNull(),
    weekStartDate: timestamp("week_start_date"),
    weekEndDate: timestamp("week_end_date"),
    weekTitle: varchar("week_title", { length: 200 }),
    weeklyTheme: text("weekly_theme"),
    totalHours: int("total_hours").default(0).notNull(),
    isPublished: boolean("is_published").default(false).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    schemeIdx: index("ai_teaching_scheme_weeks_scheme_idx").on(table.schemeId),
    weekIdx: index("ai_teaching_scheme_weeks_week_idx").on(
      table.schemeId,
      table.weekNumber
    ),
  })
);

export const aiTeachingSchemeLessons = mysqlTable(
  "ai_teaching_scheme_lessons",
  {
    id: int("id").autoincrement().primaryKey(),
    weekId: int("week_id").notNull(),
    lessonNumber: int("lesson_number").notNull(),
    lessonTitle: varchar("lesson_title", { length: 200 }).notNull(),
    lessonObjectives: json("lesson_objectives").default([]).notNull(),
    learningOutcomeIds: json("learning_outcome_ids").default([]).notNull(),
    competencyIds: json("competency_ids").default([]).notNull(),
    strandIds: json("strand_ids").default([]).notNull(),
    subStrandIds: json("sub_strand_ids").default([]).notNull(),
    keyInquiryQuestions: json("key_inquiry_questions").default([]).notNull(),
    coreCompetencies: json("core_competencies").default([]).notNull(),
    values: json("values").default([]).notNull(),
    pcis: json("pcis").default([]).notNull(),
    learningExperiences: json("learning_experiences").default([]).notNull(),
    resources: json("resources").default([]).notNull(),
    assessment: text("assessment"),
    reflectionRemarks: text("reflection_remarks"),
    durationMinutes: int("duration_minutes").default(40).notNull(),
    isPublished: boolean("is_published").default(false).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    weekIdx: index("ai_teaching_scheme_lessons_week_idx").on(table.weekId),
    lessonIdx: index("ai_teaching_scheme_lessons_lesson_idx").on(
      table.weekId,
      table.lessonNumber
    ),
  })
);

/* ===== AI Teaching Lesson Plans ===== */

export const aiTeachingLessonPlans = mysqlTable(
  "ai_teaching_lesson_plans",
  {
    id: int("id").autoincrement().primaryKey(),
    schemeWeekId: int("scheme_week_id"),
    schemeLessonId: int("scheme_lesson_id"),
    frameworkType: varchar("framework_type", { length: 32 }).notNull(),
    frameworkVersionId: int("framework_version_id"),
    competencyId: varchar("competency_id", { length: 64 }),
    lessonTitle: varchar("lesson_title", { length: 200 }).notNull(),
    lessonDescription: text("lesson_description"),
    gradeOrLevel: varchar("grade_or_level", { length: 32 }),
    subjectOrLearningArea: varchar("subject_or_learning_area", { length: 120 }),
    durationMinutes: int("duration_minutes").default(40).notNull(),
    teachingMethodology: varchar("teaching_methodology", { length: 64 }), // 'inquiry_based', 'project_based', 'experiential', 'collaborative', 'direct_instruction'
    prerequisiteKnowledge: text("prerequisite_knowledge"),
    lessonObjectives: json("lesson_objectives").default([]).notNull(),
    learningOutcomeIds: json("learning_outcome_ids").default([]).notNull(),
    introduction: text("introduction"),
    lessonDevelopment: json("lesson_development").default([]).notNull(),
    teacherActivities: json("teacher_activities").default([]).notNull(),
    learnerActivities: json("learner_activities").default([]).notNull(),
    learningResources: json("learning_resources").default([]).notNull(),
    differentiatedInstruction: json("differentiated_instruction").default([]).notNull(),
    assessment: text("assessment"),
    reflection: text("reflection"),
    followUpActivities: text("follow_up_activities"),
    isEditable: boolean("is_editable").default(true).notNull(),
    isPublished: boolean("is_published").default(false).notNull(),
    createdByOpenId: varchar("created_by_open_id", { length: 64 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    schemeWeekIdx: index("ai_teaching_lesson_plans_week_idx").on(
      table.schemeWeekId
    ),
    schemeLessonIdx: index("ai_teaching_lesson_plans_scheme_lesson_idx").on(
      table.schemeLessonId
    ),
    competencyIdx: index("ai_teaching_lesson_plans_competency_idx").on(
      table.competencyId
    ),
  })
);

/* ===== AI Teaching Resources ===== */

export const aiTeachingResources = mysqlTable(
  "ai_teaching_resources",
  {
    id: int("id").autoincrement().primaryKey(),
    lessonPlanId: int("lesson_plan_id"),
    frameworkType: varchar("framework_type", { length: 32 }).notNull(),
    competencyId: varchar("competency_id", { length: 64 }),
    resourceTitle: varchar("resource_title", { length: 200 }).notNull(),
    resourceType: varchar("resource_type", { length: 32 }).notNull(), // 'teacher_notes', 'learner_notes', 'worksheet', 'practical_activity', 'demonstration', 'case_study', 'group_activity', 'discussion_prompt', 'slides', 'handout', 'homework', 'revision_material'
    resourceContent: json("resource_content").default({}).notNull(),
    fileUrl: varchar("file_url", { length: 512 }),
    fileType: varchar("file_type", { length: 32 }),
    fileSize: int("file_size"),
    targetAudience: varchar("target_audience", { length: 32 }).default("teacher").notNull(), // 'teacher', 'learner', 'both'
    difficultyLevel: varchar("difficulty_level", { length: 32 }).default("medium").notNull(),
    estimatedMinutes: int("estimated_minutes"),
    isEditable: boolean("is_editable").default(true).notNull(),
    isPublished: boolean("is_published").default(false).notNull(),
    createdByOpenId: varchar("created_by_open_id", { length: 64 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    lessonPlanIdx: index("ai_teaching_resources_lesson_plan_idx").on(
      table.lessonPlanId
    ),
    competencyIdx: index("ai_teaching_resources_competency_idx").on(
      table.competencyId
    ),
    typeIdx: index("ai_teaching_resources_type_idx").on(table.resourceType),
  })
);

/* ===== AI Authentic Assessment Studio ===== */

export const aiAuthenticAssessments = mysqlTable(
  "ai_authentic_assessments",
  {
    id: int("id").autoincrement().primaryKey(),
    frameworkType: varchar("framework_type", { length: 32 }).notNull(),
    frameworkVersionId: int("framework_version_id"),
    competencyId: varchar("competency_id", { length: 64 }),
    competencyCode: varchar("competency_code", { length: 64 }),
    assessmentTitle: varchar("assessment_title", { length: 200 }).notNull(),
    assessmentType: varchar("assessment_type", { length: 32 }).notNull(), // 'project', 'portfolio', 'practical_demonstration', 'observation', 'oral_presentation', 'case_study', 'research_investigation', 'collaborative_assignment', 'product_based', 'fieldwork', 'workplace_simulation', 'capstone_project'
    assessmentDescription: text("assessment_description"),
    learningOutcomeIds: json("learning_outcome_ids").default([]).notNull(),
    competencyIds: json("competency_ids").default([]).notNull(),
    taskInstructions: text("task_instructions").notNull(),
    resourcesRequired: json("resources_required").default([]).notNull(),
    durationMinutes: int("duration_minutes").default(60).notNull(),
    totalPoints: int("total_points").default(0).notNull(),
    passingScore: int("passing_score").default(0).notNull(),
    isGroupWork: boolean("is_group_work").default(false).notNull(),
    maxGroupSize: int("max_group_size"),
    isPublished: boolean("is_published").default(false).notNull(),
    createdByOpenId: varchar("created_by_open_id", { length: 64 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    competencyIdx: index("ai_authentic_assessments_competency_idx").on(
      table.competencyId
    ),
    typeIdx: index("ai_authentic_assessments_type_idx").on(table.assessmentType),
  })
);

export const aiAuthenticAssessmentSubmissions = mysqlTable(
  "ai_authentic_assessment_submissions",
  {
    id: int("id").autoincrement().primaryKey(),
    assessmentId: int("assessment_id").notNull(),
    userOpenId: varchar("user_open_id", { length: 64 }).notNull(),
    submissionContent: json("submission_content").default({}).notNull(),
    fileUrls: json("file_urls").default([]).notNull(),
    score: int("score"),
    maxScore: int("max_score"),
    percentageScore: int("percentage_score"),
    aiFeedback: text("ai_feedback"),
    aiConfidence: int("ai_confidence"),
    status: varchar("status", { length: 32 }).default("submitted").notNull(), // 'submitted', 'graded', 'archived'
    submittedAt: timestamp("submitted_at"),
    gradedAt: timestamp("graded_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    assessmentIdx: index("ai_authentic_assessment_submissions_assessment_idx").on(
      table.assessmentId
    ),
    userIdx: index("ai_authentic_assessment_submissions_user_idx").on(
      table.userOpenId
    ),
  })
);

/* ===== AI Assessment Analysis ===== */

export const aiAssessmentAnalysis = mysqlTable(
  "ai_teaching_assessment_analysis",
  {
    id: int("id").autoincrement().primaryKey(),
    assessmentId: int("assessment_id"),
    userOpenId: varchar("user_open_id", { length: 64 }), // learner
    courseSlug: varchar("course_slug", { length: 120 }),
    competencyId: varchar("competency_id", { length: 64 }),
    analysisType: varchar("analysis_type", { length: 32 }).notNull(), // 'individual', 'class', 'competency', 'assessment', 'termly'
    analysisData: json("analysis_data").notNull(),
    commonMisconceptions: json("common_misconceptions").default([]).notNull(),
    areasRequiringReteaching: json("areas_requiring_reteaching").default([]).notNull(),
    learnersNeedingSupport: json("learners_needing_support").default([]).notNull(),
    recommendations: json("recommendations").default([]).notNull(),
    generatedAt: timestamp("generated_at").defaultNow().notNull(),
    isAdvisory: boolean("is_advisory").default(true).notNull(),
  },
  table => ({
    assessmentIdx: index("ai_teaching_assessment_analysis_assessment_idx").on(
      table.assessmentId
    ),
    userIdx: index("ai_teaching_assessment_analysis_user_idx").on(
      table.userOpenId
    ),
    competencyIdx: index("ai_teaching_assessment_analysis_competency_idx").on(
      table.competencyId
    ),
  })
);

/* ===== AI Teaching Reports ===== */

export const aiTeachingReports = mysqlTable(
  "ai_teaching_reports",
  {
    id: int("id").autoincrement().primaryKey(),
    reportType: varchar("report_type", { length: 32 }).notNull(), // 'individual', 'class', 'learning_area', 'termly', 'institutional'
    courseSlug: varchar("course_slug", { length: 120 }),
    competencyId: varchar("competency_id", { length: 64 }),
    reportTitle: varchar("report_title", { length: 200 }).notNull(),
    reportContent: json("report_content").default({}).notNull(),
    generatedByOpenId: varchar("generated_by_open_id", { length: 64 }).notNull(),
    generatedAt: timestamp("generated_at").defaultNow().notNull(),
    isApproved: boolean("is_approved").default(false).notNull(),
    approvedByOpenId: varchar("approved_by_open_id", { length: 64 }),
    approvedAt: timestamp("approved_at"),
    fileUrl: varchar("file_url", { length: 512 }),
    fileType: varchar("file_type", { length: 32 }), // 'pdf', 'docx', 'xlsx'
  },
  table => ({
    reportTypeIdx: index("ai_teaching_reports_type_idx").on(table.reportType),
    userIdx: index("ai_teaching_reports_user_idx").on(table.generatedByOpenId),
  })
);

/* ===== Type Exports for AI Teaching Intelligence Studio Tables ===== */

export type AiTeachingSchemeOfWork =
  typeof aiTeachingSchemesOfWork.$inferSelect;
export type InsertAiTeachingSchemeOfWork =
  typeof aiTeachingSchemesOfWork.$inferInsert;
export type AiTeachingSchemeWeek =
  typeof aiTeachingSchemeWeeks.$inferSelect;
export type InsertAiTeachingSchemeWeek =
  typeof aiTeachingSchemeWeeks.$inferInsert;
export type AiTeachingSchemeLesson =
  typeof aiTeachingSchemeLessons.$inferSelect;
export type InsertAiTeachingSchemeLesson =
  typeof aiTeachingSchemeLessons.$inferInsert;
export type AiTeachingLessonPlan =
  typeof aiTeachingLessonPlans.$inferSelect;
export type InsertAiTeachingLessonPlan =
  typeof aiTeachingLessonPlans.$inferInsert;
export type AiTeachingResource =
  typeof aiTeachingResources.$inferSelect;
export type InsertAiTeachingResource =
  typeof aiTeachingResources.$inferInsert;
export type AiAuthenticAssessment =
  typeof aiAuthenticAssessments.$inferSelect;
export type InsertAiAuthenticAssessment =
  typeof aiAuthenticAssessments.$inferInsert;
export type AiAuthenticAssessmentSubmission =
  typeof aiAuthenticAssessmentSubmissions.$inferSelect;
export type InsertAiAuthenticAssessmentSubmission =
  typeof aiAuthenticAssessmentSubmissions.$inferInsert;
export type AiTeachingAssessmentAnalysis =
  typeof aiAssessmentAnalysis.$inferSelect;
export type InsertAiTeachingAssessmentAnalysis =
  typeof aiAssessmentAnalysis.$inferInsert;
export type AiTeachingReport =
  typeof aiTeachingReports.$inferSelect;
export type InsertAiTeachingReport =
  typeof aiTeachingReports.$inferInsert;

/* ------------------------------------------------------------------
 * AI Course Creation & Commercialization Studio (Prompt 8)
 * Additive tables only; existing LMS tables are NOT modified.
 * ------------------------------------------------------------------ */

/* Course creation projects — wizard data, workflow stage, status */
export const aiCourseCreationProjects = mysqlTable(
  "ai_course_creation_projects",
  {
    id: int("id").autoincrement().primaryKey(),
    creatorOpenId: varchar("creator_open_id", { length: 64 }).notNull(),
    institutionId: int("institution_id"),
    courseTitle: varchar("course_title", { length: 200 }).notNull(),
    subtitle: varchar("subtitle", { length: 300 }),
    description: text("description"),
    subject: varchar("subject", { length: 120 }).notNull(),
    targetAudience: varchar("target_audience", { length: 200 }).notNull(),
    educationLevel: varchar("education_level", { length: 64 }).notNull(),
    country: varchar("country", { length: 64 }),
    curriculumFramework: varchar("curriculum_framework", { length: 32 }), // 'CBE', 'CBET', 'UNIVERSITY', 'PROFESSIONAL', null
    frameworkVersionId: int("framework_version_id"),
    learningObjectives: json("learning_objectives").default([]).notNull(),
    expectedOutcomes: json("expected_outcomes").default([]).notNull(),
    durationWeeks: int("duration_weeks").default(8).notNull(),
    numModules: int("num_modules").default(1).notNull(),
    lessonsPerModule: int("lessons_per_module").default(1).notNull(),
    deliveryFormat: varchar("delivery_format", { length: 32 }).default("online").notNull(),
    assessmentRequirements: json("assessment_requirements").default([]).notNull(),
    certificateRequirements: json("certificate_requirements").default([]).notNull(),
    prerequisites: json("prerequisites").default([]).notNull(),
    // Workflow stage: 'brief', 'structure', 'lessons', 'quality_review', 'human_editing', 'approval', 'commercial_packaging', 'published'
    workflowStage: varchar("workflow_stage", { length: 32 }).default("brief").notNull(),
    status: varchar("status", { length: 32 }).default("draft").notNull(), // 'draft', 'submitted', 'approved', 'published', 'archived'
    isCommercial: boolean("is_commercial").default(false).notNull(),
    courseSlug: varchar("course_slug", { length: 120 }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    creatorIdx: index("ai_course_projects_creator_idx").on(table.creatorOpenId),
    stageIdx: index("ai_course_projects_stage_idx").on(table.workflowStage),
    statusIdx: index("ai_course_projects_status_idx").on(table.status),
    slugIdx: index("ai_course_projects_slug_idx").on(table.courseSlug),
  })
);

/* Course modules within a project */
export const aiCourseCreationModules = mysqlTable(
  "ai_course_creation_modules",
  {
    id: int("id").autoincrement().primaryKey(),
    projectId: int("project_id").notNull(),
    moduleNumber: int("module_number").notNull(),
    title: varchar("title", { length: 200 }).notNull(),
    description: text("description"),
    learningOutcomes: json("learning_outcomes").default([]).notNull(),
    estimatedHours: int("estimated_hours").default(0).notNull(),
    position: int("position").default(0).notNull(),
    isAiGenerated: boolean("is_ai_generated").default(false).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    projectIdx: index("ai_course_modules_project_idx").on(table.projectId),
    modulePositionIdx: index("ai_course_modules_position_idx").on(
      table.projectId,
      table.position
    ),
  })
);

/* Course lessons within a module */
export const aiCourseCreationLessons = mysqlTable(
  "ai_course_creation_lessons",
  {
    id: int("id").autoincrement().primaryKey(),
    moduleId: int("module_id").notNull(),
    lessonNumber: int("lesson_number").notNull(),
    title: varchar("title", { length: 200 }).notNull(),
    summary: text("summary"),
    learningOutcomes: json("learning_outcomes").default([]).notNull(),
    durationMinutes: int("duration_minutes").default(30).notNull(),
    position: int("position").default(0).notNull(),
    isAiGenerated: boolean("is_ai_generated").default(false).notNull(),
    isEditable: boolean("is_editable").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    moduleIdx: index("ai_course_lessons_module_idx").on(table.moduleId),
    lessonPositionIdx: index("ai_course_lessons_position_idx").on(
      table.moduleId,
      table.position
    ),
  })
);

/* Detailed lesson content */
export const aiCourseCreationContent = mysqlTable(
  "ai_course_creation_content",
  {
    id: int("id").autoincrement().primaryKey(),
    lessonId: int("lesson_id").notNull(),
    contentType: varchar("content_type", { length: 32 }).notNull(), // 'introduction', 'development', 'examples', 'case_studies', 'activities', 'practical_exercises', 'quizzes', 'assignments', 'projects', 'capstone', 'summary'
    title: varchar("title", { length: 200 }),
    body: text("body").notNull(),
    examples: json("examples").default([]).notNull(),
    caseStudies: json("case_studies").default([]).notNull(),
    activities: json("activities").default([]).notNull(),
    practicalExercises: json("practical_exercises").default([]).notNull(),
    quizzes: json("quizzes").default([]).notNull(),
    assignments: json("assignments").default([]).notNull(),
    projects: json("projects").default([]).notNull(),
    capstoneAssessment: json("capstone_assessment").default({}).notNull(),
    certificationCriteria: json("certification_criteria").default([]).notNull(),
    isEditable: boolean("is_editable").default(true).notNull(),
    position: int("position").default(0).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    lessonIdx: index("ai_course_content_lesson_idx").on(table.lessonId),
    contentTypeIdx: index("ai_course_content_type_idx").on(table.contentType),
  })
);

/* Learning material generation */
export const aiCourseLearningMaterials = mysqlTable(
  "ai_course_learning_materials",
  {
    id: int("id").autoincrement().primaryKey(),
    projectId: int("project_id").notNull(),
    moduleId: int("module_id"),
    lessonId: int("lesson_id"),
    materialType: varchar("material_type", { length: 32 }).notNull(), // 'learner_guide', 'instructor_guide', 'slides', 'workbook', 'notes', 'worksheet', 'case_study', 'flashcards', 'video_script', 'audio_script', 'practical_project'
    title: varchar("title", { length: 200 }).notNull(),
    content: json("content").default({}).notNull(),
    fileUrl: varchar("file_url", { length: 512 }),
    fileType: varchar("file_type", { length: 32 }),
    targetAudience: varchar("target_audience", { length: 32 }).default("learner").notNull(), // 'learner', 'instructor', 'both'
    isEditable: boolean("is_editable").default(true).notNull(),
    isPublished: boolean("is_published").default(false).notNull(),
    createdByOpenId: varchar("created_by_open_id", { length: 64 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    projectIdx: index("ai_course_materials_project_idx").on(table.projectId),
    moduleIdx: index("ai_course_materials_module_idx").on(table.moduleId),
    lessonIdx: index("ai_course_materials_lesson_idx").on(table.lessonId),
    typeIdx: index("ai_course_materials_type_idx").on(table.materialType),
  })
);

/* Course quality assurance reviews */
export const aiCourseQualityReviews = mysqlTable(
  "ai_course_quality_reviews",
  {
    id: int("id").autoincrement().primaryKey(),
    projectId: int("project_id").notNull(),
    reviewerOpenId: varchar("reviewer_open_id", { length: 64 }),
    reviewType: varchar("review_type", { length: 32 }).default("ai").notNull(), // 'ai', 'human'
    overallScore: int("overall_score").default(0).notNull(), // 0-100
    outcomeAlignment: int("outcome_alignment").default(0).notNull(),
    completeness: int("completeness").default(0).notNull(),
    accuracy: int("accuracy").default(0).notNull(),
    readability: int("readability").default(0).notNull(),
    contentConsistency: int("content_consistency").default(0).notNull(),
    lessonProgression: int("lesson_progression").default(0).notNull(),
    assessmentAlignment: int("assessment_alignment").default(0).notNull(),
    duplicationScore: int("duplication_score").default(0).notNull(),
    sourceQuality: int("source_quality").default(0).notNull(),
    citationQuality: int("citation_quality").default(0).notNull(),
    practicalRelevance: int("practical_relevance").default(0).notNull(),
    strengths: json("strengths").default([]).notNull(),
    weaknesses: json("weaknesses").default([]).notNull(),
    recommendations: json("recommendations").default([]).notNull(),
    requiredChanges: json("required_changes").default([]).notNull(),
    isEditable: boolean("is_editable").default(true).notNull(),
    status: varchar("status", { length: 32 }).default("draft").notNull(), // 'draft', 'submitted', 'approved', 'rejected'
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    projectIdx: index("ai_course_quality_project_idx").on(table.projectId),
    reviewerIdx: index("ai_course_quality_reviewer_idx").on(table.reviewerOpenId),
    statusIdx: index("ai_course_quality_status_idx").on(table.status),
  })
);

/* Course commercial settings */
export const aiCourseCommercialSettings = mysqlTable(
  "ai_course_commercial_settings",
  {
    id: int("id").autoincrement().primaryKey(),
    projectId: int("project_id").notNull(),
    price: int("price").default(0).notNull(),
    currency: varchar("currency", { length: 3 }).default("KES").notNull(),
    promotionalPrice: int("promotional_price"),
    couponCode: varchar("coupon_code", { length: 50 }),
    couponDiscountPercent: int("coupon_discount_percent"),
    couponValidUntil: timestamp("coupon_valid_until"),
    freePreview: boolean("free_preview").default(false).notNull(),
    freePreviewLessons: int("free_preview_lessons").default(0).notNull(),
    accessDurationDays: int("access_duration_days"),
    subscriptionEligible: boolean("subscription_eligible").default(false).notNull(),
    certificateEligible: boolean("certificate_eligible").default(false).notNull(),
    visibility: varchar("visibility", { length: 32 }).default("public").notNull(), // 'public', 'private', 'institution', 'hidden'
    salesPageContent: json("sales_page_content").default({}).notNull(),
    marketingCopy: json("marketing_copy").default({}).notNull(),
    seoMetadata: json("seo_metadata").default({}).notNull(),
    faqContent: json("faq_content").default([]).notNull(),
    emailCampaignDrafts: json("email_campaign_drafts").default([]).notNull(),
    previewLessonIds: json("preview_lesson_ids").default([]).notNull(),
    createdByOpenId: varchar("created_by_open_id", { length: 64 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    projectIdx: index("ai_course_commercial_project_idx").on(table.projectId),
    uniqueProject: uniqueIndex("ai_course_commercial_project_unique").on(
      table.projectId
    ),
  })
);

/* Course publishing and version control */
export const aiCoursePublishing = mysqlTable(
  "ai_course_publishing",
  {
    id: int("id").autoincrement().primaryKey(),
    projectId: int("project_id").notNull(),
    catalogItemId: int("catalog_item_id"), // references existing catalog_items
    courseSlug: varchar("course_slug", { length: 120 }).notNull(),
    version: varchar("version", { length: 32 }).notNull(), // '1.0', '1.1', '2.0', etc.
    isActive: boolean("is_active").default(false).notNull(),
    isPublished: boolean("is_published").default(false).notNull(),
    publishedByOpenId: varchar("published_by_open_id", { length: 64 }),
    publishedAt: timestamp("published_at"),
    approvedByOpenId: varchar("approved_by_open_id", { length: 64 }),
    approvedAt: timestamp("approved_at"),
    publishNotes: text("publish_notes"),
    contentSnapshot: json("content_snapshot"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    projectIdx: index("ai_course_publishing_project_idx").on(table.projectId),
    slugIdx: index("ai_course_publishing_slug_idx").on(table.courseSlug),
    versionUnique: uniqueIndex(
      "ai_course_publishing_project_version_unique"
    ).on(table.projectId, table.version),
  })
);

/* Course versions — maintain history, never silently change published content */
export const aiCourseVersions = mysqlTable(
  "ai_course_versions",
  {
    id: int("id").autoincrement().primaryKey(),
    publishingId: int("publishing_id").notNull(),
    version: varchar("version", { length: 32 }).notNull(),
    changeSummary: text("change_summary"),
    changedByOpenId: varchar("changed_by_open_id", { length: 64 }).notNull(),
    changedAt: timestamp("changed_at").defaultNow().notNull(),
    contentSnapshot: json("content_snapshot"),
    isFrozen: boolean("is_frozen").default(false).notNull(), // true = published version, cannot be modified
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  table => ({
    publishingIdx: index("ai_course_versions_publishing_idx").on(
      table.publishingId
    ),
    versionUnique: uniqueIndex(
      "ai_course_versions_publishing_version_unique"
    ).on(table.publishingId, table.version),
  })
);

/* Course analytics */
export const aiCourseAnalytics = mysqlTable(
  "ai_course_analytics",
  {
    id: int("id").autoincrement().primaryKey(),
    projectId: int("project_id").notNull(),
    courseSlug: varchar("course_slug", { length: 120 }).notNull(),
    date: timestamp("date").defaultNow().notNull(),
    courseViews: int("course_views").default(0).notNull(),
    enrolments: int("enrolments").default(0).notNull(),
    paidEnrolments: int("paid_enrolments").default(0).notNull(),
    grossRevenue: int("gross_revenue").default(0).notNull(), // in currency minor units
    discounts: int("discounts").default(0).notNull(),
    refunds: int("refunds").default(0).notNull(),
    fees: int("fees").default(0).notNull(),
    netRevenue: int("net_revenue").default(0).notNull(),
    completionRate: int("completion_rate").default(0).notNull(), // 0-100
    learnerFeedback: json("learner_feedback").default([]).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    projectIdx: index("ai_course_analytics_project_idx").on(table.projectId),
    slugDateIdx: index("ai_course_analytics_slug_date_idx").on(
      table.courseSlug,
      table.date
    ),
  })
);

/* ===== Type Exports for AI Course Creation & Commercialization Tables ===== */

export type AiCourseCreationProject =
  typeof aiCourseCreationProjects.$inferSelect;
export type InsertAiCourseCreationProject =
  typeof aiCourseCreationProjects.$inferInsert;
export type AiCourseCreationModule =
  typeof aiCourseCreationModules.$inferSelect;
export type InsertAiCourseCreationModule =
  typeof aiCourseCreationModules.$inferInsert;
export type AiCourseCreationLesson =
  typeof aiCourseCreationLessons.$inferSelect;
export type InsertAiCourseCreationLesson =
  typeof aiCourseCreationLessons.$inferInsert;
export type AiCourseCreationContent =
  typeof aiCourseCreationContent.$inferSelect;
export type InsertAiCourseCreationContent =
  typeof aiCourseCreationContent.$inferInsert;
export type AiCourseLearningMaterial =
  typeof aiCourseLearningMaterials.$inferSelect;
export type InsertAiCourseLearningMaterial =
  typeof aiCourseLearningMaterials.$inferInsert;
export type AiCourseQualityReview =
  typeof aiCourseQualityReviews.$inferSelect;
export type InsertAiCourseQualityReview =
  typeof aiCourseQualityReviews.$inferInsert;
export type AiCourseCommercialSetting =
  typeof aiCourseCommercialSettings.$inferSelect;
export type InsertAiCourseCommercialSetting =
  typeof aiCourseCommercialSettings.$inferInsert;
export type AiCoursePublishing =
  typeof aiCoursePublishing.$inferSelect;
export type InsertAiCoursePublishing =
  typeof aiCoursePublishing.$inferInsert;
export type AiCourseVersion =
  typeof aiCourseVersions.$inferSelect;
export type InsertAiCourseVersion =
  typeof aiCourseVersions.$inferInsert;
export type AiCourseAnalytics =
  typeof aiCourseAnalytics.$inferSelect;
export type InsertAiCourseAnalytics =
  typeof aiCourseAnalytics.$inferInsert;

/* Schema contract: "recommendationAnswers" "courseSavedCourses" */

/* ------------------------------------------------------------------
 * AI Pathway & Tertiary Course Guidance (Prompt 9)
 * Additive tables only; existing LMS tables are NOT modified.
 * CareerPath, UniPath, and Psychometrics are protected — this module
 * consumes their data through read-only interfaces only.
 * ------------------------------------------------------------------ */

/* Learner profile for pathway guidance */
export const aiPathwayProfiles = mysqlTable(
  "ai_pathway_profiles",
  {
    id: int("id").autoincrement().primaryKey(),
    userOpenId: varchar("user_open_id", { length: 64 }).notNull(),
    institutionId: int("institution_id"),
    currentLevel: varchar("current_level", { length: 32 }).notNull(), // 'GRADE_7', 'GRADE_8', 'GRADE_9', 'FORM_4', 'SENIOR_SCHOOL_COMPLETE'
    transitionType: varchar("transition_type", { length: 32 }).notNull(), // 'junior_to_senior', 'senior_to_tertiary'
    academicPerformance: json("academic_performance").default({}).notNull(), // grade 7-9 results, subject scores, trends
    subjectResults: json("subject_results").default({}).notNull(), // per-subject grades
    assessmentTrends: json("assessment_trends").default([]).notNull(), // trend data over time
    practicalProjectPerformance: json("practical_project_performance").default([]).notNull(),
    cbeCompetencyEvidence: json("cbe_competency_evidence").default([]).notNull(), // competency records from AI Tutor
    psychometricInsights: json("psychometric_insights").default({}).notNull(), // read-only from Psychometrics module
    learningInterests: json("learning_interests").default([]).notNull(),
    careerAspirations: json("career_aspirations").default([]).notNull(),
    learnerPreferences: json("learner_preferences").default({}).notNull(),
    seniorSchoolPathway: varchar("senior_school_pathway", { length: 32 }), // 'STEM', 'SOCIAL_SCIENCES', 'ARTS_SPORTS_SCIENCE'
    subjectsStudied: json("subjects_studied").default([]).notNull(),
    academicGrades: json("academic_grades").default({}).notNull(),
    competencyProfile: json("competency_profile").default({}).notNull(),
    institutionPreferences: json("institution_preferences").default([]).notNull(),
    profileComplete: boolean("profile_complete").default(false).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    userIdx: index("ai_pathway_profiles_user_idx").on(table.userOpenId),
    transitionIdx: index("ai_pathway_profiles_transition_idx").on(table.transitionType),
    levelIdx: index("ai_pathway_profiles_level_idx").on(table.currentLevel),
  })
);

/* Senior School Pathways (STEM, Social Sciences, Arts & Sports Science) */
export const aiSeniorSchoolPathways = mysqlTable(
  "ai_senior_school_pathways",
  {
    id: int("id").autoincrement().primaryKey(),
    pathwayCode: varchar("pathway_code", { length: 16 }).notNull().unique(), // 'STEM', 'SOCIAL_SCIENCES', 'ARTS_SPORTS_SCIENCE'
    pathwayName: varchar("pathway_name", { length: 120 }).notNull(),
    description: text("description"),
    focusAreas: json("focus_areas").default([]).notNull(),
    coreSubjects: json("core_subjects").default([]).notNull(),
    optionalSubjects: json("optional_subjects").default([]).notNull(),
    entryRequirements: json("entry_requirements").default({}).notNull(),
    careerDirections: json("career_directions").default([]).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdByOpenId: varchar("created_by_open_id", { length: 64 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    codeUnique: uniqueIndex("ai_senior_school_pathways_code_unique").on(
      table.pathwayCode
    ),
  })
);

/* Pathway Recommendations (Junior to Senior School Transition) */
export const aiPathwayRecommendations = mysqlTable(
  "ai_pathway_recommendations",
  {
    id: int("id").autoincrement().primaryKey(),
    profileId: int("profile_id").notNull(),
    userOpenId: varchar("user_open_id", { length: 64 }).notNull(),
    recommendedPathway: varchar("recommended_pathway", { length: 32 }), // 'STEM', 'SOCIAL_SCIENCES', 'ARTS_SPORTS_SCIENCE'
    alternativePathways: json("alternative_pathways").default([]).notNull(),
    suitabilityExplanations: json("suitability_explanations").default([]).notNull(),
    subjectCombinations: json("subject_combinations").default([]).notNull(),
    preparationRecommendations: json("preparation_recommendations").default([]).notNull(),
    careerDirections: json("career_directions").default([]).notNull(),
    evaluationCriteria: json("evaluation_criteria").default({}).notNull(), // academic performance, competencies, psychometric, interests, aspirations
    confidenceScore: int("confidence_score").default(0).notNull(), // 0-100
    isSingleScoreBasis: boolean("is_single_score_basis").default(false).notNull(), // must be false per requirements
    reportId: int("report_id"), // references ai_guidance_reports
    status: varchar("status", { length: 32 }).default("draft").notNull(), // 'draft', 'submitted', 'accepted', 'archived'
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    profileIdx: index("ai_pathway_recommendations_profile_idx").on(table.profileId),
    userIdx: index("ai_pathway_recommendations_user_idx").on(table.userOpenId),
    pathwayIdx: index("ai_pathway_recommendations_pathway_idx").on(
      table.recommendedPathway
    ),
    statusIdx: index("ai_pathway_recommendations_status_idx").on(table.status),
  })
);

/* Tertiary Institutions (KUCCPS, universities, TVETA, TVET CDACC, professional bodies) */
export const aiTertiaryInstitutions = mysqlTable(
  "ai_tertiary_institutions",
  {
    id: int("id").autoincrement().primaryKey(),
    institutionCode: varchar("institution_code", { length: 32 }).notNull().unique(),
    institutionName: varchar("institution_name", { length: 200 }).notNull(),
    institutionType: varchar("institution_type", { length: 32 }).notNull(), // 'UNIVERSITY', 'TVET_COLLEGE', 'TVET_VTC', 'PROFESSIONAL_BODY'
    country: varchar("country", { length: 64 }).default("Kenya").notNull(),
    county: varchar("county", { length: 64 }),
    accreditationBody: varchar("accreditation_body", { length: 120 }), // 'KUCCPS', 'TVETA', 'TVET CDACC', 'CUE', professional body
    isAccredited: boolean("is_accredited").default(false).notNull(),
    accreditationNumber: varchar("accreditation_number", { length: 100 }),
    programmesOffered: json("programmes_offered").default([]).notNull(),
    contactInfo: json("contact_info").default({}).notNull(),
    websiteUrl: varchar("website_url", { length: 512 }),
    isVerified: boolean("is_verified").default(false).notNull(), // verified against official sources
    sourceUrl: varchar("source_url", { length: 512 }), // official document URL
    createdByOpenId: varchar("created_by_open_id", { length: 64 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    typeIdx: index("ai_tertiary_institutions_type_idx").on(table.institutionType),
    accreditedIdx: index("ai_tertiary_institutions_accredited_idx").on(
      table.isAccredited
    ),
    verifiedIdx: index("ai_tertiary_institutions_verified_idx").on(
      table.isVerified
    ),
  })
);

/* Tertiary Programmes (degrees, diplomas, certificates, CBET, professional) */
export const aiTertiaryProgrammes = mysqlTable(
  "ai_tertiary_programmes",
  {
    id: int("id").autoincrement().primaryKey(),
    programmeCode: varchar("programme_code", { length: 32 }).notNull(),
    institutionId: int("institution_id").notNull(),
    programmeName: varchar("programme_name", { length: 200 }).notNull(),
    qualificationLevel: varchar("qualification_level", { length: 32 }).notNull(), // 'DEGREE', 'DIPLOMA', 'CERTIFICATE', 'CBET', 'PROFESSIONAL'
    programmeType: varchar("programme_type", { length: 32 }).notNull(), // 'UNIVERSITY', 'TVET', 'PROFESSIONAL'
    duration: varchar("duration", { length: 32 }).notNull(), // '4 years', '3 years', '2 years', '1 year', '6 months'
    entryRequirements: json("entry_requirements").default({}).notNull(), // versioned by admission cycle
    clusterRequirements: json("cluster_requirements").default({}).notNull(), // where applicable (KUCCPS clusters)
    subjectRequirements: json("subject_requirements").default([]).notNull(),
    minimumGrades: json("minimum_grades").default({}).notNull(),
    prerequisites: json("prerequisites").default([]).notNull(),
    careerDirections: json("career_directions").default([]).notNull(),
    tuitionFees: json("tuition_fees").default({}).notNull(), // by academic year, not fabricated
    isAccredited: boolean("is_accredited").default(false).notNull(),
    accreditationBody: varchar("accreditation_body", { length: 120 }),
    isVerified: boolean("is_verified").default(false).notNull(), // verified against official sources
    sourceUrl: varchar("source_url", { length: 512 }), // official document URL
    admissionCycle: varchar("admission_cycle", { length: 32 }).notNull(), // versioned by admission cycle
    isActive: boolean("is_active").default(true).notNull(),
    createdByOpenId: varchar("created_by_open_id", { length: 64 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    programmeUnique: uniqueIndex(
      "ai_tertiary_programmes_programme_unique"
    ).on(table.programmeCode, table.institutionId, table.admissionCycle),
    institutionIdx: index("ai_tertiary_programmes_institution_idx").on(
      table.institutionId
    ),
    levelIdx: index("ai_tertiary_programmes_level_idx").on(
      table.qualificationLevel
    ),
    typeIdx: index("ai_tertiary_programmes_type_idx").on(table.programmeType),
    cycleIdx: index("ai_tertiary_programmes_cycle_idx").on(table.admissionCycle),
    verifiedIdx: index("ai_tertiary_programmes_verified_idx").on(
      table.isVerified
    ),
  })
);

/* Programme Eligibility Checking */
export const aiProgrammeEligibility = mysqlTable(
  "ai_programme_eligibility",
  {
    id: int("id").autoincrement().primaryKey(),
    profileId: int("profile_id").notNull(),
    userOpenId: varchar("user_open_id", { length: 64 }).notNull(),
    programmeId: int("programme_id").notNull(),
    institutionId: int("institution_id").notNull(),
    eligibilityState: varchar("eligibility_state", { length: 32 }).notNull(), // 'eligible', 'potentially_eligible', 'not_currently_eligible', 'insufficient_information'
    academicEligibility: varchar("academic_eligibility", { length: 32 }).notNull(),
    subjectRequirementMet: boolean("subject_requirement_met").default(false).notNull(),
    clusterRequirementMet: boolean("cluster_requirement_met").default(false).notNull(),
    minimumGradeMet: boolean("minimum_grade_met").default(false).notNull(),
    prerequisiteMet: boolean("prerequisite_met").default(false).notNull(),
    psychometricAlignment: varchar("psychometric_alignment", { length: 32 }), // read-only from Psychometrics
    interestAlignment: varchar("interest_alignment", { length: 32 }),
    competencyAlignment: varchar("competency_alignment", { length: 32 }),
    careerAlignment: varchar("career_alignment", { length: 32 }),
    missingRequirements: json("missing_requirements").default([]).notNull(),
    recommendations: json("recommendations").default([]).notNull(),
    confidenceScore: int("confidence_score").default(0).notNull(), // 0-100
    admissionCycle: varchar("admission_cycle", { length: 32 }).notNull(),
    isPsychometricSubstitution: boolean("is_psychometric_substitution").default(false).notNull(), // must be false — never confuse psychometric with academic eligibility
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    profileIdx: index("ai_programme_eligibility_profile_idx").on(table.profileId),
    userIdx: index("ai_programme_eligibility_user_idx").on(table.userOpenId),
    programmeIdx: index("ai_programme_eligibility_programme_idx").on(
      table.programmeId
    ),
    institutionIdx: index("ai_programme_eligibility_institution_idx").on(
      table.institutionId
    ),
    stateIdx: index("ai_programme_eligibility_state_idx").on(
      table.eligibilityState
    ),
    cycleIdx: index("ai_programme_eligibility_cycle_idx").on(
      table.admissionCycle
    ),
  })
);

/* Preparation Plans */
export const aiPreparationPlans = mysqlTable(
  "ai_preparation_plans",
  {
    id: int("id").autoincrement().primaryKey(),
    profileId: int("profile_id").notNull(),
    userOpenId: varchar("user_open_id", { length: 64 }).notNull(),
    transitionType: varchar("transition_type", { length: 32 }).notNull(), // 'junior_to_senior', 'senior_to_tertiary'
    targetPathwayOrProgramme: varchar("target_pathway_or_programme", { length: 200 }),
    subjectPreparation: json("subject_preparation").default([]).notNull(),
    competencyDevelopment: json("competency_development").default([]).notNull(),
    careerExploration: json("career_exploration").default([]).notNull(),
    entryRequirementGaps: json("entry_requirement_gaps").default([]).notNull(),
    subjectImprovement: json("subject_improvement").default([]).notNull(),
    bridgingOpportunities: json("bridging_opportunities").default([]).notNull(),
    applicationPreparation: json("application_preparation").default([]).notNull(),
    fundingScholarshipResearch: json("funding_scholarship_research").default([]).notNull(),
    alternativePathways: json("alternative_pathways").default([]).notNull(),
    linkedLmsResources: json("linked_lms_resources").default([]).notNull(), // links to existing LMS courses/resources
    timeline: json("timeline").default({}).notNull(),
    status: varchar("status", { length: 32 }).default("active").notNull(), // 'active', 'completed', 'archived'
    createdByOpenId: varchar("created_by_open_id", { length: 64 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    profileIdx: index("ai_preparation_plans_profile_idx").on(table.profileId),
    userIdx: index("ai_preparation_plans_user_idx").on(table.userOpenId),
    transitionIdx: index("ai_preparation_plans_transition_idx").on(
      table.transitionType
    ),
    statusIdx: index("ai_preparation_plans_status_idx").on(table.status),
  })
);

/* Guidance Reports */
export const aiGuidanceReports = mysqlTable(
  "ai_guidance_reports",
  {
    id: int("id").autoincrement().primaryKey(),
    profileId: int("profile_id").notNull(),
    userOpenId: varchar("user_open_id", { length: 64 }).notNull(),
    reportType: varchar("report_type", { length: 32 }).notNull(), // 'junior_to_senior', 'senior_to_tertiary', 'comprehensive'
    academicProfile: json("academic_profile").default({}).notNull(),
    psychometricInsights: json("psychometric_insights").default({}).notNull(),
    competencyProfile: json("competency_profile").default({}).notNull(),
    interestsAndAspirations: json("interests_and_aspirations").default({}).notNull(),
    recommendedPathways: json("recommended_pathways").default([]).notNull(),
    recommendationExplanations: json("recommendation_explanations").default([]).notNull(),
    eligibilityAnalysis: json("eligibility_analysis").default({}).notNull(),
    alternativeOptions: json("alternative_options").default([]).notNull(),
    identifiedGaps: json("identified_gaps").default([]).notNull(),
    preparationPlan: json("preparation_plan").default({}).notNull(),
    parentGuardianGuidance: json("parent_guardian_guidance").default({}).notNull(),
    teacherObservations: json("teacher_observations").default({}).notNull(),
    isDownloadable: boolean("is_downloadable").default(false).notNull(),
    fileUrl: varchar("file_url", { length: 512 }),
    fileType: varchar("file_type", { length: 32 }), // 'pdf', 'docx'
    status: varchar("status", { length: 32 }).default("draft").notNull(), // 'draft', 'generated', 'shared', 'archived'
    generatedByOpenId: varchar("generated_by_open_id", { length: 64 }).notNull(),
    generatedAt: timestamp("generated_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    profileIdx: index("ai_guidance_reports_profile_idx").on(table.profileId),
    userIdx: index("ai_guidance_reports_user_idx").on(table.userOpenId),
    typeIdx: index("ai_guidance_reports_type_idx").on(table.reportType),
    statusIdx: index("ai_guidance_reports_status_idx").on(table.status),
  })
);

/* Saved Programmes */
export const aiSavedProgrammes = mysqlTable(
  "ai_saved_programmes",
  {
    id: int("id").autoincrement().primaryKey(),
    userOpenId: varchar("user_open_id", { length: 64 }).notNull(),
    programmeId: int("programme_id").notNull(),
    institutionId: int("institution_id").notNull(),
    savedAt: timestamp("saved_at").defaultNow().notNull(),
    notes: text("notes"),
  },
  table => ({
    userProgrammeUnique: uniqueIndex(
      "ai_saved_programmes_user_programme_unique"
    ).on(table.userOpenId, table.programmeId),
    userIdx: index("ai_saved_programmes_user_idx").on(table.userOpenId),
  })
);

/* Guardian/Teacher Access Control */
export const aiGuardianAccess = mysqlTable(
  "ai_guardian_access",
  {
    id: int("id").autoincrement().primaryKey(),
    userOpenId: varchar("user_open_id", { length: 64 }).notNull(), // the learner/minor
    guardianOpenId: varchar("guardian_open_id", { length: 64 }).notNull(), // parent/guardian or teacher
    guardianType: varchar("guardian_type", { length: 32 }).notNull(), // 'parent', 'guardian', 'teacher', 'career_counsellor'
    accessLevel: varchar("access_level", { length: 32 }).default("limited").notNull(), // 'limited', 'full', 'reports_only'
    consentGiven: boolean("consent_given").default(false).notNull(), // guardian consent for minors
    consentDate: timestamp("consent_date"),
    ageAppropriate: boolean("age_appropriate").default(true).notNull(), // privacy protections for minors
    canViewReports: boolean("can_view_reports").default(true).notNull(),
    canViewPrivateConversations: boolean("can_view_private_conversations").default(false).notNull(), // must be false
    grantedByOpenId: varchar("granted_by_open_id", { length: 64 }),
    grantedAt: timestamp("granted_at").defaultNow().notNull(),
    expiresAt: timestamp("expires_at"),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    userIdx: index("ai_guardian_access_user_idx").on(table.userOpenId),
    guardianIdx: index("ai_guardian_access_guardian_idx").on(table.guardianOpenId),
    typeIdx: index("ai_guardian_access_type_idx").on(table.guardianType),
    activeIdx: index("ai_guardian_access_active_idx").on(table.isActive),
  })
);

/* ===== Type Exports for AI Pathway & Tertiary Course Guidance Tables ===== */

export type AiPathwayProfile = typeof aiPathwayProfiles.$inferSelect;
export type InsertAiPathwayProfile = typeof aiPathwayProfiles.$inferInsert;
export type AiSeniorSchoolPathway =
  typeof aiSeniorSchoolPathways.$inferSelect;
export type InsertAiSeniorSchoolPathway =
  typeof aiSeniorSchoolPathways.$inferInsert;
export type AiPathwayRecommendation =
  typeof aiPathwayRecommendations.$inferSelect;
export type InsertAiPathwayRecommendation =
  typeof aiPathwayRecommendations.$inferInsert;
export type AiTertiaryInstitution =
  typeof aiTertiaryInstitutions.$inferSelect;
export type InsertAiTertiaryInstitution =
  typeof aiTertiaryInstitutions.$inferInsert;
export type AiTertiaryProgramme =
  typeof aiTertiaryProgrammes.$inferSelect;
export type InsertAiTertiaryProgramme =
  typeof aiTertiaryProgrammes.$inferInsert;
export type AiProgrammeEligibility =
  typeof aiProgrammeEligibility.$inferSelect;
export type InsertAiProgrammeEligibility =
  typeof aiProgrammeEligibility.$inferInsert;
export type AiPreparationPlan =
  typeof aiPreparationPlans.$inferSelect;
export type InsertAiPreparationPlan =
  typeof aiPreparationPlans.$inferInsert;
export type AiGuidanceReport = typeof aiGuidanceReports.$inferSelect;
export type InsertAiGuidanceReport =
  typeof aiGuidanceReports.$inferInsert;
export type AiSavedProgramme = typeof aiSavedProgrammes.$inferSelect;
export type InsertAiSavedProgramme =
  typeof aiSavedProgrammes.$inferInsert;
export type AiGuardianAccess = typeof aiGuardianAccess.$inferSelect;
export type InsertAiGuardianAccess =
  typeof aiGuardianAccess.$inferInsert;

/* ------------------------------------------------------------------
 * Teacher Workspace & Institutional Management (Prompt 10)
 * Additive tables only; existing LMS tables are NOT modified.
 * CareerPath, UniPath, and Psychometrics are protected — this module
 * consumes their data through read-only interfaces only.
 * ------------------------------------------------------------------ */

/* Institutions — multi-tenant root entities */
export const aiInstitutions = mysqlTable(
  "ai_institutions",
  {
    id: int("id").autoincrement().primaryKey(),
    institutionCode: varchar("institution_code", { length: 32 }).notNull().unique(),
    institutionName: varchar("institution_name", { length: 200 }).notNull(),
    institutionType: varchar("institution_type", { length: 32 }).notNull(), // 'SCHOOL', 'TVET_COLLEGE', 'UNIVERSITY', 'PROFESSIONAL_BODY'
    country: varchar("country", { length: 64 }).default("Kenya").notNull(),
    county: varchar("county", { length: 64 }),
    domain: varchar("domain", { length: 200 }),
    accreditationBody: varchar("accreditation_body", { length: 120 }),
    accreditationNumber: varchar("accreditation_number", { length: 100 }),
    contactEmail: varchar("contact_email", { length: 320 }),
    contactPhone: varchar("contact_phone", { length: 32 }),
    address: text("address"),
    websiteUrl: varchar("website_url", { length: 512 }),
    isActive: boolean("is_active").default(true).notNull(),
    subscriptionTier: varchar("subscription_tier", { length: 32 }).default("basic").notNull(),
    createdByOpenId: varchar("created_by_open_id", { length: 64 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    codeUnique: uniqueIndex("ai_institutions_code_unique").on(table.institutionCode),
    typeIdx: index("ai_institutions_type_idx").on(table.institutionType),
    activeIdx: index("ai_institutions_active_idx").on(table.isActive),
  })
);

/* Campuses — belong to an institution */
export const aiCampuses = mysqlTable(
  "ai_campuses",
  {
    id: int("id").autoincrement().primaryKey(),
    institutionId: int("institution_id").notNull(),
    campusCode: varchar("campus_code", { length: 32 }).notNull(),
    campusName: varchar("campus_name", { length: 200 }).notNull(),
    address: text("address"),
    contactEmail: varchar("contact_email", { length: 320 }),
    contactPhone: varchar("contact_phone", { length: 32 }),
    isActive: boolean("is_active").default(true).notNull(),
    createdByOpenId: varchar("created_by_open_id", { length: 64 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    institutionIdx: index("ai_campuses_institution_idx").on(table.institutionId),
    campusCodeUnique: uniqueIndex("ai_campuses_campus_code_unique").on(
      table.institutionId,
      table.campusCode
    ),
  })
);

/* Departments — belong to an institution or campus */
export const aiDepartments = mysqlTable(
  "ai_departments",
  {
    id: int("id").autoincrement().primaryKey(),
    institutionId: int("institution_id").notNull(),
    campusId: int("campus_id"),
    departmentCode: varchar("department_code", { length: 32 }).notNull(),
    departmentName: varchar("department_name", { length: 200 }).notNull(),
    headOfDepartmentOpenId: varchar("head_of_department_open_id", { length: 64 }),
    description: text("description"),
    isActive: boolean("is_active").default(true).notNull(),
    createdByOpenId: varchar("created_by_open_id", { length: 64 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    institutionIdx: index("ai_departments_institution_idx").on(table.institutionId),
    campusIdx: index("ai_departments_campus_idx").on(table.campusId),
    deptCodeUnique: uniqueIndex("ai_departments_dept_code_unique").on(
      table.institutionId,
      table.departmentCode
    ),
  })
);

/* Faculties — belong to an institution */
export const aiFaculties = mysqlTable(
  "ai_faculties",
  {
    id: int("id").autoincrement().primaryKey(),
    institutionId: int("institution_id").notNull(),
    facultyCode: varchar("faculty_code", { length: 32 }).notNull(),
    facultyName: varchar("faculty_name", { length: 200 }).notNull(),
    deanOpenId: varchar("dean_open_id", { length: 64 }),
    description: text("description"),
    isActive: boolean("is_active").default(true).notNull(),
    createdByOpenId: varchar("created_by_open_id", { length: 64 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    institutionIdx: index("ai_faculties_institution_idx").on(table.institutionId),
    facultyCodeUnique: uniqueIndex("ai_faculties_faculty_code_unique").on(
      table.institutionId,
      table.facultyCode
    ),
  })
);

/* Schools — belong to an institution */
export const aiSchools = mysqlTable(
  "ai_schools",
  {
    id: int("id").autoincrement().primaryKey(),
    institutionId: int("institution_id").notNull(),
    campusId: int("campus_id"),
    schoolCode: varchar("school_code", { length: 32 }).notNull(),
    schoolName: varchar("school_name", { length: 200 }).notNull(),
    principalOpenId: varchar("principal_open_id", { length: 64 }),
    description: text("description"),
    isActive: boolean("is_active").default(true).notNull(),
    createdByOpenId: varchar("created_by_open_id", { length: 64 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    institutionIdx: index("ai_schools_institution_idx").on(table.institutionId),
    campusIdx: index("ai_schools_campus_idx").on(table.campusId),
    schoolCodeUnique: uniqueIndex("ai_schools_school_code_unique").on(
      table.institutionId,
      table.schoolCode
    ),
  })
);

/* Subjects — curriculum subjects offered by an institution */
export const aiSubjects = mysqlTable(
  "ai_subjects",
  {
    id: int("id").autoincrement().primaryKey(),
    institutionId: int("institution_id").notNull(),
    subjectCode: varchar("subject_code", { length: 32 }).notNull(),
    subjectName: varchar("subject_name", { length: 200 }).notNull(),
    subjectCategory: varchar("subject_category", { length: 32 }), // 'CORE', 'OPTIONAL', 'ELECTIVE'
    educationLevel: varchar("education_level", { length: 32 }), // 'GRADE_7'..'GRADE_12', 'FORM_1'..'FORM_4'
    isCompulsory: boolean("is_compulsory").default(false).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdByOpenId: varchar("created_by_open_id", { length: 64 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    institutionIdx: index("ai_subjects_institution_idx").on(table.institutionId),
    subjectCodeUnique: uniqueIndex("ai_subjects_subject_code_unique").on(
      table.institutionId,
      table.subjectCode
    ),
  })
);

/* Learning Areas — CBE learning areas */
export const aiLearningAreas = mysqlTable(
  "ai_learning_areas",
  {
    id: int("id").autoincrement().primaryKey(),
    institutionId: int("institution_id").notNull(),
    areaCode: varchar("area_code", { length: 32 }).notNull(),
    areaName: varchar("area_name", { length: 200 }).notNull(),
    educationLevel: varchar("education_level", { length: 32 }).notNull(),
    isCompulsory: boolean("is_compulsory").default(false).notNull(),
    lessonsPerWeek: int("lessons_per_week").default(0).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdByOpenId: varchar("created_by_open_id", { length: 64 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    institutionIdx: index("ai_learning_areas_institution_idx").on(table.institutionId),
    areaCodeUnique: uniqueIndex("ai_learning_areas_area_code_unique").on(
      table.institutionId,
      table.areaCode
    ),
  })
);

/* Programmes — institutional programmes (courses of study) */
export const aiProgrammes = mysqlTable(
  "ai_programmes",
  {
    id: int("id").autoincrement().primaryKey(),
    institutionId: int("institution_id").notNull(),
    facultyId: int("faculty_id"),
    departmentId: int("department_id"),
    programmeCode: varchar("programme_code", { length: 32 }).notNull(),
    programmeName: varchar("programme_name", { length: 200 }).notNull(),
    qualificationLevel: varchar("qualification_level", { length: 32 }), // 'CERTIFICATE', 'DIPLOMA', 'DEGREE', 'CBET'
    durationMonths: int("duration_months"),
    totalCredits: int("total_credits").default(0).notNull(),
    entryRequirements: json("entry_requirements").default({}).notNull(),
    description: text("description"),
    isActive: boolean("is_active").default(true).notNull(),
    createdByOpenId: varchar("created_by_open_id", { length: 64 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    institutionIdx: index("ai_programmes_institution_idx").on(table.institutionId),
    facultyIdx: index("ai_programmes_faculty_idx").on(table.facultyId),
    departmentIdx: index("ai_programmes_department_idx").on(table.departmentId),
    programmeCodeUnique: uniqueIndex("ai_programmes_programme_code_unique").on(
      table.institutionId,
      table.programmeCode
    ),
  })
);

/* Classes — class groups within an institution */
export const aiClasses = mysqlTable(
  "ai_classes",
  {
    id: int("id").autoincrement().primaryKey(),
    institutionId: int("institution_id").notNull(),
    campusId: int("campus_id"),
    departmentId: int("department_id"),
    programmeId: int("programme_id"),
    classCode: varchar("class_code", { length: 32 }).notNull(),
    className: varchar("class_name", { length: 200 }).notNull(),
    educationLevel: varchar("education_level", { length: 32 }).notNull(),
    academicYear: varchar("academic_year", { length: 16 }).notNull(),
    termOrSemester: varchar("term_or_semester", { length: 32 }).notNull(),
    classTeacherOpenId: varchar("class_teacher_open_id", { length: 64 }),
    maxLearners: int("max_learners").default(50).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdByOpenId: varchar("created_by_open_id", { length: 64 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    institutionIdx: index("ai_classes_institution_idx").on(table.institutionId),
    campusIdx: index("ai_classes_campus_idx").on(table.campusId),
    classCodeUnique: uniqueIndex("ai_classes_class_code_unique").on(
      table.institutionId,
      table.classCode
    ),
  })
);

/* Cohorts — learner cohorts within a class */
export const aiCohorts = mysqlTable(
  "ai_cohorts",
  {
    id: int("id").autoincrement().primaryKey(),
    classId: int("class_id").notNull(),
    cohortCode: varchar("cohort_code", { length: 32 }).notNull(),
    cohortName: varchar("cohort_name", { length: 200 }).notNull(),
    startDate: timestamp("start_date"),
    endDate: timestamp("end_date"),
    isActive: boolean("is_active").default(true).notNull(),
    createdByOpenId: varchar("created_by_open_id", { length: 64 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    classIdx: index("ai_cohorts_class_idx").on(table.classId),
    cohortCodeUnique: uniqueIndex("ai_cohorts_cohort_code_unique").on(
      table.classId,
      table.cohortCode
    ),
  })
);

/* Class Enrolment — learners enrolled in classes */
export const aiClassEnrolments = mysqlTable(
  "ai_class_enrolments",
  {
    id: int("id").autoincrement().primaryKey(),
    classId: int("class_id").notNull(),
    cohortId: int("cohort_id"),
    userOpenId: varchar("user_open_id", { length: 64 }).notNull(),
    enrolmentDate: timestamp("enrolment_date").defaultNow().notNull(),
    status: varchar("status", { length: 32 }).default("active").notNull(), // 'active', 'completed', 'withdrawn', 'suspended'
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    classIdx: index("ai_class_enrolments_class_idx").on(table.classId),
    cohortIdx: index("ai_class_enrolments_cohort_idx").on(table.cohortId),
    userIdx: index("ai_class_enrolments_user_idx").on(table.userOpenId),
    enrolmentUnique: uniqueIndex("ai_class_enrolments_user_class_unique").on(
      table.userOpenId,
      table.classId
    ),
  })
);

/* Teacher Assignments — teachers assigned to classes/subjects */
export const aiTeacherAssignments = mysqlTable(
  "ai_teacher_assignments",
  {
    id: int("id").autoincrement().primaryKey(),
    institutionId: int("institution_id").notNull(),
    classId: int("class_id"),
    subjectId: int("subject_id"),
    teacherOpenId: varchar("teacher_open_id", { length: 64 }).notNull(),
    assignmentType: varchar("assignment_type", { length: 32 }).default("class_teacher").notNull(), // 'class_teacher', 'subject_teacher', 'form_teacher'
    academicYear: varchar("academic_year", { length: 16 }).notNull(),
    termOrSemester: varchar("term_or_semester", { length: 32 }).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdByOpenId: varchar("created_by_open_id", { length: 64 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    institutionIdx: index("ai_teacher_assignments_institution_idx").on(table.institutionId),
    classIdx: index("ai_teacher_assignments_class_idx").on(table.classId),
    subjectIdx: index("ai_teacher_assignments_subject_idx").on(table.subjectId),
    teacherIdx: index("ai_teacher_assignments_teacher_idx").on(table.teacherOpenId),
  })
);

/* Learning Schedules — class/subject schedules */
export const aiLearningSchedules = mysqlTable(
  "ai_learning_schedules",
  {
    id: int("id").autoincrement().primaryKey(),
    classId: int("class_id").notNull(),
    subjectId: int("subject_id"),
    teacherOpenId: varchar("teacher_open_id", { length: 64 }).notNull(),
    dayOfWeek: varchar("day_of_week", { length: 16 }).notNull(), // 'MONDAY'..'FRIDAY'
    startTime: varchar("start_time", { length: 8 }).notNull(), // '08:00'
    endTime: varchar("end_time", { length: 8 }).notNull(), // '09:00'
    roomNumber: varchar("room_number", { length: 32 }),
    academicYear: varchar("academic_year", { length: 16 }).notNull(),
    termOrSemester: varchar("term_or_semester", { length: 32 }).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdByOpenId: varchar("created_by_open_id", { length: 64 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    classIdx: index("ai_learning_schedules_class_idx").on(table.classId),
    subjectIdx: index("ai_learning_schedules_subject_idx").on(table.subjectId),
    teacherIdx: index("ai_learning_schedules_teacher_idx").on(table.teacherOpenId),
  })
);

/* Institution Users — multi-tenant user-to-institution mapping */
export const aiInstitutionUsers = mysqlTable(
  "ai_institution_users",
  {
    id: int("id").autoincrement().primaryKey(),
    institutionId: int("institution_id").notNull(),
    userOpenId: varchar("user_open_id", { length: 64 }).notNull(),
    role: varchar("role", { length: 32 }).notNull(), // 'institution_admin', 'department_head', 'teacher', 'course_creator', 'instructional_designer', 'reviewer', 'learner', 'parent_guardian'
    campusId: int("campus_id"),
    departmentId: int("department_id"),
    isPrimary: boolean("is_primary").default(false).notNull(),
    isActive: boolean("is_active").default(true).notNull(),
    createdByOpenId: varchar("created_by_open_id", { length: 64 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    institutionIdx: index("ai_institution_users_institution_idx").on(table.institutionId),
    userIdx: index("ai_institution_users_user_idx").on(table.userOpenId),
    roleIdx: index("ai_institution_users_role_idx").on(table.role),
    userInstitutionUnique: uniqueIndex(
      "ai_institution_users_user_institution_unique"
    ).on(table.userOpenId, table.institutionId),
  })
);

/* Teacher Classes — teacher's assigned classes (denormalized for quick access) */
export const aiTeacherClasses = mysqlTable(
  "ai_teacher_classes",
  {
    id: int("id").autoincrement().primaryKey(),
    teacherOpenId: varchar("teacher_open_id", { length: 64 }).notNull(),
    classId: int("class_id").notNull(),
    subjectId: int("subject_id"),
    isClassTeacher: boolean("is_class_teacher").default(false).notNull(),
    academicYear: varchar("academic_year", { length: 16 }).notNull(),
    termOrSemester: varchar("term_or_semester", { length: 32 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    teacherIdx: index("ai_teacher_classes_teacher_idx").on(table.teacherOpenId),
    classIdx: index("ai_teacher_classes_class_idx").on(table.classId),
    teacherClassUnique: uniqueIndex(
      "ai_teacher_classes_teacher_class_unique"
    ).on(table.teacherOpenId, table.classId, table.subjectId),
  })
);

/* Assignments — teacher-created assignments for classes */
export const aiAssignments = mysqlTable(
  "ai_assignments",
  {
    id: int("id").autoincrement().primaryKey(),
    institutionId: int("institution_id").notNull(),
    classId: int("class_id").notNull(),
    subjectId: int("subject_id"),
    teacherOpenId: varchar("teacher_open_id", { length: 64 }).notNull(),
    title: varchar("title", { length: 200 }).notNull(),
    description: text("description"),
    assignmentType: varchar("assignment_type", { length: 32 }).notNull(), // 'homework', 'classwork', 'project', 'test', 'exam'
    totalPoints: int("total_points").default(0).notNull(),
    passingScore: int("passing_score").default(0).notNull(),
    dueDate: timestamp("due_date"),
    instructions: text("instructions"),
    rubricId: int("rubric_id"), // references ai_assessment_rubrics
    isPublished: boolean("is_published").default(false).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    institutionIdx: index("ai_assignments_institution_idx").on(table.institutionId),
    classIdx: index("ai_assignments_class_idx").on(table.classId),
    subjectIdx: index("ai_assignments_subject_idx").on(table.subjectId),
    teacherIdx: index("ai_assignments_teacher_idx").on(table.teacherOpenId),
  })
);

/* Assignment Submissions — learner submissions */
export const aiAssignmentSubmissions = mysqlTable(
  "ai_assignment_submissions",
  {
    id: int("id").autoincrement().primaryKey(),
    assignmentId: int("assignment_id").notNull(),
    userOpenId: varchar("user_open_id", { length: 64 }).notNull(),
    submissionContent: json("submission_content").default({}).notNull(),
    fileUrls: json("file_urls").default([]).notNull(),
    score: int("score"),
    maxScore: int("max_score"),
    percentageScore: int("percentage_score"),
    aiFeedback: text("ai_feedback"),
    aiConfidence: int("ai_confidence"),
    status: varchar("status", { length: 32 }).default("submitted").notNull(), // 'submitted', 'graded', 'returned', 'resubmitted'
    submittedAt: timestamp("submitted_at"),
    gradedAt: timestamp("graded_at"),
    gradedByOpenId: varchar("graded_by_open_id", { length: 64 }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    assignmentIdx: index("ai_assignment_submissions_assignment_idx").on(
      table.assignmentId
    ),
    userIdx: index("ai_assignment_submissions_user_idx").on(table.userOpenId),
    statusIdx: index("ai_assignment_submissions_status_idx").on(table.status),
  })
);

/* Learner Performance — cached performance snapshots */
export const aiLearnerPerformance = mysqlTable(
  "ai_learner_performance",
  {
    id: int("id").autoincrement().primaryKey(),
    institutionId: int("institution_id").notNull(),
    classId: int("class_id"),
    userOpenId: varchar("user_open_id", { length: 64 }).notNull(),
    subjectId: int("subject_id"),
    assessmentType: varchar("assessment_type", { length: 32 }).notNull(),
    score: int("score").default(0).notNull(),
    maxScore: int("max_score").default(0).notNull(),
    percentageScore: int("percentage_score").default(0).notNull(),
    grade: varchar("grade", { length: 16 }),
    academicYear: varchar("academic_year", { length: 16 }).notNull(),
    termOrSemester: varchar("term_or_semester", { length: 32 }).notNull(),
    recordedAt: timestamp("recorded_at").defaultNow().notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  table => ({
    institutionIdx: index("ai_learner_performance_institution_idx").on(
      table.institutionId
    ),
    classIdx: index("ai_learner_performance_class_idx").on(table.classId),
    userIdx: index("ai_learner_performance_user_idx").on(table.userOpenId),
    subjectIdx: index("ai_learner_performance_subject_idx").on(table.subjectId),
  })
);

/* Institutional Analytics — cached analytics snapshots */
export const aiInstitutionalAnalytics = mysqlTable(
  "ai_institutional_analytics",
  {
    id: int("id").autoincrement().primaryKey(),
    institutionId: int("institution_id").notNull(),
    metricType: varchar("metric_type", { length: 32 }).notNull(), // 'learner_progress', 'course_engagement', 'assessment_outcomes', 'competency_development', 'completion_rates', 'teacher_resource_usage', 'curriculum_coverage', 'learning_interventions'
    metricData: json("metric_data").default({}).notNull(),
    academicYear: varchar("academic_year", { length: 16 }).notNull(),
    termOrSemester: varchar("term_or_semester", { length: 32 }).notNull(),
    generatedAt: timestamp("generated_at").defaultNow().notNull(),
    generatedByOpenId: varchar("generated_by_open_id", { length: 64 }).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  table => ({
    institutionIdx: index("ai_institutional_analytics_institution_idx").on(
      table.institutionId
    ),
    typeIdx: index("ai_institutional_analytics_type_idx").on(table.metricType),
  })
);

/* ===== Type Exports for Teacher Workspace & Institutional Management Tables ===== */

export type AiInstitution = typeof aiInstitutions.$inferSelect;
export type InsertAiInstitution = typeof aiInstitutions.$inferInsert;
export type AiCampus = typeof aiCampuses.$inferSelect;
export type InsertAiCampus = typeof aiCampuses.$inferInsert;
export type AiDepartment = typeof aiDepartments.$inferSelect;
export type InsertAiDepartment = typeof aiDepartments.$inferInsert;
export type AiFaculty = typeof aiFaculties.$inferSelect;
export type InsertAiFaculty = typeof aiFaculties.$inferInsert;
export type AiSchool = typeof aiSchools.$inferSelect;
export type InsertAiSchool = typeof aiSchools.$inferInsert;
export type AiSubject = typeof aiSubjects.$inferSelect;
export type InsertAiSubject = typeof aiSubjects.$inferInsert;
export type AiLearningArea = typeof aiLearningAreas.$inferSelect;
export type InsertAiLearningArea = typeof aiLearningAreas.$inferInsert;
export type AiProgramme = typeof aiProgrammes.$inferSelect;
export type InsertAiProgramme = typeof aiProgrammes.$inferInsert;
export type AiClass = typeof aiClasses.$inferSelect;
export type InsertAiClass = typeof aiClasses.$inferInsert;
export type AiCohort = typeof aiCohorts.$inferSelect;
export type InsertAiCohort = typeof aiCohorts.$inferInsert;
export type AiClassEnrolment = typeof aiClassEnrolments.$inferSelect;
export type InsertAiClassEnrolment = typeof aiClassEnrolments.$inferInsert;
export type AiTeacherAssignment = typeof aiTeacherAssignments.$inferSelect;
export type InsertAiTeacherAssignment = typeof aiTeacherAssignments.$inferInsert;
export type AiLearningSchedule = typeof aiLearningSchedules.$inferSelect;
export type InsertAiLearningSchedule = typeof aiLearningSchedules.$inferInsert;
export type AiInstitutionUser = typeof aiInstitutionUsers.$inferSelect;
export type InsertAiInstitutionUser = typeof aiInstitutionUsers.$inferInsert;
export type AiTeacherClass = typeof aiTeacherClasses.$inferSelect;
export type InsertAiTeacherClass = typeof aiTeacherClasses.$inferInsert;
export type AiAssignment = typeof aiAssignments.$inferSelect;
export type InsertAiAssignment = typeof aiAssignments.$inferInsert;
export type AiAssignmentSubmission =
  typeof aiAssignmentSubmissions.$inferSelect;
export type InsertAiAssignmentSubmission =
  typeof aiAssignmentSubmissions.$inferInsert;
export type AiLearnerPerformance =
  typeof aiLearnerPerformance.$inferSelect;
export type InsertAiLearnerPerformance =
  typeof aiLearnerPerformance.$inferInsert;
export type AiInstitutionalAnalytics =
  typeof aiInstitutionalAnalytics.$inferSelect;
export type InsertAiInstitutionalAnalytics =
  typeof aiInstitutionalAnalytics.$inferInsert;
