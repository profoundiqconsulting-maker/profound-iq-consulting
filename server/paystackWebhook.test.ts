import crypto from "node:crypto";
import express from "express";
import { createServer } from "node:http";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const getAssessmentAttemptByReference = vi.fn();
const markAssessmentPaid = vi.fn();
const recordAnalyticsEvent = vi.fn();
const emailAssessmentReportIfNeeded = vi.fn();
const createCoursePaymentEvent = vi.fn();
const getCoursePaymentStageByReference = vi.fn();
const listCoursePaymentStagesByReference = vi.fn().mockResolvedValue([]);
const markCoursePaymentEventProcessed = vi.fn();
const updateCoursePaymentStageStatus = vi.fn();
const getCourseEnrollmentById = vi.fn();
const sendPaymentReceiptEmail = vi.fn();

vi.mock("./db", () => ({
  getAssessmentAttemptByReference,
  markAssessmentPaid,
  recordAnalyticsEvent,
  createCoursePaymentEvent,
  getCoursePaymentStageByReference,
  listCoursePaymentStagesByReference,
  markCoursePaymentEventProcessed,
  updateCoursePaymentStageStatus,
  getCourseEnrollmentById,
}));
vi.mock("./email", () => ({
  emailAssessmentReportIfNeeded,
  sendPaymentReceiptEmail,
}));

const { registerPaystackWebhook } = await import("./paystackWebhook");

describe("Paystack webhook", () => {
  const secret = process.env.PAYSTACK_SECRET_KEY ?? "test-secret";

  beforeEach(() => {
    process.env.PAYSTACK_SECRET_KEY = secret;
    listCoursePaymentStagesByReference.mockResolvedValue([]);
  });

  afterEach(() => {
    getAssessmentAttemptByReference.mockReset();
    markAssessmentPaid.mockReset();
    recordAnalyticsEvent.mockReset();
    emailAssessmentReportIfNeeded.mockReset();
    createCoursePaymentEvent.mockReset();
    getCoursePaymentStageByReference.mockReset();
    listCoursePaymentStagesByReference.mockReset();
    markCoursePaymentEventProcessed.mockReset();
    updateCoursePaymentStageStatus.mockReset();
    getCourseEnrollmentById.mockReset();
    sendPaymentReceiptEmail.mockReset();
  });

  it("rejects an invalid signature", async () => {
    const app = express();
    registerPaystackWebhook(app);
    const server = createServer(app);
    await new Promise<void>(resolve => server.listen(0, resolve));
    const address = server.address();
    const port = typeof address === "object" && address ? address.port : 0;
    const response = await fetch(
      `http://127.0.0.1:${port}/api/paystack/webhook`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-paystack-signature": "invalid",
        },
        body: JSON.stringify({ event: "charge.success" }),
      }
    );
    expect(response.status).toBe(401);
    await new Promise<void>((resolve, reject) =>
      server.close(error => (error ? reject(error) : resolve()))
    );
  });

  it("unlocks a pending assessment only for a correctly signed KES 199 success", async () => {
    const reference = "piq-test-reference";
    getAssessmentAttemptByReference.mockResolvedValue({
      id: 7,
      paymentStatus: "pending",
      answers: [],
    });
    const app = express();
    registerPaystackWebhook(app);
    const server = createServer(app);
    await new Promise<void>(resolve => server.listen(0, resolve));
    const address = server.address();
    const port = typeof address === "object" && address ? address.port : 0;
    const body = JSON.stringify({
      event: "charge.success",
      data: { reference, status: "success", amount: 19900, currency: "KES" },
    });
    const signature = crypto
      .createHmac("sha512", secret)
      .update(body)
      .digest("hex");
    const response = await fetch(
      `http://127.0.0.1:${port}/api/paystack/webhook`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-paystack-signature": signature,
        },
        body,
      }
    );
    expect(response.status).toBe(200);
    expect(markAssessmentPaid).toHaveBeenCalledOnce();
    expect(emailAssessmentReportIfNeeded).toHaveBeenCalledOnce();
    expect(recordAnalyticsEvent).toHaveBeenCalledWith(
      expect.objectContaining({
        eventName: "payment_completed",
        attemptId: 7,
        metadata: expect.objectContaining({ source: "webhook" }),
      })
    );
    await new Promise<void>((resolve, reject) =>
      server.close(error => (error ? reject(error) : resolve()))
    );
  });

  it("reconciles a correctly signed course stage success event", async () => {
    const reference = "piq-course-stage-reference";
    listCoursePaymentStagesByReference.mockResolvedValue([
      {
        id: 12,
        enrollmentId: 4,
        amountKes: 1250,
        paymentStatus: "pending",
        paystackReference: reference,
      },
    ]);
    getCoursePaymentStageByReference.mockResolvedValue({
      id: 12,
      enrollmentId: 4,
      amountKes: 1250,
      paymentStatus: "pending",
      paystackReference: reference,
    });
    getCourseEnrollmentById.mockResolvedValue({
      id: 4,
      courseSlug: "lead-with-clarity",
      name: "Test Learner",
      email: "learner@example.com",
    });
    createCoursePaymentEvent.mockResolvedValue({
      duplicate: false,
      event: { id: 1 },
    });
    updateCoursePaymentStageStatus.mockResolvedValue({
      id: 12,
      paymentStatus: "paid",
    });
    const app = express();
    registerPaystackWebhook(app);
    const server = createServer(app);
    await new Promise<void>(resolve => server.listen(0, resolve));
    const address = server.address();
    const port = typeof address === "object" && address ? address.port : 0;
    const body = JSON.stringify({
      event: "charge.success",
      data: {
        id: 456,
        reference,
        status: "success",
        amount: 125000,
        currency: "KES",
      },
    });
    const signature = crypto
      .createHmac("sha512", secret)
      .update(body)
      .digest("hex");
    const response = await fetch(
      `http://127.0.0.1:${port}/api/paystack/webhook`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-paystack-signature": signature,
        },
        body,
      }
    );
    expect(response.status).toBe(200);
    expect(updateCoursePaymentStageStatus).toHaveBeenCalledWith(12, {
      status: "paid",
      paid: true,
    });
    expect(markCoursePaymentEventProcessed).toHaveBeenCalledWith("456");
    expect(sendPaymentReceiptEmail).toHaveBeenCalledOnce();
    await new Promise<void>((resolve, reject) =>
      server.close(error => (error ? reject(error) : resolve()))
    );
  });

  it("marks a course stage as failed on charge.failed", async () => {
    const reference = "piq-course-failed-reference";
    listCoursePaymentStagesByReference.mockResolvedValue([
      {
        id: 14,
        enrollmentId: 6,
        amountKes: 1250,
        paymentStatus: "pending",
        paystackReference: reference,
      },
    ]);
    getCoursePaymentStageByReference.mockResolvedValue({
      id: 14,
      enrollmentId: 6,
      amountKes: 1250,
      paymentStatus: "pending",
      paystackReference: reference,
    });
    getCourseEnrollmentById.mockResolvedValue({
      id: 6,
      courseSlug: "lead-with-clarity",
      name: "Failed Learner",
      email: "failed@example.com",
    });
    createCoursePaymentEvent.mockResolvedValue({
      duplicate: false,
      event: { id: 3 },
    });
    updateCoursePaymentStageStatus.mockResolvedValue({
      id: 14,
      paymentStatus: "failed",
    });
    const app = express();
    registerPaystackWebhook(app);
    const server = createServer(app);
    await new Promise<void>(resolve => server.listen(0, resolve));
    const address = server.address();
    const port = typeof address === "object" && address ? address.port : 0;
    const body = JSON.stringify({
      event: "charge.failed",
      data: {
        id: 999,
        reference,
        status: "failed",
        amount: 125000,
        currency: "KES",
        failure_message: "Insufficient funds",
      },
    });
    const signature = crypto
      .createHmac("sha512", secret)
      .update(body)
      .digest("hex");
    const response = await fetch(
      `http://127.0.0.1:${port}/api/paystack/webhook`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-paystack-signature": signature,
        },
        body,
      }
    );
    expect(response.status).toBe(200);
    expect(updateCoursePaymentStageStatus).toHaveBeenCalledWith(14, {
      status: "failed",
      errorMessage: "Insufficient funds",
    });
    expect(markCoursePaymentEventProcessed).toHaveBeenCalledWith("999");
    await new Promise<void>((resolve, reject) =>
      server.close(error => (error ? reject(error) : resolve()))
    );
  });

  it("marks a course stage as pending on charge.pending", async () => {
    const reference = "piq-course-pending-reference";
    listCoursePaymentStagesByReference.mockResolvedValue([
      {
        id: 15,
        enrollmentId: 7,
        amountKes: 1250,
        paymentStatus: "pending",
        paystackReference: reference,
      },
    ]);
    getCoursePaymentStageByReference.mockResolvedValue({
      id: 15,
      enrollmentId: 7,
      amountKes: 1250,
      paymentStatus: "pending",
      paystackReference: reference,
    });
    getCourseEnrollmentById.mockResolvedValue({
      id: 7,
      courseSlug: "lead-with-clarity",
      name: "Pending Learner",
      email: "pending@example.com",
    });
    createCoursePaymentEvent.mockResolvedValue({
      duplicate: false,
      event: { id: 4 },
    });
    updateCoursePaymentStageStatus.mockResolvedValue({
      id: 15,
      paymentStatus: "pending",
    });
    const app = express();
    registerPaystackWebhook(app);
    const server = createServer(app);
    await new Promise<void>(resolve => server.listen(0, resolve));
    const address = server.address();
    const port = typeof address === "object" && address ? address.port : 0;
    const body = JSON.stringify({
      event: "charge.pending",
      data: {
        id: 1000,
        reference,
        status: "pending",
        amount: 125000,
        currency: "KES",
      },
    });
    const signature = crypto
      .createHmac("sha512", secret)
      .update(body)
      .digest("hex");
    const response = await fetch(
      `http://127.0.0.1:${port}/api/paystack/webhook`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-paystack-signature": signature,
        },
        body,
      }
    );
    expect(response.status).toBe(200);
    expect(updateCoursePaymentStageStatus).toHaveBeenCalledWith(15, {
      status: "pending",
      errorMessage: null,
    });
    expect(markCoursePaymentEventProcessed).toHaveBeenCalledWith("1000");
    await new Promise<void>((resolve, reject) =>
      server.close(error => (error ? reject(error) : resolve()))
    );
  });

  it("does not process a duplicate course event twice", async () => {
    const reference = "piq-course-duplicate-reference";
    getCoursePaymentStageByReference.mockResolvedValue({
      id: 13,
      enrollmentId: 5,
      amountKes: 1250,
      paymentStatus: "paid",
      paystackReference: reference,
    });
    createCoursePaymentEvent.mockResolvedValue({
      duplicate: true,
      event: { id: 2 },
    });
    const app = express();
    registerPaystackWebhook(app);
    const server = createServer(app);
    await new Promise<void>(resolve => server.listen(0, resolve));
    const address = server.address();
    const port = typeof address === "object" && address ? address.port : 0;
    const body = JSON.stringify({
      event: "charge.success",
      data: {
        id: 789,
        reference,
        status: "success",
        amount: 125000,
        currency: "KES",
      },
    });
    const signature = crypto
      .createHmac("sha512", secret)
      .update(body)
      .digest("hex");
    const response = await fetch(
      `http://127.0.0.1:${port}/api/paystack/webhook`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-paystack-signature": signature,
        },
        body,
      }
    );
    expect(response.status).toBe(200);
    expect(updateCoursePaymentStageStatus).not.toHaveBeenCalled();
    await new Promise<void>((resolve, reject) =>
      server.close(error => (error ? reject(error) : resolve()))
    );
  });

  it("does not unlock an already-paid attempt on duplicate delivery", async () => {
    const reference = "piq-paid-reference";
    getAssessmentAttemptByReference.mockResolvedValue({
      id: 8,
      paymentStatus: "paid",
      answers: [],
    });
    const app = express();
    registerPaystackWebhook(app);
    const server = createServer(app);
    await new Promise<void>(resolve => server.listen(0, resolve));
    const address = server.address();
    const port = typeof address === "object" && address ? address.port : 0;
    const body = JSON.stringify({
      event: "charge.success",
      data: { reference, status: "success", amount: 2000, currency: "KES" },
    });
    const signature = crypto
      .createHmac("sha512", secret)
      .update(body)
      .digest("hex");
    const response = await fetch(
      `http://127.0.0.1:${port}/api/paystack/webhook`,
      {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-paystack-signature": signature,
        },
        body,
      }
    );
    expect(response.status).toBe(200);
    expect(markAssessmentPaid).not.toHaveBeenCalled();
    await new Promise<void>((resolve, reject) =>
      server.close(error => (error ? reject(error) : resolve()))
    );
  });
});
