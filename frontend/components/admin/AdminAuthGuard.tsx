"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { verifySession } from "@/lib/api-client";
import { loginErrorPath } from "@/lib/auth-errors";
import { currentSession, sessionEndReason } from "@/lib/session";
import { AdminRoleContext } from "@/lib/use-admin-role";
import { useSignedIn } from "@/lib/use-signed-in";

/**
 * Sends signed-out visitors to the login page. This is for convenience, not security: the page files are public
 * and contain no data, and Apps Script authorizes every admin request itself.
 */
export function AdminAuthGuard({ children }: Readonly<{ children: React.ReactNode }>) {
  const router = useRouter();
  const signedIn = useSignedIn();
  const [confirmedRole, setRole] = useState("");

  useEffect(() => {
    if (signedIn !== false) return;
    const reason = sessionEndReason();
    router.replace(reason ? loginErrorPath(reason) : "/admin/login");
  }, [signedIn, router]);

  useEffect(() => {
    if (!signedIn) return;
    let current = true;
    // A rejected session signs the tab out by itself. During an outage the page's own requests explain the problem.
    verifySession().then(({ role }) => { if (current) setRole(role); }, () => {});
    return () => { current = false; };
  }, [signedIn]);

  if (!signedIn) return <main className="grid min-h-screen place-items-center text-sm text-[var(--muted)]" role="status">{signedIn === null ? "Loading…" : "Returning to sign-in…"}</main>;
  return <AdminRoleContext.Provider value={confirmedRole || currentSession()?.role || ""}>{children}</AdminRoleContext.Provider>;
}
