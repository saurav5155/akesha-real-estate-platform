"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api-client";

type Session = { username: string; role: string };

export function AdminAuthGuard({ children }: Readonly<{ children: React.ReactNode }>) {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let current = true;
    apiFetch<Session>("/auth/me")
      .then((value) => { if (current) setSession(value); })
      .catch(() => { if (current) router.replace("/admin/login"); })
      .finally(() => { if (current) setChecking(false); });
    return () => { current = false; };
  }, [router]);

  if (checking || !session) {
    return <main className="grid min-h-screen place-items-center text-sm text-[var(--muted)]">Checking admin session…</main>;
  }
  return <>{children}</>;
}
