"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api-client";
import type { Category, PageResponse } from "@/lib/public-api";
import { useAdminRole } from "@/lib/use-admin-role";

type Customer = { id: string; name: string; mobileNumber: string; preferredLocation: string | null; notes: string | null; interests: { categoryId: string; categoryName: string; categorySlug: string }[] };
type FormState = { name: string; mobileNumber: string; preferredLocation: string; notes: string; interestCategoryIds: string[] };
const blank: FormState = { name: "", mobileNumber: "", preferredLocation: "", notes: "", interestCategoryIds: [] };

export default function AdminCustomersPage() {
  const role = useAdminRole();
  const [categories, setCategories] = useState<Category[]>([]);
  const [customers, setCustomers] = useState<Customer[] | null>(null);
  const [form, setForm] = useState(blank);
  const [selected, setSelected] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const loadCustomers = useCallback(async (search = "", categoryId = "") => {
    const params = new URLSearchParams({ page: "0", size: "50" });
    if (search) params.set("q", search);
    if (categoryId) params.set("categoryId", categoryId);
    const result = await apiFetch<PageResponse<Customer>>(`/admin/customers?${params.toString()}`);
    setCustomers(result.content);
  }, []);
  useEffect(() => {
    let active = true;
    async function loadInitialData() {
      try {
        const [allCategories, result] = await Promise.all([
          apiFetch<Category[]>("/admin/categories"),
          apiFetch<PageResponse<Customer>>("/admin/customers?page=0&size=50"),
        ]);
        if (active) {
          setCategories(allCategories);
          setCustomers(result.content);
        }
      } catch {
        if (active) setError("Could not load customer records.");
      }
    }
    void loadInitialData();
    return () => { active = false; };
  }, []);

  function edit(customer: Customer) {
    setSelected(customer.id);
    setForm({ name: customer.name, mobileNumber: customer.mobileNumber, preferredLocation: customer.preferredLocation ?? "", notes: customer.notes ?? "", interestCategoryIds: customer.interests.map((interest) => interest.categoryId) });
    setError("");
  }
  function reset() { setSelected(null); setForm(blank); setError(""); }
  function toggleInterest(id: string) { setForm((current) => ({ ...current, interestCategoryIds: current.interestCategoryIds.includes(id) ? current.interestCategoryIds.filter((item) => item !== id) : [...current.interestCategoryIds, id] })); }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      await apiFetch<Customer>(selected ? `/admin/customers/${selected}` : "/admin/customers", { method: selected ? "PUT" : "POST", body: JSON.stringify({ ...form, fullName: form.name, phoneNumber: form.mobileNumber, categoryIds: form.interestCategoryIds }) });
      await loadCustomers(query, categoryFilter); reset();
    } catch (saveError) { setError(saveError instanceof Error ? saveError.message : "Could not save customer."); }
    finally { setBusy(false); }
  }

  async function remove(customer: Customer) {
    if (!window.confirm(`Archive customer ${customer.name}? Their record and interests will be retained.`)) return;
    setBusy(true); setError("");
    try { await apiFetch<void>(`/admin/customers/${customer.id}`, { method: "DELETE" }); await loadCustomers(query, categoryFilter); if (selected === customer.id) reset(); }
    catch { setError("Could not delete customer."); }
    finally { setBusy(false); }
  }

  async function search(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setError(""); try { await loadCustomers(query.trim(), categoryFilter); } catch { setError("Customer search failed."); } }

  return <section className="admin-page"><div className="admin-page-heading"><div><h1>Customers</h1><p>Maintain customer contact information and property interests.</p></div></div>
    {error && <p className="admin-alert" role="alert">{error}</p>}
    <form className="admin-search" onSubmit={search}><input aria-label="Search customers" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name or mobile number" /><select aria-label="Filter by property interest" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}><option value="">All interests</option>{categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select><button className="admin-button">Search</button></form>
    <div className="admin-two-column"><form className="admin-panel admin-form" onSubmit={save}><h2>{selected ? "Edit customer" : "Add customer"}</h2>
      <label>Name<input required maxLength={140} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
      <label>Mobile number<input required pattern="[+0-9()\- ]{7,20}" value={form.mobileNumber} onChange={(e) => setForm({ ...form, mobileNumber: e.target.value })} /></label>
      <label>Preferred location<input maxLength={240} value={form.preferredLocation} onChange={(e) => setForm({ ...form, preferredLocation: e.target.value })} /></label>
      <fieldset className="admin-interest-list"><legend>Property interests (choose at least one)</legend>{categories.filter((category) => category.active).map((category) => <label key={category.id} className="admin-checkbox"><input type="checkbox" checked={form.interestCategoryIds.includes(category.id)} onChange={() => toggleInterest(category.id)} />{category.name}</label>)}</fieldset>
      <label>Notes<textarea maxLength={5000} rows={4} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
      <div className="admin-form-footer"><button className="admin-button" disabled={busy || form.interestCategoryIds.length === 0}>{busy ? "Saving…" : selected ? "Save changes" : "Add customer"}</button>{selected && <button type="button" className="admin-button admin-button-secondary" onClick={reset}>Cancel</button>}</div>
    </form><div className="admin-panel admin-record-list"><h2>Customer list</h2>{customers?.map((customer) => <article key={customer.id}><div><strong>{customer.name}</strong><small>{customer.mobileNumber} · {customer.preferredLocation || "Location not set"}</small><small>{customer.interests.map((interest) => interest.categoryName).join(", ")}</small></div><div className="admin-record-actions"><button type="button" onClick={() => edit(customer)}>Edit</button>{role === "SUPER_ADMIN" && <button type="button" onClick={() => void remove(customer)} disabled={busy}>Archive</button>}</div></article>)}{!customers && !error && <p className="admin-loading" role="status">Loading customers…</p>}{customers?.length === 0 && <p className="admin-loading">No customer records found.</p>}</div></div>
  </section>;
}
