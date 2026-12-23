"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { loginErrorPath } from "@/lib/auth-errors";

type Session = { username: string; role: string };

export function AdminAuthGuard({ children }: Readonly<{ children: React.ReactNode }>) {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let current = true;
    async function check() {
      const response = await fetch("/api/session", { cache: "no-store" });
      if (response.ok) {
        const value = await response.json() as Session;
        if (current) setSession(value);
        return;
      }
      const body = await response.json().catch(() => null) as { code?: string } | null;
      if (current) router.replace(response.status === 401 ? "/admin/login" : loginErrorPath(body?.code));
    }
    check()
      .catch(() => { if (current) router.replace(loginErrorPath("BACKEND_UNAVAILABLE")); })
      .finally(() => { if (current) setChecking(false); });
    return () => { current = false; };
  }, [router]);

  if (checking || !session) {
    return <main className="grid min-h-screen place-items-center text-sm text-[var(--muted)]">Checking admin session…</main>;
  }
  return <>{children}</>;
}
