import { ENV } from "./_core/env";
import type { Express, Request, Response } from "express";
import express from "express";
import {
  ASSESSMENT_PRICE_KES,
  buildReport,
  type AssessmentReport,
} from "../shared/assessment";
import {
  COURSE_STAGE_AMOUNT_KES,
  courseCatalog,
} from "../shared/courseCatalog";
import {
  buildCareerPathReport,
  type CareerPathReport,
} from "../shared/careerPath";
import {
  scorePsychometricTest,
  type PsychometricAnswer,
  type PsychometricReport,
} from "../shared/psychometrics";
import { checkoutAmountFromMetadata } from "../shared/paymentInit";
import {
  getAssessmentAttemptByReference,
  markAssessmentPaid,
  recordAnalyticsEvent,
  createCoursePaymentEvent,
  getCoursePaymentStageByReference,
listCoursePaymentStagesByReference,
  markCoursePaymentEventProcessed,
  updateCoursePaymentStageStatus,
  getPsychometricAttemptByReference,
  markPsychometricPaid,
  getCareerPathAttemptByReference,
  markCareerPathPaid,
  getCourseEnrollmentById,
  listCourseEnrollmentState,
  getAdminCertificateSettings,
  createCourseCertificate,
  getDb,
  getPreUniMentorshipPaymentStageByReference,
  updatePreUniMentorshipPaymentStageStatus,
  getPreUniMentorshipEnrollmentById,
} from "./db";
import { eq } from "drizzle-orm";
import { unipathMilestones, unipathMilestonePayments } from "../drizzle/schema";
import {
  emailAssessmentReportIfNeeded,
  emailCareerPathReportIfNeeded,
  emailPsychometricReportIfNeeded,
  sendPaymentReceiptEmail,
  sendCourseCertificateEmail,
} from "./email";
import { renderCourseCertificateSvg } from "./courseCertificate";
import { storagePut } from "./storage";
import {
  createHash,
  createHmac,
  randomUUID,
  timingSafeEqual,
} from "node:crypto";
import { PUBLISHED_SITE_ORIGIN } from "../shared/siteOrigin";

function isValidSignature(
  body: Buffer,
  signature: string | undefined,
  secret: string | undefined
) {
  if (!secret || !signature || signature.length !== 128) return false;
  const expected = createHmac("sha512", secret).update(body).digest("hex");
  return timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
}

type PaystackEvent = {
  event?: string;
  data?: {
    id?: number | string;
    reference?: string;
    status?: string;
    amount?: number;
    currency?: string;
    metadata?: unknown;
    failure_message?: string;
    failure_code?: string;
  };
};

async function reconcileCoursePayment(
  event: PaystackEvent,
  rawPayload: unknown,
  req?: Request
) {
  const data = event.data;
  const reference = data?.reference;
  if (!reference?.startsWith("piq-course-")) return false;
  const referenceStages =
    await listCoursePaymentStagesByReference(reference);
  if (referenceStages.length === 0) return true;
  const stage = referenceStages[0];
  const expectedTotalKes = referenceStages.reduce(
    (sum, candidate) => sum + candidate.amountKes,
    0
  );
  const eventId = String(
    data?.id ?? `${event.event ?? "unknown"}:${reference}`
  );
  const stored = await createCoursePaymentEvent({
    eventId,
    enrollmentId: stage.enrollmentId,
    paymentStageId: stage.id,
    reference,
    eventType: event.event ?? "unknown",
    transactionStatus: data?.status ?? null,
    amountKes:
      typeof data?.amount === "number" ? Math.round(data.amount / 100) : null,
    currency: data?.currency ?? null,
    payload: rawPayload,
  });
  if (stored.duplicate) return true;

  const validSuccess =
    event.event === "charge.success" &&
    data?.status === "success" &&
    data.amount === expectedTotalKes * 100 &&
    data.currency === "KES";
  if (validSuccess) {
    for (const referenceStage of referenceStages) {
      if (referenceStage.paymentStatus !== "paid") {
        await updateCoursePaymentStageStatus(referenceStage.id, {
          status: "paid",
          paid: true,
        });
      }
    }
    await markCoursePaymentEventProcessed(eventId);
    const enrollment = await getCourseEnrollmentById(stage.enrollmentId);
    if (enrollment) {
      const course = courseCatalog.find(
        item => item.slug === enrollment.courseSlug
      );
      try {
        await sendPaymentReceiptEmail({
          to: enrollment.email,
          participantName: enrollment.name,
          reference: stage.paystackReference ?? reference,
          productName: course?.title ?? "Course",
          amountKes: expectedTotalKes,
          paidAt: new Date(),
          productType: "course_stage",
          courseSlug: enrollment.courseSlug,
          enrollmentId: stage.enrollmentId,
        });
      } catch (error) {
        console.error("[Paystack] Course receipt email failed:", error);
      }
      if (course && enrollment.userOpenId) {
        const state = await listCourseEnrollmentState(enrollment.userOpenId);
        const record = state.find(
          item => item.enrollment.id === stage.enrollmentId
        );
        if (
          record &&
          record.stages.length > 0 &&
          record.stages.every(s => s.paymentStatus === "paid") &&
          !record.certificates.length
        ) {
          const passed = new Set(
            record.quizAttempts
              .filter(attempt => attempt.passed)
              .map(attempt => attempt.moduleId)
          );
          if (
            record.lessons.length >= course.modules.length * 7 &&
            passed.size >= course.modules.length
          ) {
            const certificateNumber = `PIQ-${new Date().getFullYear()}-${randomUUID().replace(/-/g, "").slice(0, 10).toUpperCase()}`;
            const verificationUrl = `${PUBLISHED_SITE_ORIGIN}/verify/certificate?certificate=${encodeURIComponent(certificateNumber)}`;
            const certificateSettings = await getAdminCertificateSettings(
              ENV.ownerOpenId || record.enrollment.userOpenId
            );
            const certificateSvg = renderCourseCertificateSvg({
              recipientName: record.enrollment.name,
              recipientEmail: record.enrollment.email,
              courseTitle: course.title,
              certificateNumber,
              issuedOn: new Date(),
              verificationUrl,
              trainerName: certificateSettings.trainerName,
              trainerTitle: certificateSettings.trainerTitle,
              signatureDataUri: certificateSettings.signatureDataUri,
              customElements:
                (
                  certificateSettings as typeof certificateSettings & {
                    customElements?: Record<string, string>;
                  }
                ).customElements ?? undefined,
              fieldLayout: certificateSettings.fieldLayout as
                | Record<
                    string,
                    {
                      x?: number;
                      y?: number;
                      width?: number;
                      height?: number;
                      visible?: boolean;
                      text?: string;
                    }
                  >
                | undefined,
            });
            const artifactHash = createHash("sha256")
              .update(certificateSvg)
              .digest("hex");
            const uploaded = await storagePut(
              `course-certificates/${certificateNumber}.svg`,
              certificateSvg,
              "image/svg+xml"
            );
            await createCourseCertificate({
              enrollmentId: record.enrollment.id,
              recipientName: record.enrollment.name,
              courseTitle: course.title,
              certificateNumber,
              fileKey: uploaded.key,
              fileUrl: uploaded.url,
              artifactHash,
            });
            try {
              await sendCourseCertificateEmail({
                recipientName: record.enrollment.name,
                email: record.enrollment.email,
                courseTitle: course.title,
                certificateNumber,
                certificateSvg,
              });
            } catch (error) {
              console.error(
                "[Paystack] Course certificate email failed:",
                error
              );
            }
          }
        }
      }
    }
    return true;
  }

  const failureReason = data?.failure_message ?? data?.failure_code;

  if (
    event.event === "charge.failed" &&
    (data?.status === "failed" ||
      data?.status === "declined" ||
      data?.status === "abandoned")
  ) {
    await updateCoursePaymentStageStatus(stage.id, {
      status: "failed",
      errorMessage: failureReason ?? "Payment was declined or failed.",
    });
    await markCoursePaymentEventProcessed(eventId);
    return true;
  }

  if (event.event === "charge.pending" || data?.status === "pending") {
    await updateCoursePaymentStageStatus(stage.id, {
      status: "pending",
      errorMessage: null,
    });
    await markCoursePaymentEventProcessed(eventId);
    return true;
  }

  if (
    event.event === "charge.refunded" ||
    event.event === "charge.dispute.stopped" ||
    event.event === "charge.dispute.closed"
  ) {
    await updateCoursePaymentStageStatus(stage.id, {
      status: "refunded",
      errorMessage:
        data?.failure_message ??
        `Paystack recorded ${event.event ?? "refund"} for this transaction.`,
    });
    await markCoursePaymentEventProcessed(eventId);
    return true;
  }

  const reason = `Unhandled Paystack event ${event.event ?? "unknown"} (status: ${data?.status ?? "unspecified"}) for a course payment.`;
  await updateCoursePaymentStageStatus(stage.id, {
    status: "exception",
    errorMessage: reason,
  });
  await markCoursePaymentEventProcessed(eventId, reason);
  return true;
}

async function reconcilePreUniMentorshipPayment(event: PaystackEvent) {
  const data = event.data;
  const reference = data?.reference;
  if (!reference?.startsWith("piq-preuni-")) return false;
  if (!data || data.status !== "success" || data.currency !== "KES") return false;

  const stage = await getPreUniMentorshipPaymentStageByReference(reference);
  if (!stage) return true;
  if (stage.paymentStatus === "paid") return true;

  const amountKes = Math.round((data.amount ?? 0) / 100);
  if (amountKes !== stage.amountKes) return false;

  await updatePreUniMentorshipPaymentStageStatus(stage.id, {
    status: "paid",
    paid: true,
  });

  try {
    const enrollment = await getPreUniMentorshipEnrollmentById(stage.enrollmentId);
    await recordAnalyticsEvent({
      eventName: "pre_uni_mentorship_payment_completed",
      metadata: {
        product: "pre_uni_mentorship_stage",
        stage: stage.stage,
        currency: "KES",
        amount: amountKes,
        source: "webhook",
      },
      userOpenId: enrollment?.userOpenId,
    });
  } catch {
    // analytics failure is non-fatal
  }

  return true;
}

async function reconcileAssessmentPayment(event: PaystackEvent) {
  const data = event.data;
  if (
    !event.data?.reference ||
    event.data.status !== "success" ||
    event.data.amount !== ASSESSMENT_PRICE_KES * 100 ||
    event.data.currency !== "KES"
  )
    return false;
  const attempt = await getAssessmentAttemptByReference(event.data.reference);
  if (!attempt || attempt.paymentStatus === "paid") return true;
  const report = buildReport(
    attempt.answers as Array<{ questionId: string; value: number }>
  );
  await markAssessmentPaid(attempt.id, report);
  await recordAnalyticsEvent({
    eventName: "payment_completed",
    attemptId: attempt.id,
    metadata: {
      currency: "KES",
      amount: ASSESSMENT_PRICE_KES,
      source: "webhook",
    },
  });
  try {
    await emailAssessmentReportIfNeeded({
      attemptId: attempt.id,
      participantName: attempt.name,
      email: attempt.email,
      createdAt: attempt.createdAt,
      report,
      reportEmailStatus: attempt.reportEmailStatus,
      reportEmailSentAt: attempt.reportEmailSentAt,
    });
  } catch (error) {
    console.error("[Paystack] Assessment report email delivery failed:", error);
  }
  try {
    await sendPaymentReceiptEmail({
      to: attempt.email,
      participantName: attempt.name,
      reference: event.data.reference,
      productName: "Profound IQ Self Assessment",
      amountKes: ASSESSMENT_PRICE_KES,
      paidAt: new Date(),
      productType: "assessment",
    });
  } catch (error) {
    console.error("[Paystack] Assessment receipt email failed:", error);
  }
  return true;
}

async function reconcilePsychometricPayment(event: PaystackEvent) {
  const data = event.data;
  const expectedAmountKes = checkoutAmountFromMetadata(
    "psychometric",
    data?.metadata
  );
  if (
    !event.data?.reference ||
    event.data.status !== "success" ||
    expectedAmountKes === null ||
    event.data.amount !== expectedAmountKes * 100 ||
    event.data.currency !== "KES"
  )
    return false;
  const attempt = await getPsychometricAttemptByReference(event.data.reference);
  if (!attempt || attempt.paymentStatus === "paid") return true;
  const testSlug = attempt.testSlug;
  const test = (await import("../shared/psychometrics")).getPsychometricTest(
    testSlug
  );
  if (!test) return false;
  const report = scorePsychometricTest(
    test,
    attempt.answers as PsychometricAnswer[]
  );
  await markPsychometricPaid(attempt.id, report);
  await recordAnalyticsEvent({
    eventName: "payment_completed",
    attemptId: attempt.id,
    metadata: {
      product: testSlug,
      currency: "KES",
      amount: expectedAmountKes,
      source: "webhook",
    },
  });
  try {
    await emailPsychometricReportIfNeeded({
      attemptId: attempt.id,
      participantName: attempt.name,
      email: attempt.email,
      createdAt: attempt.createdAt,
      report,
      reportEmailStatus: attempt.reportEmailStatus,
      reportEmailSentAt: attempt.reportEmailSentAt,
      verificationUrl: `${PUBLISHED_SITE_ORIGIN}/verify/psychometric?reference=${encodeURIComponent(event.data.reference)}`,
    });
  } catch (error) {
    console.error(
      "[Paystack] Psychometric report email delivery failed:",
      error
    );
  }
  try {
    await sendPaymentReceiptEmail({
      to: attempt.email,
      participantName: attempt.name,
      reference: event.data.reference,
      productName: test.title,
      amountKes: expectedAmountKes,
      paidAt: new Date(),
      productType: "psychometric",
    });
  } catch (error) {
    console.error("[Paystack] Psychometric receipt email failed:", error);
  }
  return true;
}

async function reconcileUnipathPayment(event: PaystackEvent) {
  const data = event.data;
  const reference = data?.reference;
  if (!reference?.startsWith("UNIPATH-")) return false;
  if (!data || data.status !== "success" || data.currency !== "KES")
    return false;
  const db = await getDb();
  if (!db) return true;
  const payment = await db
    .select()
    .from(unipathMilestonePayments)
    .where(eq(unipathMilestonePayments.paystackReference, reference))
    .limit(1);
  if (!payment.length || payment[0].paymentStatus === "paid") return true;
  const amountKes = Math.round((data.amount ?? 0) / 100);
  await db
    .update(unipathMilestonePayments)
    .set({ paymentStatus: "paid", paidAt: new Date() })
    .where(eq(unipathMilestonePayments.paystackReference, reference));
  await db
    .insert(unipathMilestones)
    .values({
      userOpenId: payment[0].userOpenId,
      milestone: payment[0].milestone,
      status: "paid",
      paidAt: new Date(),
      paymentReference: reference,
    })
    .onDuplicateKeyUpdate({
      set: {
        status: "paid",
        paidAt: new Date(),
        paymentReference: reference,
        updatedAt: new Date(),
      },
    });
  try {
    await recordAnalyticsEvent({
      eventName: "unipath_milestone_paid",
      metadata: {
        product: "unipath-milestone",
        milestone: payment[0].milestone,
        currency: "KES",
        amount: amountKes,
        source: "webhook",
      },
      userOpenId: payment[0].userOpenId,
    });
  } catch {
    // analytics failure is non-fatal
  }
  return true;
}

async function reconcileCareerPathPayment(event: PaystackEvent) {
  const data = event.data;
  const expectedAmountKes = checkoutAmountFromMetadata(
    "careerpath",
    data?.metadata
  );
  if (
    !event.data?.reference ||
    event.data.status !== "success" ||
    expectedAmountKes === null ||
    event.data.amount !== expectedAmountKes * 100 ||
    event.data.currency !== "KES"
  )
    return false;
  const attempt = await getCareerPathAttemptByReference(event.data.reference);
  if (!attempt || attempt.paymentStatus === "paid") return true;
  const report = buildCareerPathReport(
    attempt.answers as Array<{ questionId: string; value: number }>
  );
  await markCareerPathPaid(attempt.id, report);
  await recordAnalyticsEvent({
    eventName: "payment_completed",
    attemptId: attempt.id,
    metadata: {
      product: "careerpath",
      currency: "KES",
      amount: expectedAmountKes,
      source: "webhook",
    },
  });
  try {
    await emailCareerPathReportIfNeeded({
      attemptId: attempt.id,
      participantName: attempt.name,
      email: attempt.email,
      createdAt: attempt.createdAt,
      report,
      personalNotes: attempt.personalNotes,
      receiptTitle: attempt.receiptTitle,
    });
  } catch (error) {
    console.error("[Paystack] CareerPath report email delivery failed:", error);
  }
  try {
    await sendPaymentReceiptEmail({
      to: attempt.email,
      participantName: attempt.name,
      reference: event.data.reference,
      productName: "CareerPath Talent Fit",
      amountKes: expectedAmountKes,
      paidAt: new Date(),
      productType: "careerpath",
    });
  } catch (error) {
    console.error("[Paystack] CareerPath receipt email failed:", error);
  }
  return true;
}

export function registerPaystackWebhook(app: Express) {
  app.post(
    "/api/paystack/webhook",
    express.raw({ type: "application/json" }),
    async (req: Request, res: Response) => {
      const secret = process.env.PAYSTACK_SECRET_KEY;
      const signature = req.header("x-paystack-signature");
      const body = Buffer.isBuffer(req.body)
        ? req.body
        : Buffer.from(JSON.stringify(req.body));
      if (!isValidSignature(body, signature, secret))
        return res.status(401).json({ verified: false });

      let event: PaystackEvent;
      try {
        event = JSON.parse(body.toString()) as PaystackEvent;
      } catch {
        return res.status(400).json({ received: false });
      }

      const unipathHandled = await reconcileUnipathPayment(event);
      if (!unipathHandled) {
        const preUniHandled = await reconcilePreUniMentorshipPayment(event);
        if (!preUniHandled) {
          const courseHandled = await reconcileCoursePayment(event, event, req);
          if (!courseHandled) {
            const assessmentHandled = await reconcileAssessmentPayment(event);
            if (!assessmentHandled) {
              const psychometricHandled =
                await reconcilePsychometricPayment(event);
              if (!psychometricHandled) {
                await reconcileCareerPathPayment(event);
              }
            }
          }
        }
      }
      return res.status(200).json({ received: true });
    }
  );
}
