"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { GoogleSignInButton } from "@/components/admin/GoogleSignInButton";
import { ApiError, signInWithGoogle } from "@/lib/api-client";
import { loginErrorForCode, loginErrorMessage } from "@/lib/auth-errors";
import { useSignedIn } from "@/lib/use-signed-in";

const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";
const configured = Boolean(clientId && process.env.NEXT_PUBLIC_APPS_SCRIPT_URL);

export function AdminLoginForm() {
  const router = useRouter();
  const signedIn = useSignedIn();
  const redirectError = loginErrorMessage(useSearchParams().get("error"));
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const error = configured ? failure ?? redirectError : loginErrorForCode("AUTH_NOT_CONFIGURED");

  useEffect(() => { if (signedIn) router.replace("/admin/dashboard"); }, [signedIn, router]);

  async function submit(credential: string) {
    setFailure("");
    setBusy(true);
    try {
      await signInWithGoogle(credential);
    } catch (error) {
      setFailure(loginErrorForCode(error instanceof ApiError ? error.code : undefined));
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
          {(busy || signedIn) && <p role="status" className="text-sm text-stone-600">Signing in…</p>}
          {configured && <div hidden={busy || Boolean(signedIn)}>
            <GoogleSignInButton clientId={clientId} onCredential={(credential) => void submit(credential)} onUnavailable={() => setFailure("Google sign-in could not be loaded. Check your connection or ad blocker, then reload the page.")} />
          </div>}
        </div>
      </section>
    </main>
  );
}
