"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api-client";
import type { PageResponse } from "@/lib/public-api";

type RequestItem = { id: string; ownerName: string; mobileNumber: string; category: { name: string }; offerType: "SALE" | "RENT" | "LEASE"; title: string; location: string; price: number | null; description: string | null; status: "PENDING" | "APPROVED" | "REJECTED"; reviewNote: string | null; createdPropertyId: string | null; createdAt: string };
const label = (type: RequestItem["offerType"]) => type === "SALE" ? "For sale" : type === "RENT" ? "For rent" : "For lease";

export default function ListingRequestsPage() {
  const [items, setItems] = useState<RequestItem[] | null>(null);
  const [status, setStatus] = useState("PENDING");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const refresh = useCallback(async () => {
    const query = status === "ALL" ? "" : `&status=${status}`;
    const result = await apiFetch<PageResponse<RequestItem>>(`/admin/listing-requests?page=0&size=50${query}`);
    setItems(result.content);
  }, [status]);
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const query = status === "ALL" ? "" : `&status=${status}`;
        const result = await apiFetch<PageResponse<RequestItem>>(`/admin/listing-requests?page=0&size=50${query}`);
        if (active) setItems(result.content);
      } catch { if (active) setError("Could not load listing requests."); }
    }
    void load();
    return () => { active = false; };
  }, [status]);
  async function decide(item: RequestItem, decision: "APPROVED" | "REJECTED") {
    const reviewNote = window.prompt(decision === "APPROVED" ? "Optional note for this approval:" : "Optional reason for rejecting this request:");
    if (reviewNote === null) return;
    setBusy(item.id); setError(""); setMessage("");
    try {
      await apiFetch(`/admin/listing-requests/${item.id}/decision`, { method: "PATCH", body: JSON.stringify({ status: decision, reviewNote }) });
      setMessage(decision === "APPROVED" ? `${item.title} approved. Convert it to a draft property when you are ready.` : `${item.title} rejected.`);
      await refresh();
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Could not review this request."); }
    finally { setBusy(null); }
  }
  async function convert(item: RequestItem) {
    if (!window.confirm(`Convert “${item.title}” into a draft property? It will not appear publicly until you publish it.`)) return;
    setBusy(item.id); setError(""); setMessage("");
    try {
      await apiFetch(`/admin/listing-requests/${item.id}/convert`, { method: "POST" });
      setMessage(`${item.title} was converted into a draft property.`);
      await refresh();
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Could not convert this request."); }
    finally { setBusy(null); }
  }
  return <section className="admin-page"><div className="admin-page-heading"><div><h1>Listing requests</h1><p>Review owner submissions. Approval does not publish or create a listing; conversion is a separate admin action.</p></div><label className="admin-filter-label">Show<select value={status} onChange={(event) => { setStatus(event.target.value); setItems(null); setError(""); }}><option value="PENDING">Pending</option><option value="APPROVED">Approved</option><option value="REJECTED">Rejected</option><option value="ALL">All requests</option></select></label></div>
    {error && <p className="admin-alert" role="alert">{error}</p>}
    {message && <p className="admin-success" role="status">{message}</p>}
    <div className="admin-enquiry-list">{items?.map((item) => <article className="admin-panel admin-enquiry-card listing-request-card" key={item.id}><div className="enquiry-card-top"><div><span className="eyebrow dark-eyebrow">{item.category.name} · {label(item.offerType)}</span><h2>{item.title}</h2><p>{item.ownerName} · {item.mobileNumber} · {new Date(item.createdAt).toLocaleString()}</p></div><span className={`request-status ${item.status.toLowerCase()}`}>{item.status}</span></div><p><strong>Location:</strong> {item.location} · <strong>Expected:</strong> {item.price == null ? "Price on request" : `₹${item.price.toLocaleString("en-IN")}`}</p>{item.description && <p className="enquiry-message">{item.description}</p>}{item.reviewNote && <p><strong>Review note:</strong> {item.reviewNote}</p>}<p><a className="admin-row-link" href={`https://wa.me/${item.mobileNumber.replace(/\D/g, "")}?text=${encodeURIComponent(`Hello ${item.ownerName}, regarding your property listing request for ${item.title}.`)}`} target="_blank" rel="noreferrer">Contact owner on WhatsApp ↗</a></p>{item.createdPropertyId && <p>Draft property #{item.createdPropertyId}. <Link className="admin-row-link" href={`/admin/property?id=${item.createdPropertyId}`}>Edit listing, media, and publication →</Link></p>}{item.status === "PENDING" && <div className="admin-form-footer"><button className="admin-button" disabled={busy === item.id} onClick={() => void decide(item, "APPROVED")}>Approve request</button><button className="admin-button admin-button-danger" disabled={busy === item.id} onClick={() => void decide(item, "REJECTED")}>Reject request</button></div>}{item.status === "APPROVED" && !item.createdPropertyId && <div className="admin-form-footer"><button className="admin-button" disabled={busy === item.id} onClick={() => void convert(item)}>Convert to draft property</button></div>}</article>)}{!items && !error && <p className="admin-loading" role="status">Loading listing requests…</p>}{items?.length === 0 && !error && <div className="admin-panel admin-loading">No {status === "ALL" ? "listing" : status.toLowerCase()} requests.</div>}</div>
  </section>;
}
