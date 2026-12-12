import { describe, expect, it } from "vitest";
import {
  isAlreadyPaidPaymentError,
  isAlreadyPaidPaymentResponse,
} from "@/lib/paymentAlreadyPaid";

describe("already-paid payment detection", () => {
  it("detects the server already-paid error shape", () => {
    expect(
      isAlreadyPaidPaymentError({
        message: "Milestone already paid.",
        data: { code: "BAD_REQUEST" },
      }),
    ).toBe(true);
  });

  it("detects already-paid responses", () => {
    expect(isAlreadyPaidPaymentResponse({ paid: true })).toBe(true);
    expect(isAlreadyPaidPaymentResponse({ paid: false })).toBe(false);
    expect(
      isAlreadyPaidPaymentResponse({ authorizationUrl: "https://example.com" }),
    ).toBe(false);
    expect(isAlreadyPaidPaymentResponse(null)).toBe(false);
    expect(isAlreadyPaidPaymentResponse(undefined)).toBe(false);
  });

  it("does not advance on network errors", () => {
    expect(isAlreadyPaidPaymentError(new TypeError("Failed to fetch"))).toBe(
      false,
    );
    expect(
      isAlreadyPaidPaymentError({ message: "Network request failed" }),
    ).toBe(false);
  });

  it("does not advance on other or ambiguous errors", () => {
    expect(
      isAlreadyPaidPaymentError({
        message: "Email required for payment.",
        data: { code: "BAD_REQUEST" },
      }),
    ).toBe(false);
    expect(isAlreadyPaidPaymentError(null)).toBe(false);
    expect(isAlreadyPaidPaymentError(undefined)).toBe(false);
    expect(isAlreadyPaidPaymentError("already paid")).toBe(false);
  });
});
