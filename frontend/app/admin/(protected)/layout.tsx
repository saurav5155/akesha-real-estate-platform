import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AdminAuthGuard } from "@/components/admin/AdminAuthGuard";
import { AdminShell } from "@/components/admin/AdminShell";
import { isAuthConfigured } from "@/lib/auth-config";

export default async function ProtectedAdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Reads only the signed session cookie, so it is quick; AdminAuthGuard confirms the role with the backend.
  const session = isAuthConfigured() ? await auth() : null;
  if (!session?.user?.email) redirect("/admin/login");
  return <AdminAuthGuard><AdminShell>{children}</AdminShell></AdminAuthGuard>;
}
