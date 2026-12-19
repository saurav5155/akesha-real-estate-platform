"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api-client";

export function AdminShell({ children }: Readonly<{ children: React.ReactNode }>) {
  const router = useRouter();

  async function logout() {
    try {
      await apiFetch<void>("/auth/logout", { method: "POST" });
    } finally {
      router.replace("/admin/login");
    }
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
            <Link href="/admin/website-settings">Website settings</Link>
            <button type="button" onClick={logout} className="font-medium text-[var(--brand)]">Log out</button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-10">{children}</main>
    </div>
  );
}
