# Auth & Security
from app.models.auth import (
    User,
    UserSession,
    LoginEvent,
    AuthLoginAttempt,
    LoginUnlockAudit,
    VerificationRevocationAudit,
    ResetLinkRevocationAudit,
    UnlockAuditExportDownload,
    AdminSecuritySettings,
    AdminSystemSettings,
    AdminAnalyticsSettings,
    AdminCertificateSettings,
    StaffInvitation,
)

# Course & Learning
from app.models.course import (
    CatalogItem,
    CourseEnrollment,
    CourseLearnerEnrollment,
    CourseEnrollmentApplication,
    CourseAccessGrant,
    CourseAccessGrantAudit,
    AssessmentRoadmapItem,
    CourseLessonProgress,
    CourseLessonResponse,
    CourseLessonResponseReview,
    CourseLessonResponseNotification,
    CourseSavedCourse,
    CourseRecommendationHistory,
    CourseLessonIllustrationBookmark,
    CourseQuizAttempt,
    CoursePaymentStage,
    CoursePaymentEvent,
    PaymentReconciliationLog,
    CourseActivePosition,
    CourseCertificate,
    CourseDeliveryEvent,
)

# Content & Communication
from app.models.content import (
    AnalyticsEvent,
    EmailTemplate,
    ScheduledExport,
    ScheduledExportRun,
    EmailPreviewDelivery,
    ContactInquiry,
    ContactInquiryAuditLog,
    NewsletterSubscriber,
    InsightArticle,
    Resource,
    ResourcePurchase,
    Survey,
    SurveyResponse,
    SurveyAnalysis,
    CommunicationCampaign,
    CommunicationTicket,
)

# Assessments & Psychometrics
from app.models.assessment import (
    AssessmentAttempt,
    AssessmentReflectionResponse,
    AssessmentDraft,
    CareerPathActiveModule,
    CareerPathAttempt,
    PsychometricAttempt,
    PsychometricDeliveryAcknowledgementLog,
    PsychometricRecommendationFeedback,
    OrganizationInvitation,
    OrganizationApprovalEvent,
)

# AI Chat & Tutor
from app.models.ai_chat import (
    AiChatSession,
    AiChatMessage,
    AiKnowledgeSource,
)

# AI Feedback & Usage (NEW additive tables)
from app.models.ai_feedback import (
    AiChatFeedback,
    AiKnowledgeIngestionLog,
    AiModelUsage,
)

# Miscellaneous
from app.models.misc import (
    Conversation,
    Message,
    MessageNotification,
    SiteSeoSetting,
    CertificateUsageEvent,
    DeliveryLogExportJob,
    UserNavFavorite,
    UserActivityEvent,
    ReportShare,
    ReportShareAuditEvent,
)

__all__ = [
    # Auth
    "User",
    "UserSession",
    "LoginEvent",
    "AuthLoginAttempt",
    "LoginUnlockAudit",
    "VerificationRevocationAudit",
    "ResetLinkRevocationAudit",
    "UnlockAuditExportDownload",
    "AdminSecuritySettings",
    "AdminSystemSettings",
    "AdminAnalyticsSettings",
    "AdminCertificateSettings",
    "StaffInvitation",
    # Course
    "CatalogItem",
    "CourseEnrollment",
    "CourseLearnerEnrollment",
    "CourseEnrollmentApplication",
    "CourseAccessGrant",
    "CourseAccessGrantAudit",
    "AssessmentRoadmapItem",
    "CourseLessonProgress",
    "CourseLessonResponse",
    "CourseLessonResponseReview",
    "CourseLessonResponseNotification",
    "CourseSavedCourse",
    "CourseRecommendationHistory",
    "CourseLessonIllustrationBookmark",
    "CourseQuizAttempt",
    "CoursePaymentStage",
    "CoursePaymentEvent",
    "PaymentReconciliationLog",
    "CourseActivePosition",
    "CourseCertificate",
    "CourseDeliveryEvent",
    # Content
    "AnalyticsEvent",
    "EmailTemplate",
    "ScheduledExport",
    "ScheduledExportRun",
    "EmailPreviewDelivery",
    "ContactInquiry",
    "ContactInquiryAuditLog",
    "NewsletterSubscriber",
    "InsightArticle",
    "Resource",
    "ResourcePurchase",
    "Survey",
    "SurveyResponse",
    "SurveyAnalysis",
    "CommunicationCampaign",
    "CommunicationTicket",
    # Assessment
    "AssessmentAttempt",
    "AssessmentReflectionResponse",
    "AssessmentDraft",
    "CareerPathActiveModule",
    "CareerPathAttempt",
    "PsychometricAttempt",
    "PsychometricDeliveryAcknowledgementLog",
    "PsychometricRecommendationFeedback",
    "OrganizationInvitation",
    "OrganizationApprovalEvent",
    # AI Chat
    "AiChatSession",
    "AiChatMessage",
    "AiKnowledgeSource",
    # AI Feedback (NEW)
    "AiChatFeedback",
    "AiKnowledgeIngestionLog",
    "AiModelUsage",
    # Misc
    "Conversation",
    "Message",
    "MessageNotification",
    "SiteSeoSetting",
    "CertificateUsageEvent",
    "DeliveryLogExportJob",
    "UserNavFavorite",
    "UserActivityEvent",
    "ReportShare",
    "ReportShareAuditEvent",
]