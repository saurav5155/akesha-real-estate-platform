"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { signOut } from "next-auth/react";

export function AdminShell({ children }: Readonly<{ children: React.ReactNode }>) {
  const [role, setRole] = useState<string>("");
  useEffect(() => { fetch("/api/session", { cache: "no-store" }).then((r) => r.ok ? r.json() : null).then((v) => setRole(v?.role ?? "")).catch(() => setRole("")); }, []);
  async function logout() {
    await signOut({ redirect: true, redirectTo: "/admin/login" });
  }

  return (
    <div className="admin-shell min-h-screen bg-stone-50">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href="/admin/dashboard" className="font-semibold text-[var(--brand)]">Akesha Admin</Link>
          <nav className="flex flex-wrap items-center gap-4 text-sm text-stone-600" aria-label="Admin navigation">
            <Link href="/admin/dashboard">Dashboard</Link>
            <Link href="/admin/properties">Properties</Link>
            <Link href="/admin/listing-requests">Listing requests</Link>
            <Link href="/admin/categories">Categories</Link>
            <Link href="/admin/customers">Customers</Link>
            <Link href="/admin/enquiries">Enquiries</Link>
            {role === "SUPER_ADMIN" && <><Link href="/admin/website-settings">Website settings</Link><Link href="/admin/users">Administrators</Link></>}
            <button type="button" onClick={logout} className="font-medium text-[var(--brand)]">Log out</button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-10">{children}</main>
    </div>
  );
}
