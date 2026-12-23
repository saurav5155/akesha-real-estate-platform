import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { isAuthConfigured } from "@/lib/auth-config";
import { loginErrorMessage } from "@/lib/auth-errors";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage({ searchParams }: Readonly<{ searchParams: Promise<{ error?: string | string[] }> }>) {
  const { error } = await searchParams;
  const configured = isAuthConfigured();
  const message = loginErrorMessage(Array.isArray(error) ? error[0] : error, configured);
  return <AdminLoginForm key={message} initialError={message} configured={configured} />;
}
