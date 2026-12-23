"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api-client";
import type { Category } from "@/lib/public-api";
import { useAdminRole } from "@/lib/use-admin-role";

type CategoryForm = { name: string; slug: string; description: string; active: boolean };
const empty: CategoryForm = { name: "", slug: "", description: "", active: true };

export default function AdminCategoriesPage() {
  const role = useAdminRole();
  const [items, setItems] = useState<Category[] | null>(null);
  const [form, setForm] = useState<CategoryForm>(empty);
  const [selected, setSelected] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const refresh = useCallback(() => apiFetch<Category[]>("/admin/categories").then(setItems), []);
  useEffect(() => { refresh().catch(() => setError("Could not load categories.")); }, [refresh]);

  function edit(category: Category) { setSelected(category.id); setForm({ name: category.name, slug: category.slug, description: category.description ?? "", active: category.active }); setError(""); }
  function reset() { setSelected(null); setForm(empty); setError(""); }
  function field(name: keyof CategoryForm, value: string | boolean) { setForm((current) => ({ ...current, [name]: value })); }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      await apiFetch<Category>(selected ? `/admin/categories/${selected}` : "/admin/categories", { method: selected ? "PUT" : "POST", body: JSON.stringify(form) });
      await refresh(); reset();
    } catch (saveError) { setError(saveError instanceof Error ? saveError.message : "Could not save category."); }
    finally { setBusy(false); }
  }

  async function remove(category: Category) {
    if (!window.confirm(`Deactivate ${category.name}? Existing property and customer records will be kept.`)) return;
    setBusy(true); setError("");
    try { await apiFetch<void>(`/admin/categories/${category.id}`, { method: "DELETE" }); await refresh(); if (selected === category.id) reset(); }
    catch (deleteError) { setError(deleteError instanceof Error ? deleteError.message : "Could not delete category."); }
    finally { setBusy(false); }
  }

  return <section className="admin-page"><div className="admin-page-heading"><div><h1>Categories</h1><p>Manage the five initial property categories and future additions.</p></div></div>
    {error && <p className="admin-alert" role="alert">{error}</p>}
    <div className="admin-two-column"><form className="admin-panel admin-form" onSubmit={save}><h2>{selected ? "Edit category" : "Add category"}</h2>
      <label>Category name<input required maxLength={100} value={form.name} onChange={(e) => field("name", e.target.value)} /></label>
      <label>Slug<input required maxLength={120} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" value={form.slug} onChange={(e) => field("slug", e.target.value)} placeholder="flats-apartments" /></label>
      <label>Description<textarea maxLength={500} rows={3} value={form.description} onChange={(e) => field("description", e.target.value)} /></label>
      <label className="admin-checkbox"><input type="checkbox" checked={form.active} onChange={(e) => field("active", e.target.checked)} /> Active on public website</label>
      <div className="admin-form-footer"><button className="admin-button" disabled={busy}>{busy ? "Saving…" : selected ? "Save changes" : "Create category"}</button>{selected && <button type="button" className="admin-button admin-button-secondary" onClick={reset}>Cancel</button>}</div>
    </form><div className="admin-panel admin-record-list"><h2>Current categories</h2>{items?.map((category) => <article key={category.id}><div><strong>{category.name}</strong><small>/{category.slug} · {category.active ? "Active" : "Inactive"}</small></div><div className="admin-record-actions"><button type="button" onClick={() => edit(category)}>Edit</button>{role === "SUPER_ADMIN" && <button type="button" onClick={() => void remove(category)} disabled={busy}>{category.active ? "Deactivate" : "Disable"}</button>}</div></article>)}{!items && !error && <p className="admin-loading" role="status">Loading categories…</p>}{items?.length === 0 && <p className="admin-loading">No categories found.</p>}</div></div>
  </section>;
}
