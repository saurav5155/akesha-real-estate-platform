import { auth } from "@/auth";
import { isAuthConfigured } from "@/lib/auth-config";
import { callGoogleBackend, describeBackendError } from "@/lib/google-backend";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export async function GET() {
  if (!isAuthConfigured()) return NextResponse.json({ message: "Sign-in is not available", code: "AUTH_NOT_CONFIGURED" }, { status: 503 });
  const session = await auth();
  const email = session?.user?.email?.toLowerCase();
  if (!email) return NextResponse.json({ message: "Sign in required" }, { status: 401 });
  try {
    return NextResponse.json(await callGoogleBackend({ method: "POST", path: "/auth/authorize", body: {} }, email));
  } catch (error) {
    const { status, ...body } = describeBackendError(error);
    return NextResponse.json(body, { status });
  }
}
