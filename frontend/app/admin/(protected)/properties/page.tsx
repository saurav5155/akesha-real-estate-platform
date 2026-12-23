"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api-client";
import type { PageResponse, Property } from "@/lib/public-api";

export default function AdminPropertiesPage() {
  const [result, setResult] = useState<PageResponse<Property> | null>(null);
  const [error, setError] = useState("");

  useEffect(() => { apiFetch<PageResponse<Property>>("/admin/properties?page=0&size=50").then(setResult).catch(() => setError("Could not load properties.")); }, []);

  return <section className="admin-page"><div className="admin-page-heading"><div><h1>Properties</h1><p>Create and manage public property listings, media and availability.</p></div><Link className="admin-button" href="/admin/properties/new">Add property <span>＋</span></Link></div>
    {error && <p className="admin-alert" role="alert">{error}</p>}
    <div className="admin-panel admin-table-wrap"><table className="admin-table"><thead><tr><th>Property</th><th>Category</th><th>Location</th><th>Availability</th><th>Featured</th><th></th></tr></thead><tbody>{result?.content.map((property) => <tr key={property.id}><td><strong>{property.title}</strong><small>/{property.slug}</small></td><td>{property.category.name}</td><td>{property.location}</td><td>{property.availabilityStatus.replaceAll("_", " ")}</td><td>{property.featured ? "Yes" : "—"}</td><td><Link className="admin-row-link" href={`/admin/property?id=${property.id}`}>Edit, photos &amp; videos →</Link></td></tr>)}</tbody></table>
      {!result && !error && <p className="admin-loading">Loading properties…</p>}{result?.content.length === 0 && <p className="admin-loading">No properties yet. Add your first listing when ready.</p>}</div>
  </section>;
}
