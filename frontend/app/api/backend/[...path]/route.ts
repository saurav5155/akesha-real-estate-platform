import { auth } from "@/auth";
import { BackendError, callGoogleBackend } from "@/lib/google-backend";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const methods = ["GET", "POST", "PUT", "PATCH", "DELETE"] as const;

async function proxy(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  const apiPath = "/" + path.join("/");
  const method = request.method.toUpperCase();
  if (!methods.includes(method as typeof methods[number])) return NextResponse.json({ message: "Method not allowed" }, { status: 405 });
  const origin = request.headers.get("origin");
  if (method !== "GET" && origin !== request.nextUrl.origin) return NextResponse.json({ message: "Cross-origin request rejected" }, { status: 403 });
  const isAdmin = apiPath.startsWith("/admin/") || apiPath.startsWith("/admin?");
  const session = isAdmin ? await auth() : null;
  const actorEmail = session?.user?.email?.toLowerCase() ?? "";
  if (isAdmin && !actorEmail) return NextResponse.json({ message: "Sign in required" }, { status: 401 });
  let body: unknown = {};
  if (!["GET", "HEAD"].includes(method)) {
    const raw = await request.text();
    if (raw.length > 1000000) return NextResponse.json({ message: "Request too large" }, { status: 413 });
    try { body = raw ? JSON.parse(raw) : {}; } catch { return NextResponse.json({ message: "Invalid JSON body" }, { status: 400 }); }
  }
  const query = Object.fromEntries(request.nextUrl.searchParams.entries());
  try {
    const data = await callGoogleBackend({ method, path: apiPath, query, body }, actorEmail);
    if (data === null || data === undefined) return new NextResponse(null, { status: 204 });
    return NextResponse.json(data);
  } catch (error) {
    const status = error instanceof BackendError ? error.status : 502;
    return NextResponse.json({ message: error instanceof Error ? error.message : "Backend request failed" }, { status });
  }
}
export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
