"use client";

import { FormEvent, useState } from "react";
import { apiFetch } from "@/lib/api-client";
import type { Category } from "@/lib/public-api";

type Form = { ownerName: string; mobileNumber: string; categoryId: string; offerType: "SALE" | "RENT" | "LEASE"; title: string; location: string; price: string; description: string; contactUrl: string };
const blank: Form = { ownerName: "", mobileNumber: "", categoryId: "", offerType: "SALE", title: "", location: "", price: "", description: "", contactUrl: "" };

export function ListingRequestForm({ categories }: { categories: Category[] }) {
  const [form, setForm] = useState(blank);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  function field<K extends keyof Form>(key: K, value: Form[K]) { setForm((current) => ({ ...current, [key]: value })); }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage(""); setError("");
    try {
      await apiFetch("/listing-requests", { method: "POST", body: JSON.stringify({ ...form, price: form.price ? Number(form.price) : null }) });
      setMessage("Your request has been submitted for review. Our team will contact you after checking the details."); setForm(blank);
    } catch (caught) { setError(caught instanceof Error ? caught.message : "We could not submit your request. Please try again."); }
    finally { setBusy(false); }
  }
  return <form className="public-enquiry-form listing-request-form" onSubmit={submit}>
    <div className="enquiry-form-heading"><span>PROPERTY OWNER REQUEST</span><p>Share your property details. An Akesha admin will review the request before anything appears on the website.</p></div>
    <div className="enquiry-form-row"><label>Your name<input required maxLength={140} value={form.ownerName} onChange={(e) => field("ownerName", e.target.value)} /></label><label>Mobile number<input required pattern="[+0-9()\- ]{7,20}" maxLength={20} value={form.mobileNumber} onChange={(e) => field("mobileNumber", e.target.value)} /></label></div>
    <div className="enquiry-form-row"><label>Property category<select required value={form.categoryId} onChange={(e) => field("categoryId", e.target.value)}><option value="">Choose a category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label><label>Offer type<select value={form.offerType} onChange={(e) => field("offerType", e.target.value as Form["offerType"])}><option value="SALE">For sale</option><option value="RENT">For rent</option><option value="LEASE">For lease</option></select></label></div>
    <label>Property title<input required maxLength={180} placeholder="e.g. 3-bedroom home or corner shop" value={form.title} onChange={(e) => field("title", e.target.value)} /></label>
    <div className="enquiry-form-row"><label>Location<input required maxLength={240} placeholder="Area, city" value={form.location} onChange={(e) => field("location", e.target.value)} /></label><label>Expected price (INR)<input type="number" min="0" step="0.01" value={form.price} onChange={(e) => field("price", e.target.value)} placeholder="Optional" /></label></div>
    <label>Property details<textarea maxLength={10000} rows={5} value={form.description} onChange={(e) => field("description", e.target.value)} placeholder="Describe the land, plot, shop or property" /></label>
    {/* Hidden from people; bots that fill in every field are refused. */}
    <div hidden><label>Leave this empty<input tabIndex={-1} autoComplete="off" value={form.contactUrl} onChange={(event) => field("contactUrl", event.target.value)} /></label></div>
    {message && <p className="enquiry-status" role="status">{message}</p>}{error && <p className="enquiry-error" role="alert">{error}</p>}
    <button className="button button-gold" disabled={busy || categories.length === 0}>{busy ? "Submitting…" : "Submit for review"}</button>
  </form>;
}
