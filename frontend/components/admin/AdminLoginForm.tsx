"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";

export function AdminLoginForm({ initialError, configured }: Readonly<{ initialError: string; configured: boolean }>) {
  const [error, setError] = useState(initialError);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setError("");
    setBusy(true);
    try {
      await signIn("google", { redirectTo: "/admin/dashboard" });
    } catch {
      setError("Google sign-in could not be started. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="admin-login-page grid min-h-screen place-items-center bg-stone-50 px-6 py-12">
      <section className="w-full max-w-md rounded-xl border border-stone-200 bg-white p-8 shadow-sm">
        <Link href="/" className="text-sm font-medium text-[var(--brand)]">← Akesha Real Estate</Link>
        <h1 className="admin-login-title mt-8 text-2xl font-semibold">Admin sign in</h1>
        <p className="admin-login-description mt-2 text-sm text-stone-600">Use a Google account approved by the Akesha Super Admin.</p>
        <div className="mt-7 space-y-5">
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <button type="button" onClick={() => void submit()} disabled={busy || !configured} className="w-full rounded-md bg-[var(--brand)] px-4 py-3 font-medium text-white disabled:opacity-60">
            {busy ? "Opening Google…" : "Continue with Google"}
          </button>
        </div>
      </section>
    </main>
  );
}
