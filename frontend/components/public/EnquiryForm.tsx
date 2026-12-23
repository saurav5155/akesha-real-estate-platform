"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api-client";
import type { Category } from "@/lib/public-api";

type EnquiryType = "GENERAL" | "SELL_PROPERTY" | "RENT_PROPERTY" | "ADVERTISE_PROPERTY" | "PROPERTY_DETAILS";
type FormState = {
  contactName: string;
  mobileNumber: string;
  enquiryType: EnquiryType;
  preferredCategoryId: string;
  preferredLocation: string;
  budget: string;
  message: string;
  privacyConsent: boolean;
  contactUrl: string;
};
const blank: FormState = {
  contactName: "", mobileNumber: "", enquiryType: "GENERAL", preferredCategoryId: "not-sure",
  preferredLocation: "", budget: "", message: "", privacyConsent: false, contactUrl: "",
};

export function EnquiryForm({ categories = [] }: { categories?: Category[] }) {
  const [form, setForm] = useState<FormState>(blank);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  function update(field: keyof FormState, value: string | boolean) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setStatus("");
    try {
      await apiFetch("/enquiries", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          propertyId: null,
          preferredCategoryId: form.preferredCategoryId === "not-sure" ? null : form.preferredCategoryId,
        }),
      });
      setStatus("Thank you. Your enquiry has been sent to our team.");
      setForm(blank);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "We couldn’t send the enquiry. Please try again or contact us on WhatsApp.");
    } finally { setBusy(false); }
  }

  return <form className="public-enquiry-form" onSubmit={submit}>
    <div className="enquiry-form-heading"><span>ENQUIRY FORM</span><p>Tell us what you’re looking for and our team will get back to you.</p></div>
    <div className="enquiry-form-row">
      <label>Full name<input autoComplete="name" required maxLength={140} value={form.contactName} onChange={(event) => update("contactName", event.target.value)} /></label>
      <label>Mobile number<input autoComplete="tel" inputMode="tel" required pattern="[+0-9()\- ]{7,20}" value={form.mobileNumber} onChange={(event) => update("mobileNumber", event.target.value)} /></label>
    </div>
    <label>How can we help?<select value={form.enquiryType} onChange={(event) => update("enquiryType", event.target.value as EnquiryType)}>
      <option value="GENERAL">General property enquiry</option><option value="PROPERTY_DETAILS">I’m interested in a property</option><option value="RENT_PROPERTY">I’m looking to rent</option><option value="SELL_PROPERTY">I want to sell a property</option><option value="ADVERTISE_PROPERTY">I want to list a property</option>
    </select></label>
    <div className="enquiry-form-row">
      <label>Interested category<select value={form.preferredCategoryId} onChange={(event) => update("preferredCategoryId", event.target.value)}>
        <option value="not-sure">I’m open to guidance</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
      </select></label>
      <label>Preferred location<input autoComplete="address-level2" maxLength={240} value={form.preferredLocation} onChange={(event) => update("preferredLocation", event.target.value)} placeholder="City or neighbourhood" /></label>
    </div>
    <label>Budget<input maxLength={100} value={form.budget} onChange={(event) => update("budget", event.target.value)} placeholder="For example, ₹50 lakh or ₹25,000/month" /></label>
    <label>Message<textarea maxLength={5000} rows={3} value={form.message} onChange={(event) => update("message", event.target.value)} /></label>
    <label className="enquiry-consent"><input type="checkbox" required checked={form.privacyConsent} onChange={(event) => update("privacyConsent", event.target.checked)} /><span>I agree that Akesha Real Estate may use these details to respond to my enquiry. See our <Link href="/privacy-policy">Privacy Policy</Link>.</span></label>
    {/* Hidden from people; bots that fill in every field are refused. */}
    <div hidden><label>Leave this empty<input tabIndex={-1} autoComplete="off" value={form.contactUrl} onChange={(event) => update("contactUrl", event.target.value)} /></label></div>
    {status && <p className="enquiry-status" role="status">{status}</p>}{error && <p className="enquiry-error" role="alert">{error}</p>}
    <button className="button button-gold" disabled={busy}>{busy ? "Sending…" : "Send enquiry"}<span aria-hidden="true">↗</span></button>
  </form>;
}
