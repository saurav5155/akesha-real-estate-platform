import { ApiError, callBackend } from "./backend.ts";
import { clearSession, currentSession, saveSession, type AdminSession } from "./session.ts";

export { ApiError };

// These mean the session can't be used any more, whichever page noticed it.
const sessionEnding = new Set(["SIGN_IN_REQUIRED", "ADMIN_NOT_REGISTERED", "ADMIN_INACTIVE"]);
const pendingReads = new Map<string, Promise<unknown>>();

/** Identical reads made at the same time share one request; any change starts fresh ones. */
export function apiFetch<T>(path: string, init?: { method?: string; body?: string }): Promise<T> {
  if ((init?.method ?? "GET").toUpperCase() !== "GET") {
    pendingReads.clear();
    return send<T>(path, init).finally(() => pendingReads.clear());
  }
  const pending = pendingReads.get(path);
  if (pending) return pending as Promise<T>;
  const read = send<T>(path, init).finally(() => { if (pendingReads.get(path) === read) pendingReads.delete(path); });
  pendingReads.set(path, read);
  return read;
}

async function send<T>(path: string, init?: { method?: string; body?: string }): Promise<T> {
  const method = (init?.method ?? "GET").toUpperCase();
  const { pathname, searchParams } = new URL(path, "http://path.invalid");
  const request = { method, path: pathname, query: Object.fromEntries(searchParams), body: init?.body ? JSON.parse(init.body) as unknown : {} };
  if (!pathname.startsWith("/admin/") && !pathname.startsWith("/auth/")) return callBackend<T>(request);

  const session = currentSession();
  if (!session) {
    clearSession("SIGN_IN_REQUIRED");
    throw new ApiError("Your session has ended. Please sign in again.", 401, "SIGN_IN_REQUIRED");
  }
  try {
    return await callBackend<T>(request, session.token);
  } catch (error) {
    // A slow reply to an old session must not end one that started since.
    if (error instanceof ApiError && sessionEnding.has(error.code) && currentSession()?.token === session.token) clearSession(error.code);
    throw error;
  }
}

/** Exchanges Google's proof of identity for a session. Apps Script does the checking. */
export async function signInWithGoogle(credential: string) {
  saveSession(await callBackend<AdminSession>({ method: "POST", path: "/auth/google", body: { credential } }));
}

/** Confirms the session and returns the administrator's current role. */
export function verifySession() {
  return send<{ role: string }>("/auth/session", { method: "POST" });
}

export function signOut() {
  const session = currentSession();
  clearSession();
  // The tab is signed out either way; this also stops the token working anywhere else.
  if (session) void callBackend({ method: "POST", path: "/auth/logout" }, session.token).catch(() => {});
}
