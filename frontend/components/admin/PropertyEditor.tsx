"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { PropertyMediaManager, type QueuedMedia } from "@/components/admin/PropertyMediaManager";
import { apiFetch } from "@/lib/api-client";
import { uploadPropertyMedia, type PropertyMedia } from "@/lib/property-media";
import { useAdminRole } from "@/lib/use-admin-role";
import type { Category, Property } from "@/lib/public-api";

type Props = { propertyId?: string };
type FormState = { categoryId: string; title: string; slug: string; location: string; price: string; currency: string; shortDescription: string; description: string; offerType: "SALE" | "RENT" | "LEASE"; bedrooms: string; bathrooms: string; area: string; areaUnit: "SQFT" | "SQM" | "ACRE" | "HECTARE" };
const blank: FormState = { categoryId: "", title: "", slug: "", location: "", price: "", currency: "INR", shortDescription: "", description: "", offerType: "SALE", bedrooms: "", bathrooms: "", area: "", areaUnit: "SQFT" };

export function PropertyEditor({ propertyId }: Props) {
  const role = useAdminRole();
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState(blank);
  const [property, setProperty] = useState<Property | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [queued, setQueued] = useState<QueuedMedia[]>([]);
  const savedId = propertyId ?? property?.id;

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch<Category[]>("/admin/categories"),
      propertyId ? apiFetch<Property>(`/admin/properties/${propertyId}`) : Promise.resolve(null),
    ]).then(([loadedCategories, loadedProperty]) => {
      if (!active) return;
      setCategories(loadedCategories);
      if (loadedProperty) {
        setProperty(loadedProperty);
        setForm({ categoryId: String(loadedProperty.category.id), title: loadedProperty.title, slug: loadedProperty.slug, location: loadedProperty.location, price: loadedProperty.price == null ? "" : String(loadedProperty.price), currency: loadedProperty.currency, shortDescription: loadedProperty.shortDescription ?? "", description: loadedProperty.description ?? "", offerType: loadedProperty.offerType, bedrooms: loadedProperty.bedrooms == null ? "" : String(loadedProperty.bedrooms), bathrooms: loadedProperty.bathrooms == null ? "" : String(loadedProperty.bathrooms), area: loadedProperty.area == null ? "" : String(loadedProperty.area), areaUnit: loadedProperty.areaUnit ?? "SQFT" });
      } else if (loadedCategories.length) setForm((value) => ({ ...value, categoryId: String(loadedCategories[0].id) }));
    }).catch(() => { if (active) setError("Could not load property information. Check your admin session and API connection."); });
    return () => { active = false; };
  }, [propertyId]);

  function update(field: keyof FormState, value: string) { setForm((current) => ({ ...current, [field]: value })); }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    const body = {
      ...form,
      categoryId: form.categoryId,
      price: form.price ? Number(form.price) : null,
      bedrooms: form.bedrooms ? Number(form.bedrooms) : null,
      bathrooms: form.bathrooms ? Number(form.bathrooms) : null,
      area: form.area ? Number(form.area) : null,
      areaUnit: form.area ? form.areaUnit : null,
    };
    try {
      const saved = await apiFetch<Property>(savedId ? `/admin/properties/${savedId}` : "/admin/properties", {
        method: savedId ? "PUT" : "POST", body: JSON.stringify(body),
      });
      setProperty(saved);
      // Keeps this editor open, so chosen files can upload, while a refresh still opens the saved property.
      if (!savedId) window.history.replaceState(null, "", `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/admin/property/?id=${saved.id}`);
      await uploadQueued(saved.id);
    } catch (saveError) { setError(saveError instanceof Error ? saveError.message : "Could not save property."); }
    finally { setBusy(false); }
  }

  async function uploadQueued(id: string) {
    const files = queued;
    const order = { IMAGE: 0, VIDEO: 0 };
    setQueued([]);
    try {
      for (const [index, { kind, file }] of files.entries()) {
        setMessage(`Property saved. Uploading ${index + 1} of ${files.length}: ${file.name}`);
        updateMedia(await uploadPropertyMedia(id, kind, file, order[kind]++));
      }
      setMessage(files.length ? "Property saved and media uploaded." : "Property saved.");
    } catch (uploadError) {
      const reason = uploadError instanceof Error ? uploadError.message : "Upload failed.";
      setMessage("Property saved.");
      setError(`Some photos or videos weren't uploaded. ${reason} Use the buttons under "Photos and videos" to add the missing files again.`);
    }
  }

  async function toggleFeatured() {
    if (!property) return;
    setBusy(true); setError("");
    try {
      setProperty(await apiFetch<Property>(`/admin/properties/${property.id}/featured`, { method: "PATCH", body: JSON.stringify({ featured: !property.featured }) }));
    } catch { setError("Could not update featured status."); }
    finally { setBusy(false); }
  }

  async function changeAvailability(value: string) {
    if (!property) return;
    setBusy(true); setError("");
    try {
      setProperty(await apiFetch<Property>(`/admin/properties/${property.id}/availability`, { method: "PATCH", body: JSON.stringify({ availabilityStatus: value }) }));
    } catch { setError("Could not update property availability."); }
    finally { setBusy(false); }
  }

  async function changePublication(value: "DRAFT" | "PUBLISHED" | "ARCHIVED") {
    if (!property) return;
    setBusy(true); setError(""); setMessage("");
    try {
      setProperty(await apiFetch<Property>(`/admin/properties/${property.id}/publication-status`, {
        method: "PATCH", body: JSON.stringify({ publicationStatus: value }),
      }));
      setMessage(`Property is now ${value.toLowerCase()}.`);
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Could not update publication status."); }
    finally { setBusy(false); }
  }

  async function deleteProperty() {
    if (!property || !window.confirm(`Archive ${property.title}? It will no longer appear on the public website.`)) return;
    setBusy(true); setError("");
    try {
      await apiFetch<void>(`/admin/properties/${property.id}`, { method: "DELETE" });
      router.replace("/admin/properties");
    } catch (deleteError) { setError(deleteError instanceof Error ? deleteError.message : "Could not delete property. Remove its media first."); }
    finally { setBusy(false); }
  }

  function updateMedia(media: PropertyMedia) {
    setProperty((current) => current ? { ...current, ...media } : current);
  }

  return (
    <div className="admin-page">
      <div className="admin-page-heading"><div><Link href="/admin/properties" className="admin-back">← Properties</Link><h1>{savedId ? "Edit property" : "Add property"}</h1><p>Manage the public listing and its property media.</p></div>{property && <span className={`availability-tag ${property.availabilityStatus.toLowerCase()}`}>{property.availabilityStatus.replaceAll("_", " ")}</span>}</div>
      {error && <p className="admin-alert" role="alert">{error}</p>}{message && <p className="admin-success" role="status">{message}</p>}
      <form className="admin-panel admin-form" onSubmit={save}>
        <div className="admin-form-grid">
          <label>Property title<input required maxLength={180} value={form.title} onChange={(e) => update("title", e.target.value)} /></label>
          <label>URL slug<input required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength={200} value={form.slug} onChange={(e) => update("slug", e.target.value)} placeholder="patna-residential-plot" /></label>
          <label>Category<select required value={form.categoryId} onChange={(e) => update("categoryId", e.target.value)}>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
          <label>Listing type<select value={form.offerType} onChange={(e) => update("offerType", e.target.value as FormState["offerType"])}><option value="SALE">For sale</option><option value="RENT">For rent</option><option value="LEASE">For lease</option></select></label>
          <label>Location<input required maxLength={240} value={form.location} onChange={(e) => update("location", e.target.value)} placeholder="Patna, Bihar" /></label>
          <label>Price<input type="number" min="0" step="0.01" value={form.price} onChange={(e) => update("price", e.target.value)} placeholder="Leave blank to show Price on request" /></label>
          <label>Currency<input required maxLength={3} pattern="[A-Z]{3}" value={form.currency} onChange={(e) => update("currency", e.target.value.toUpperCase())} /></label>
          <label>Bedrooms<input type="number" min="0" step="1" value={form.bedrooms} onChange={(e) => update("bedrooms", e.target.value)} placeholder="Optional" /></label>
          <label>Bathrooms<input type="number" min="0" step="1" value={form.bathrooms} onChange={(e) => update("bathrooms", e.target.value)} placeholder="Optional" /></label>
          <label>Area<input type="number" min="0.01" step="0.01" value={form.area} onChange={(e) => update("area", e.target.value)} placeholder="Optional" /></label>
          <label>Area unit<select value={form.areaUnit} onChange={(e) => update("areaUnit", e.target.value as FormState["areaUnit"])}><option value="SQFT">Square feet</option><option value="SQM">Square metres</option><option value="ACRE">Acres</option><option value="HECTARE">Hectares</option></select></label>
          <label className="full-field">Short description<textarea maxLength={500} rows={2} value={form.shortDescription} onChange={(e) => update("shortDescription", e.target.value)} /></label>
          <label className="full-field">Full description<textarea maxLength={10000} rows={6} value={form.description} onChange={(e) => update("description", e.target.value)} /></label>
        </div>
        <div className="admin-form-footer"><button className="admin-button" type="submit" disabled={busy || categories.length === 0}>{busy ? "Saving…" : "Save property"}</button>{property && <><button className="admin-button admin-button-secondary" type="button" onClick={() => void toggleFeatured()} disabled={busy}>{property.featured ? "Remove featured" : "Feature on homepage"}</button>{role === "SUPER_ADMIN" && <button className="admin-button admin-button-danger" type="button" onClick={() => void deleteProperty()} disabled={busy}>Archive property</button>}</>}</div>
      </form>
      {property && <>
        {(property.images.length > 0 || property.videos.length > 0) && <p className="media-help">Remove all property media before deleting this listing.</p>}
        <section className="admin-panel availability-panel"><label>Publication status<select value={property.publicationStatus} onChange={(event) => void changePublication(event.target.value as Property["publicationStatus"])} disabled={busy}><option value="DRAFT">Draft (not public)</option><option value="PUBLISHED">Published</option><option value="ARCHIVED">Archived</option></select></label><p className="admin-panel-help">Publishing makes this listing eligible to appear on the public site when it is available and its category is active.</p></section>
        <section className="admin-panel availability-panel"><label>Availability<select value={property.availabilityStatus} onChange={(event) => void changeAvailability(event.target.value)} disabled={busy}><option value="AVAILABLE">Available</option><option value="UNDER_OFFER">Under offer</option><option value="SOLD">Sold</option><option value="RENTED">Rented</option><option value="UNAVAILABLE">Unavailable</option></select></label></section>
      </>}
      {propertyId && !property
        ? !error && <p className="admin-loading" role="status">Loading property details, photos and videos…</p>
        : <PropertyMediaManager propertyId={property?.id} images={property?.images ?? []} videos={property?.videos ?? []} queued={queued} onQueue={setQueued} onChange={updateMedia} disabled={busy} />}
    </div>
  );
}
