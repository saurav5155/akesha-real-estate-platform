"use client";

import { useEffect, useState } from "react";

export function useAdminRole() {
  const [role, setRole] = useState<string>("");
  useEffect(() => {
    let active = true;
    fetch("/api/session", { cache: "no-store" }).then(async (response) => response.ok ? response.json() as Promise<{ role?: string }> : null)
      .then((session) => { if (active) setRole(session?.role ?? ""); }).catch(() => { if (active) setRole(""); });
    return () => { active = false; };
  }, []);
  return role;
}
