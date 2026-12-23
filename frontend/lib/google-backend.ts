import { createHmac, randomBytes } from "node:crypto";

export type BackendRequest = { method: string; path: string; query?: Record<string, string>; body?: unknown };

export class BackendError extends Error {
  readonly status: number;
  readonly code: string;
  constructor(message: string, status = 502, code = "BACKEND_UNAVAILABLE") {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const UNAVAILABLE = "The service is temporarily unavailable. Please try again shortly.";
const safeServerMessages: Record<string, string> = {
  IMAGEKIT_NOT_CONFIGURED: "ImageKit is not configured",
  IMAGEKIT_UNAVAILABLE: "ImageKit could not complete the request. Please try again.",
};

/** Safe response fields for any gateway failure. Internal detail is logged on the server only. */
export function describeBackendError(error: unknown) {
  if (error instanceof BackendError) return { status: error.status, message: error.message, code: error.code };
  console.error("Unexpected gateway error", error);
  return { status: 502, message: UNAVAILABLE, code: "BACKEND_UNAVAILABLE" };
}

export async function callGoogleBackend(request: BackendRequest, actorEmail = "") {
  const endpoint = process.env.GOOGLE_APPS_SCRIPT_URL;
  const secret = process.env.GATEWAY_HMAC_SECRET;
  if (!endpoint || !secret) throw new BackendError(UNAVAILABLE, 503, "BACKEND_NOT_CONFIGURED");
  const timestamp = Date.now();
  const nonce = randomBytes(18).toString("hex");
  const cleanRequest = { method: request.method.toUpperCase(), path: request.path, query: request.query ?? {}, body: request.body ?? {} };
  const signed = JSON.stringify({ request: cleanRequest, actorEmail });
  const signature = createHmac("sha256", Buffer.from(secret, "utf8")).update(`${timestamp}.${nonce}.${signed}`, "utf8").digest("base64");

  let result: { status?: number; data?: unknown; error?: string; code?: string };
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8", Accept: "application/json" },
      body: JSON.stringify({ timestamp, nonce, request: cleanRequest, actorEmail, signature }),
      cache: "no-store",
      redirect: "follow",
      signal: AbortSignal.timeout(25000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    // Apps Script answers with an HTML page when it is down or access is blocked, so parsing can fail too.
    result = await response.json();
    if (!result || typeof result !== "object") throw new Error("Unexpected response");
  } catch (error) {
    console.error("Google backend unreachable:", error instanceof Error ? error.message : "unknown error");
    throw new BackendError(UNAVAILABLE);
  }

  const nested = result.data && typeof result.data === "object" ? result.data as { error?: string; code?: string } : null;
  const message = result.error ?? nested?.error;
  if (message) throw toBackendError(message, result.status ?? 400, result.code ?? nested?.code, Boolean(actorEmail));
  return result.data;
}

function toBackendError(message: string, status: number, code = "REQUEST_FAILED", signedIn: boolean) {
  // Apps Script versions without error codes only answer 401 to a signed-in caller when the signature check fails.
  if (code === "REQUEST_FAILED" && status === 401 && signedIn) code = "GATEWAY_REJECTED";
  if (code === "REQUEST_FAILED" && status === 403) code = "ACCESS_DENIED";
  if (code === "GATEWAY_REJECTED" || code === "GATEWAY_NOT_CONFIGURED") status = 503;
  if (status < 500) return new BackendError(message, status, code);
  console.error("Google backend error:", code, message);
  return new BackendError(safeServerMessages[code] ?? UNAVAILABLE, status, code === "REQUEST_FAILED" ? "BACKEND_UNAVAILABLE" : code);
}
