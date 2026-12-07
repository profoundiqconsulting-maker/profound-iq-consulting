import { TRPCError } from "@trpc/server";

const PAYSTACK_API_BASE = "https://api.paystack.co";
const DEFAULT_ATTEMPTS = 3;

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function jitter(ms: number): number {
  return ms + Math.floor(Math.random() * (ms / 2));
}

export async function paystackFetch(
  input: RequestInfo,
  init: RequestInit | undefined,
  attempts = DEFAULT_ATTEMPTS
) {
  let lastError: unknown;
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      const response = await fetch(input, init);
      if (response.ok) return response;
      if (response.status === 429 || response.status >= 500) {
        const retryAfter = response.headers.get("Retry-After");
        const delay = retryAfter ? parseInt(retryAfter, 10) * 1000 : jitter(500 * 2 ** attempt);
        lastError = new Error(`Paystack returned ${response.status}`);
        if (attempt === attempts - 1) break;
        await sleep(delay);
        continue;
      }
      lastError = new Error(`Paystack returned ${response.status}`);
      break;
    } catch (error) {
      lastError = error;
      if (attempt === attempts - 1) break;
      await sleep(jitter(500 * 2 ** attempt));
    }
  }
  const message =
    lastError instanceof Error
      ? lastError.message
      : "Paystack is temporarily unavailable. Please try again.";
  const userMessage =
    message.includes("429")
      ? "Rate limit exceeded. Please wait a moment and try again."
      : message.includes("500") || message.includes("502") || message.includes("503") || message.includes("504")
        ? "Paystack is temporarily unavailable. Please try again shortly."
        : message;
  throw new TRPCError({
    code: "BAD_GATEWAY",
    message: userMessage,
    cause: lastError,
  });
}

export async function paystackRequest(path: string, init?: RequestInit) {
  const secretKey = process.env.PAYSTACK_SECRET_KEY?.trim();
  if (!secretKey)
    throw new TRPCError({
      code: "PRECONDITION_FAILED",
      message: "Paystack is not configured.",
    });

  return _paystackRequest(path, init, secretKey);
}

async function _paystackRequest(
  path: string,
  init: RequestInit | undefined,
  secretKey: string
) {
  const response = await paystackFetch(`${PAYSTACK_API_BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  const rawBody = await response.text();
  let payload: { status?: boolean; message?: string; data?: any };
  try {
    payload = JSON.parse(rawBody) as {
      status?: boolean;
      message?: string;
      data?: any;
    };
  } catch {
    throw new TRPCError({
      code: "BAD_GATEWAY",
      message:
        response.status >= 500
          ? "Paystack is temporarily unavailable. Please try again."
          : "Paystack returned an unexpected response. Please retry checkout.",
    });
  }
  if (!response.ok || !payload.status)
    throw new TRPCError({
      code: "BAD_GATEWAY",
      message: payload.message ? `Paystack: ${payload.message}` : "Paystack request failed.",
    });
  return payload;
}
