/** The admin's temporary sign-in. Kept in sessionStorage, so it goes when the tab closes. */
export type AdminSession = { token: string; expiresAt: number; role: string };

const KEY = "akesha-admin-session";
const listeners = new Set<() => void>();
let endReason = "";

export function currentSession(): AdminSession | null {
  try {
    const session = JSON.parse(window.sessionStorage.getItem(KEY) ?? "null") as AdminSession | null;
    return session && typeof session.token === "string" && session.expiresAt > Date.now() ? session : null;
  } catch {
    return null;
  }
}

export function saveSession({ token, expiresAt, role }: AdminSession) {
  window.sessionStorage.setItem(KEY, JSON.stringify({ token, expiresAt, role }));
  endReason = "";
  listeners.forEach((listener) => listener());
}

/** `reason` is an error code to explain on the sign-in page; leave it out for a normal log out. */
export function clearSession(reason = "") {
  window.sessionStorage.removeItem(KEY);
  endReason = reason;
  listeners.forEach((listener) => listener());
}

export function sessionEndReason() {
  return endReason;
}

export function onSessionChange(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
