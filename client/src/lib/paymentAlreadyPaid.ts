export function isAlreadyPaidPaymentError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const message = String(
    (error as { message?: unknown }).message ?? "",
  ).toLowerCase();
  if (message.includes("already paid") || message.includes("already_paid")) {
    return true;
  }
  const code = (error as { data?: { code?: unknown } }).data?.code;
  return code === "BAD_REQUEST" && message.includes("already");
}

export function isAlreadyPaidPaymentResponse(data: unknown): boolean {
  return (
    !!data &&
    typeof data === "object" &&
    (data as { paid?: unknown }).paid === true
  );
}
