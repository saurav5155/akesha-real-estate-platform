"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PropertyPhoto } from "@/components/public/PropertyPhoto";
import { apiFetch } from "@/lib/api-client";
import type { Category, MediaUsageResponse, PageResponse, Property } from "@/lib/public-api";

type Summary = {
  totalProperties: number;
  totalCategories: number;
  featuredProperties: number;
  totalCustomers: number;
  pendingListingRequests: number;
  newEnquiries?: number;
  activeCategories?: number;
  publishedProperties?: number;
  draftProperties?: number;
  archivedProperties?: number;
};
type Enquiry = { id: string; propertyTitle: string | null; contactName: string; mobileNumber: string; preferredCategoryName: string | null; preferredLocation: string | null; status: string; createdAt: string };
type ListingRequest = { id: string; ownerName: string; mobileNumber: string; category: Category; title: string; location: string; status: string; createdAt: string };
type Activity = { id: string; actorUsername: string | null; action: string; entityType: string; entityId: string | null; summary: string; createdAt: string };
type Section = "Statistics" | "Media usage" | "Properties" | "Enquiries" | "Listing requests" | "Activity";
type PropertyFilter = "ALL" | "PUBLISHED" | "DRAFT" | "ARCHIVED";
type PublicationStatus = NonNullable<Property["publicationStatus"]>;

const formatPrice = (property: Property) => property.price == null
  ? "Price on request"
  : new Intl.NumberFormat("en-IN", { style: "currency", currency: property.currency || "INR", maximumFractionDigits: 0 }).format(property.price);
const readableBytes = (bytes: number) => bytes < 1_000_000
  ? `${(bytes / 1_000).toFixed(bytes < 100_000 ? 1 : 0)} KB`
  : `${(bytes / 1_000_000).toFixed(2)} MB`;
const dateLabel = (value: string) => new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));

export default function AdminDashboardPage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [usage, setUsage] = useState<MediaUsageResponse | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [requests, setRequests] = useState<ListingRequest[]>([]);
  const [activity, setActivity] = useState<Activity[]>([]);
  const [filter, setFilter] = useState<PropertyFilter>("ALL");
  const [results, setResults] = useState<Partial<Record<Section, "ready" | "failed">>>({});
  const errors = Object.entries(results).filter(([, result]) => result === "failed").map(([section]) => section);

  // First, because browsers only run about six requests at a time.
  useEffect(() => {
    let active = true;
    apiFetch<PageResponse<Property>>(`/admin/properties?page=0&size=5&includeDemo=false${filter === "ALL" ? "" : `&publicationStatus=${filter}`}`)
      .then((page) => { if (active) { setProperties(page.content); setResults((current) => ({ ...current, Properties: "ready" })); } })
      .catch(() => { if (active) setResults((current) => ({ ...current, Properties: "failed" })); });
    return () => { active = false; };
  }, [filter]);

  // Each section appears as soon as its own request finishes.
  useEffect(() => {
    let active = true;
    async function show<T>(section: Section, path: string, apply: (value: T) => void) {
      try {
        const value = await apiFetch<T>(path);
        if (!active) return;
        apply(value);
        setResults((current) => ({ ...current, [section]: "ready" }));
      } catch {
        if (active) setResults((current) => ({ ...current, [section]: "failed" }));
      }
    }
    void show<Summary>("Statistics", "/admin/dashboard/summary", setSummary);
    void show<MediaUsageResponse>("Media usage", "/admin/media/usage", setUsage);
    void show<PageResponse<Enquiry>>("Enquiries", "/admin/enquiries?page=0&size=5", (page) => setEnquiries(page.content));
    void show<PageResponse<ListingRequest>>("Listing requests", "/admin/listing-requests?status=PENDING&page=0&size=5", (page) => setRequests(page.content));
    void show<PageResponse<Activity>>("Activity", "/admin/dashboard/activity?page=0&size=5", (page) => setActivity(page.content));
    return () => { active = false; };
  }, []);

  function note(section: Section, count: number, empty: string) {
    if (results[section] === "failed") return <p className="admin-loading">Could not load this section.</p>;
    if (!results[section]) return <p className="admin-loading">Loading…</p>;
    return count === 0 ? <p className="admin-loading">{empty}</p> : null;
  }

  const stats = summary ? [
    { label: "Total properties", value: summary.totalProperties, href: "/admin/properties" },
    { label: "Featured properties", value: summary.featuredProperties, href: "/admin/properties" },
    { label: "Customers", value: summary.totalCustomers, href: "/admin/customers" },
    { label: "New enquiries", value: summary.newEnquiries ?? "—", href: "/admin/enquiries" },
    { label: "Pending listing requests", value: summary.pendingListingRequests, href: "/admin/listing-requests" },
    { label: "Active categories", value: summary.activeCategories ?? "—", href: "/admin/categories" },
  ] : [];

  return (
    <section className="admin-page admin-dashboard">
      <div className="admin-page-heading"><div><h1>Dashboard</h1><p>Manage listings, enquiries, and owner submissions.</p></div><Link className="admin-button" href="/admin/properties/new">Add property <span aria-hidden="true">＋</span></Link></div>
      {errors.length > 0 && <p className="admin-alert" role="alert">Some dashboard information could not be loaded: {errors.join(", ")}. Refresh or open its management page to retry.</p>}
      {!results.Statistics && <p className="admin-loading" role="status">Loading dashboard information…</p>}

      <div className="dashboard-stats">
        {stats.map((stat) => <Link key={stat.label} className="dashboard-stat-card" href={stat.href}><span>{stat.label}</span><strong>{stat.value}</strong><span className="dashboard-stat-arrow" aria-hidden="true">↗</span></Link>)}
      </div>
      {summary && <p className="dashboard-publication-counts">Publication status: <strong>{summary.publishedProperties ?? "—"} published</strong><span>·</span><strong>{summary.draftProperties ?? "—"} drafts</strong><span>·</span><strong>{summary.archivedProperties ?? "—"} archived</strong></p>}

      <section className="dashboard-quick-actions" aria-labelledby="quick-actions-title"><div className="admin-panel-heading"><h2 id="quick-actions-title">Quick actions</h2></div><div className="dashboard-action-grid">
        <Link href="/admin/properties/new">＋ Add new property</Link>
        <Link href="/admin/properties">▧ Manage property media</Link>
        <Link href="/admin/customers">＋ Add customer</Link>
        <Link href="/admin/categories">＋ Add category</Link>
        <Link href="/admin/listing-requests">✓ Review listing requests</Link>
        <Link href="/admin/enquiries">↗ View enquiries</Link>
      </div></section>

      <div className="dashboard-main-grid">
        <section className="admin-panel dashboard-property-panel" aria-busy={!results.Properties}>
          <div className="admin-panel-heading"><div><h2>Recently updated properties</h2><p className="dashboard-section-caption">Latest five records · publication and availability are separate</p></div><Link className="admin-row-link" href="/admin/properties">View all →</Link></div>
          <div className="dashboard-filter-row" role="group" aria-label="Filter recent properties">
            {(["ALL", "PUBLISHED", "DRAFT", "ARCHIVED"] as PropertyFilter[]).map((value) => <button key={value} type="button" className={filter === value ? "active" : ""} onClick={() => { if (value !== filter) { setFilter(value); setProperties([]); setResults((current) => ({ ...current, Properties: undefined })); } }} aria-pressed={filter === value}>{value === "ALL" ? "All" : value[0] + value.slice(1).toLowerCase()}</button>)}
          </div>
          {properties.map((property) => { const publicationStatus = property.publicationStatus as PublicationStatus | undefined; return <article className="dashboard-property-row" key={property.id}>
            <div className="dashboard-property-thumb"><PropertyPhoto source={property.images.find((image) => image.primary)?.thumbnailUrl ?? property.images[0]?.thumbnailUrl ?? property.images[0]?.deliveryUrl} alt="" width={140} /></div>
            <div className="dashboard-property-info"><Link className="dashboard-property-title" href={`/admin/property?id=${property.id}`}>{property.title}</Link><span>{property.category.name} · {property.location}</span><strong>{formatPrice(property)}</strong><small>Updated {property.updatedAt ? dateLabel(property.updatedAt) : "—"}</small></div>
            <div className="dashboard-property-meta"><span className={`dashboard-status ${publicationStatus?.toLowerCase() ?? "unknown"}`}>{publicationStatus ?? "Status unavailable"}</span><span>{property.featured ? "Featured" : "Standard"}</span><span>{property.availabilityStatus?.replaceAll("_", " ") ?? "Availability unknown"}</span><div><Link href={`/admin/property?id=${property.id}`}>Edit</Link><Link href={`/property?slug=${encodeURIComponent(property.slug)}`} target="_blank">View ↗</Link></div></div>
          </article>; })}
          {note("Properties", properties.length, "No properties match this filter.")}
        </section>

        <section className="admin-panel dashboard-usage-panel">
          <div className="admin-panel-heading"><div><h2>Media usage</h2><p className="dashboard-section-caption">Database-registered property media</p></div><a className="admin-row-link" href={usage?.usageDashboardUrl ?? "https://imagekit.io/dashboard/usage-analytics"} target="_blank" rel="noreferrer">ImageKit ↗</a></div>
          {usage ? <>
            <div className="dashboard-usage-total"><strong>{readableBytes(usage.registeredStorageBytes)}</strong><span>registered storage</span></div>
            <div className="usage-meter"><div><span>Configured storage alert</span><strong>{(usage.registeredStorageBytes / 1_000_000_000).toFixed(3)} / {(usage.configuredStorageAlertBytes / 1_000_000_000).toFixed(1)} GB</strong></div><div className="usage-meter-track"><span style={{ width: `${usage.storagePercent}%` }} /></div></div>
            <div className="usage-counts"><span><strong>{usage.registeredImages}</strong> registered images</span><span><strong>{usage.registeredVideos}</strong> registered videos</span></div>
            <div className="dashboard-provider-usage"><p><span>ImageKit bandwidth</span><strong>Not available here</strong></p><p><span>Video processing</span><strong>Not available here</strong></p></div>
            <p className="usage-footnote">Storage is summed from media metadata registered with your properties. Provider account usage and monthly quotas are not fetched by this dashboard.</p>
          </> : <p className="admin-loading">{results["Media usage"] === "failed" ? "Registered media usage is temporarily unavailable. Check the ImageKit dashboard for provider account usage." : "Loading media usage…"}</p>}
        </section>

        <section className="admin-panel dashboard-list-panel"><div className="admin-panel-heading"><div><h2>Recent enquiries</h2><p className="dashboard-section-caption">Latest five submissions</p></div><Link className="admin-row-link" href="/admin/enquiries">All enquiries →</Link></div>
          {enquiries.map((enquiry) => <article className="dashboard-compact-row" key={enquiry.id}><div><strong>{enquiry.contactName}</strong><span>{enquiry.mobileNumber} · {enquiry.preferredCategoryName ?? "General enquiry"}</span><small>{enquiry.propertyTitle ? `${enquiry.propertyTitle} · ` : ""}{enquiry.preferredLocation ?? "Location not specified"}</small></div><div><span className={`dashboard-status ${enquiry.status.toLowerCase()}`}>{enquiry.status}</span><small>{dateLabel(enquiry.createdAt)}</small><Link href={`/admin/enquiries#enquiry-${enquiry.id}`}>Open →</Link></div></article>)}
          {note("Enquiries", enquiries.length, "No enquiries received yet.")}
        </section>

        <section className="admin-panel dashboard-list-panel"><div className="admin-panel-heading"><div><h2>Pending listing requests</h2><p className="dashboard-section-caption">Owner submissions awaiting review</p></div><Link className="admin-row-link" href="/admin/listing-requests">Review all →</Link></div>
          {requests.map((request) => <article className="dashboard-compact-row" key={request.id}><div><strong>{request.title}</strong><span>{request.ownerName} · {request.mobileNumber}</span><small>{request.category.name} · {request.location}</small></div><div><small>{dateLabel(request.createdAt)}</small><a href={`https://wa.me/${request.mobileNumber.replace(/\D/g, "")}?text=${encodeURIComponent(`Hello ${request.ownerName}, we are reviewing your property listing request for ${request.title}.`)}`} target="_blank" rel="noreferrer">WhatsApp ↗</a><Link href="/admin/listing-requests">Review →</Link></div></article>)}
          {note("Listing requests", requests.length, "No pending listing requests.")}
        </section>

        <section className="admin-panel dashboard-activity-panel"><div className="admin-panel-heading"><div><h2>Recent admin activity</h2><p className="dashboard-section-caption">Latest recorded changes</p></div></div>
          {activity.map((item) => <article className="dashboard-activity-row" key={item.id}><span className="dashboard-activity-dot" aria-hidden="true"/><div><strong>{item.summary}</strong><small>{item.actorUsername ?? "Admin"} · {item.entityType.toLowerCase()} {item.entityId ? `#${item.entityId}` : ""}</small></div><time dateTime={item.createdAt}>{dateLabel(item.createdAt)}</time></article>)}
          {note("Activity", activity.length, "No admin activity recorded yet.")}
        </section>
      </div>
    </section>
  );
}
