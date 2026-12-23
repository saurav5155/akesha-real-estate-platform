"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/api-client";
import type { PageResponse } from "@/lib/public-api";

type Enquiry = { id: string; propertyId: string | null; propertyTitle: string | null; contactName: string; mobileNumber: string; enquiryType: string; preferredCategoryName: string | null; preferredLocation: string | null; budget: string | null; privacyConsent: boolean; message: string | null; internalNotes: string | null; status: "NEW" | "CONTACTED" | "IN_PROGRESS" | "CLOSED" | "SPAM"; createdAt: string };

export default function AdminEnquiriesPage() {
  const [items, setItems] = useState<Enquiry[] | null>(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [savedId, setSavedId] = useState<string | null>(null);
  const refresh = useCallback(() => apiFetch<PageResponse<Enquiry>>("/admin/enquiries?page=0&size=50").then((result) => setItems(result.content)), []);
  useEffect(() => { refresh().catch(() => setError("Could not load enquiries.")); }, [refresh]);
  useEffect(() => {
    if (!window.location.hash.startsWith("#enquiry-")) return;
    const timer = window.setTimeout(() => document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: "smooth", block: "center" }), 100);
    return () => window.clearTimeout(timer);
  }, [items]);

  async function setStatus(id: string, status: Enquiry["status"]) {
    setBusyId(id); setError("");
    try { await apiFetch(`/admin/enquiries/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }); await refresh(); }
    catch { setError("Could not update enquiry status."); }
    finally { setBusyId(null); }
  }

  async function saveNotes(item: Enquiry) {
    setBusyId(item.id); setError(""); setSavedId(null);
    try {
      await apiFetch(`/admin/enquiries/${item.id}/notes`, { method: "PATCH", body: JSON.stringify({ internalNotes: noteDrafts[item.id] ?? item.internalNotes ?? "" }) });
      await refresh(); setSavedId(item.id);
    } catch { setError("Could not save internal notes."); }
    finally { setBusyId(null); }
  }

  return <section className="admin-page"><div className="admin-page-heading"><div><h1>Enquiries</h1><p>Review property and owner enquiries sent from the public website.</p></div></div>
    {error && <p className="admin-alert" role="alert">{error}</p>}
    <div className="admin-enquiry-list">{items?.map((item) => <article className="admin-panel admin-enquiry-card" id={`enquiry-${item.id}`} key={item.id}><div className="enquiry-card-top"><div><span className="eyebrow dark-eyebrow">{item.enquiryType.replaceAll("_", " ")}</span><h2>{item.contactName}</h2><p>{item.mobileNumber} · {new Date(item.createdAt).toLocaleString()}</p></div><select aria-label={`Status for ${item.contactName}`} value={item.status} disabled={busyId === item.id} onChange={(e) => void setStatus(item.id, e.target.value as Enquiry["status"])}><option value="NEW">New</option><option value="CONTACTED">Contacted</option><option value="IN_PROGRESS">In progress</option><option value="CLOSED">Closed</option><option value="SPAM">Spam</option></select></div>{item.propertyTitle && <p><strong>Property:</strong> {item.propertyTitle}</p>}{item.preferredCategoryName && <p><strong>Category:</strong> {item.preferredCategoryName}</p>}{item.preferredLocation && <p><strong>Preferred location:</strong> {item.preferredLocation}</p>}{item.budget && <p><strong>Budget:</strong> {item.budget}</p>}{item.message && <p className="enquiry-message">{item.message}</p>}<p className="enquiry-consent-status">Privacy consent: {item.privacyConsent ? "Recorded" : "Not recorded"}</p><a className="admin-row-link" href={`https://wa.me/${item.mobileNumber.replace(/\D/g, "")}?text=${encodeURIComponent(`Hello ${item.contactName}, thank you for your enquiry${item.propertyTitle ? ` about ${item.propertyTitle}` : ""}. How may we assist you?`)}`} target="_blank" rel="noreferrer">Contact on WhatsApp ↗</a><label className="enquiry-notes-label">Internal notes<textarea rows={3} maxLength={10000} value={noteDrafts[item.id] ?? item.internalNotes ?? ""} onChange={(event) => setNoteDrafts((current) => ({ ...current, [item.id]: event.target.value }))} placeholder="Visible to admins only" /></label><div className="enquiry-notes-footer"><button className="admin-button admin-button-secondary" type="button" disabled={busyId === item.id} onClick={() => void saveNotes(item)}>{busyId === item.id ? "Saving…" : "Save internal notes"}</button>{savedId === item.id && <span className="admin-success-inline" role="status">Notes saved</span>}</div></article>)}{!items && !error && <p className="admin-loading" role="status">Loading enquiries…</p>}{items?.length === 0 && !error && <div className="admin-panel admin-loading">No enquiries received yet.</div>}</div>
  </section>;
}
