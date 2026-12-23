// Calls the Apps Script web app straight from the browser. Everything here is public: the address is not a secret,
// and Apps Script checks the admin session itself on every private request.

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  constructor(message: string, status: number, code = "REQUEST_FAILED") {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export type BackendRequest = { method: string; path: string; query?: Record<string, string>; body?: unknown };

const UNAVAILABLE = "The service is temporarily unavailable. Please try again shortly.";
const serverMessages: Record<string, string> = {
  IMAGEKIT_NOT_CONFIGURED: "ImageKit is not configured",
  IMAGEKIT_UNAVAILABLE: "ImageKit could not complete the request. Please try again.",
};

/** Public reads are plain GETs. Everything else is a POST whose body carries the session, keeping it out of URLs. */
export async function callBackend<T>({ method, path, query = {}, body = {} }: BackendRequest, session?: string): Promise<T> {
  const endpoint = process.env.NEXT_PUBLIC_APPS_SCRIPT_URL;
  if (!endpoint) throw new ApiError(UNAVAILABLE, 503, "BACKEND_NOT_CONFIGURED");
  const publicRead = method === "GET" && !path.startsWith("/admin/");

  let result: { status?: number; data?: unknown };
  try {
    const response = await fetch(publicRead ? `${endpoint}?${new URLSearchParams({ ...query, path })}` : endpoint, {
      method: publicRead ? "GET" : "POST",
      // Apps Script can't answer the preflight check browsers make for JSON, so the JSON is sent as plain text.
      ...(publicRead ? {} : { headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ request: { method, path, query, body }, session }) }),
      credentials: "omit",
      signal: AbortSignal.timeout(30000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    // Apps Script answers with an HTML page when it is down or access is blocked, so parsing can fail too.
    result = await response.json();
    if (!result || typeof result !== "object") throw new Error("Unexpected response");
  } catch {
    throw new ApiError(UNAVAILABLE, 502, "BACKEND_UNAVAILABLE");
  }

  // Apps Script always replies with HTTP 200; the real status is inside the reply.
  const status = result.status ?? 200;
  if (status < 400) return result.data as T;
  const { error, code } = (result.data ?? {}) as { error?: string; code?: string };
  if (status < 500) throw new ApiError(error ?? "The request could not be completed.", status, code);
  throw new ApiError(serverMessages[code ?? ""] ?? UNAVAILABLE, status, code === "REQUEST_FAILED" ? "BACKEND_UNAVAILABLE" : code);
}
