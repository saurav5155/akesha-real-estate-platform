"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiFetch } from "@/lib/api-client";

type Session = { username: string; role: string };

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await apiFetch<{ token: string }>("/auth/csrf");
      await apiFetch<Session>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ username, password }),
      });
      router.replace("/admin/dashboard");
    } catch {
      setError("Sign-in failed. Check your credentials and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="admin-login-page grid min-h-screen place-items-center bg-stone-50 px-6 py-12">
      <section className="w-full max-w-md rounded-xl border border-stone-200 bg-white p-8 shadow-sm">
        <Link href="/" className="text-sm font-medium text-[var(--brand)]">← Akesha Real Estate</Link>
        <h1 className="admin-login-title mt-8 text-2xl font-semibold">Admin sign in</h1>
        <p className="admin-login-description mt-2 text-sm text-stone-600">Sign in to manage property listings and customer records.</p>
        <form className="mt-7 space-y-5" onSubmit={submit}>
          <label className="block text-sm font-medium">
            Username
            <input className="admin-login-input mt-2 w-full rounded-md border border-stone-300 px-3 py-2.5 outline-none focus:border-[var(--brand)]" required autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} />
          </label>
          <label className="block text-sm font-medium">
            Password
            <input className="admin-login-input mt-2 w-full rounded-md border border-stone-300 px-3 py-2.5 outline-none focus:border-[var(--brand)]" required type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} />
          </label>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <button disabled={busy} className="w-full rounded-md bg-[var(--brand)] px-4 py-3 font-medium text-white disabled:opacity-60">
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </section>
    </main>
  );
}
