import { createHmac, randomBytes } from "node:crypto";

export type BackendRequest = { method: string; path: string; query?: Record<string, string>; body?: unknown };
export class BackendError extends Error { constructor(message: string, readonly status = 502) { super(message); } }

export async function callGoogleBackend(request: BackendRequest, actorEmail = "") {
  const endpoint = process.env.GOOGLE_APPS_SCRIPT_URL;
  const secret = process.env.GATEWAY_HMAC_SECRET;
  if (!endpoint || !secret) throw new BackendError("Google backend is not configured", 503);
  const timestamp = Date.now();
  const nonce = randomBytes(18).toString("hex");
  const cleanRequest = { method: request.method.toUpperCase(), path: request.path, query: request.query ?? {}, body: request.body ?? {} };
  const signed = JSON.stringify({ request: cleanRequest, actorEmail });
  const signature = createHmac("sha256", secret).update(`${timestamp}.${nonce}.${signed}`).digest("base64");
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ timestamp, nonce, request: cleanRequest, actorEmail, signature }),
    cache: "no-store",
    redirect: "follow",
    signal: AbortSignal.timeout(25000),
  });
  if (!response.ok) throw new BackendError(`Google backend returned ${response.status}`, 502);
  const result = await response.json() as { status?: number; data?: unknown; error?: string; code?: string };
  const dataError = result.data && typeof result.data === "object" ? result.data as { error?: string } : null;
  if (result.error || dataError?.error) throw new BackendError(result.error ?? dataError?.error ?? "Backend request failed", result.status ?? 400);
  return result.data;
}
