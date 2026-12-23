"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { loginErrorPath } from "@/lib/auth-errors";
import { AdminRoleContext } from "@/lib/use-admin-role";

/**
 * Confirms the account is still an active administrator while the page loads its data.
 * Pages don't wait for this: the layout already requires a signed-in session, and the backend
 * authorizes every admin request itself.
 */
export function AdminAuthGuard({ children }: Readonly<{ children: React.ReactNode }>) {
  const router = useRouter();
  const [role, setRole] = useState("");
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    let current = true;
    function leave(path: string) {
      if (!current) return;
      setDenied(true);
      router.replace(path);
    }
    async function check() {
      const response = await fetch("/api/session", { cache: "no-store" });
      const body = await response.json().catch(() => null) as { role?: string; code?: string } | null;
      if (!response.ok) leave(response.status === 401 ? "/admin/login" : loginErrorPath(body?.code));
      else if (current) setRole(body?.role ?? "");
    }
    check().catch(() => leave(loginErrorPath("BACKEND_UNAVAILABLE")));
    return () => { current = false; };
  }, [router]);

  if (denied) return <main className="grid min-h-screen place-items-center text-sm text-[var(--muted)]">Returning to sign-in…</main>;
  return <AdminRoleContext.Provider value={role}>{children}</AdminRoleContext.Provider>;
}
