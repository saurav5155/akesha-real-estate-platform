"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api-client";

type AdminUser = { adminId: string; name: string; email: string; role: "SUPER_ADMIN" | "ADMIN"; status: "ACTIVE" | "INACTIVE"; createdAt: string; lastLoginAt: string };
export default function AdminUsersPage() {
  const [items, setItems] = useState<AdminUser[] | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AdminUser["role"]>("ADMIN");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const refresh = useCallback(async () => setItems(await apiFetch<AdminUser[]>("/admin/users")), []);
  useEffect(() => { let active = true; async function load() { try { const users = await apiFetch<AdminUser[]>("/admin/users"); if (active) setItems(users); } catch { if (active) setError("Only an active Super Admin can manage administrator accounts."); } } void load(); return () => { active = false; }; }, []);
  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try { await apiFetch<AdminUser>("/admin/users", { method: "POST", body: JSON.stringify({ name, email, role }) }); setName(""); setEmail(""); setRole("ADMIN"); await refresh(); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not add administrator."); }
    finally { setBusy(false); }
  }
  async function update(item: AdminUser, patch: Partial<AdminUser>) {
    setBusy(true); setError("");
    try { await apiFetch<AdminUser>(`/admin/users/${item.adminId}`, { method: "PATCH", body: JSON.stringify(patch) }); await refresh(); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not update administrator."); }
    finally { setBusy(false); }
  }
  return <section className="admin-page"><div className="admin-page-heading"><div><h1>Administrators</h1><p>Only approved Google accounts can access Akesha Admin.</p></div></div>
    {error && <p className="admin-alert" role="alert">{error}</p>}
    <form className="admin-panel admin-form" onSubmit={add}><h2>Add an administrator</h2><div className="admin-form-grid"><label>Name<input required maxLength={140} value={name} onChange={(e) => setName(e.target.value)} /></label><label>Google account email<input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label><label>Role<select value={role} onChange={(e) => setRole(e.target.value as AdminUser["role"])}><option value="ADMIN">Admin</option><option value="SUPER_ADMIN">Super Admin</option></select></label></div><button className="admin-button" disabled={busy}>{busy ? "Saving…" : "Add account"}</button></form>
    <div className="admin-panel admin-record-list"><h2>Approved accounts</h2>{items?.map((item) => <article key={item.adminId}><div><strong>{item.name}</strong><small>{item.email} · {item.role} · {item.status}</small><small>{item.lastLoginAt ? `Last login ${new Date(item.lastLoginAt).toLocaleString()}` : "No successful sign-in yet"}</small></div><div className="admin-record-actions"><select aria-label={`Role for ${item.email}`} value={item.role} disabled={busy} onChange={(e) => void update(item, { role: e.target.value as AdminUser["role"] })}><option value="ADMIN">Admin</option><option value="SUPER_ADMIN">Super Admin</option></select><button type="button" disabled={busy} onClick={() => void update(item, { status: item.status === "ACTIVE" ? "INACTIVE" : "ACTIVE" })}>{item.status === "ACTIVE" ? "Deactivate" : "Activate"}</button></div></article>)}{!items && !error && <p className="admin-loading" role="status">Loading administrator accounts…</p>}{items?.length === 0 && <p className="admin-loading">No administrator accounts found.</p>}</div>
  </section>;
}
