import { auth } from "@/auth";
import { BackendError, callGoogleBackend } from "@/lib/google-backend";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export async function GET() {
  const session = await auth();
  const email = session?.user?.email?.toLowerCase();
  if (!email) return NextResponse.json({ message: "Sign in required" }, { status: 401 });
  try {
    return NextResponse.json(await callGoogleBackend({ method: "POST", path: "/auth/authorize", body: {} }, email));
  } catch (error) {
    const status = error instanceof BackendError ? error.status : 502;
    return NextResponse.json({ message: error instanceof Error ? error.message : "Session check failed" }, { status });
  }
}
