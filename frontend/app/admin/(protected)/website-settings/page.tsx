"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api-client";

const fields = [
  ["public.business.name", "Business name", "Akesha Real Estate"],
  ["public.business.legalName", "Legal name", "Akesha Engrossment Pvt. Ltd."],
  ["public.contact.phone", "Phone number", "+91 95551 04018"],
  ["public.contact.whatsapp", "WhatsApp number (international format)", "+919555104018"],
  ["public.contact.email", "Contact email", "prince@akesha.in"],
  ["public.contact.address", "Address", "Surya Palace, Jhaichak More, Parsa, Patna, Bihar 804453"],
  ["public.contact.instagram", "Instagram URL", "https://www.instagram.com/akesha.in"],
  ["public.contact.facebook", "Facebook URL", "https://www.facebook.com/share/1EutsXaYA9/"],
  ["public.contact.website", "Website URL", "https://www.akesha.in"],
] as const;

export default function WebsiteSettingsPage() {
  const [values, setValues] = useState<Record<string, string> | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<{ settings: Record<string, string> }>("/website-settings/public")
      .then((response) => setValues(response.settings ?? {}))
      .catch(() => setError("Could not load website settings. Please retry."));
  }, []);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Saving before the current values arrive would replace them all with blanks.
    if (!values) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const settings = Object.fromEntries(fields.map(([key]) => [key, (values[key] ?? "").trim()]));
      const response = await apiFetch<{ settings: Record<string, string> }>("/admin/website-settings", {
        method: "PUT",
        body: JSON.stringify({ settings }),
      });
      setValues(response.settings ?? settings);
      setMessage("Website contact details saved.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save website settings.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="admin-page">
    <div className="admin-page-heading"><div><h1>Website settings</h1><p>Update public business and contact details used by the website.</p></div></div>
    <div className="admin-panel admin-form">
      {error && <p className="admin-alert" role="alert">{error}</p>}
      {message && <p className="admin-message" role="status">{message}</p>}
      {!values && !error && <p className="admin-loading" role="status">Loading current settings…</p>}
      <form onSubmit={save}>
        {fields.map(([key, label, placeholder]) => <label key={key}>{label}
          <input value={values?.[key] ?? ""} placeholder={values ? placeholder : ""} disabled={!values} maxLength={500}
            type={key.endsWith("email") ? "email" : key.endsWith("website") || key.endsWith("instagram") || key.endsWith("facebook") ? "url" : "text"}
            onChange={(event) => setValues((current) => ({ ...current, [key]: event.target.value }))} />
        </label>)}
        <div className="admin-form-footer"><button className="admin-button" disabled={busy || !values}>{busy ? "Saving…" : "Save settings"}</button></div>
      </form>
    </div>
  </section>;
}
